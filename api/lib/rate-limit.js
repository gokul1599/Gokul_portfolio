/**
 * GOKUL LABS — Sliding Window In-Memory Rate Limiter
 * Limits requests per client IP to prevent abuse and protect LLM token quotas.
 */

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10; // 10 requests per minute per IP

// Map of ip -> Array of timestamp numbers
const ipRequestTimestamps = new Map();

/**
 * Extracts the true client IP from request headers or socket.
 * @param {object} req
 * @returns {string}
 */
function getClientIp(req) {
  if (!req || !req.headers) return '127.0.0.1';
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  if (req.socket && req.socket.remoteAddress) {
    return req.socket.remoteAddress;
  }
  return '127.0.0.1';
}

/**
 * Checks and updates rate limit state for a request.
 * @param {object} req
 * @param {object} [options]
 * @param {number} [options.windowMs]
 * @param {number} [options.maxRequests]
 * @returns {{ allowed: boolean, limit: number, remaining: number, retryAfter: number }}
 */
function checkRateLimit(req, options = {}) {
  const windowMs = options.windowMs || WINDOW_MS;
  const maxRequests = options.maxRequests || MAX_REQUESTS_PER_WINDOW;
  const now = Date.now();
  const ip = getClientIp(req);

  // Periodically prune stale IPs if the map grows
  if (ipRequestTimestamps.size > 1000) {
    for (const [key, timestamps] of ipRequestTimestamps.entries()) {
      const active = timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) {
        ipRequestTimestamps.delete(key);
      } else {
        ipRequestTimestamps.set(key, active);
      }
    }
  }

  const timestamps = ipRequestTimestamps.get(ip) || [];
  // Filter out timestamps outside the active sliding window
  const activeTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (activeTimestamps.length >= maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      retryAfter
    };
  }

  activeTimestamps.push(now);
  ipRequestTimestamps.set(ip, activeTimestamps);

  return {
    allowed: true,
    limit: maxRequests,
    remaining: maxRequests - activeTimestamps.length,
    retryAfter: 0
  };
}

/**
 * Resets all stored rate limits (useful for test isolation).
 */
function resetRateLimits() {
  ipRequestTimestamps.clear();
}

module.exports = {
  WINDOW_MS,
  MAX_REQUESTS_PER_WINDOW,
  getClientIp,
  checkRateLimit,
  resetRateLimits
};
