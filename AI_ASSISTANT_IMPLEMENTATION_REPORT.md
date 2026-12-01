# AI ASSISTANT IMPLEMENTATION REPORT — GOKUL LABS

**Endpoint**: `POST /api/assistant` (`api/assistant.js`)  
**Providers Supported**: Groq (primary) · OpenRouter (secondary)  
**Frontend Integration**: `terminal.js` (`ask <query>` & `forget`)

---

## 1. Original Issue & Root Cause

1. **Knowledge-Base Property Mismatch (`api/lib/providers.js` vs `api/lib/knowledge.js`)**:
   - `KNOWLEDGE_BASE.skills` in `api/lib/knowledge.js` defines `languages`, `frontend`, `backend`, `ai_and_ml`, and `tools_and_devops`.
   - `buildSystemPrompt()` in `api/lib/providers.js` previously accessed `KNOWLEDGE_BASE.skills.aiAndSystems.join(', ')`, throwing `TypeError: Cannot read properties of undefined (reading 'join')` before any AI provider call could execute, and omitting `tools_and_devops`.
2. **Terminal Disconnected from Backend (`terminal.js`)**:
   - `terminal.js` `case 'ask'` called only the synchronous local `handleGroundedQuery(args)` resolver and never sent requests to `/api/assistant`.
3. **Minor Validation & Error Redaction Gaps**:
   - `validateAssistantRequest()` did not explicitly reject JSON arrays (`[]`), and `api/assistant.js` previously forwarded raw upstream provider error snippets in the fallback `error` field.

---

## 2. Backend Fixes & Architecture

- **Dynamic Schema-Resilient `buildSystemPrompt()` (`api/lib/providers.js`)**:
  - Added `SKILL_CATEGORY_LABELS` (`languages`, `frontend`, `backend`, `ai_and_ml`, `tools_and_devops`) and `formatSkillLabel()` to iterate `Object.entries(kb.skills)` safely, guarding `Array.isArray(...)` on skills, education, and projects.
- **Provider Configuration (`api/lib/providers.js`)**:
  - Preserved `AI_PROVIDER`, `GROQ_API_KEY`, `GROQ_MODEL` (default `llama-3.3-70b-versatile`), `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (default `meta-llama/llama-3.3-70b-instruct`), and 8-second `AbortController` timeout.
  - Returns `{ status: 'unconfigured', fallback: true }` when no provider key is set.
- **Security & Output Validation (`api/assistant.js`, `api/lib/validation.js`)**:
  - Enforces `POST` only (405), `Content-Type: application/json` (415), allowed origins (403), max 16KB body (413), non-array JSON object with 1–1000 char `message`, and max 8-item `history` with `user`/`assistant` roles (400).
  - Model JSON output is treated as untrusted: `parseModelOutput()` requires a plain object with a non-empty `answer` string, filters `relatedProjects` strictly against `['aheadguard', 'valtora', 'lifehub', 'teluguva', 'devyatra']`, and validates `confidence` against `['high', 'medium', 'low']`.
  - Upstream HTTP errors are sanitized (`'AI provider temporarily unavailable. Local fallback active.'`) with zero credentials or stack traces exposed.

---

## 3. Terminal Integration & Fallback (`terminal.js`)

- **`ask <query>` (`handleAskCommand`)**:
  - Displays `[AI ASSISTANT] Thinking...` immediately while keeping the terminal responsive.
  - Prevents duplicate concurrent requests via `isAiPending`.
  - Sends `POST /api/assistant` with `{ message, history }` (bounded to 8 turns / 1000 chars per message, in-memory only — no unbounded `localStorage` growth) and a `9500ms` `AbortController` timeout.
  - Escapes AI output via `escapeHtml()` before rendering (`innerHTML` never receives unescaped AI text) and maps approved `relatedProjects` slugs strictly via `APPROVED_PROJECT_MAP` to local `work/<slug>/index.html` routes.
  - Displays `Confidence` and `Provider` only when validated from a `status === 'success'` response.
- **Local Fallback (`handleGroundedQuery`)**:
  - Retained intact; automatically invoked on network error, timeout, HTTP error, rate limit (429), `unconfigured`, `fallback: true`, or invalid JSON, tagged with `[Local Knowledge Engine]`.
- **`forget` Command**:
  - Added `forget` to `COMMAND_LIST` and `executeCommand()` to clear `aiHistory`.

---

## 4. Known Limitations

1. **In-Memory Rate Limiter (`api/lib/rate-limit.js`)**:
   - The 10 req/min sliding window uses an in-memory `Map` per serverless instance. It does **not** provide globally shared rate limiting across concurrent or cold-started Vercel serverless instances; a distributed store (e.g., Upstash Redis) would be required for cross-instance enforcement.
2. **Live External LLM Calls**:
   - No real `GROQ_API_KEY` or `OPENROUTER_API_KEY` was configured in this local workspace; live external provider calls were not executed here and remain `BLOCKED` pending deployment environment variables, while Groq/OpenRouter request/response/timeout behavior was verified with mocked `fetch` tests.
