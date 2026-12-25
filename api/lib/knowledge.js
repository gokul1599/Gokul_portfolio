/**
 * GOKUL LABS — Canonical Portfolio Knowledge Base
 * Single source of truth for the Portfolio Assistant.
 * Grounded in verified engineering facts, real codebases, and academic credentials.
 * Zero fabricated metrics, zero hallucinations.
 */

const KNOWLEDGE_BASE = {
  profile: {
    name: "Gokul Karpurapu",
    role: "AI Developer · Product Builder",
    positioning: "Computer science undergraduate and software engineer building intelligent experiences, digital trust architectures, and production full-stack systems.",
    tagline: "I build intelligent experiences.",
    philosophy: "BUILD → LEARN → REPEAT",
    narrative: "IDEA → INTELLIGENCE → CODE → PRODUCT",
    availability: "Available for AI Engineering, Full-Stack Software Engineering, and Product Builder internships & technical roles.",
    contact: {
      email: "gokulkarpurapu@gmail.com",
      github: "https://github.com/gokul1599",
      linkedin: "https://www.linkedin.com/in/gokul-karpurapu-8b234141b/",
      twitter: "https://x.com/gokul_k_12",
      portfolio: "https://gokul-labs.vercel.app/"
    }
  },

  education: [
    {
      institution: "BITS Pilani",
      degree: "B.Sc. in Computer Science",
      status: "In Progress",
      focus: "Foundational computer science, distributed systems, algorithms, discrete mathematics, and computation theory."
    },
    {
      institution: "Scaler School of Technology",
      degree: "Computer Science with AI focus",
      status: "In Progress",
      focus: "Production software architecture, applied machine learning, LLM systems, full-stack web applications, and agile engineering."
    }
  ],

  skills: {
    languages: ["TypeScript", "JavaScript (ES2024)", "Python", "SQL", "HTML5", "CSS3"],
    frontend: [
      "Next.js 16 / 15 (App Router, Server Actions, Turbopack)",
      "React 19 / 18 (Hooks, Suspense, Concurrent Mode)",
      "Tailwind CSS v4",
      "Canvas 2D, SVG Motion Choreography & CSS 3D Perspective",
      "Web Audio API (Procedural synthesis, zero-bandwidth haptics)",
      "Zustand 5 (Atomic decoupled state)",
      "MapLibre GL (Geospatial vector mapping)",
      "WCAG 2.2 AA Accessibility"
    ],
    backend: [
      "Node.js",
      "PostgreSQL (Neon Serverless with scale-to-zero)",
      "Prisma 7 ORM (Type-safe migrations, relations)",
      "Server-Sent Events (SSE) for real-time investigation streaming",
      "REST API design & contract testing",
      "SSRF Defense & loopback network isolation"
    ],
    ai_and_ml: [
      "Structured claim extraction (12 categorized schemas via Zod)",
      "Prompt engineering (defensibility stress-tests, counter-factual challenge stages)",
      "Groq API integration (Llama 3.3, low-latency inference)",
      "Multimodal OCR (In-browser Tesseract.js worker threads)",
      "Browser Speech Synthesis (Web Speech API with playback pacing)",
      "TinyFish read-only remote browser automation"
    ],
    tools_and_devops: [
      "Git / GitHub (CI/CD workflows)",
      "Vercel Edge & Serverless Functions",
      "Chrome Extensions (Manifest V3 architecture)",
      "Vitest & automated headless browser regression suites",
      "Vite 6"
    ]
  },

  projects: [
    {
      id: "aheadguard",
      name: "AheadGuard AI",
      number: "01",
      subtitle: "Evidence-First Digital Trust & Recruitment Safety Platform",
      category: "AI · Digital Trust · Cybersecurity · Full Stack",
      tagline: "Trust, verified before action.",
      year: "2026",
      liveUrl: "https://aheadguard-ai.vercel.app/",
      githubUrl: "https://github.com/gokul1599/AheadGuard-Ai",
      caseStudyPath: "work/aheadguard/index.html",
      summary: "A pre-action digital safety platform that investigates suspicious links, recruitment offers, recruiter identities, job vacancies, and payment requests before users take potentially harmful actions.",
      problem: "Deceptive recruitment operations combine lookalike domains spoofing corporate ATS portals with high-pressure payment demands over Telegram or UPI, evading static URL blocklists and deceiving job seekers before standard tools detect malicious domains.",
      architecture: [
        "Input normalization: sanitizes URLs, offer messages, recruiter handles, and payment prompts.",
        "Security preflight: strict SSRF defense, RFC 1918 private IP and 127.0.0.1 loopback isolation, cloud metadata blocking.",
        "Structured claim extraction: parses 12 structured categories (employer, role, identity, duration, stipend, UPI).",
        "TinyFish read-only browser: automated sandboxed remote browser navigation streaming DOM insights via Server-Sent Events (SSE).",
        "Multi-source verification: strictly validates domain boundaries, ATS tenant endpoints, and active requisition IDs.",
        "Evidence ledger & TrustGraph: separates observed facts from model inferences; maps cross-channel relationships.",
        "Deterministic 4-tier risk policy: evaluates HIGH RISK, SUSPICIOUS, UNKNOWN, and LOW OBSERVED RISK with Action Preview consequence modeling."
      ],
      engineeringDecisions: [
        "Deterministic risk policies over pure LLM scoring: safety decisions cannot rely on unconstrained probabilistic LLM outputs. Critical signals (upfront fees, loopback targets, domain mismatches) use hard rules.",
        "Read-only sandboxed browser automation (TinyFish): investigates portals live while treating all external page DOM as untrusted input.",
        "Server-Sent Events (SSE): provides real-time streaming updates during multi-stage investigation without polling overhead.",
        "Strict SSRF defense: validates protocols, resolves DNS targets, and blocks all loopback and private cloud IP ranges."
      ],
      stack: ["Next.js 15", "React 19", "TypeScript", "Neon PostgreSQL", "TinyFish Browser", "Server-Sent Events", "Chrome Extension MV3", "Zod", "Vitest", "Tailwind CSS", "Vercel"]
    },
    {
      id: "valtora",
      name: "VALTORA",
      number: "02",
      subtitle: "AI Product Intelligence & Venture Validation Platform",
      category: "AI · Product Strategy · Full Stack",
      tagline: "Turn an idea into a company.",
      year: "2026",
      liveUrl: "https://valtora-swart.vercel.app/",
      githubUrl: "https://github.com/gokul1599/valtora",
      caseStudyPath: "work/valtora/index.html",
      summary: "An analytical AI co-founder that helps founders transition from ambiguous ideas into structured, defensible venture strategy blueprints with phased execution roadmaps.",
      problem: "First-time founders frequently struggle with unstructured brainstorming, premature scaling, and lack of objective stress-testing before writing code, wasting months on unvalidated hypotheses.",
      architecture: [
        "Guided 5-stage pipeline: Idea, Understanding, Challenge, Roadmap, Action.",
        "Low-latency inference on Groq for market sizing (TAM/SAM) and moat defensibility mapping.",
        "Prisma 7 ORM with structured persistence for venture blueprints.",
        "Zod schema validation ensuring blueprints conform to typed structures before rendering."
      ],
      engineeringDecisions: [
        "Deliberate 'Challenge Stage' prompt engineering: uses counter-factual reasoning and unit economics constraints rather than shallow agreement.",
        "Prisma 7 + Next.js App Router: unified type safety from database models to client state.",
        "Groq AI Llama 3 inference: delivers responsive, iterative blueprint synthesis without long waiting delays."
      ],
      stack: ["Next.js 16", "React 19", "Prisma 7", "TypeScript", "Tailwind CSS", "Groq AI", "Zod", "Vercel"]
    },
    {
      id: "lifehub",
      name: "LifeHub",
      number: "03",
      subtitle: "Personal Productivity + Life Management Platform",
      category: "Productivity · Web System · UX Craft",
      tagline: "Your life. One intelligent space.",
      year: "2026",
      liveUrl: "https://lifehub-sage.vercel.app/",
      githubUrl: "https://github.com/gokul1599/lifehub",
      caseStudyPath: "work/lifehub/index.html",
      summary: "A unified personal productivity workspace bringing schedules, agenda timelines, expense logs, habits, and task automation into one responsive dashboard.",
      problem: "Personal organization is chronically fragmented across disconnected calendar apps, standalone to-do lists, manual expense notes, and browser bookmarks, creating daily cognitive clutter.",
      architecture: [
        "Single-pane responsive dashboard with live clock, daily agenda timeline, and expense ledger.",
        "Decoupled state management via Zustand 5 avoiding root tree re-rendering thrashing.",
        "Offline-first IndexedDB / LocalStorage persistence ensuring uninterrupted access during network drops.",
        "HTML5 Web Audio chime notifications and Open-Meteo local weather integration."
      ],
      engineeringDecisions: [
        "React 19 + Vite over heavy SSR frameworks: instant client hydration and zero tab-switch latency.",
        "Zustand 5 atomic state selectors: leaf components re-render independently on state mutations.",
        "Offline-first architecture: guarantees zero data loss on spotty connections."
      ],
      stack: ["React 19", "TypeScript", "Tailwind CSS v4", "Zustand 5", "Vite", "React Router DOM 7", "Vercel"]
    },
    {
      id: "teluguva",
      name: "Teluguva",
      number: "04",
      subtitle: "Telugu-First Digital Platform & Linguistic Accessibility Bridge",
      category: "AI · Accessibility · Language Experience",
      tagline: "English in. Telugu out. Understanding made simple.",
      year: "2026",
      liveUrl: "https://teluguva.vercel.app",
      githubUrl: "https://github.com/gokul1599/teluguva",
      caseStudyPath: "work/teluguva/index.html",
      summary: "An intelligent bilingual accessibility platform that converts English documents, circulars, bills, and notices into natural conversational Telugu with instant voice narration.",
      problem: "Official government circulars, doctor prescriptions, utility bills, and school circulars arrive in dense English, creating severe comprehension barriers for native Telugu speakers and elderly family members.",
      architecture: [
        "Multimodal input: accepts typed text, document upload, and camera snapshots.",
        "Client-side OCR via in-browser Tesseract.js worker threads protecting personal document privacy.",
        "Contextual 'Simple Telugu' translation substituting formal Sanskritized jargon with spoken colloquial dialect.",
        "Native Web Speech API playback with 0.75× slow-speed control and tiered scalable typography (A, A+, A++)."
      ],
      engineeringDecisions: [
        "In-browser Tesseract.js OCR over cloud vision APIs: keeps sensitive medical and utility bills on-device.",
        "Spoken conversational Telugu over literal dictionary translation: translates official terms into words elderly citizens actually use.",
        "Accessible touch-target design: 44px+ buttons, high-contrast comparative cards, and customized reading speeds."
      ],
      stack: ["Next.js 16 (App Router)", "React 19", "TypeScript", "Tesseract.js OCR", "Web Speech API", "Tailwind CSS v4", "Vercel"]
    },
    {
      id: "devyatra",
      name: "DevYatra / Templeora",
      number: "05",
      subtitle: "Sacred Heritage & Geospatial Atlas",
      category: "Geospatial · Sacred Heritage · India Atlas",
      tagline: "India's sacred heritage and geography, mapped with verified provenance.",
      year: "2026",
      liveUrl: "https://templeora.vercel.app/",
      githubUrl: "https://github.com/gokul1599/DEVYATRA",
      caseStudyPath: "work/devyatra/index.html",
      summary: "An interactive geospatial platform cataloging India's sacred destinations, temples, UNESCO heritage monuments, caves, and trails across all 36 states and union territories, with provenance verification and pilgrimage routing.",
      problem: "Indian temple and heritage data is fragmented across regional languages, informal tourism blogs, and outdated gazettes with conflicting coordinates and timings.",
      architecture: [
        "Geospatial database in Neon PostgreSQL spanning thousands of sacred sanctuaries across 36 states/UTs.",
        "MapLibre GL vector tile cartography with interactive coordinate clustering and custom cinematic styling.",
        "Multi-tier provenance classifying GOVERNMENT_SOURCE, VERIFIED_OFFICIAL, TRUSTED_SOURCE, and UNVERIFIED.",
        "Context-scoped pilgrimage route planner generating optimized daily schedules from grounded records without hallucinated timings."
      ],
      engineeringDecisions: [
        "MapLibre GL open-source cartography: high frame-rate vector rendering with zero vendor lock-in.",
        "Neon Serverless PostgreSQL: relational integrity for hierarchical geographic taxonomy with scale-to-zero compute.",
        "Context-grounded route planning: schedules only use verified Darshan windows and logistics from the database."
      ],
      stack: ["Next.js 16 (App Router)", "React 19", "Tailwind CSS v4", "MapLibre GL", "Neon PostgreSQL", "Prisma ORM", "Groq AI", "Vercel"]
    },
    {
      id: "launchlens",
      name: "LaunchLens",
      number: "06",
      subtitle: "Website Quality Intelligence Platform",
      category: "Developer Tools · Web Quality · AI-Assisted Engineering",
      tagline: "Don't just launch your website. Know it's ready.",
      year: "2026",
      liveUrl: "https://launchlens-web.vercel.app/",
      githubUrl: "https://github.com/gokul1599/launchlens",
      caseStudyPath: "work/launchlens/index.html",
      summary: "An open-source website quality intelligence platform that scans websites across six critical dimensions—performance, accessibility, SEO, broken links, mobile responsiveness, and security configuration—converting raw signals into evidence-backed findings and copyable fixes.",
      problem: "Website launch checks are fragmented across disconnected tools that produce raw metrics without clear visitor impact, prioritization, or actionable remediation.",
      architecture: [
        "Input normalization and Zod schema validation paired with SSRF security preflight (blocking private/loopback IPs and re-validating redirect hops).",
        "Next.js 15 web application orchestrating isolated scans via Vercel Sandbox alongside a dedicated @launchlens/worker execution architecture.",
        "Browser scanning via Playwright, Lighthouse (LCP, CLS, TBT, FCP, Speed Index), and axe-core (WCAG 2.1/2.2 AA).",
        "Six deterministic audit engines with deterministic scoring, optional Groq API executive summary with deterministic fallback, and JSON/HTML/PDF (PDFKit) reports.",
        "Hosted/local CLI and standalone Node.js 24 GitHub Action (v1.1.2 / rolling v1) with base-vs-preview comparison and quality gates."
      ],
      engineeringDecisions: [
        "Playwright + Lighthouse + axe-core: real browser-rendered inspection, standardized lab performance metrics, and automated accessibility checks (explicitly complementing manual testing).",
        "Deterministic scoring: reproducible rule-based scores rather than letting an unconstrained LLM invent audit scores.",
        "Neon PostgreSQL + Drizzle ORM: structured persistence for scan jobs, findings, and bounded cleanup.",
        "Production UUID-array bug fix: replaced Drizzle raw SQL ANY() UUID-array query with parameterized inArray(scanJobs.id, ids), verified by 5 regression tests, 254/254 full suite tests, protected GitHub checks, and post-deploy HTTP 200 cleanup smoke test."
      ],
      stack: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS v4", "Playwright", "Lighthouse", "axe-core", "Neon PostgreSQL", "Drizzle ORM", "Zod", "PDFKit", "Groq API", "Vercel Sandbox", "GitHub Actions"]
    }
  ]
};

// Export for Node.js backend
if (typeof module !== "undefined" && module.exports) {
  module.exports = { KNOWLEDGE_BASE };
}
