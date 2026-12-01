/**
 * GOKUL LABS — Assistant Request Validation & Sanitization
 */

const ALLOWED_PROJECT_SLUGS = Object.freeze([
  'aheadguard',
  'valtora',
  'lifehub',
  'teluguva',
  'devyatra'
]);

const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/gokul-labs\.vercel\.app$/,
  /^https:\/\/gokul-portfolio\.vercel\.app$/,
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
];

const MAX_BODY_BYTES = 16384; // 16 KB
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_ITEM_LENGTH = 1000;

/**
 * Checks whether an origin is allowed by CORS policy.
 * @param {string|undefined} origin
 * @returns {boolean}
 */
function isAllowedOrigin(origin) {
  if (!origin) return true; // Server-to-server or same-origin direct requests may omit Origin
  return ALLOWED_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));
}

/**
 * Validates the incoming HTTP request.
 * @param {object} req - Incoming HTTP request
 * @returns {{ valid: boolean, error?: string, status?: number, data?: { message: string, history: Array } }}
 */
function validateAssistantRequest(req) {
  // 1. Method check: POST only
  if (req.method !== 'POST') {
    return {
      valid: false,
      status: 405,
      error: 'Method Not Allowed. Assistant endpoint accepts POST requests only.'
    };
  }

  // 2. Origin check (if origin header is supplied)
  const origin = req.headers['origin'];
  if (origin && !isAllowedOrigin(origin)) {
    return {
      valid: false,
      status: 403,
      error: 'Forbidden. Cross-origin request not allowed from this origin.'
    };
  }

  // 3. Content-Type check
  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return {
      valid: false,
      status: 415,
      error: 'Unsupported Media Type. Content-Type must be application/json.'
    };
  }

  // 4. Body existence & size limit
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      status: 400,
      error: 'Invalid JSON payload. Expected a JSON object with a "message" field.'
    };
  }

  try {
    const rawSize = Buffer.byteLength(JSON.stringify(body), 'utf8');
    if (rawSize > MAX_BODY_BYTES) {
      return {
        valid: false,
        status: 413,
        error: `Payload Too Large. Maximum allowed body size is ${MAX_BODY_BYTES} bytes.`
      };
    }
  } catch (err) {
    return {
      valid: false,
      status: 400,
      error: 'Malformed JSON payload.'
    };
  }

  // 5. Message validation
  if (typeof body.message !== 'string') {
    return {
      valid: false,
      status: 400,
      error: 'Missing or invalid "message". A string between 1 and 1,000 characters is required.'
    };
  }

  const trimmedMessage = body.message.trim();
  if (trimmedMessage.length === 0) {
    return {
      valid: false,
      status: 400,
      error: 'Message cannot be empty.'
    };
  }

  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      status: 400,
      error: `Message exceeds maximum allowed length of ${MAX_MESSAGE_LENGTH} characters.`
    };
  }

  // 6. History validation (optional)
  let validatedHistory = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return {
        valid: false,
        status: 400,
        error: 'Invalid "history". Expected an array of past messages.'
      };
    }

    if (body.history.length > MAX_HISTORY_MESSAGES) {
      return {
        valid: false,
        status: 400,
        error: `History length exceeds maximum of ${MAX_HISTORY_MESSAGES} messages.`
      };
    }

    for (let i = 0; i < body.history.length; i++) {
      const item = body.history[i];
      if (!item || typeof item !== 'object') {
        return {
          valid: false,
          status: 400,
          error: `History item at index ${i} must be an object with "role" and "content".`
        };
      }
      if (item.role !== 'user' && item.role !== 'assistant') {
        return {
          valid: false,
          status: 400,
          error: `History item at index ${i} has invalid role "${item.role}". Must be "user" or "assistant".`
        };
      }
      if (typeof item.content !== 'string' || item.content.length > MAX_HISTORY_ITEM_LENGTH) {
        return {
          valid: false,
          status: 400,
          error: `History item at index ${i} content must be a string up to ${MAX_HISTORY_ITEM_LENGTH} characters.`
        };
      }
      validatedHistory.push({
        role: item.role,
        content: item.content.trim()
      });
    }
  }

  return {
    valid: true,
    data: {
      message: trimmedMessage,
      history: validatedHistory
    }
  };
}

/**
 * Filters related project slugs against the canonical allowlist.
 * Guarantees zero fabricated or invalid project slugs reach the client.
 * @param {Array<string>} slugs
 * @returns {Array<string>}
 */
function sanitizeRelatedProjects(slugs) {
  if (!Array.isArray(slugs)) return [];
  const normalized = slugs.map((s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]/g, ''));
  return Array.from(new Set(normalized.filter((s) => ALLOWED_PROJECT_SLUGS.includes(s))));
}

module.exports = {
  ALLOWED_PROJECT_SLUGS,
  ALLOWED_ORIGIN_PATTERNS,
  MAX_BODY_BYTES,
  MAX_MESSAGE_LENGTH,
  MAX_HISTORY_MESSAGES,
  isAllowedOrigin,
  validateAssistantRequest,
  sanitizeRelatedProjects
};
