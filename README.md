# GOKUL LABS — Personal Engineering Studio & Portfolio

Personal engineering studio and portfolio for **Gokul Karpurapu** — AI Developer & Product Builder.

Studying Computer Science at **BITS Pilani** (B.Sc. Computer Science) and **Scaler School of Technology** (Computer Science · AI Focus).

**Live Portfolio:** [https://gokul-labs.vercel.app](https://gokul-labs.vercel.app)

---

## Positioning & Philosophy

- **Core Statement:** *"I build intelligent experiences, AI systems and real-world products."*
- **Philosophy:** `BUILD → LEARN → REPEAT`

---

## Selected Work (05 Live Products)

### 1. [AheadGuard AI](https://aheadguard-ai.vercel.app/) — Digital Trust & Recruitment Safety
- **Tagline:** *"Trust, verified before action."*
- **Description:** Pre-action digital safety platform that investigates suspicious links, recruitment offers, recruiter identities, and payment requests using SSRF preflight isolation, Zod claim extraction, read-only TinyFish SSE inspection, and a deterministic 4-tier risk policy.
- **Live App:** [https://aheadguard-ai.vercel.app/](https://aheadguard-ai.vercel.app/)
- **Repository:** [https://github.com/gokul1599/AheadGuard-Ai](https://github.com/gokul1599/AheadGuard-Ai)
- **Case Study:** [`/work/aheadguard/`](work/aheadguard/index.html)
- **Tech Stack:** Next.js 15, React 19, TypeScript, Neon PostgreSQL, TinyFish Browser, Server-Sent Events, Chrome Extension MV3, Zod

### 2. [VALTORA](https://valtora-swart.vercel.app/) — AI Co-Founder & Venture Strategy
- **Tagline:** *"Turn an idea into a company."*
- **Description:** Analytical AI co-founder transforming raw startup ideas into structured 12-module venture blueprints covering validation, market sizing, architecture, and 90-day execution roadmaps.
- **Live App:** [https://valtora-swart.vercel.app/](https://valtora-swart.vercel.app/)
- **Repository:** [https://github.com/gokul1599/valtora](https://github.com/gokul1599/valtora)
- **Case Study:** [`/work/valtora/`](work/valtora/index.html)
- **Tech Stack:** Next.js 16, React 19, Prisma 7, TypeScript, Tailwind CSS, Groq AI, Three.js, Vercel

### 3. [LifeHub](https://lifehub-sage.vercel.app/) — Personal Operating System
- **Tagline:** *"Your life. One intelligent space."*
- **Description:** Unified personal productivity operating system consolidating habits, focus timers, tasks, and daily planning into one calm workspace.
- **Live App:** [https://lifehub-sage.vercel.app/](https://lifehub-sage.vercel.app/)
- **Repository:** [https://github.com/gokul1599/lifehub](https://github.com/gokul1599/lifehub)
- **Case Study:** [`/work/lifehub/`](work/lifehub/index.html)
- **Tech Stack:** React 19, Vite, TypeScript, Appwrite, Tailwind CSS, Vercel

### 4. [Teluguva](https://teluguva.vercel.app/) — Bilingual Accessibility & OCR Platform
- **Tagline:** *"English in. Telugu out. Understanding made simple."*
- **Description:** Bilingual English-to-Telugu translation, document OCR, and natural voice playback designed for parents and Telugu families.
- **Live App:** [https://teluguva.vercel.app/](https://teluguva.vercel.app/)
- **Repository:** [https://github.com/gokul1599/teluguva](https://github.com/gokul1599/teluguva)
- **Case Study:** [`/work/teluguva/`](work/teluguva/index.html)
- **Tech Stack:** Next.js, TypeScript, Tesseract.js OCR, Groq AI, Web Speech API, Tailwind CSS

### 5. [DevYatra / Templeora](https://templeora.vercel.app/) — Sacred Heritage & Geospatial Atlas
- **Tagline:** *"India's sacred heritage and geography, mapped with provenance."*
- **Description:** Interactive geospatial atlas mapping Indian temples across 36 states and union territories with provenance classification and pilgrimage route planning.
- **Live App:** [https://templeora.vercel.app/](https://templeora.vercel.app/)
- **Repository:** [https://github.com/gokul1599/DEVYATRA](https://github.com/gokul1599/DEVYATRA)
- **Case Study:** [`/work/devyatra/`](work/devyatra/index.html)
- **Tech Stack:** Next.js 16, React 19, TypeScript, MapLibre GL, Prisma ORM, Neon PostgreSQL, Groq AI, Tailwind CSS

### 6. [LaunchLens](https://launchlens-web.vercel.app/) — Website Quality Intelligence Platform
- **Tagline:** *"Don't just launch your website. Know it's ready."*
- **Description:** Open-source website quality intelligence platform scanning websites across performance, accessibility, SEO, broken links, mobile responsiveness, and security configuration, converting raw technical signals into evidence-backed findings.
- **Live App:** [https://launchlens-web.vercel.app/](https://launchlens-web.vercel.app/)
- **Repository:** [https://github.com/gokul1599/launchlens](https://github.com/gokul1599/launchlens)
- **Case Study:** [`/work/launchlens/`](work/launchlens/index.html)
- **Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Playwright, Lighthouse, axe-core, Neon PostgreSQL, Drizzle ORM, Zod, PDFKit, Groq API, Vercel Sandbox

---

## Studio Architecture & Platform Features

- **Warm Editorial Design System:** `#F3F3F1` stone paper canvas, `#111111` ink, `Instrument Serif` + `DM Sans` + `DM Mono`, and a warm sage-to-champagne (`#D6DED3` → `#EED9BF`) Canvas 2D hero backdrop.
- **Automatic 6-Project Perspective Carousel:** Auto-rotates through all six projects (`1.5s` initial delay, `5s` interval) with Play/Pause toggle, hover/focus/drag/touch pause, keyboard arrows, and horizontal scroll-snap on mobile.
- **Experience / Read Mode:** Toggles between full animated visual mode and a calm, low-motion Read Mode that pauses canvas animations and autoplay.
- **Developer Terminal & Grounded AI Assistant (`ask <question>`):** Connects to `POST /api/assistant` (Vercel Serverless Function supporting OpenRouter and Groq) with a built-in local knowledge fallback (`handleGroundedQuery`), bounded conversation history, rate limiting, and XSS-safe rendering.
- **Command Palette (`Cmd+K` / `Ctrl+K`) & Recruiter 30s Scan:** Fast keyboard navigation and executive summary modal.

---

## Automated Verification

```bash
node --test tests/ai/backend.test.mjs tests/ai/terminal-integration.test.mjs
node tests/visual/contrast-audit.js
node tests/visual/responsive-audit.js
node tests/e2e/browser-regression.js
```

---

## Contact & Links

- **Email:** [gokulkarpurapu@gmail.com](mailto:gokulkarpurapu@gmail.com)
- **GitHub:** [github.com/gokul1599](https://github.com/gokul1599)
- **LinkedIn:** [linkedin.com/in/gokul-karpurapu](https://www.linkedin.com/in/gokul-karpurapu-8b234141b/)
- **X (Twitter):** [x.com/gokul_k_12](https://x.com/gokul_k_12)
- **Interactive Résumé:** [gokul-labs.vercel.app/assets/resume/resume.html](https://gokul-labs.vercel.app/assets/resume/resume.html)
- **ATS PDF Résumé:** [gokul-labs.vercel.app/assets/resume/Gokul_Karpurapu_Resume_ATS.pdf](https://gokul-labs.vercel.app/assets/resume/Gokul_Karpurapu_Resume_ATS.pdf)

---

## License

Licensed under the [MIT License](LICENSE).
