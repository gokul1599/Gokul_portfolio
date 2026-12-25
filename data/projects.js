/**
 * GOKUL LABS — Project Registry & Case Study Architecture v10.0
 * Verified product data for Gokul Karpurapu's portfolio.
 * 
 * Strict Content Rule:
 *  - 100% genuine information from verified builds.
 *  - Zero fabricated metrics, fake users, or invented repositories.
 *  - Five core products: AHEADGUARD AI, VALTORA, LIFEHUB, TELUGUVA, DEVYATRA.
 *  - Structured WHAT / WHY / HOW / ARCHITECTURE / DECISIONS / AI FLOW / CHALLENGES schema.
 */

const PROJECTS = [
  {
    id: "aheadguard",
    number: "01",
    name: "AHEADGUARD AI",
    subtitle: "EVIDENCE-FIRST DIGITAL TRUST & RECRUITMENT SAFETY PLATFORM",
    category: "AI · DIGITAL TRUST · CYBERSECURITY · FULL STACK",
    year: "2026",
    tagline: "Trust, verified before action.",
    description: "A pre-action digital safety platform that investigates suspicious links, recruitment offers, recruiter identities, job vacancies, and payment requests before users take potentially harmful actions.",
    liveUrl: "https://aheadguard-ai.vercel.app/",
    githubUrl: "https://github.com/gokul1599/AheadGuard-Ai",
    caseStudyPath: "work/aheadguard/index.html",
    accentColor: "#a3e635",
    technologies: ["Next.js 15", "React 19", "TypeScript", "Neon PostgreSQL", "TinyFish Browser", "Server-Sent Events", "Chrome Extension MV3", "Zod", "Vitest", "Vercel"],
    transformation: {
      from: "SUSPICIOUS OFFER",
      core: "EVIDENCE INVESTIGATION",
      to: "VERIFIED SAFETY"
    },
    workflow: ["CLAIM EXTRACTION", "SECURITY PREFLIGHT", "TINYFISH RESEARCH", "CLAIM VERIFICATION", "EVIDENCE LEDGER", "RISK ENGINE", "ACTION PREVIEW"],
    architecture: [
      { step: "INPUT NORMALIZATION", role: "Parses and sanitizes URLs, offer messages, recruiter handles, job descriptions, and payment prompts" },
      { step: "SECURITY PREFLIGHT", role: "Strict SSRF defense, private network / localhost loopback blocking, payload size bounds & protocol validation" },
      { step: "STRUCTURED CLAIM EXTRACTION", role: "Extracts employer, role, recruiter identity, stipend, UPI & selection claims across 12 structured categories" },
      { step: "TINYFISH READ-ONLY BROWSER", role: "Automated remote browser investigation streaming live DOM research via Server-Sent Events without executing unsafe actions" },
      { step: "MULTI-SOURCE VERIFICATION", role: "Enforces strict domain boundaries, ATS tenant alignment, job requisition matching & corporate policy conflict checks" },
      { step: "EVIDENCE LEDGER & TRUSTGRAPH", role: "Separates observed facts from model inferences; maps cross-channel relationships between phones, emails, domains, and UPI IDs" },
      { step: "DETERMINISTIC 4-TIER RISK ENGINE", role: "Evaluates HIGH RISK, SUSPICIOUS, UNKNOWN, and LOW OBSERVED RISK with Action Preview consequence modeling" }
    ],
    engineeringDecisions: [
      {
        topic: "Why Deterministic Risk Policies over Pure LLM Scoring?",
        rationale: "Safety decisions cannot rely on unconstrained probabilistic LLM output. AheadGuard uses hard deterministic rules for critical signals (e.g. upfront recruitment fees, private IP targets, domain mismatches) while using AI strictly for structured claim extraction."
      },
      {
        topic: "Why Read-Only TinyFish Browser Automation?",
        rationale: "Investigating potentially malicious recruitment portals requires live web inspection. TinyFish provides sandboxed remote browser navigation that streams DOM insights via SSE while treating all external page content as untrusted input."
      },
      {
        topic: "Why Server-Sent Events (SSE) for Real-Time Telemetry?",
        rationale: "Multi-stage investigations take several seconds across claim parsing, remote browsing, and cross-referencing. SSE provides a single lightweight HTTP stream that updates users step-by-step without polling overhead."
      },
      {
        topic: "Why Strict SSRF Preflight & Private IP Isolation?",
        rationale: "Allowing users to input arbitrary URLs to be investigated creates severe SSRF risks. AheadGuard validates protocols, resolves DNS targets, and blocks all RFC 1918 private ranges, 127.0.0.1 loopbacks, and cloud metadata endpoints before fetching."
      }
    ],
    challenges: {
      problem: "Deceptive recruitment operations combine lookalike domains spoofing corporate ATS portals with high-pressure payment demands over Telegram or UPI, evading static URL blocklists.",
      solution: "Engineered a multi-phase verification pipeline that decouples claimed identity from domain provenance, checks ATS tenant endpoints, and evaluates upfront registration fees as immediate high-risk triggers.",
      lesson: "In digital trust architecture, strictly separating directly observed facts from model interpretations is essential — confidence without demonstrable evidence creates dangerous false assurance."
    },
    caseStudy: {
      what: "AheadGuard AI is an evidence-first digital trust and recruitment safety platform that investigates suspicious links, job offers, recruiter identities, and payment demands before users act.",
      why: "Sophisticated recruitment fraud increasingly uses lookalike corporate career portals, stolen recruiter personas, and upfront processing fees across Telegram and WhatsApp, deceiving job seekers before standard security tools detect malicious domains.",
      how: "Constructed an end-to-end verification engine combining structured claim extraction across 12 categories, sandboxed read-only browser research via TinyFish, multi-source provenance verification, an immutable evidence ledger, and a deterministic four-tier risk policy.",
      intelligence: "Deterministic risk evaluation classifying HIGH RISK, SUSPICIOUS, UNKNOWN, and LOW OBSERVED RISK without hallucinations, paired with TrustGraph entity relationship correlation and Action Preview consequence analysis.",
      engineering: "Built on Next.js 15 App Router and React 19; Neon Serverless PostgreSQL for persistence; Server-Sent Events for real-time investigation streaming; Chrome Extension MV3 with local evidence caching; strict SSRF loopback defense and safe error redaction.",
      stack: "Next.js 15, React 19, TypeScript, Neon Serverless PostgreSQL, TinyFish Browser, Server-Sent Events, Chrome Extension MV3, Zod, Vitest, Tailwind CSS, Vercel.",
      experience: "A focused, dark-mode digital trust cockpit featuring live URL/text intake, real-time investigation progress streaming, four-tier risk badge with clear rationale, evidence ledger contrasting observed facts with model interpretation, TrustGraph entity map, and Action Preview consequence breakdown."
    }
  },
  {
    id: "valtora",
    number: "02",
    name: "VALTORA",
    subtitle: "AI PRODUCT INTELLIGENCE PLATFORM",
    category: "AI · PRODUCT STRATEGY · FULL STACK",
    year: "2026",
    tagline: "Turn an idea into a company.",
    description: "An analytical AI co-founder application that transforms raw startup ideas into structured venture validation, defensibility analysis, technology architecture blueprints, and phased execution roadmaps.",
    liveUrl: "https://valtora-swart.vercel.app/",
    githubUrl: "https://github.com/gokul1599/valtora",
    caseStudyPath: "work/valtora/index.html",
    accentColor: "#38bdf8",
    technologies: ["Next.js 16", "React 19", "Prisma 7", "TypeScript", "Tailwind CSS", "Groq AI", "Zod", "Vercel"],
    transformation: {
      from: "IDEA",
      core: "INTELLIGENCE",
      to: "COMPANY"
    },
    workflow: ["IDEA", "UNDERSTANDING", "CHALLENGE", "ROADMAP", "ACTION"],
    architecture: [
      { step: "USER INPUT", role: "Early startup thesis & problem formulation" },
      { step: "NEXT.JS CLIENT", role: "Interactive state engine with challenge workflows & structured input forms" },
      { step: "PRISMA ORM & DB", role: "Type-safe database layer with structured persistence for venture blueprints" },
      { step: "GROQ LLM ENGINE", role: "Low-latency inference for market sizing, moat analysis & risk evaluation" },
      { step: "ZOD VALIDATION", role: "Strict schema enforcement preventing malformed blueprints and prompt leaks" },
      { step: "VENTURE BLUEPRINT", role: "Actionable 90-day milestone roadmap & target customer profile" }
    ],
    engineeringDecisions: [
      {
        topic: "Why Groq with Llama 3 / Mixtral?",
        rationale: "Early-stage venture ideation requires fast iteration. Optimized inference around Groq provides responsive interactive blueprint generation without long waiting periods."
      },
      {
        topic: "Why Prisma 7 & Next.js Full Stack?",
        rationale: "Next.js App Router combined with Prisma ORM provides end-to-end type safety, unified API routes for Groq streaming, and clean relational data modeling for venture workspaces."
      },
      {
        topic: "Why Zod for Schema Validation?",
        rationale: "Unstructured LLM outputs frequently break frontend state. Strict Zod parsing ensures the venture blueprint (TAM, SAM, ICP, milestones) conforms to exact typed structures before rendering."
      },
      {
        topic: "How Prompt Injection & Adversarial Inputs are Handled?",
        rationale: "Structured boundary wrappers and explicit system rules isolate user idea strings from system instructions, ensuring the model acts objectively as a rigorous critic rather than a blind sycophant."
      }
    ],
    challenges: {
      problem: "Initial LLM responses were overly agreeable, validating fundamentally flawed startup ideas with generic praise and shallow feedback.",
      solution: "Engineered a deliberate 'Challenge Stage' in the prompt pipeline with explicit counter-factual reasoning, defensibility stress-tests, and unit economics constraints.",
      lesson: "In product intelligence tools, critical constructive pushback provides significantly greater value to a founder than polite automated confirmation."
    },
    caseStudy: {
      what: "VALTORA is an analytical AI co-founder that helps founders transition from ambiguous ideas into structured, defensible venture strategy blueprints with phased execution milestones.",
      why: "First-time founders frequently struggle with unstructured brainstorming, premature scaling, and lack of objective stress-testing before writing code, wasting months on unvalidated hypotheses.",
      how: "Created a guided 5-stage analytical pipeline (Idea, Understanding, Challenge, Roadmap, Action) that prompts founders through structured discovery, market sizing, and distribution modeling.",
      intelligence: "Employs disciplined LLM prompting pipelines to analyze problem-solution fit, model addressable market scopes (TAM/SAM), map competitive differentiation vectors, and challenge weak assumptions.",
      engineering: "Engineered with Next.js 16 and React 19 for predictable state transitions, Prisma 7 for structured persistence, high-contrast dark aesthetic with Tailwind CSS, and optimized edge streaming response handling on Vercel.",
      stack: "Next.js 16, React 19, Prisma 7, TypeScript, Tailwind CSS, Groq API, Zod Validation, jose, Vercel Edge Hosting.",
      experience: "A focused, dark-mode terminal canvas with interactive pipeline progress rails, real-time blueprint synthesis, risk engine cards, and actionable 90-day execution roadmaps."
    }
  },
  {
    id: "lifehub",
    number: "03",
    name: "LIFEHUB",
    subtitle: "PERSONAL PRODUCTIVITY + LIFE MANAGEMENT PLATFORM",
    category: "PRODUCTIVITY · WEB SYSTEM · UX CRAFT",
    year: "2026",
    tagline: "Your life. One intelligent space.",
    description: "A unified personal productivity workspace bringing schedules, agenda timelines, expense logs, habits, and task automation into one responsive dashboard.",
    liveUrl: "https://lifehub-sage.vercel.app/",
    githubUrl: "https://github.com/gokul1599/lifehub",
    caseStudyPath: "work/lifehub/index.html",
    accentColor: "#60a5fa",
    technologies: ["React 19", "TypeScript", "Tailwind CSS v4", "Zustand 5", "Vite", "Vercel"],
    transformation: {
      from: "CHAOS",
      core: "ORGANIZATION",
      to: "CLARITY"
    },
    workflow: ["PLAN", "MANAGE", "REMEMBER", "UNDERSTAND", "ACT"],
    architecture: [
      { step: "USER CONTEXT", role: "Daily routine, timezone, active tasks & financial limit preferences" },
      { step: "REACT 19 CLIENT", role: "High-performance modular dashboard with responsive client interactions" },
      { step: "ZUSTAND 5 STORE", role: "Decoupled state management synchronizing tasks, schedules & expenses" },
      { step: "LOCAL STORAGE & CACHE", role: "Offline-first resilience ensuring uninterrupted access during network drops" },
      { step: "OPEN-METEO & UTILITIES", role: "Live local weather telemetry and contextual time-based greetings" },
      { step: "INTELLIGENT OS ACTION", role: "Automated expense warning alerts, task completion streaks & reminder sounds" }
    ],
    engineeringDecisions: [
      {
        topic: "Why React 19 + Vite over heavyweight frameworks?",
        rationale: "LifeHub is a daily dashboard tool that users open repeatedly. Instant client-side hydration and rapid tab switching via Vite were prioritized over server-rendered overhead."
      },
      {
        topic: "Why Zustand 5 over Redux or React Context?",
        rationale: "Zustand provides boilerplate-free atomic state selectors. Only the specific card (e.g. clock, expense bar, or task item) re-renders on state mutation, avoiding root tree thrashing."
      },
      {
        topic: "Why Offline-First Local Storage Persistence?",
        rationale: "Users cannot afford to lose task updates or expense logs due to spotty connectivity. State writes serialize immediately to IndexedDB/LocalStorage with conflict-safe fallbacks."
      },
      {
        topic: "Audio & Web Notification Engineering",
        rationale: "Constructed an HTML5 Audio chime system with permission-gated Web Notifications, allowing the platform to signal scheduled reminders reliably while the user works across other tabs."
      }
    ],
    challenges: {
      problem: "Synchronizing live time-based greetings, dynamic weather APIs, expense budgets, and multi-category task lists without causing perceptible UI stutter on lower-end mobile devices.",
      solution: "Decoupled the time and weather polling loops from UI state using requestIdleCallback and selective memoized components, ensuring smooth responsiveness across screen sizes.",
      lesson: "High-frequency dashboard elements (like live ticking clocks and task filters) must be isolated into self-contained leaf components to preserve client render budgets."
    },
    caseStudy: {
      what: "LifeHub is a comprehensive personal operating system that integrates daily agendas, task priorities, financial tracking, habit streaks, and goal roadmaps into a unified dashboard.",
      why: "Personal organization is chronically fragmented across disconnected calendar apps, standalone to-do lists, manual expense notes, and browser bookmarks, creating daily cognitive clutter.",
      how: "Architected a single-pane dashboard with unified state synchronization, allowing users to glance at their day, log expenditures, update tasks, and track routines in seconds.",
      intelligence: "Contextual heuristic algorithms that track daily routines, evaluate completion velocity across commitments, calculate expense burn rates, and surface timely daily priorities.",
      engineering: "Built with React 19, TypeScript, and Vite for responsive client interactions; state management orchestrated with Zustand 5; styled with Tailwind CSS v4 design tokens.",
      stack: "React 19, TypeScript, Tailwind CSS v4, Zustand 5, Vite, React Router DOM 7, Vercel Edge Hosting.",
      experience: "Live digital clock and day counter, agenda timeline with task status indicators, categorized expense tracker with immediate balance summaries, and local weather glance."
    }
  },
  {
    id: "teluguva",
    number: "04",
    name: "TELUGUVA",
    subtitle: "TELUGU-FIRST DIGITAL PLATFORM & OCR",
    category: "AI · ACCESSIBILITY · LANGUAGE EXPERIENCE",
    year: "2026",
    tagline: "English in. Telugu out. Understanding made simple.",
    description: "An intelligent bilingual translation and accessibility platform that converts English documents, circulars, and notices into natural conversational Telugu with instant voice narration.",
    liveUrl: "https://teluguva.vercel.app",
    githubUrl: "https://github.com/gokul1599/teluguva",
    caseStudyPath: "work/teluguva/index.html",
    accentColor: "#f59e0b",
    technologies: ["Next.js 16", "React 19", "TypeScript", "Tesseract.js OCR", "Web Speech API", "Tailwind CSS v4", "Vercel"],
    transformation: {
      from: "ENGLISH NOTICE",
      core: "CONTEXT AI",
      to: "CONVERSATIONAL TELUGU"
    },
    workflow: ["INPUT / OCR", "CONTEXT PARSER", "SIMPLE TELUGU", "VOICE NARRATION"],
    architecture: [
      { step: "MULTIMODAL INPUT", role: "Typed text, camera snapshot, or PDF document file upload" },
      { step: "CLIENT-SIDE OCR", role: "In-browser Tesseract.js worker extracting English text without server latency" },
      { step: "LINGUISTIC CONTEXT ENGINE", role: "Identifies document domain (utility bill, prescription, circular, school notice)" },
      { step: "SIMPLE TELUGU CONVERTER", role: "Translates formal Sanskritized Telugu terms into everyday conversational Telugu" },
      { step: "WEB SPEECH SYNTHESIS", role: "Native Telugu streaming audio playback with 0.75× slow speed for older adults" },
      { step: "ACCESSIBLE READER VIEW", role: "High-contrast dual-pane comparative cards with scalable font controls (A, A+, A++)" }
    ],
    engineeringDecisions: [
      {
        topic: "Why Client-Side Tesseract.js over Cloud Vision APIs?",
        rationale: "Documents like utility bills and medical slips contain sensitive personal data. Client-side OCR keeps processing on the user's device, improves privacy, and avoids cloud API operational overhead."
      },
      {
        topic: "Why 'Simple Telugu' over Literal Dictionary Translation?",
        rationale: "Standard Google Translate produces formal literary Telugu (e.g., 'విద్యుత్ శుల్కం సమర్పించండి') which elderly citizens find difficult to understand. Simple Telugu converts this directly to everyday spoken dialect ('కరెంట్ బిల్లు కట్టండి')."
      },
      {
        topic: "Audio Speed Controls & Elderly Accessibility",
        rationale: "Default text-to-speech engines speak too fast for older adults. Teluguva implements customized 0.75× and 1× audio rate switches alongside 44px+ touch targets and tiered font sizing."
      },
      {
        topic: "Next.js 16 App Router with Turbopack",
        rationale: "Leveraged Next.js 16 server components for fast initial shell loading, while isolating audio drivers and Web Worker OCR threads into client boundaries."
      }
    ],
    challenges: {
      problem: "Camera-captured document photos taken by elderly users were often low-resolution, tilted, or dimly lit, causing OCR failure or garbled translation output.",
      solution: "Integrated a pre-processing canvas pipeline that auto-adjusts image contrast, binarizes grayscale thresholds, and prompts the user with instant quality feedback if lighting is inadequate.",
      lesson: "Real accessibility engineering extends beyond font size — it requires designing tolerant input systems that gracefully compensate for real-world physical and hardware limitations."
    },
    caseStudy: {
      what: "Teluguva is an intelligent bilingual accessibility platform that translates dense English communications, circulars, bills, and notices into clear conversational Telugu with audio narration.",
      why: "Official government circulars, doctor prescriptions, school WhatsApp notices, and utility bills arrive in complex English, creating real comprehension barriers for native Telugu speakers and elderly family members.",
      how: "Constructed a multimodal input pipeline (typed text, photo upload, document scan via OCR) paired with a specialized 'Simple Telugu Mode' that replaces formal literary jargon with everyday conversational speech.",
      intelligence: "Context-aware linguistic transformation tuned for colloquial clarity and situational nuance, paired with client-side OCR image text extraction and speech synthesis pacing.",
      engineering: "Built on Next.js 16 (App Router) and React 19; client-side Tesseract.js for in-browser OCR image extraction without server latency; Web Speech API integration with 0.75× and 1× playback pacing.",
      stack: "Next.js 16 (App Router), React 19, TypeScript, Tesseract.js OCR, Web Speech API, Tailwind CSS v4, Vercel.",
      experience: "Clean dual-pane comparative layout, drag-and-drop document scanner with OCR status indicators, audio playback controls with adjustable reading speeds, and font size scaling (A, A+, A++) for elderly readability."
    }
  },
  {
    id: "devyatra",
    number: "05",
    name: "DEVYATRA / TEMPLEORA",
    subtitle: "SACRED HERITAGE & GEOSPATIAL ATLAS (TEMPLEORA-POWERED)",
    category: "GEOSPATIAL · SACRED HERITAGE · INDIA ATLAS",
    year: "2026",
    tagline: "India's sacred heritage and geography, mapped with verified provenance.",
    description: "An interactive geospatial platform cataloging India's temples, sacred destinations, UNESCO heritage monuments, caves, waterfalls, and nature trails, combined with source-verified provenance and an intelligent pilgrimage route planner.",
    liveUrl: "https://templeora.vercel.app/",
    githubUrl: "https://github.com/gokul1599/DEVYATRA",
    caseStudyPath: "work/devyatra/index.html",
    accentColor: "#10b981",
    technologies: ["Next.js 16 (App Router)", "React 19", "Tailwind CSS v4", "MapLibre GL", "Neon PostgreSQL", "Prisma ORM", "Groq AI", "Vercel"],
    transformation: {
      from: "FRAGMENTED DATA",
      core: "GEOSPATIAL ATLAS",
      to: "GUIDED JOURNEY"
    },
    workflow: ["DISCOVER", "EXPLORE", "VERIFY", "PLAN", "TRAVEL"],
    architecture: [
      { step: "USER / EXPLORER", role: "Search, category filtering (Temples, Heritage, Caves, Falls) & geographic drill-down" },
      { step: "DESTINATION ATLAS", role: "Grounded geospatial database spanning 36 states and union territories in Neon PostgreSQL" },
      { step: "MAPLIBRE CARTOGRAPHY", role: "Vector tile map rendering with interactive coordinate clustering & spatial bounds" },
      { step: "VERIFICATION ENGINE", role: "Multi-tier provenance classifying GOVERNMENT_SOURCE, VERIFIED_OFFICIAL, TRUSTED_SOURCE, UNVERIFIED" },
      { step: "CONTEXT-SCOPED PLANNER", role: "Rule-informed routing engine synthesizing personalized multi-day itineraries without hallucinated timings" },
      { step: "TRAVEL BLUEPRINT", role: "Optimized route sequence, opening windows, cultural etiquette & verified location records" }
    ],
    engineeringDecisions: [
      {
        topic: "Why Neon Serverless PostgreSQL with Prisma?",
        rationale: "Geospatial queries and hierarchical taxonomy (State → District → Taluk → Shrines) require relational integrity. Neon serverless scales compute to zero when idle while providing robust spatial indexing."
      },
      {
        topic: "Why MapLibre GL over proprietary map SDKs?",
        rationale: "MapLibre GL provides sovereign, open-source vector map rendering with high frame rates, zero vendor lock-in, and custom cinematic dark styling matching the studio design language."
      },
      {
        topic: "Context-Grounded Route Planning",
        rationale: "Pilgrimage planning involves sacred timings (Aarti, Darshan, temple gate closings) where incorrect assumptions cause real disruption. The route planner is context-scoped: it only builds itineraries using grounded database records, preventing unverified suggestions."
      },
      {
        topic: "Transparent Multi-Tier Verification Layer",
        rationale: "Rather than claiming 'every temple in India is 100% verified', DevYatra exposes explicit provenance tags (GOVERNMENT_SOURCE, VERIFIED_OFFICIAL, TRUSTED_SOURCE, UNVERIFIED) so travelers know the exact certainty of information."
      }
    ],
    challenges: {
      problem: "Indian temple and geographic data is notoriously fragmented across regional languages, informal tourism blogs, and outdated government gazettes with conflicting coordinates and timing claims.",
      solution: "Constructed an automated deduplication and normalization pipeline that cross-references ASI monument registries and official Devasthanam records, explicitly tagging unverified coordinates as 'APPROXIMATE' rather than guessing.",
      lesson: "In data-dense geospatial platforms, honesty about data provenance and gaps builds substantially higher trust than presenting an illusion of total completeness."
    },
    caseStudy: {
      what: "DevYatra is a Templeora-powered sacred destination and geographical heritage explorer that bridges cultural geography with modern interactive mapping and pilgrimage route synthesis.",
      why: "Planning pilgrimage journeys in India is chronically overwhelmed by fragmented websites, conflicting Darshan hours, unverified dress code rules, and lack of cohesive multi-destination route logic.",
      how: "Built a hierarchical exploration engine spanning all 36 Indian states and union territories, categorized into 9 distinct exploration vectors (Temples, Heritage, Caves, Hills, Waterfalls, Lakes, Nature, Beaches, Wildlife) paired with an itinerary engine.",
      intelligence: "Context-scoped route planner that takes departure city, spiritual intent, and travel duration to calculate optimal daily stops, Darshan windows, and logistics from grounded records.",
      engineering: "Engineered on Next.js 16 (App Router), React 19, Tailwind CSS v4, MapLibre GL vector mapping, Neon PostgreSQL, and Prisma ORM.",
      stack: "Next.js 16, React 19, Tailwind CSS v4, MapLibre GL, Neon PostgreSQL, Prisma ORM, Groq AI, Vercel.",
      experience: "Interactive India geospatial explorer with instant category filtering, real coordinate pins, detailed destination drawers with verified sources, and a pilgrimage route planner generating structured travel itineraries."
    }
  },
  {
    id: "launchlens",
    number: "06",
    name: "LAUNCHLENS",
    subtitle: "WEBSITE QUALITY INTELLIGENCE PLATFORM",
    category: "DEVELOPER TOOLS · WEB QUALITY · AI-ASSISTED ENGINEERING",
    year: "2026",
    tagline: "Don't just launch your website. Know it's ready.",
    description: "An open-source website quality intelligence platform that scans websites across performance, accessibility, SEO, broken links, mobile responsiveness, and security configuration, converting raw technical signals into clear, evidence-backed and actionable recommendations.",
    liveUrl: "https://launchlens-web.vercel.app/",
    githubUrl: "https://github.com/gokul1599/launchlens",
    caseStudyPath: "work/launchlens/index.html",
    accentColor: "#38bdf8",
    technologies: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS v4", "Playwright", "Lighthouse", "axe-core", "Neon PostgreSQL", "Drizzle ORM", "Zod", "PDFKit", "Groq API", "Vercel Sandbox"],
    transformation: {
      from: "FRAGMENTED WEBSITE AUDITS",
      core: "AUDIT INTELLIGENCE",
      to: "ACTIONABLE WEBSITE QUALITY"
    },
    workflow: ["TARGET URL", "SECURITY PREFLIGHT", "WEBSITE SCANNING", "SIX AUDIT ENGINES", "DETERMINISTIC SCORING", "PRIORITIZED FINDINGS", "ACTIONABLE REPORTS", "VERIFY"],
    architecture: [
      { step: "INPUT NORMALIZATION", role: "Accepts and validates target website URLs, crawl depth, and scan configuration via Zod schemas." },
      { step: "SECURITY PREFLIGHT", role: "Validates URL protocols, DNS resolution, redirects, and private/loopback IP destinations to mitigate SSRF." },
      { step: "SCAN ORCHESTRATION", role: "Creates and manages scan jobs through the Next.js web application and its isolated Vercel Sandbox execution path, alongside a dedicated @launchlens/worker architecture." },
      { step: "BROWSER SCANNING", role: "Uses Playwright and Lighthouse to inspect browser-rendered website behavior, performance metrics, and multi-viewport responsive layouts." },
      { step: "SIX AUDIT ENGINES", role: "Runs performance, accessibility, SEO, broken-link, mobile responsiveness, and security-configuration analysis." },
      { step: "INTELLIGENCE & SCORING", role: "Combines scan evidence with deterministic scoring and structured recommendation rules (plus optional Groq executive summary)." },
      { step: "REPORT GENERATION", role: "Produces JSON, HTML, and PDF reports with findings, evidence, visitor impact, and remediation guidance." },
      { step: "DEVELOPER INTEGRATION", role: "Makes scans available through the web application, hosted/local CLI, and standalone Node.js 24 GitHub Action." }
    ],
    engineeringDecisions: [
      {
        topic: "Why Playwright for actual browser-based analysis?",
        rationale: "Modern SPAs and hydration-heavy sites cannot be accurately audited via static HTML fetches alone; Playwright inspects real rendered DOM, computed styles, and multi-viewport layout behavior."
      },
      {
        topic: "Why Lighthouse for laboratory performance measurements?",
        rationale: "Provides standardized, reproducible laboratory measurements (LCP, CLS, TBT, FCP, Speed Index) clearly distinguished from real-user CrUX field data."
      },
      {
        topic: "Why axe-core for automated accessibility checks?",
        rationale: "Delivers industry-standard WCAG 2.1/2.2 AA rule evaluation inside Playwright while explicitly framing automated checks as a complement to manual accessibility testing."
      },
      {
        topic: "Why deterministic scoring over LLM-invented scores?",
        rationale: "Audit scores and severity prioritization must be reproducible and auditable; deterministic rules compute all six scores, while an optional Groq API layer only summarizes verified findings."
      },
      {
        topic: "Why Neon PostgreSQL and Drizzle ORM?",
        rationale: "Provides type-safe relational persistence for scan jobs, audit findings, and token-hashed records with serverless scaling."
      },
      {
        topic: "Why background jobs and bounded cleanup?",
        rationale: "Separates long-running browser scans from synchronous HTTP requests via Vercel Sandbox / worker execution and removes expired anonymous scans through bounded cleanup."
      },
      {
        topic: "Why JSON, HTML, and PDF export formats?",
        rationale: "Supports CI automation (JSON), shareable browser inspection (HTML), and stakeholder-ready launch sign-off (PDF via PDFKit)."
      },
      {
        topic: "Why package the GitHub Action as a standalone Node.js 24 bundle?",
        rationale: "Eliminates external runtime setup overhead in CI workflows and supports base-vs-preview comparison with configurable quality gates (v1.1.2 / rolling v1)."
      },
      {
        topic: "Why apply SSRF validation before scanning user-supplied URLs?",
        rationale: "Blocks private/loopback IP ranges, non-HTTP(S) protocols, and unsafe redirect destinations across every redirect hop before Playwright or fetch touches the target."
      }
    ],
    challenges: {
      problem: "The original production cleanup query used PostgreSQL ANY() with a JavaScript UUID array through a Drizzle raw SQL template, causing serialized queries to fail with HTTP 500 when expired scan jobs existed.",
      solution: "Replaced the raw UUID-array construction with Drizzle's parameterized inArray(scanJobs.id, ids) operator, extracted a focused deletion helper with lazy database initialization, and added five regression tests.",
      lesson: "Always verify ORM parameter serialization against real non-empty production states—254/254 tests passed, protected GitHub checks passed, and post-deployment manual cleanup returned HTTP 200 removing the expired record while preserving two unexpired records."
    },
    caseStudy: {
      what: "LaunchLens is an open-source website quality intelligence platform that scans websites across six critical dimensions—performance, accessibility, SEO, broken links, mobile responsiveness, and security configuration.",
      why: "Teams rely on fragmented tools (one for Lighthouse, one for links, one for headers) that output raw telemetry without clear visitor-impact explanations or prioritized engineering fixes.",
      how: "Built a unified scan pipeline combining SSRF-validated URL preflight, isolated Playwright + Lighthouse + axe-core execution in Vercel Sandbox (and a separate @launchlens/worker), and deterministic scoring.",
      intelligence: "Deterministic rule engine computes all six category scores and prioritized remediation steps, paired with an optional server-side Groq API executive summary with deterministic fallback.",
      engineering: "Monorepo built with Next.js 15, React 19, TypeScript, Tailwind CSS v4, Playwright, Lighthouse, axe-core, Neon PostgreSQL, Drizzle ORM, Zod, PDFKit, and a standalone Node.js 24 GitHub Action.",
      stack: "Next.js 15, React 19, TypeScript, Tailwind CSS v4, Playwright, Lighthouse, axe-core, Neon PostgreSQL, Drizzle ORM, Zod, PDFKit, Groq API, Vercel Sandbox, Sentry, Better Stack.",
      experience: "Paste any public URL to launch an isolated multi-engine scan, inspect severity-ranked findings with evidence and copyable fixes, or run automated quality gates in CI via CLI and GitHub Action."
    }
  }
];

if (typeof window !== "undefined") {
  window.PROJECTS = PROJECTS;
}
