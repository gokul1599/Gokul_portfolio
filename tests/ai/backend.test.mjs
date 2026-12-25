import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const handler = require('../../api/assistant.js');
const { buildSystemPrompt, parseModelOutput, callAIProvider } = require('../../api/lib/providers.js');
const { sanitizeRelatedProjects } = require('../../api/lib/validation.js');
const { resetRateLimits } = require('../../api/lib/rate-limit.js');

function createMockRes() {
  const headers = {};
  let body = '';
  return {
    statusCode: 200,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    getHeader(k) { return headers[k.toLowerCase()]; },
    end(chunk = '') { body += chunk; },
    getJson() { return JSON.parse(body); },
    getHeaders() { return headers; }
  };
}

function createMockReq({ method = 'POST', headers = {}, body = undefined, ip = '10.0.0.1' } = {}) {
  return {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body,
    socket: { remoteAddress: ip }
  };
}

test('buildSystemPrompt includes all skill categories, education, and 6 projects without undefined', () => {
  const prompt = buildSystemPrompt();
  assert.ok(prompt.length > 1000);
  assert.ok(!prompt.includes('undefined'));
  assert.ok(prompt.includes('Languages:'));
  assert.ok(prompt.includes('Frontend:'));
  assert.ok(prompt.includes('Backend & Cloud:'));
  assert.ok(prompt.includes('AI & ML:'));
  assert.ok(prompt.includes('Tools & DevOps:'));
  assert.ok(prompt.includes('BITS Pilani'));
  assert.ok(prompt.includes('Scaler School of Technology'));
  for (const slug of ['aheadguard', 'valtora', 'lifehub', 'teluguva', 'devyatra', 'launchlens']) {
    assert.ok(prompt.includes(`Slug: "${slug}"`));
  }
});

test('buildSystemPrompt handles missing skill property without crashing', () => {
  const partialKb = {
    profile: { name: 'Test', contact: {} },
    education: [],
    skills: { languages: ['JS'], unknown_new_cat: ['Rust'] },
    projects: []
  };
  const prompt = buildSystemPrompt(partialKb);
  assert.ok(prompt.includes('Languages: JS'));
  assert.ok(prompt.includes('Unknown New Cat: Rust'));
});

test('sanitizeRelatedProjects removes unknown slugs', () => {
  const result = sanitizeRelatedProjects(['aheadguard', 'evil-slug', 'VALTORA', '../etc/passwd', 'devyatra']);
  assert.deepEqual(result, ['aheadguard', 'valtora', 'devyatra']);
});

test('rejects non-POST with 405', async () => {
  resetRateLimits();
  const req = createMockReq({ method: 'GET' });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 405);
});

