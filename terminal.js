/**
 * GOKUL LABS — Developer Terminal & Grounded AI Assistant Engine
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
      frontend: 'Next.js 16/15, React 19, TypeScript, Tailwind CSS v4, Three.js, WebGL, Web Audio API, WCAG AA Accessibility',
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
        tagline: 'Interactive 3D spatial atlas mapping thousands of sacred heritage sanctuaries across Bharat.',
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
    { name: 'mode <name>', desc: 'Switch 3D mode: harmonic | core | neural | orbit' },
    { name: 'audio <on|off>', desc: 'Toggle procedural Web Audio SFX' },
    { name: 'ask <query>', desc: 'Query Gokul\'s verified portfolio knowledge base' },
    { name: 'clear', desc: 'Clear the terminal output screen' }
  ];

  let commandHistory = [];
  let historyIndex = -1;
  let isOpen = false;
  let lastActiveElement = null;

  // Build Terminal DOM
  function createTerminalDOM() {
    if (document.getElementById('terminal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'terminal-overlay';
    overlay.className = 'terminal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Gokul Labs Developer Terminal');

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
            Welcome to the <strong>GOKUL LABS</strong> interactive shell.<br>
            Type <span class="term-highlight">help</span> for available commands, or <span class="term-highlight">ask &lt;query&gt;</span> to query Gokul's verified portfolio knowledge engine.
          </div>
        </div>

        <div class="terminal-quick-chips" aria-label="Quick Terminal Commands">
          <button type="button" class="term-chip" data-cmd="help">help</button>
          <button type="button" class="term-chip" data-cmd="projects">projects</button>
          <button type="button" class="term-chip" data-cmd="skills">skills</button>
          <button type="button" class="term-chip" data-cmd="education">education</button>
          <button type="button" class="term-chip" data-cmd="resume">resume</button>
          <button type="button" class="term-chip" data-cmd="mode neural">mode neural</button>
          <button type="button" class="term-chip" data-cmd="ask What is AheadGuard AI?">ask AheadGuard</button>
          <button type="button" class="term-chip" data-cmd="contact">contact</button>
          <button type="button" class="term-chip" data-cmd="clear">clear</button>
        </div>

        <div class="terminal-input-row">
          <div class="prompt-prefix">
            <span class="prompt-user">gokul</span><span class="prompt-at">@</span><span class="prompt-host">labs</span>:<span class="prompt-path">~</span><span class="prompt-sym">$</span>
          </div>
          <input type="text" class="terminal-input" id="terminal-input"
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
      e.preventDefault();
      handleTabCompletion(input);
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
        const mode = window.gokulArtifactInstallation ? window.gokulArtifactInstallation.getMode() : 'standard';
        const audioMuted = window.GokulAudio ? window.GokulAudio.isMuted() : true;
        resultHtml = `
          <div class="term-cmd-result">
            <span class="term-highlight">LIVE SYSTEM TELEMETRY:</span>
            <div class="term-table">
              <div class="term-table-key">3D Scene State</div>
              <div class="term-table-val">Active (Mode: <strong class="term-highlight">${mode.toUpperCase()}</strong>)</div>
              <div class="term-table-key">Audio SFX</div>
              <div class="term-table-val">${audioMuted ? 'Muted (🔇)' : 'Active (🔊)'}</div>
              <div class="term-table-key">Viewport</div>
              <div class="term-table-val">${window.innerWidth}px × ${window.innerHeight}px (DPR: ${window.devicePixelRatio || 1})</div>
              <div class="term-table-key">Color System</div>
              <div class="term-table-val">Midnight Black (#030507), Lime Green (#a3e635), Pure White (#ffffff)</div>
              <div class="term-table-key">Availability</div>
              <div class="term-table-val">Open for AI / Full-Stack Software Engineering Internships</div>
            </div>
          </div>
        `;
        break;
      }

      case 'mode': {
        const targetMode = args.toLowerCase();
        if (['harmonic', 'core', 'neural', 'orbit'].includes(targetMode)) {
          if (window.gokulArtifactInstallation) {
            window.gokulArtifactInstallation.setMode(targetMode);
            resultHtml = `Spatial 3D mode successfully set to <strong class="term-highlight">${targetMode.toUpperCase()}</strong>.`;
          } else {
            resultHtml = `Spatial 3D mode queued: ${targetMode.toUpperCase()}.`;
          }
        } else {
          isError = true;
          resultHtml = `<span class="term-error">Error: Invalid mode '${escapeHtml(args)}'. Choose from: harmonic | core | neural | orbit</span>`;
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

      case 'ask': {
        resultHtml = handleGroundedQuery(args);
        break;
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

    // Three.js / WebGL / Graphics
    if (q.includes('three.js') || q.includes('webgl') || q.includes('3d') || q.includes('graphics') || q.includes('shader')) {
      return `
        <div class="term-cmd-result">
          <strong class="term-highlight">3D &amp; Spatial Graphics Engineering:</strong><br>
          This portfolio features a bespoke Three.js WebGL spatial installation showcasing a multi-layered Quantum Crystal Core, Fibonacci Neural Point Cloud, and Gyroscopic Gimbal Rings with drag-to-orbit physics and 4 switchable operational modes.<br>
          • Try terminal command: <span class="term-highlight">mode neural</span> or <span class="term-highlight">mode core</span>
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
        I have verified information about Gokul's 5 production builds (<strong>AheadGuard AI</strong>, <strong>VALTORA</strong>, <strong>LifeHub</strong>, <strong>Teluguva</strong>, <strong>DevYatra</strong>), his technical stack (React 19, Next.js 16, Three.js, TypeScript, PostgreSQL), and education at BITS Pilani &amp; Scaler.<br><br>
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

  function openTerminal() {
    createTerminalDOM();
    const overlay = document.getElementById('terminal-overlay');
    const input = document.getElementById('terminal-input');
    if (!overlay) return;

    lastActiveElement = document.activeElement;
    overlay.classList.add('is-open');
    isOpen = true;

    if (input) {
      setTimeout(() => input.focus(), 50);
    }

    if (window.GokulAudio) {
      window.GokulAudio.play('click');
    }
  }

  function closeTerminal() {
    const overlay = document.getElementById('terminal-overlay');
    if (!overlay || !isOpen) return;

    overlay.classList.remove('is-open');
    isOpen = false;

    if (lastActiveElement && lastActiveElement.focus) {
      lastActiveElement.focus();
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
    if (headerBtn) headerBtn.addEventListener('click', openTerminal);

    const heroBtn = document.getElementById('hero-terminal-btn');
    if (heroBtn) heroBtn.addEventListener('click', openTerminal);

    const mBtn = document.getElementById('m-btn-terminal');
    if (mBtn) {
      mBtn.addEventListener('click', () => {
        if (window.closeMobileMenu) window.closeMobileMenu();
        openTerminal();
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
})();
