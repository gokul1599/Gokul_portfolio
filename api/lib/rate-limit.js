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
 * Optional shared Vercel KV / Upstash Redis REST rate limiter.
 * Activates automatically when KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*)
 * are configured; otherwise falls back seamlessly to per-instance in-memory sliding window.
 * @param {object} req
 * @param {object} [options]
 * @returns {Promise<{ allowed: boolean, limit: number, remaining: number, retryAfter: number, store: string }>}
 */
async function checkRateLimitAsync(req, options = {}) {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const windowMs = options.windowMs || WINDOW_MS;
  const maxRequests = options.maxRequests || MAX_REQUESTS_PER_WINDOW;

  if (!kvUrl || !kvToken) {
    return { ...checkRateLimit(req, options), store: 'memory' };
  }

  const ip = getClientIp(req);
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const bucket = Math.floor(Date.now() / windowMs);
  const key = `gokul_rl:${ip}:${bucket}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch(`${kvUrl.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kvToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, windowSec]
      ]),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!resp.ok) throw new Error(`KV HTTP ${resp.status}`);
    const data = await resp.json();
    const count = Number(data?.[0]?.result);
    if (!Number.isFinite(count)) throw new Error('Invalid KV count');

    if (count > maxRequests) {
      return {
        allowed: false,
        limit: maxRequests,
        remaining: 0,
        retryAfter: windowSec,
        store: 'kv'
      };
    }

    return {
      allowed: true,
      limit: maxRequests,
      remaining: Math.max(0, maxRequests - count),
      retryAfter: 0,
      store: 'kv'
    };
  } catch (err) {
    return { ...checkRateLimit(req, options), store: 'memory-fallback' };
  }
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
  checkRateLimitAsync,
  resetRateLimits
};
