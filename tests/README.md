# GOKUL LABS — Tracked Test Suite

- `tests/ai/backend.test.mjs`: Node built-in `node:test` suite covering `buildSystemPrompt()`, `sanitizeRelatedProjects()`, request validation, rate limiting, Groq/OpenRouter mocked responses, timeout handling, and unconfigured fallback.
- `tests/ai/terminal-integration.test.mjs`: Node `vm` + `node:test` suite covering `terminal.js` `ask` command, `/api/assistant` payload, allowlisted links, XSS escaping, concurrency guard, fallback, and existing CLI commands.
- `tests/visual/contrast-audit.js`: Headless Chrome CDP WCAG 2.2 AA contrast audit across all 6 routes and the interactive terminal.
- `tests/visual/responsive-audit.js`: Multi-viewport layout & overflow audit (`1440×900` down to `320×700`).
- `tests/e2e/browser-regression.js`: Full browser regression covering routes, images, console errors, Tools popover, 3D crystal, and Terminal `ask`.

## Running Tests
```bash
node --test tests/ai/backend.test.mjs tests/ai/terminal-integration.test.mjs
node tests/visual/contrast-audit.js
node tests/e2e/browser-regression.js
```
