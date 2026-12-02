# GOKUL LABS — Repository Engineering Audit

**Workspace:** `C:\Users\gokul\OneDrive\Documents\gokul-labs-premium`

---

## 1. Stale AI Assistant Knowledge Resolved (`terminal.js`, `api/lib/knowledge.js`)
- **Finding:** `terminal.js` still contained an obsolete fallback response claiming `"a bespoke Three.js WebGL spatial installation showcasing a multi-layered Quantum Crystal Core, Fibonacci Neural Point Cloud... mode neural / mode core"`, plus stale `Three.js` / `mode harmonic | core | neural | orbit` strings in `PORTFOLIO_DATA` and `COMMAND_LIST`, and `api/lib/knowledge.js` still listed `"Three.js / WebGL (Custom shaders, 3D scenes, particle physics)"`.
- **Resolution:** Updated `terminal.js` and `api/lib/knowledge.js` to accurately describe the actual production architecture (rope-pulled SVG theatre curtain & boy intro, Canvas 2D warm editorial sky, concave CSS 3D 5-project carousel, `mode read | mode experience`, and optional MediaPipe Hands two-finger scrolling).

---

## 2. Canonical Privacy URL & Sitemap (`privacy.html`, `sitemap.xml`)
- **Finding:** `vercel.json` sets `"cleanUrls": true`, causing `/privacy.html` to return `HTTP 308` → `/privacy`, while `privacy.html` canonical/OG URL and `sitemap.xml` still pointed to `/privacy.html`.
- **Resolution:** Updated `privacy.html` (`<link rel="canonical">` and `<meta property="og:url">`) and `sitemap.xml` (`<loc>`) to `https://gokul-labs.vercel.app/privacy` with actual modification date `2026-12-02`.

---

## 3. Production Exclusion & Git Hygiene (`.vercelignore`, `.gitignore`)
- **`.vercelignore`:** Expanded to exclude `.git/`, `.github/`, `tests/`, `node_modules/`, `scratch/`, `artifacts/`, and internal `*_REPORT.md` / `*_AUDIT.md` / `AUDIT.md` / `DESIGN-NOTES.md` / `DESIGN_SYSTEM.md` from production deployments while preserving `api/`, `assets/`, `data/`, `work/`, `index.html`, `privacy.html`, `404.html`, `sitemap.xml`, `robots.txt`, and `site.webmanifest`.
- **`.gitignore`:** Hardened to exclude `.env`, `.env.*` (`!.env.example`), `node_modules/`, `coverage/`, `.vercel`, `scratch/`, `artifacts/`, OS clutter, and `.tmp`/`.bak`/`.old`.

---

## 4. API Rate Limiting Architecture (`api/lib/rate-limit.js`, `api/assistant.js`)
- **Finding:** In-memory `Map` rate limiting resets across Vercel serverless cold starts and parallel instances.
- **Resolution:** Added `checkRateLimitAsync(req)` supporting optional shared **Vercel KV / Upstash Redis REST** (`KV_REST_API_URL` + `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_*`) via native `fetch()` (`INCR` + `EXPIRE` pipeline, `1500ms` timeout), falling back automatically to the existing per-instance sliding-window `checkRateLimit(req)` when unconfigured — adding zero paid dependencies or breaking changes.

---

## 5. Cinematic Intro Fail-Open & Accessibility (`intro.js`, `intro.css`, `index.html`)
- Verified synchronous `<head>` guard (`html.intro-active` added only when JS runs, `prefers-reduced-motion` is false, and `sessionStorage` flag is unset), `SKIP INTRO →` + `Escape` immediate exit, `8.2s` hard failsafe timer, `aria-hidden` cleanup, and zero permanent scroll-lock risk.
