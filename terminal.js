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
        highlights: '12 structured claim categories, strict domain verification, recruiter identity corroboration, tamper-evident audit ledger.'
      },
      {
        id: 'valtora',
        slug: 'valtora',
        name: 'VALTORA',
        title: 'VALTORA — AI-Powered Market Entry & Product Strategy Intelligence',
        category: 'AI Strategy & Intelligence',
        tagline: 'Precision market intelligence before writing a single line of code.',
        url: 'https://valtora-swart.vercel.app/',
        github: 'https://github.com/gokul1599/valtora',
        caseStudy: 'work/valtora/index.html',
        highlights: 'Automated TAM/SAM estimation, competitor moat mapping, regulatory risk scoring, and interactive decision trees.'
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
        highlights: 'IndexedDB offline sync, time-blocked agenda, personal expense tracker, and zero-latency desktop keyboard navigation.'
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
        highlights: 'Contextual translation, phonetic transliteration, browser speech synthesis, and accessible dual-column interface.'
      },
      {
        id: 'devyatra',
        slug: 'devyatra',
        name: 'DevYatra / Templeora',
        title: 'DevYatra — Spatial Indic Heritage Intelligence & Sacred Sanctuary Atlas',
        category: 'Cultural AI & Spatial Mapping',
        tagline: 'Interactive geospatial atlas mapping thousands of sacred heritage sanctuaries across Bharat.',
        url: 'https://templeora.vercel.app/',
        github: 'https://github.com/gokul1599/templeora',
        caseStudy: 'work/devyatra/index.html',
        highlights: 'MapLibre GL custom geo-renderings, architectural chronology timelines, cultural preservation metadata, and offline vector caching.'
      }
    ]
  };

  const COMMAND_LIST = [
    { name: 'help', desc: 'Display available commands' },
    { name: 'about', desc: 'Summary of Gokul Karpurapu & engineering focus' },
    { name: 'projects', desc: 'List all 5 production projects with live URLs' },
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
    devyatra: { name: 'DevYatra / Templeora', caseStudy: 'work/devyatra/index.html' }
  });
  const VALID_CONFIDENCE = ['high', 'medium', 'low'];
  const MAX_AI_HISTORY = 8;
  const CLIENT_TIMEOUT_MS = 14000;

  let commandHistory = [];
  let historyIndex = -1;
  let aiHistory = [];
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
            Automated knowledge engine grounded in Gokul's verified portfolio (not live human chat). Type <span class="term-highlight">help</span> or <span class="term-highlight">ask &lt;query&gt;</span>.
          </div>
        </div>

        <div class="terminal-quick-chips" aria-label="Quick Terminal Commands">
          <button type="button" class="term-chip" data-cmd="ask What projects has Gokul built?">ask projects</button>
          <button type="button" class="term-chip" data-cmd="ask Explain the architecture of AheadGuard AI.">ask AheadGuard</button>
          <button type="button" class="term-chip" data-cmd="ask What technologies does Gokul work with?">ask stack</button>
          <button type="button" class="term-chip" data-cmd="ask Which project demonstrates his AI engineering work?">ask AI work</button>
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
                 placeholder="Type a command or ask a question...">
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
            <span class="term-highlight">PRODUCTION WORK (05 PRODUCTS):</span><br><br>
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
        resultHtml = `<div class="term-cmd-result"><span class="term-highlight">Conversation context cleared.</span> Starting fresh.</div>`;
        break;
      }

      case 'ask': {
        handleAskCommand(raw, args);
        return;
      }

      default: {
        isError = true;
        resultHtml = `<span class="term-error">zsh: command not found: ${escapeHtml(cmd)}. Type <span class="term-highlight">help</span> to view supported commands.</span>`;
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

  // Grounded AI Query Resolver (Zero Hallucinations)
  function handleGroundedQuery(query) {
    if (!query || !query.trim()) {
      return `<span class="term-dim">Usage: ask &lt;your question about Gokul's projects, background, or stack&gt;</span>`;
    }

    const q = query.toLowerCase().trim();

    // 1. AheadGuard AI
    if (q.includes('aheadguard') || q.includes('trust') || q.includes('recruitment safety') || q.includes('scam')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">AheadGuard AI — Grounded Overview:</strong><br>
          AheadGuard AI is an evidence-first digital trust and recruitment safety platform designed to investigate suspicious recruitment offers, job listings, recruiter identities, and payment demands before taking action.<br><br>
          • <strong>Key Innovation:</strong> 12 structured claim categories with automated browser verification.<br>
          • <strong>Integrity:</strong> Domain boundary validation, ATS tenant verification, and tamper-evident audit ledger.<br>
          • <strong>Live Demo:</strong> <a href="https://aheadguard-ai.vercel.app/" target="_blank" class="term-url">aheadguard-ai.vercel.app ↗</a><br>
          • <strong>Case Study:</strong> <a href="work/aheadguard/index.html" class="term-url">Read Case Study ↗</a>
        </div>
      `;
    }

    // 2. Valtora
    if (q.includes('valtora') || q.includes('market') || q.includes('tam') || q.includes('strategy')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">VALTORA — Grounded Overview:</strong><br>
          VALTORA is an AI-powered market entry and product strategy engine that generates market size estimations (TAM/SAM/SOM), competitor moat matrices, and stress-tests business risk before code is written.<br><br>
          • <strong>Live Demo:</strong> <a href="https://valtora-swart.vercel.app/" target="_blank" class="term-url">valtora-swart.vercel.app ↗</a><br>
          • <strong>Case Study:</strong> <a href="work/valtora/index.html" class="term-url">Read Case Study ↗</a>
        </div>
      `;
    }

    // 3. LifeHub
    if (q.includes('lifehub') || q.includes('productivity') || q.includes('offline') || q.includes('indexeddb')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">LifeHub — Grounded Overview:</strong><br>
          LifeHub is a local-first daily command deck and personal OS built for engineers. It combines offline agenda planning, expense tracking, weather feeds, and rapid keyboard-first workflows using IndexedDB.<br><br>
          • <strong>Live Demo:</strong> <a href="https://lifehub-sage.vercel.app/" target="_blank" class="term-url">lifehub-sage.vercel.app ↗</a><br>
          • <strong>Case Study:</strong> <a href="work/lifehub/index.html" class="term-url">Read Case Study ↗</a>
        </div>
      `;
    }

    // 4. Teluguva
    if (q.includes('teluguva') || q.includes('telugu') || q.includes('language') || q.includes('linguistic')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Teluguva — Grounded Overview:</strong><br>
          Teluguva is a contextual regional language accessibility bridge that makes digital content understandable through intuitive Telugu translations, phonetic transliteration, and voice synthesis.<br><br>
          • <strong>Live Demo:</strong> <a href="https://teluguva.vercel.app" target="_blank" class="term-url">teluguva.vercel.app ↗</a><br>
          • <strong>Case Study:</strong> <a href="work/teluguva/index.html" class="term-url">Read Case Study ↗</a>
        </div>
      `;
    }

    // 5. DevYatra / Templeora
    if (q.includes('devyatra') || q.includes('templeora') || q.includes('heritage') || q.includes('maplibre') || q.includes('sanctuary')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">DevYatra (Templeora) — Grounded Overview:</strong><br>
          DevYatra is a spatial Indic heritage intelligence platform and sacred sanctuary atlas, utilizing MapLibre GL for custom spatial cartography, chronological timelines, and offline vector storage.<br><br>
          • <strong>Live Demo:</strong> <a href="https://templeora.vercel.app/" target="_blank" class="term-url">templeora.vercel.app ↗</a><br>
          • <strong>Case Study:</strong> <a href="work/devyatra/index.html" class="term-url">Read Case Study ↗</a>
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

    // Portfolio Motion, Intro & Interactive Engineering
    if (q.includes('three.js') || q.includes('webgl') || q.includes('3d') || q.includes('graphics') || q.includes('shader') || q.includes('motion') || q.includes('intro') || q.includes('carousel')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Portfolio Motion &amp; Interactive Architecture:</strong><br>
          GOKUL KARPURAPU opens with a rope-pulled SVG theatre curtain &amp; articulated character intro, transitioning into a Canvas 2D warm editorial sky backdrop and a concave CSS 3D 5-project carousel with autoplay and pause/resume controls.<br>
          • Try terminal command: <span class="term-highlight">mode read</span> or <span class="term-highlight">mode experience</span>
        </div>
      `;
    }

    // Hire / Internship / Roles
    if (q.includes('hire') || q.includes('intern') || q.includes('job') || q.includes('work with') || q.includes('available')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">Availability for Opportunities:</strong><br>
          Gokul is currently available for <strong>AI Engineering, Full-Stack Software Engineering, and Product Builder internships</strong>.<br>
          • Direct Email: <a href="mailto:gokulkarpurapu@gmail.com" class="term-url">gokulkarpurapu@gmail.com</a><br>
          • LinkedIn: <a href="https://www.linkedin.com/in/gokul-karpurapu-8b234141b/" target="_blank" class="term-url">Connect on LinkedIn ↗</a><br>
          • Verified Resume: <a href="assets/resume/resume.html" target="_blank" class="term-url">View 1-Page A4 Resume ↗</a>
        </div>
      `;
    }

    // General Fallback
    return `
      <div class="term-cmd-result">
        <span class="term-highlight">Portfolio Knowledge Assistant:</span><br>
        I have verified information about Gokul's 5 production builds (<strong>AheadGuard AI</strong>, <strong>VALTORA</strong>, <strong>LifeHub</strong>, <strong>Teluguva</strong>, <strong>DevYatra</strong>), his technical stack (React 19, Next.js 16, TypeScript, PostgreSQL, Canvas 2D, SVG Motion), and education at BITS Pilani &amp; Scaler.<br><br>
        <em>Try asking: "Tell me about AheadGuard AI", "What stack does Gokul use?", or "Where did Gokul study?"</em>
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
