/**
 * GOKUL LABS — AI Portfolio Assistant Serverless Endpoint
 * Vercel Serverless Function: POST /api/assistant
 * Grounded LLM reasoning, origin validation, rate limiting, and zero-leak fallback.
 */

const { validateAssistantRequest, isAllowedOrigin, MAX_BODY_BYTES } = require('./lib/validation');
const { checkRateLimitAsync } = require('./lib/rate-limit');
const { callAIProvider } = require('./lib/providers');

/**
 * Sets hardened security and CORS headers on the outgoing response.
 * @param {object} req
 * @param {object} res
 */
function applySecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  const origin = req.headers['origin'];
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
}

/**
 * Helper to ensure req.body is parsed if arriving as a raw stream (e.g. standalone Node server)
 * @param {object} req
 * @returns {Promise<void>}
 */
function ensureParsedBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      return resolve();
    }

    if (typeof req.body === 'string') {
      try {
        req.body = JSON.parse(req.body);
        return resolve();
      } catch (err) {
        return resolve(); // Leave as is, validator will handle
      }
    }

    if (!req.on) {
      return resolve();
    }

    let rawData = '';
    let bytes = 0;

    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        req.destroy();
        return reject(new Error('PAYLOAD_TOO_LARGE'));
      }
      rawData += chunk;
    });

    req.on('end', () => {
      if (!rawData) {
        req.body = {};
        return resolve();
      }
      try {
        req.body = JSON.parse(rawData);
      } catch (err) {
        req.body = rawData;
      }
      resolve();
    });

    req.on('error', (err) => reject(err));
  });
}

/**
 * Main Vercel Serverless Function Handler
 */
module.exports = async function handler(req, res) {
  applySecurityHeaders(req, res);

  // 1. Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // 2. Reject non-POST methods early
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed. Assistant endpoint accepts POST requests only.' }));
    return;
  }

  // 3. Ensure body stream is parsed
  try {
    await ensureParsedBody(req);
  } catch (err) {
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      res.statusCode = 413;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: `Payload Too Large. Maximum allowed body size is ${MAX_BODY_BYTES} bytes.` }));
      return;
    }
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Malformed JSON payload.' }));
    return;
  }

  // 4. Validate request parameters & headers
  const validation = validateAssistantRequest(req);
  if (!validation.valid) {
    res.statusCode = validation.status || 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: validation.error }));
    return;
  }

  // 5. Check rate limit (shared KV when configured, else per-instance sliding window)
  const rateLimit = await checkRateLimitAsync(req);
  res.setHeader('X-RateLimit-Limit', String(rateLimit.limit));
  res.setHeader('X-RateLimit-Remaining', String(rateLimit.remaining));

  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', String(rateLimit.retryAfter));
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Too many queries from this client. Please wait before asking another question.',
        retryAfter: rateLimit.retryAfter
      })
    );
    return;
  }

  // 6. Invoke AI Provider with canonical knowledge grounding
  try {
    const { message, history } = validation.data;
    const providerResult = await callAIProvider(message, history);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');

    if (providerResult.status === 'unconfigured') {
      res.end(
        JSON.stringify({
          status: 'unconfigured',
          fallback: true,
          message: 'AI provider is unconfigured on this instance.'
        })
      );
      return;
    }

    if (providerResult.status === 'success') {
      res.end(
        JSON.stringify({
          status: 'success',
          provider: providerResult.provider,
          model: providerResult.model,
          answer: providerResult.data.answer,
          relatedProjects: providerResult.data.relatedProjects,
          confidence: providerResult.data.confidence
        })
      );
      return;
    }

    // Provider timed out or returned API error — return fallback indicator gracefully
    res.end(
      JSON.stringify({
        status: providerResult.status,
        fallback: true,
        error: 'AI provider temporarily unavailable. Local fallback active.'
      })
    );
  } catch (err) {
    // Zero-leak catch: Never send stack traces to client
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        status: 'error',
        fallback: true,
        error: 'Internal assistant service error. Local fallback active.'
      })
    );
  }
};
