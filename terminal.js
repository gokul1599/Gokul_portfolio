/**
 * GOKUL KARPURAPU — Developer Terminal & Grounded AI Assistant Engine
 * Pure client-side interactive CLI.
 * Features: Rich commands, history navigation, tab completion,
 * WebGL 3D mode bridge, audio feedback, and grounded AI assistant.
 */
(function () {
  'use strict';

  // Grounded Knowledge Base
  const PORTFOLIO_DATA = {
    name: 'Gokul Karpurapu',
    role: 'AI Developer · Product Builder',
    tagline: 'I build intelligent experiences.',
    philosophy: 'BUILD → LEARN → REPEAT',
    doctrine: 'IDEA → INTELLIGENCE → CODE → PRODUCT',
    education: [
      {
        institution: 'BITS Pilani',
        degree: 'B.Sc. in Computer Science',
        details: 'Rigorous foundational computer science, distributed computing, algorithms, and mathematics.'
      },
      {
        institution: 'Scaler School of Technology',
        degree: 'Computer Science with AI focus',
        details: 'Applied software engineering, scalable architectures, machine learning, and rapid product development.'
      }
    ],
    contact: {
      email: 'gokulkarpurapu@gmail.com',
      github: 'https://github.com/gokul1599',
      linkedin: 'https://www.linkedin.com/in/gokul-karpurapu-8b234141b/',
      twitter: 'https://x.com/gokul_k_12',
      portfolio: 'https://gokul-labs.vercel.app/'
    },
    skills: {
      frontend: 'Next.js 16/15, React 19, TypeScript, Tailwind CSS v4, Canvas 2D, SVG Motion, CSS 3D Perspective, Web Audio API, WCAG AA Accessibility',
      backend: 'Node.js, PostgreSQL (Neon Serverless), Prisma ORM, Server-Sent Events (SSE), REST APIs, SSRF Defense',
      ai: 'Prompt Engineering, Structured JSON extraction, Groq AI Integration, Multimodal OCR (Tesseract), Speech Synthesis',
      tooling: 'Git, GitHub Actions, Vercel Edge Network, Vite, Chrome Extensions (MV3)'
    },
    projects: [
      {
        id: 'aheadguard',
        slug: 'aheadguard',
        name: 'AheadGuard AI',
        title: 'AheadGuard AI — Evidence-First Digital Trust & Recruitment Safety Platform',
        category: 'AI-Assisted Digital Trust / Cybersecurity',
        tagline: 'Check before you trust.',
        url: 'https://aheadguard-ai.vercel.app/',
        github: 'https://github.com/gokul1599/AheadGuard-Ai',
        caseStudy: 'work/aheadguard/index.html',
        stack: 'Next.js 15, React 19, TypeScript, Neon PostgreSQL, TinyFish',
        problem: 'Job seekers and everyday users face sophisticated recruitment scams, lookalike links, and advance-fee payment demands without a quick way to verify risk before acting.',
        solution: 'A pre-action digital safety platform that inspects suspicious URLs, offer letters, recruiter identities, and payment requests through deterministic verification checks.',
        helps: 'Surfaces clear risk verdicts, domain corroboration, and evidence-backed next steps before users share personal data or send money.',
        highlights: '12 structured claim categories, strict domain boundary validation, ATS tenant verification, recruiter identity corroboration, and tamper-evident audit ledger.'
      },
      {
        id: 'valtora',
        slug: 'valtora',
        name: 'VALTORA',
        title: 'VALTORA — AI-Powered Market Entry & Product Strategy Intelligence',
        category: 'AI Strategy & Venture Intelligence',
        tagline: 'Precision market intelligence before writing a single line of code.',
        url: 'https://valtora-swart.vercel.app/',
        github: 'https://github.com/gokul1599/valtora',
        caseStudy: 'work/valtora/index.html',
        stack: 'Next.js 16, React 19, Groq, Prisma 7, Three.js',
        problem: 'Early-stage founders often spend months building products before validating market demand, competitive moats, unit economics, and execution risks.',
        solution: 'An analytical AI co-founder that turns raw startup ideas into structured 12-module venture blueprints covering TAM/SAM/SOM sizing, competitor matrices, and risk stress-tests.',
        helps: 'Gives builders decision-ready strategy, pricing models, and validation milestones in minutes instead of weeks of fragmented research.',
        highlights: 'Automated TAM/SAM/SOM estimation, competitor moat mapping, regulatory risk scoring, and interactive 12-module venture decision trees.'
      },
      {
        id: 'lifehub',
        slug: 'lifehub',
        name: 'LifeHub',
        title: 'LifeHub — Local-First Daily Command Center & Personal Operating System',
        category: 'Productivity Architecture',
        tagline: 'Your life, organized in one unified offline-first command deck.',
        url: 'https://lifehub-sage.vercel.app/',
        github: 'https://github.com/gokul1599/lifehub',
        caseStudy: 'work/lifehub/index.html',
        stack: 'React 19, Vite, Appwrite, Tailwind CSS, IndexedDB',
        problem: 'Managing habits, focus sessions, daily tasks, and expenses across disconnected apps creates constant context switching and friction.',
        solution: 'A local-first personal operating system combining habit tracking, focus timers, tasks, and daily planning in one fast workspace.',
        helps: 'Keeps daily routines consistent with zero-latency keyboard workflows and offline-resilient IndexedDB + Appwrite sync.',
        highlights: 'IndexedDB offline sync, time-blocked agenda, personal expense tracker, focus timer, and zero-latency keyboard navigation.'
      },
      {
        id: 'teluguva',
        slug: 'teluguva',
        name: 'Teluguva',
        title: 'Teluguva — Contextual Telugu Accessibility & Linguistic AI Bridge',
        category: 'Linguistic AI & Accessibility',
        tagline: 'Bridging modern digital interfaces with intuitive regional language access.',
        url: 'https://teluguva.vercel.app',
        github: 'https://github.com/gokul1599/Teluguva',
        caseStudy: 'work/teluguva/index.html',
        stack: 'Next.js, Tesseract OCR, Groq, Web Speech API',
        problem: 'English-only documents, notices, and digital forms create barriers for Telugu-speaking parents and regional-language users.',
        solution: 'A bilingual English-to-Telugu translation workspace with Tesseract OCR document extraction and natural Web Speech voice playback.',
        helps: 'Lets users snap or paste English text, read clear contextual Telugu translations, and listen aloud without language friction.',
        highlights: 'Contextual translation, Tesseract OCR document extraction, phonetic transliteration, and accessible Web Speech voice playback.'
      },
      {
        id: 'devyatra',
        slug: 'devyatra',
        name: 'DevYatra / Templeora',
        title: 'DevYatra — Spatial Indic Heritage Intelligence & Sacred Sanctuary Atlas',
        category: 'Cultural AI & Spatial Mapping',
        tagline: 'Interactive geospatial atlas mapping sacred heritage sanctuaries across Bharat.',
        url: 'https://templeora.vercel.app/',
        github: 'https://github.com/gokul1599/templeora',
        caseStudy: 'work/devyatra/index.html',
        stack: 'Next.js 16, MapLibre GL, TypeScript, Tailwind CSS',
        problem: 'Information about historic Indian temples, regional lineages, and pilgrimage routes is scattered across static text sites with poor spatial discovery.',
        solution: 'An interactive geospatial heritage atlas built with MapLibre GL, organizing temples across Indian states with historical context and route planning.',
        helps: 'Enables travelers and researchers to explore heritage sites visually by region, architectural tradition, and connected pilgrimage circuits.',
        highlights: 'MapLibre GL custom geo-renderings, architectural chronology timelines, cultural preservation metadata, and offline vector caching.'
      },
      {
        id: 'launchlens',
        slug: 'launchlens',
        name: 'LaunchLens',
        title: 'LaunchLens — Open-Source Website Quality Intelligence & Audit Platform',
        category: 'Web Quality & Diagnostics',
        tagline: 'Scan performance, accessibility, SEO, broken links, and security in one pass.',
        url: 'https://launchlens-web.vercel.app/',
        github: 'https://github.com/gokul1599/launchlens',
        caseStudy: 'work/launchlens/index.html',
        stack: 'Next.js 15, Playwright, Lighthouse, Neon PostgreSQL, Drizzle ORM',
        problem: 'Developers often ship sites with hidden broken links, accessibility regressions, missing SEO metadata, or security header gaps across separate tools.',
        solution: 'An open-source website quality intelligence platform combining Playwright, Lighthouse, link crawling, mobile checks, and security audits.',
        helps: 'Delivers actionable pass/fail diagnostics and launch-readiness scores in a single unified audit before deploying to production.',
        highlights: 'Multi-engine Playwright + Lighthouse scanning, WCAG accessibility checks, broken-link crawler, mobile viewport verification, and security header diagnostics.'
      }
    ]
  };

  const COMMAND_LIST = [
    { name: 'help', desc: 'Display available commands' },
    { name: 'about', desc: 'Summary of Gokul Karpurapu & engineering focus' },
    { name: 'projects', desc: 'List all 6 production projects with live URLs' },
    { name: 'open <slug>', desc: 'Open project demo in a new browser tab' },
    { name: 'cat <slug>', desc: 'View architectural breakdown of a project' },
    { name: 'skills', desc: 'Technical stack across AI, frontend, and backend' },
    { name: 'education', desc: 'Academic credentials (BITS Pilani & Scaler)' },
    { name: 'resume', desc: 'Open official verified 1-page A4 resume' },
    { name: 'contact', desc: 'Get direct email, GitHub, LinkedIn, and X links' },
    { name: 'github', desc: 'Visit GitHub profile (gokul1599)' },
    { name: 'status', desc: 'Real-time telemetry (3D mode, audio, WebGL)' },
    { name: 'mode <name>', desc: 'Switch reading mode: experience | read' },
    { name: 'audio <on|off>', desc: 'Toggle procedural Web Audio SFX' },
    { name: 'ask <query>', desc: 'Ask the AI portfolio assistant (with local fallback)' },
    { name: 'forget', desc: 'Clear AI assistant conversation context' },
    { name: 'clear', desc: 'Clear the terminal output screen' }
  ];

  const APPROVED_PROJECT_MAP = Object.freeze({
    aheadguard: { name: 'AheadGuard AI', caseStudy: 'work/aheadguard/index.html' },
    valtora: { name: 'VALTORA', caseStudy: 'work/valtora/index.html' },
    lifehub: { name: 'LifeHub', caseStudy: 'work/lifehub/index.html' },
    teluguva: { name: 'Teluguva', caseStudy: 'work/teluguva/index.html' },
    devyatra: { name: 'DevYatra / Templeora', caseStudy: 'work/devyatra/index.html' },
    launchlens: { name: 'LaunchLens', caseStudy: 'work/launchlens/index.html' }
  });
  const VALID_CONFIDENCE = ['high', 'medium', 'low'];
  const MAX_AI_HISTORY = 8;
  const CLIENT_TIMEOUT_MS = 14000;

  let commandHistory = [];
  let historyIndex = -1;
  let aiHistory = [];
  let lastProjectSlug = null;
  let isAiPending = false;
  let isOpen = false;
  let lastActiveElement = null;
  let savedBackgroundState = [];

  function getFocusableElements(container) {
    if (!container) return [];
    const selectors = [
      'button:not([disabled])',
      'a[href]',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');
    return Array.from(container.querySelectorAll(selectors)).filter((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
  }

  function setBackgroundInert(makeInert) {
    const overlay = document.getElementById('terminal-overlay');
    if (makeInert) {
      savedBackgroundState = [];
      Array.from(document.body.children).forEach((child) => {
        if (child === overlay) return;
        const tag = child.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK') return;
        savedBackgroundState.push({
          el: child,
          hadAriaHidden: child.hasAttribute('aria-hidden'),
          ariaHiddenVal: child.getAttribute('aria-hidden'),
          wasInert: Boolean(child.inert)
        });
        child.setAttribute('aria-hidden', 'true');
        child.inert = true;
      });
    } else {
      savedBackgroundState.forEach(({ el, hadAriaHidden, ariaHiddenVal, wasInert }) => {
        if (!el || !el.isConnected) return;
        if (hadAriaHidden) el.setAttribute('aria-hidden', ariaHiddenVal);
        else el.removeAttribute('aria-hidden');
        el.inert = wasInert;
      });
      savedBackgroundState = [];
    }
  }

  function handleOverlayKeydown(e) {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeTerminal();
      return;
    }
    if (e.key === 'Tab') {
      const overlay = document.getElementById('terminal-overlay');
      const input = document.getElementById('terminal-input');
      // Allow shell tab-completion only when typing a non-empty command in #terminal-input without Shift
      if (!e.shiftKey && document.activeElement === input && input && input.value.trim().length > 0) {
        return;
      }
      const focusables = getFocusableElements(overlay);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !overlay.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !overlay.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  // Build Terminal DOM
  function createTerminalDOM() {
    if (document.getElementById('terminal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'terminal-overlay';
    overlay.className = 'terminal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Gokul Karpurapu Developer Terminal');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;

    overlay.innerHTML = `
      <div class="terminal-window">
        <div class="terminal-header">
          <div class="terminal-controls">
            <button class="terminal-dot dot-close" id="term-btn-close" aria-label="Close Terminal" title="Close (ESC)"></button>
            <span class="terminal-dot dot-min" aria-hidden="true"></span>
            <span class="terminal-dot dot-max" aria-hidden="true"></span>
          </div>
          <div class="terminal-title">gokul@labs: ~ (interactive shell v2.6)</div>
          <div class="terminal-esc-hint">Press <kbd>ESC</kbd> or <kbd>\`</kbd> to exit</div>
        </div>

        <div class="terminal-body" id="term-body" aria-live="polite">
          <div class="term-banner">
   ______   ______   __  __   __  __   __          __       ______   ______   ______  
  /\\  ___\\ /\\  __ \\ /\\ \\/ /  /\\ \\/\\ \\ /\\ \\        /\\ \\     /\\  __ \\ /\\  == \\ /\\  ___\\ 
  \\ \\ \\__ \\\\ \\ \\/\\ \\\\ \\  _\"- \\ \\ \\_\\ \\\\ \\ \\____   \\ \\ \\____\\ \\  __ \\\\ \\  __< \\ \\___  \\ 
   \\ \\_____\\\\ \\_____\\\\ \\_\\ \\_\\\\ \\_____\\\\ \\_____\\   \\ \\_____\\\\ \\_\\ \\_\\\\ \\_____\\\\/\\_____\\
    \\/_____/ \\/_____/ \\/_/\\/_/ \\/_____/ \\/_____/    \\/_____/ \\/_/\\/_/ \\/_____/ \\/_____/
          </div>
          <div class="term-welcome">
            Welcome to the <strong>GOKUL KARPURAPU</strong> interactive shell &amp; <strong>AI Portfolio Assistant</strong>.<br>
            Ask naturally about any of the 6 projects (e.g. <span class="term-highlight">explain LaunchLens</span> or <span class="term-highlight">how does AheadGuard work?</span>), or type <span class="term-highlight">help</span>.
          </div>
        </div>

        <div class="terminal-quick-chips" aria-label="Quick Terminal Commands">
          <button type="button" class="term-chip" data-cmd="ask What projects has Gokul built?">ask projects</button>
          <button type="button" class="term-chip" data-cmd="ask Explain the architecture of AheadGuard AI.">ask AheadGuard</button>
          <button type="button" class="term-chip" data-cmd="ask Explain LaunchLens.">ask LaunchLens</button>
          <button type="button" class="term-chip" data-cmd="ask What technologies does Gokul work with?">ask stack</button>
          <button type="button" class="term-chip" data-cmd="help">help</button>
          <button type="button" class="term-chip" data-cmd="projects">projects</button>
          <button type="button" class="term-chip" data-cmd="skills">skills</button>
          <button type="button" class="term-chip" data-cmd="resume">resume</button>
          <button type="button" class="term-chip" data-cmd="clear">clear</button>
        </div>

        <div class="terminal-input-row">
          <div class="prompt-prefix">
            <span class="prompt-user">gokul</span><span class="prompt-at">@</span><span class="prompt-host">labs</span>:<span class="prompt-path">~</span><span class="prompt-sym">$</span>
          </div>
          <input type="text" class="terminal-input" id="terminal-input"
                 aria-label="Terminal command input"
                 autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
                 placeholder="Type a command or ask about any project (e.g. explain AheadGuard)...">
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Event listeners
    const input = document.getElementById('terminal-input');
    const closeBtn = document.getElementById('term-btn-close');

    closeBtn.addEventListener('click', closeTerminal);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeTerminal();
    });

    overlay.addEventListener('keydown', handleOverlayKeydown);

    input.addEventListener('keydown', handleInputKeydown);

    // Quick chips
    overlay.querySelectorAll('.term-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.dataset.cmd;
        input.value = cmd;
        executeCommand(cmd);
        input.value = '';
      });
    });
  }

  function handleInputKeydown(e) {
    const input = e.target;

    // SFX on key typing
    if (window.GokulAudio && !['Enter', 'ArrowUp', 'ArrowDown', 'Escape', 'Tab'].includes(e.key)) {
      window.GokulAudio.play('terminalKey');
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) return;

      commandHistory.push(raw);
      historyIndex = commandHistory.length;

      executeCommand(raw);
      input.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        input.value = commandHistory[historyIndex] || '';
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++;
        input.value = commandHistory[historyIndex] || '';
      } else {
        historyIndex = commandHistory.length;
        input.value = '';
      }
    } else if (e.key === 'Tab') {
      if (!e.shiftKey && input.value.trim().length > 0) {
        e.preventDefault();
        handleTabCompletion(input);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeTerminal();
    }
  }

  function handleTabCompletion(input) {
    const current = input.value.trim().toLowerCase();
    if (!current) return;

    // Match commands
    const matchingCmd = COMMAND_LIST.find((c) => c.name.startsWith(current));
    if (matchingCmd) {
      input.value = matchingCmd.name;
      return;
    }

    // Match project slugs after 'open ' or 'cat '
    if (current.startsWith('open ') || current.startsWith('cat ')) {
      const parts = current.split(' ');
      const prefix = parts[0];
      const partialSlug = parts[1] || '';
      const matchingProj = PORTFOLIO_DATA.projects.find((p) => p.slug.startsWith(partialSlug));
      if (matchingProj) {
        input.value = `${prefix} ${matchingProj.slug}`;
      }
    }
  }

  function printOutput(htmlContent) {
    const body = document.getElementById('term-body');
    if (!body) return;

    const entry = document.createElement('div');
    entry.className = 'term-history-entry';
    entry.innerHTML = htmlContent;
    body.appendChild(entry);

    // Auto-scroll to bottom
    body.scrollTop = body.scrollHeight;
  }

  function executeCommand(raw) {
    const trimmed = raw.trim();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    let resultHtml = '';
    let isError = false;

    switch (cmd) {
      case 'help': {
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">AVAILABLE COMMANDS:</span>
            <div class="term-table">
              ${COMMAND_LIST.map((c) => `<div class="term-table-key">${c.name}</div><div class="term-table-val">${c.desc}</div>`).join('')}
            </div>
            <div class="term-dim">Tip: You can use tab completion and up/down arrow history.</div>
          </div>
        `;
        break;
      }

      case 'about':
      case 'bio': {
        resultHtml = `
          <div class="term-cmd-result">
            <strong class="term-highlight">${PORTFOLIO_DATA.name}</strong> — ${PORTFOLIO_DATA.role}<br>
            <em>"${PORTFOLIO_DATA.tagline}"</em><br><br>
            <strong>Philosophy:</strong> ${PORTFOLIO_DATA.philosophy}<br>
            <strong>Transformation Flow:</strong> ${PORTFOLIO_DATA.doctrine}<br><br>
            Gokul is a computer science undergraduate and software builder focused on AI, full-stack engineering, and product craftsmanship. He translates complex engineering into authentic, production-grade digital experiences.
          </div>
        `;
        break;
      }

      case 'projects':
      case 'work': {
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">PRODUCTION WORK (06 PRODUCTS):</span><br><br>
            ${PORTFOLIO_DATA.projects.map((p, idx) => `
              <div>
                <strong>[0${idx + 1}] ${p.name}</strong> — <span class="term-dim">${p.category}</span><br>
                <span>${p.tagline}</span><br>
                <span class="term-dim">Live:</span> <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="term-url">${p.url}</a> | 
                <span class="term-dim">Code:</span> <a href="${p.github}" target="_blank" rel="noopener noreferrer" class="term-url">GitHub ↗</a><br>
                <span class="term-dim">Command: type 'open ${p.slug}' or 'cat ${p.slug}'</span><br>
              </div>
            `).join('<br>')}
          </div>
        `;
        break;
      }

      case 'open': {
        const slug = args.toLowerCase();
        const project = PORTFOLIO_DATA.projects.find((p) => p.slug === slug || p.id === slug);
        if (project) {
          window.open(project.url, '_blank', 'noopener,noreferrer');
          resultHtml = `Opening <span class="term-highlight">${project.name}</span> live deployment in new tab: <a href="${project.url}" target="_blank" class="term-url">${project.url}</a>`;
        } else {
          isError = true;
          resultHtml = `<span class="term-error">Error: Project '${escapeHtml(args)}' not found. Available slugs: aheadguard, valtora, lifehub, teluguva, devyatra</span>`;
        }
        break;
      }

      case 'cat':
      case 'info': {
        const slug = args.toLowerCase();
        const project = PORTFOLIO_DATA.projects.find((p) => p.slug === slug || p.id === slug);
        if (project) {
          lastProjectSlug = project.slug;
          resultHtml = `
            <div class="term-cmd-result">
              <strong class="term-highlight">${project.title}</strong><br>
              <span class="term-dim">Category:</span> ${project.category}<br>
              <span class="term-dim">Tagline:</span> "${project.tagline}"<br>
              <span class="term-dim">Key Capabilities:</span> ${project.highlights}<br>
              <span class="term-dim">Production URL:</span> <a href="${project.url}" target="_blank" class="term-url">${project.url}</a><br>
              <span class="term-dim">Source Code:</span> <a href="${project.github}" target="_blank" class="term-url">${project.github}</a><br>
              <span class="term-dim">Case Study Route:</span> <a href="${project.caseStudy}" class="term-url">${project.caseStudy}</a>
            </div>
          `;
        } else {
          isError = true;
          resultHtml = `<span class="term-error">Error: Project '${escapeHtml(args)}' not found. Try 'projects' to see list.</span>`;
        }
        break;
      }

      case 'skills':
      case 'stack': {
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">TECHNICAL STACK &amp; CAPABILITIES:</span>
            <div class="term-table">
              <div class="term-table-key">Frontend &amp; UI</div>
              <div class="term-table-val">${PORTFOLIO_DATA.skills.frontend}</div>
              <div class="term-table-key">Backend &amp; DB</div>
              <div class="term-table-val">${PORTFOLIO_DATA.skills.backend}</div>
              <div class="term-table-key">AI &amp; Intelligence</div>
              <div class="term-table-val">${PORTFOLIO_DATA.skills.ai}</div>
              <div class="term-table-key">Dev &amp; Ship</div>
              <div class="term-table-val">${PORTFOLIO_DATA.skills.tooling}</div>
            </div>
          </div>
        `;
        break;
      }

      case 'education': {
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">ACADEMIC FOUNDATIONS:</span><br><br>
            ${PORTFOLIO_DATA.education.map((e) => `
              <div>
                <strong>${e.institution}</strong> — <span class="term-highlight">${e.degree}</span><br>
                <span>${e.details}</span>
              </div>
            `).join('<br>')}
          </div>
        `;
        break;
      }

      case 'resume': {
        window.open('assets/resume/resume.html', '_blank', 'noopener,noreferrer');
        resultHtml = `Opening verified 1-page A4 resume in new tab: <a href="assets/resume/resume.html" target="_blank" class="term-url">assets/resume/resume.html ↗</a>`;
        break;
      }

      case 'contact': {
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">DIRECT CHANNELS:</span>
            <div class="term-table">
              <div class="term-table-key">Email</div>
              <div class="term-table-val"><a href="mailto:${PORTFOLIO_DATA.contact.email}" class="term-url">${PORTFOLIO_DATA.contact.email}</a></div>
              <div class="term-table-key">LinkedIn</div>
              <div class="term-table-val"><a href="${PORTFOLIO_DATA.contact.linkedin}" target="_blank" class="term-url">${PORTFOLIO_DATA.contact.linkedin}</a></div>
              <div class="term-table-key">GitHub</div>
              <div class="term-table-val"><a href="${PORTFOLIO_DATA.contact.github}" target="_blank" class="term-url">${PORTFOLIO_DATA.contact.github}</a></div>
              <div class="term-table-key">X (Twitter)</div>
              <div class="term-table-val"><a href="${PORTFOLIO_DATA.contact.twitter}" target="_blank" class="term-url">${PORTFOLIO_DATA.contact.twitter}</a></div>
            </div>
          </div>
        `;
        break;
      }

      case 'github': {
        window.open(PORTFOLIO_DATA.contact.github, '_blank', 'noopener,noreferrer');
        resultHtml = `Opening GitHub profile: <a href="${PORTFOLIO_DATA.contact.github}" target="_blank" class="term-url">${PORTFOLIO_DATA.contact.github} ↗</a>`;
        break;
      }

      case 'status': {
        const mode = document.documentElement.dataset.mode === 'read' ? 'READ' : 'EXPERIENCE';
        const audioMuted = window.GokulAudio ? window.GokulAudio.isMuted() : true;
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">LIVE SYSTEM TELEMETRY:</span>
            <div class="term-table">
              <div class="term-table-key">Reading Mode</div>
              <div class="term-table-val">Active (<strong class="term-highlight">${mode}</strong>)</div>
              <div class="term-table-key">Audio SFX</div>
              <div class="term-table-val">${audioMuted ? 'Muted (🔇)' : 'Active (🔊)'}</div>
              <div class="term-table-key">Viewport</div>
              <div class="term-table-val">${window.innerWidth}px × ${window.innerHeight}px (DPR: ${window.devicePixelRatio || 1})</div>
              <div class="term-table-key">Color System</div>
              <div class="term-table-val">Warm Stone (#F3F3F1), Ink (#111111), Sage &amp; Champagne Hero</div>
              <div class="term-table-key">Availability</div>
              <div class="term-table-val">Open for AI / Full-Stack Software Engineering Internships</div>
            </div>
          </div>
        `;
        break;
      }

      case 'mode': {
        const targetMode = args.toLowerCase();
        if (['experience', 'read'].includes(targetMode)) {
          const btn = document.getElementById('mode-toggle-btn');
          const isRead = document.documentElement.dataset.mode === 'read';
          if ((targetMode === 'read' && !isRead) || (targetMode === 'experience' && isRead)) {
            if (btn) btn.click();
          }
          resultHtml = `Display mode set to <strong class="term-highlight">${targetMode.toUpperCase()}</strong>.`;
        } else {
          isError = true;
          resultHtml = `<span class="term-error">Error: Invalid mode '${escapeHtml(args)}'. Choose from: experience | read</span>`;
        }
        break;
      }

      case 'audio': {
        const setting = args.toLowerCase();
        if (setting === 'on') {
          if (window.GokulAudio) window.GokulAudio.unmute();
          resultHtml = `Procedural Web Audio SFX <strong class="term-highlight">ENABLED</strong> (🔊).`;
        } else if (setting === 'off') {
          if (window.GokulAudio) window.GokulAudio.mute();
          resultHtml = `Procedural Web Audio SFX <span class="term-dim">MUTED</span> (🔇).`;
        } else {
          isError = true;
          resultHtml = `<span class="term-error">Usage: audio on | audio off (received '${escapeHtml(args)}')</span>`;
        }
        break;
      }

      case 'clear': {
        const body = document.getElementById('term-body');
        if (body) body.innerHTML = '';
        return;
      }

      case 'forget': {
        aiHistory = [];
        lastProjectSlug = null;
        resultHtml = `<div class="term-cmd-result"><span class="term-highlight">Conversation context cleared.</span> Starting fresh.</div>`;
        break;
      }

      case 'ask': {
        handleAskCommand(raw, args);
        return;
      }

      default: {
        const directProject = PORTFOLIO_DATA.projects.find((p) => p.slug === cmd || p.id === cmd);
        const looksLikeQuestion =
          Boolean(directProject) ||
          raw.includes(' ') ||
          raw.includes('?') ||
          /^(explain|describe|who|what|how|why|which|where|tell|show|summarize|problem|solution|stack|architecture|overview|compare)\b/i.test(raw);
        if (looksLikeQuestion) {
          handleAskCommand(raw, raw);
          return;
        }
        isError = true;
        resultHtml = `<span class="term-error">zsh: command not found: ${escapeHtml(cmd)}. Type <span class="term-highlight">help</span> to view supported commands, or ask a question about any project.</span>`;
        break;
      }
    }

    // Play feedback sound
    if (window.GokulAudio) {
      window.GokulAudio.play(isError ? 'terminalError' : 'terminalReturn');
    }

    // Print command execution with prompt echo
    const echoHtml = `
      <div class="term-cmd-echo">
        <span class="prompt-user">gokul</span><span class="prompt-at">@</span><span class="prompt-host">labs</span>:<span class="prompt-path">~</span><span class="prompt-sym">$</span>
        <span>${escapeHtml(raw)}</span>
      </div>
      ${resultHtml}
    `;

    printOutput(echoHtml);
  }

  function printOutputNode(htmlContent) {
    const body = document.getElementById('term-body');
    if (!body) return null;

    const entry = document.createElement('div');
    entry.className = 'term-history-entry';
    entry.innerHTML = htmlContent;
    body.appendChild(entry);
    body.scrollTop = body.scrollHeight;
    return entry;
  }

  function formatAiAnswerHtml(data) {
    const safeAnswer = escapeHtml(data.answer.trim()).replace(/\n/g, '<br>');

    const slugs = Array.isArray(data.relatedProjects) ? data.relatedProjects : [];
    const approved = Array.from(new Set(slugs.map((s) => String(s).toLowerCase().trim())))
      .filter((s) => Object.prototype.hasOwnProperty.call(APPROVED_PROJECT_MAP, s));

    let relatedHtml = '';
    if (approved.length > 0) {
      const links = approved
        .map((slug) => {
          const info = APPROVED_PROJECT_MAP[slug];
          return `<a href="${escapeHtml(info.caseStudy)}" class="term-url">${escapeHtml(info.name)} ↗</a>`;
        })
        .join(' · ');
      relatedHtml = `<br><br><span class="term-dim">Related project${approved.length > 1 ? 's' : ''}:</span> ${links}`;
    }

    const metaParts = [];
    if (typeof data.confidence === 'string' && VALID_CONFIDENCE.includes(data.confidence.toLowerCase())) {
      const conf = data.confidence.toLowerCase();
      metaParts.push(`Confidence: ${escapeHtml(conf.charAt(0).toUpperCase() + conf.slice(1))}`);
    }
    if (typeof data.provider === 'string' && data.provider.trim()) {
      const prov = data.provider.trim();
      metaParts.push(`Provider: ${escapeHtml(prov.charAt(0).toUpperCase() + prov.slice(1))}`);
    }

    const metaHtml = metaParts.length > 0
      ? `<br><span class="term-dim">${metaParts.join(' · ')}</span>`
      : '';

    return `<div class="term-cmd-result">${safeAnswer}${relatedHtml}${metaHtml}</div>`;
  }

  async function handleAskCommand(raw, query) {
    const trimmedQuery = (query || '').trim();
    const echoHtml = `
      <div class="term-cmd-echo">
        <span class="prompt-user">gokul</span><span class="prompt-at">@</span><span class="prompt-host">labs</span>:<span class="prompt-path">~</span><span class="prompt-sym">$</span>
        <span>${escapeHtml(raw)}</span>
      </div>
    `;

    if (!trimmedQuery) {
      if (window.GokulAudio) window.GokulAudio.play('terminalReturn');
      printOutput(`${echoHtml}${handleGroundedQuery('')}`);
      return;
    }

    if (isAiPending) {
      if (window.GokulAudio) window.GokulAudio.play('terminalError');
      printOutput(`${echoHtml}<div class="term-cmd-result term-dim">[AI ASSISTANT] A request is already in progress. Please wait.</div>`);
      return;
    }

    isAiPending = true;
    const entry = printOutputNode(`${echoHtml}<div class="term-cmd-result term-dim" data-ai-loading="true">[AI ASSISTANT] Thinking...</div>`);

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS) : null;

    const boundedMessage = trimmedQuery.slice(0, 1000);
    const boundedHistory = aiHistory.slice(-MAX_AI_HISTORY).map((item) => ({
      role: item.role,
      content: String(item.content || '').slice(0, 1000)
    }));

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: boundedMessage,
          history: boundedHistory
        }),
        signal: controller ? controller.signal : undefined
      });

      if (timer) clearTimeout(timer);

      let data = null;
      try {
        data = await response.json();
      } catch (parseErr) {
        data = null;
      }

      if (
        response.ok &&
        data &&
        data.status === 'success' &&
        typeof data.answer === 'string' &&
        data.answer.trim().length > 0
      ) {
        aiHistory.push({ role: 'user', content: boundedMessage });
        aiHistory.push({ role: 'assistant', content: data.answer.trim().slice(0, 1000) });
        if (aiHistory.length > MAX_AI_HISTORY) {
          aiHistory = aiHistory.slice(-MAX_AI_HISTORY);
        }

        if (window.GokulAudio) window.GokulAudio.play('terminalReturn');
        const rendered = formatAiAnswerHtml(data);
        if (entry) entry.innerHTML = `${echoHtml}${rendered}`;
        else printOutput(`${echoHtml}${rendered}`);
      } else {
        throw new Error('FALLBACK_REQUIRED');
      }
    } catch (err) {
      if (timer) clearTimeout(timer);
      if (window.GokulAudio) window.GokulAudio.play('terminalReturn');
      const fallbackHtml = handleGroundedQuery(trimmedQuery);
      const taggedFallback = `${fallbackHtml}<div class="term-dim" style="margin-top:6px;font-size:11px;">[Local Knowledge Engine]</div>`;
      if (entry) entry.innerHTML = `${echoHtml}${taggedFallback}`;
      else printOutput(`${echoHtml}${taggedFallback}`);
    } finally {
      isAiPending = false;
      const body = document.getElementById('term-body');
      if (body) body.scrollTop = body.scrollHeight;
    }
  }

  function formatProjectExplanation(project) {
    return `
      <div class="term-cmd-result">
        <strong class="term-highlight">${project.title}</strong><br>
        <span class="term-dim">${project.category} · "${project.tagline}"</span><br><br>
        • <strong>Problem:</strong> ${project.problem}<br>
        • <strong>Solution:</strong> ${project.solution}<br>
        • <strong>How It Helps:</strong> ${project.helps}<br>
        • <strong>Tech Stack:</strong> ${project.stack}<br>
        • <strong>Key Capabilities:</strong> ${project.highlights}<br><br>
        • <strong>Live Demo:</strong> <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="term-url">${project.url} ↗</a><br>
        • <strong>Source Code:</strong> <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="term-url">${project.github} ↗</a><br>
        • <strong>Case Study:</strong> <a href="${project.caseStudy}" class="term-url">${project.caseStudy} ↗</a>
      </div>
    `;
  }

  function detectProjectFromQuery(q) {
    const bySlug = (slug) => PORTFOLIO_DATA.projects.find((p) => p.slug === slug);
    if (q.includes('aheadguard') || q.includes('ahead guard') || q.includes('trust') || q.includes('recruitment') || q.includes('scam') || q.includes('fraud') || q.includes('phishing') || /\bproject\s*1\b/.test(q)) {
      return bySlug('aheadguard');
    }
    if (q.includes('valtora') || q.includes('venture') || q.includes('startup') || q.includes('market') || q.includes('tam') || q.includes('strategy') || q.includes('co-founder') || q.includes('cofounder') || /\bproject\s*2\b/.test(q)) {
      return bySlug('valtora');
    }
    if (q.includes('lifehub') || q.includes('life hub') || q.includes('productivity') || q.includes('habit') || q.includes('offline') || q.includes('indexeddb') || q.includes('timer') || /\bproject\s*3\b/.test(q)) {
      return bySlug('lifehub');
    }
    if (q.includes('teluguva') || q.includes('telugu') || q.includes('ocr') || q.includes('tesseract') || q.includes('translat') || q.includes('voice') || q.includes('linguistic') || /\bproject\s*4\b/.test(q)) {
      return bySlug('teluguva');
    }
    if (q.includes('devyatra') || q.includes('templeora') || q.includes('temple') || q.includes('heritage') || q.includes('pilgrimage') || q.includes('maplibre') || q.includes('sanctuary') || /\bproject\s*5\b/.test(q)) {
      return bySlug('devyatra');
    }
    if (q.includes('launchlens') || q.includes('launch lens') || q.includes('audit') || q.includes('lighthouse') || q.includes('playwright') || q.includes('seo') || q.includes('web quality') || q.includes('broken link') || /\bproject\s*6\b/.test(q)) {
      return bySlug('launchlens');
    }
    return null;
  }

  function detectAspectFromQuery(q) {
    if (q.includes('problem') || q.includes('challenge') || q.includes('pain point') || q.includes('why build') || q.includes('why was') || q.includes('issue')) {
      return 'problem';
    }
    if (q.includes('solution') || q.includes('approach') || q.includes('what does it do')) {
      return 'solution';
    }
    if (q.includes('help') || q.includes('impact') || q.includes('benefit') || q.includes('value') || q.includes('outcome') || q.includes('who is it for')) {
      return 'helps';
    }
    if (q.includes('stack') || q.includes('tech') || q.includes('framework') || q.includes('database') || q.includes('backend') || q.includes('frontend')) {
      return 'stack';
    }
    if (q.includes('architecture') || q.includes('how does it work') || q.includes('how it works') || q.includes('feature') || q.includes('capabilit') || q.includes('highlight')) {
      return 'architecture';
    }
    if (q.includes('link') || q.includes('url') || q.includes('demo') || q.includes('live') || q.includes('github') || q.includes('repo') || q.includes('case study')) {
      return 'links';
    }
    return null;
  }

  function formatProjectAspect(project, aspect) {
    const labels = {
      problem: 'Problem Statement',
      solution: 'Solution',
      helps: 'How It Helps',
      stack: 'Tech Stack',
      architecture: 'Architecture & Key Capabilities',
      links: 'Live Demo, Source & Case Study'
    };
    const bodyMap = {
      problem: project.problem,
      solution: project.solution,
      helps: project.helps,
      stack: project.stack,
      architecture: `${project.solution} Key capabilities: ${project.highlights}`,
      links: `Live Demo: <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="term-url">${project.url} ↗</a> · Source: <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="term-url">${project.github} ↗</a> · Case Study: <a href="${project.caseStudy}" class="term-url">${project.caseStudy} ↗</a>`
    };
    return `
      <div class="term-cmd-result">
        <strong class="term-highlight">${project.name} — ${labels[aspect]}:</strong><br><br>
        ${bodyMap[aspect]}<br><br>
        <span class="term-dim">Related:</span> <a href="${project.caseStudy}" class="term-url">Case Study ↗</a> · <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="term-url">Live Demo ↗</a><br>
        <em>Follow up with "solution", "how does it help?", "tech stack", or "architecture".</em>
      </div>
    `;
  }

  // Grounded AI Query Resolver (Zero Hallucinations)
  function handleGroundedQuery(query) {
    if (!query || !query.trim()) {
      return `<span class="term-dim">Usage: ask &lt;your question about Gokul's projects, background, or stack&gt;</span>`;
    }

    const q = query.toLowerCase().trim();
    const explicitProject = detectProjectFromQuery(q);
    const aspect = detectAspectFromQuery(q);

    if (explicitProject) {
      lastProjectSlug = explicitProject.slug;
      return aspect ? formatProjectAspect(explicitProject, aspect) : formatProjectExplanation(explicitProject);
    }

    // Follow-up aspect question about the most recently discussed project
    if (aspect && lastProjectSlug) {
      const ctxProject = PORTFOLIO_DATA.projects.find((p) => p.slug === lastProjectSlug);
      if (ctxProject) {
        return formatProjectAspect(ctxProject, aspect);
      }
    }

    // Aspect question across all 6 projects when no specific project is in context yet
    if (aspect && ['problem', 'solution', 'helps'].includes(aspect)) {
      const headingMap = {
        problem: 'Problem Statements Across All 6 Projects',
        solution: 'Solutions Across All 6 Projects',
        helps: 'How Each of the 6 Projects Helps'
      };
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">${headingMap[aspect]}:</strong><br><br>
          ${PORTFOLIO_DATA.projects.map((p, idx) => `
            <div>
              <strong>0${idx + 1}. ${p.name}:</strong> ${p[aspect]} <a href="${p.caseStudy}" class="term-url">Case Study ↗</a>
            </div>
          `).join('<br>')}
          <br><em>Ask about a specific project (e.g. "explain LaunchLens" or "AheadGuard problem statement") for a deeper breakdown.</em>
        </div>
      `;
    }

    // All Projects / AI Work Overview
    if (q.includes('project') || q.includes('built') || q.includes('build') || q.includes('product') || q.includes('work') || q.includes('ai ') || q.includes('compare') || q.includes('summar')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">All 6 Shipped Products by Gokul Karpurapu:</strong><br><br>
          ${PORTFOLIO_DATA.projects.map((p, idx) => `
            <div>
              <strong>0${idx + 1}. ${p.name}</strong> <span class="term-dim">(${p.category})</span><br>
              ${p.solution}<br>
              <span class="term-dim">Stack: ${p.stack}</span> · <a href="${p.caseStudy}" class="term-url">Case Study ↗</a> · <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="term-url">Live ↗</a>
            </div>
          `).join('<br>')}
          <br><em>Ask about any project by name (e.g. "explain LaunchLens" or "what is the problem statement?") for its full breakdown.</em>
        </div>
      `;
    }

    // Stack / Technologies
    if (aspect === 'stack' || q.includes('skill') || q.includes('language') || q.includes('tool')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Gokul's Technical Stack:</strong><br><br>
          • <strong>Frontend &amp; Motion:</strong> ${PORTFOLIO_DATA.skills.frontend}<br>
          • <strong>Backend &amp; Data:</strong> ${PORTFOLIO_DATA.skills.backend}<br>
          • <strong>AI Engineering:</strong> ${PORTFOLIO_DATA.skills.ai}<br>
          • <strong>Tooling &amp; Deploy:</strong> ${PORTFOLIO_DATA.skills.tooling}
        </div>
      `;
    }

    // Education / School
    if (q.includes('education') || q.includes('college') || q.includes('bits') || q.includes('scaler') || q.includes('study') || q.includes('degree')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Academic Profile:</strong><br>
          Gokul Karpurapu is pursuing dual CS foundations:<br>
          1. <strong>BITS Pilani</strong> — B.Sc. in Computer Science (core computing, algorithms, distributed systems)<br>
          2. <strong>Scaler School of Technology</strong> — Computer Science with AI focus (practical production systems, ML, scalable architecture)
        </div>
      `;
    }

    // Hire / Internship / Roles
    if (q.includes('hire') || q.includes('intern') || q.includes('job') || q.includes('work with') || q.includes('available') || q.includes('contact') || q.includes('email') || q.includes('resume')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Availability &amp; Contact:</strong><br>
          Gokul is currently available for <strong>AI Engineering, Full-Stack Software Engineering, and Product Builder internships</strong>.<br>
          • Direct Email: <a href="mailto:gokulkarpurapu@gmail.com" class="term-url">gokulkarpurapu@gmail.com</a><br>
          • LinkedIn: <a href="https://www.linkedin.com/in/gokul-karpurapu-8b234141b/" target="_blank" rel="noopener noreferrer" class="term-url">Connect on LinkedIn ↗</a><br>
          • Verified Resume: <a href="assets/resume/resume.html" target="_blank" rel="noopener noreferrer" class="term-url">View 1-Page A4 Resume ↗</a>
        </div>
      `;
    }

    // About Gokul / Philosophy / Journey
    if (q.includes('who is') || q.includes('about') || q.includes('gokul') || q.includes('philosophy') || q.includes('journey')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">About ${PORTFOLIO_DATA.name} (${PORTFOLIO_DATA.role}):</strong><br><br>
          ${PORTFOLIO_DATA.tagline} Gokul is a computer science student at <strong>BITS Pilani</strong> and <strong>Scaler School of Technology</strong> focused on AI, software engineering, and real-world product development.<br>
          • <strong>Philosophy:</strong> ${PORTFOLIO_DATA.philosophy} (${PORTFOLIO_DATA.doctrine})<br>
          • <strong>Shipped Work:</strong> 6 live products across digital trust, venture strategy, productivity, language accessibility, geospatial heritage, and web quality.
        </div>
      `;
    }

    // General Fallback
    return `
      <div class="term-cmd-result">
        <span class="term-highlight">Portfolio Knowledge Assistant:</span><br>
        Ask me about any of Gokul's 6 production builds (<strong>AheadGuard AI</strong>, <strong>VALTORA</strong>, <strong>LifeHub</strong>, <strong>Teluguva</strong>, <strong>DevYatra</strong>, <strong>LaunchLens</strong>), their problem statements, solutions, tech stack, or education.<br><br>
        <em>Examples: "Explain LaunchLens", "What is the problem statement?", "What stack does Gokul use?", or "Who is Gokul?"</em>
      </div>
    `;
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function openTerminal(triggerEl) {
    createTerminalDOM();
    const overlay = document.getElementById('terminal-overlay');
    const input = document.getElementById('terminal-input');
    if (!overlay) return;

    const activeTrigger = triggerEl && typeof triggerEl.focus === 'function'
      ? triggerEl
      : (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
    lastActiveElement = activeTrigger;

    overlay.setAttribute('aria-hidden', 'false');
    overlay.inert = false;
    setBackgroundInert(true);
    overlay.classList.add('is-open');
    isOpen = true;

    if (input) {
      input.focus({ preventScroll: true });
    }

    if (window.GokulAudio) {
      window.GokulAudio.play('click');
    }
  }

  function closeTerminal() {
    const overlay = document.getElementById('terminal-overlay');
    if (!overlay || !isOpen) return;

    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;
    isOpen = false;
    setBackgroundInert(false);

    const returnTarget = lastActiveElement;
    lastActiveElement = null;
    if (returnTarget && returnTarget.isConnected && typeof returnTarget.focus === 'function') {
      returnTarget.focus({ preventScroll: true });
    }
  }

  function toggleTerminal() {
    if (isOpen) closeTerminal();
    else openTerminal();
  }

  // Global Keyboard Shortcuts
  function initTerminalShortcuts() {
    createTerminalDOM();

    window.addEventListener('keydown', (e) => {
      // Backtick or tilde opens terminal (when not typing in another input/textarea)
      if ((e.key === '`' || e.key === '~') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeTerminal();
      }
    });

    // Wire trigger buttons
    const headerBtn = document.getElementById('terminal-trigger-btn');
    if (headerBtn) headerBtn.addEventListener('click', (e) => openTerminal(e.currentTarget));

    const heroBtn = document.getElementById('hero-terminal-btn');
    if (heroBtn) heroBtn.addEventListener('click', (e) => openTerminal(e.currentTarget));

    const mBtn = document.getElementById('m-btn-terminal');
    if (mBtn) {
      mBtn.addEventListener('click', (e) => {
        const trigger = e.currentTarget;
        if (window.closeMobileMenu) window.closeMobileMenu();
        openTerminal(trigger);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTerminalShortcuts);
  } else {
    initTerminalShortcuts();
  }

  // Public API
  window.openTerminal = openTerminal;
  window.closeTerminal = closeTerminal;
  window.toggleTerminal = toggleTerminal;
  window.askTerminalPrompt = function (question, triggerEl) {
    if (!question || typeof question !== 'string') return;
    openTerminal(triggerEl);
    executeCommand(`ask ${question.trim()}`);
  };
})();