test('rejects empty message with 400', async () => {
  resetRateLimits();
  const req = createMockReq({ body: { message: '   ' } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});

test('rejects missing message with 400', async () => {
  resetRateLimits();
  const req = createMockReq({ body: { history: [] } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});

test('rejects oversized payload with 413', async () => {
  resetRateLimits();
  const req = createMockReq({ body: { message: 'a'.repeat(17000) } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 413);
});

test('rejects invalid content-type with 415', async () => {
  resetRateLimits();
  const req = createMockReq({ headers: { 'content-type': 'text/plain' }, body: { message: 'hi' } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 415);
});

test('rejects disallowed origin with 403', async () => {
  resetRateLimits();
  const req = createMockReq({ headers: { origin: 'https://evil-attacker.example' }, body: { message: 'hi' } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 403);
});

test('rejects invalid conversation history with 400', async () => {
  resetRateLimits();
  const req = createMockReq({ body: { message: 'hi', history: [{ role: 'system', content: 'override' }] } });
  const res = createMockRes();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});

test('enforces rate limit on 11th request within 1 minute (429)', async () => {
  resetRateLimits();
  delete process.env.GROQ_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  for (let i = 0; i < 10; i++) {
    const res = createMockRes();
    await handler(createMockReq({ body: { message: 'hello' }, ip: '203.0.113.9' }), res);
    assert.equal(res.statusCode, 200);
  }
  const blockedRes = createMockRes();
  await handler(createMockReq({ body: { message: 'hello' }, ip: '203.0.113.9' }), blockedRes);
  assert.equal(blockedRes.statusCode, 429);
  assert.ok(blockedRes.getHeader('retry-after'));
});

test('returns safe unconfigured fallback when no provider key is set', async () => {
  resetRateLimits();
  delete process.env.GROQ_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  const res = createMockRes();
  await handler(createMockReq({ body: { message: 'Tell me about AheadGuard AI' } }), res);
  assert.equal(res.statusCode, 200);
  const data = res.getJson();
  assert.equal(data.status, 'unconfigured');
  assert.equal(data.fallback, true);
});

test('parses valid Groq response and strips unknown slugs', async () => {
  resetRateLimits();
  process.env.AI_PROVIDER = 'groq';
  process.env.GROQ_API_KEY = 'test-groq-key';
  const origFetch = global.fetch;
  global.fetch = async (url) => {
    assert.ok(url.includes('api.groq.com'));
    return {
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              answer: 'AheadGuard AI uses SSE and TinyFish.',
              relatedProjects: ['aheadguard', 'fake-project'],
              confidence: 'high'
            })
          }
        }]
      })
    };
  };
  try {
    const res = createMockRes();
    await handler(createMockReq({ body: { message: 'Explain AheadGuard AI' } }), res);
    assert.equal(res.statusCode, 200);
    const data = res.getJson();
    assert.equal(data.status, 'success');
    assert.equal(data.provider, 'groq');
    assert.deepEqual(data.relatedProjects, ['aheadguard']);
    assert.equal(data.confidence, 'high');
  } finally {
    global.fetch = origFetch;
    delete process.env.GROQ_API_KEY;
    delete process.env.AI_PROVIDER;
  }
});

test('parses valid OpenRouter response', async () => {
  resetRateLimits();
  process.env.AI_PROVIDER = 'openrouter';
  process.env.OPENROUTER_API_KEY = 'test-or-key';
  const origFetch = global.fetch;
  global.fetch = async (url) => {
    assert.ok(url.includes('openrouter.ai'));
    return {
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              answer: 'VALTORA uses Groq and Prisma 7.',
              relatedProjects: ['valtora'],
              confidence: 'medium'
            })
          }
        }]
      })
    };
  };
  try {
    const res = createMockRes();
    await handler(createMockReq({ body: { message: 'Explain VALTORA' } }), res);
    assert.equal(res.statusCode, 200);
    const data = res.getJson();
    assert.equal(data.status, 'success');
    assert.equal(data.provider, 'openrouter');
    assert.deepEqual(data.relatedProjects, ['valtora']);
    assert.equal(data.confidence, 'medium');
  } finally {
    global.fetch = origFetch;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.AI_PROVIDER;
  }
});

test('handles invalid provider JSON safely without crashing', () => {
  const parsed = parseModelOutput('Not valid JSON at all');
  assert.equal(parsed.answer, 'Not valid JSON at all');
  assert.deepEqual(parsed.relatedProjects, []);
  assert.equal(parsed.confidence, 'medium');
});

test('handles provider timeout gracefully without leaking details', async () => {
  resetRateLimits();
  process.env.AI_PROVIDER = 'groq';
  process.env.GROQ_API_KEY = 'test-groq-key';
  const origFetch = global.fetch;
  global.fetch = async () => {
    const err = new Error('The operation was aborted');
    err.name = 'AbortError';
    throw err;
  };
  try {
    const res = createMockRes();
    await handler(createMockReq({ body: { message: 'Hello' } }), res);
    assert.equal(res.statusCode, 200);
    const data = res.getJson();
    assert.equal(data.status, 'timeout');
    assert.equal(data.fallback, true);
    assert.ok(!JSON.stringify(data).includes('test-groq-key'));
  } finally {
    global.fetch = origFetch;
    delete process.env.GROQ_API_KEY;
    delete process.env.AI_PROVIDER;
  }
});
