/**
 * GOKUL LABS — Reusable Case Study Side Navigation, Search & Reading Progress
 * Automatically discovers sections inside every case study page, highlights
 * the active section on scroll, and provides keyboard-accessible topic search.
 */
(function () {
  'use strict';

  function initCaseStudyNav() {
    if (!document.body.classList.contains('case-study-page')) return;
    window.GokulCaseStudyNav = true;

    const main = document.querySelector('main.cs-container');
    const hero = document.querySelector('.cs-hero');
    const rawSections = Array.from(document.querySelectorAll('main.cs-container > section.cs-section'));
    if (!main || !hero || !rawSections.length) return;

    // Infer project key for accent theming if data-project not set
    if (!document.body.dataset.project) {
      const path = window.location.pathname.toLowerCase();
      const match = path.match(/\/work\/(aheadguard|valtora|lifehub|teluguva|devyatra|launchlens)\b/);
      if (match) document.body.dataset.project = match[1];
    }

    // 0. Project-Themed Ambient Backdrop Layer
    if (!document.querySelector('.cs-theme-backdrop')) {
      const backdropTheme = document.createElement('div');
      backdropTheme.className = 'cs-theme-backdrop';
      backdropTheme.setAttribute('aria-hidden', 'true');
      backdropTheme.innerHTML =
        '<div class="cs-theme-world-img"></div>' +
        '<div class="cs-theme-orb cs-theme-orb-a"></div>' +
        '<div class="cs-theme-orb cs-theme-orb-b"></div>' +
        '<div class="cs-theme-grid"></div>';
      document.body.insertBefore(backdropTheme, document.body.firstChild);
    }

    const usedIds = new Set();
    const sections = rawSections.map((sec, idx) => {
      const h2 = sec.querySelector('.cs-sec-head h2, h2');
      const numEl = sec.querySelector('.cs-num');
      const title = h2 ? h2.textContent.trim() : `Section ${idx + 1}`;
      const num = numEl ? numEl.textContent.trim() : String(idx + 1).padStart(2, '0');
      let id = sec.id;
      if (!id) {
        id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `section-${idx + 1}`;
        while (usedIds.has(id)) id += `-${idx + 1}`;
        sec.id = id;
      }
      usedIds.add(id);
      const bodyText = sec.textContent.replace(/\s+/g, ' ').trim();
      return { id, num, title, bodyText, el: sec };
    });

    // 1. Reading Progress Bar
    const progressWrap = document.createElement('div');
    progressWrap.className = 'cs-reading-progress';
    progressWrap.setAttribute('aria-hidden', 'true');
    const progressFill = document.createElement('div');
    progressFill.className = 'cs-reading-progress-fill';
    progressWrap.appendChild(progressFill);
    document.body.appendChild(progressWrap);

    // 2. Desktop Vertical Side Navigation
    const sideNav = document.createElement('aside');
    sideNav.className = 'cs-side-nav';
    sideNav.setAttribute('aria-label', 'Case study section navigation');

    const searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.className = 'cs-side-search-btn';
    searchBtn.setAttribute('aria-label', 'Search case study sections');
    searchBtn.innerHTML = `<span class="cs-side-search-left"><span aria-hidden="true">⌕</span><span>Search topics…</span></span><span class="cs-side-kbd">/</span>`;
    sideNav.appendChild(searchBtn);

    const metaRow = document.createElement('div');
    metaRow.className = 'cs-side-meta';
    const metaLabel = document.createElement('span');
    metaLabel.textContent = 'SECTIONS';
    const metaPct = document.createElement('span');
    metaPct.textContent = '0%';
    metaRow.append(metaLabel, metaPct);
    sideNav.appendChild(metaRow);

    const list = document.createElement('ul');
    list.className = 'cs-side-list';
    const desktopLinks = new Map();

    sections.forEach((s, idx) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'cs-side-link' + (idx === 0 ? ' is-active' : '');
      a.href = `#${s.id}`;
      a.innerHTML = `<span class="cs-side-num">${s.num}</span><span>${escapeHtml(s.title)}</span>`;
      if (idx === 0) a.setAttribute('aria-current', 'location');
      a.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToSection(s.id, false);
      });
      li.appendChild(a);
      list.appendChild(li);
      desktopLinks.set(s.id, a);
    });
    sideNav.appendChild(list);
    document.body.appendChild(sideNav);

    // 3. Tablet & Mobile Compact Navigator
    const mobileBar = document.createElement('div');
    mobileBar.className = 'cs-mobile-nav';
    const mobileToggle = document.createElement('button');
    mobileToggle.type = 'button';
    mobileToggle.className = 'cs-mobile-toggle';
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.innerHTML = `<span class="cs-side-num">${sections[0].num}</span><span class="cs-mobile-current">${escapeHtml(sections[0].title)}</span><span aria-hidden="true">▾</span>`;

    const mobileSearchBtn = document.createElement('button');
    mobileSearchBtn.type = 'button';
    mobileSearchBtn.className = 'cs-mobile-search-btn';
    mobileSearchBtn.setAttribute('aria-label', 'Search case study');
    mobileSearchBtn.textContent = '⌕ Search';

    mobileBar.append(mobileToggle, mobileSearchBtn);
    hero.insertAdjacentElement('afterend', mobileBar);

    const mobileDrawer = document.createElement('nav');
    mobileDrawer.className = 'cs-mobile-drawer';
    mobileDrawer.setAttribute('aria-label', 'Case study sections');
    const mobileList = document.createElement('ul');
    mobileList.className = 'cs-side-list';
    const mobileLinks = new Map();

    sections.forEach((s, idx) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'cs-side-link' + (idx === 0 ? ' is-active' : '');
      a.href = `#${s.id}`;
      a.innerHTML = `<span class="cs-side-num">${s.num}</span><span>${escapeHtml(s.title)}</span>`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        closeMobileDrawer();
        navigateToSection(s.id, false);
      });
      li.appendChild(a);
      mobileList.appendChild(li);
      mobileLinks.set(s.id, a);
    });
    mobileDrawer.appendChild(mobileList);
    document.body.appendChild(mobileDrawer);

    function closeMobileDrawer() {
      mobileDrawer.classList.remove('is-open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }

    mobileToggle.addEventListener('click', () => {
      const open = !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', open);
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // 4. Floating Search Modal
    const backdrop = document.createElement('div');
    backdrop.className = 'cs-search-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Search case study sections');
    backdrop.innerHTML = `
      <div class="cs-search-modal">
        <div class="cs-search-head">
          <span aria-hidden="true">⌕</span>
          <input type="search" class="cs-search-input" placeholder="Search sections (e.g. System Architecture, Pipeline, Challenges)…" aria-label="Search case study sections">
          <button type="button" class="cs-search-clear" aria-label="Clear search" hidden>Clear</button>
          <button type="button" class="cs-search-close" aria-label="Close search">ESC</button>
        </div>
        <div class="cs-search-results" role="listbox" aria-label="Matching sections"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const searchInput = backdrop.querySelector('.cs-search-input');
    const clearBtn = backdrop.querySelector('.cs-search-clear');
    const closeBtn = backdrop.querySelector('.cs-search-close');
    const resultsBox = backdrop.querySelector('.cs-search-results');

    let lastFocus = null;
    let selectedIdx = 0;
    let currentMatches = sections;

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function highlightMatch(text, query) {
      const safe = escapeHtml(text);
      if (!query) return safe;
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return safe.replace(new RegExp(`(${escaped})`, 'ig'), '<mark>$1</mark>');
    }

    function renderResults(query) {
      const q = query.trim();
      clearBtn.hidden = !q;
      const ql = q.toLowerCase();

      currentMatches = !ql
        ? sections
        : sections.filter((s) => s.title.toLowerCase().includes(ql) || s.bodyText.toLowerCase().includes(ql));

      resultsBox.textContent = '';
      if (!currentMatches.length) {
        const empty = document.createElement('div');
        empty.className = 'cs-search-empty';
        empty.textContent = `No sections matched "${q}". Try "Architecture", "Problem", or "Decisions".`;
        resultsBox.appendChild(empty);
        return;
      }

      selectedIdx = 0;
      currentMatches.forEach((s, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cs-search-item' + (idx === 0 ? ' is-selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');

        let snippet = s.bodyText.slice(0, 120);
        if (ql) {
          const pos = s.bodyText.toLowerCase().indexOf(ql);
          if (pos > 40) {
            snippet = '…' + s.bodyText.slice(Math.max(0, pos - 30), pos + 90) + '…';
          } else {
            snippet = s.bodyText.slice(0, 120) + (s.bodyText.length > 120 ? '…' : '');
          }
        }

        btn.innerHTML = `
          <div class="cs-search-item-head">
            <span class="cs-search-item-num">${s.num}</span>
            <span>${highlightMatch(s.title, q)}</span>
          </div>
          <div class="cs-search-item-snippet">${highlightMatch(snippet, q)}</div>
        `;
        btn.addEventListener('click', () => {
          closeSearch();
          navigateToSection(s.id, true);
        });
        resultsBox.appendChild(btn);
      });
    }

    function openSearch() {
      lastFocus = document.activeElement;
      closeMobileDrawer();
      backdrop.classList.add('is-open');
      renderResults(searchInput.value);
      window.requestAnimationFrame(() => searchInput.focus());
    }

    function closeSearch() {
      backdrop.classList.remove('is-open');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    searchBtn.addEventListener('click', openSearch);
    mobileSearchBtn.addEventListener('click', openSearch);
    closeBtn.addEventListener('click', closeSearch);
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      renderResults('');
      searchInput.focus();
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSearch();
    });

    searchInput.addEventListener('input', () => renderResults(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      const items = Array.from(resultsBox.querySelectorAll('.cs-search-item'));
      if (e.key === 'ArrowDown' && items.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
      } else if (e.key === 'ArrowUp' && items.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
      } else if (e.key === 'Enter' && currentMatches[selectedIdx]) {
        e.preventDefault();
        const targetId = currentMatches[selectedIdx].id;
        closeSearch();
        navigateToSection(targetId, true);
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
        return;
      } else {
        return;
      }

      items.forEach((el, i) => {
        el.classList.toggle('is-selected', i === selectedIdx);
        el.setAttribute('aria-selected', i === selectedIdx ? 'true' : 'false');
        if (i === selectedIdx) el.scrollIntoView({ block: 'nearest' });
      });
    });

    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      const inInput = tag === 'input' || tag === 'textarea' || (document.activeElement && document.activeElement.isContentEditable);
      if ((e.key === '/' && !inInput) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        e.preventDefault();
        closeSearch();
      }
    });

    // 5. Active Highlighting, Direct Navigation & Reading Progress
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeId = sections[0].id;

    function setActiveSection(id) {
      if (!id) return;
      activeId = id;
      const found = sections.find((s) => s.id === id);
      if (found) {
        const numSpan = mobileToggle.querySelector('.cs-side-num');
        const txtSpan = mobileToggle.querySelector('.cs-mobile-current');
        if (numSpan) numSpan.textContent = found.num;
        if (txtSpan) txtSpan.textContent = found.title;
      }

      [desktopLinks, mobileLinks].forEach((map) => {
        map.forEach((link, key) => {
          const active = key === id;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }

    function navigateToSection(id, highlight) {
      const target = document.getElementById(id);
      if (!target) return;
      setActiveSection(id);
      target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
      if (highlight) {
        target.classList.add('is-search-target');
        window.setTimeout(() => target.classList.remove('is-search-target'), 1600);
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length) setActiveSection(visible[0].target.id);
        },
        { rootMargin: '-110px 0px -58% 0px', threshold: [0.05, 0.25] }
      );
      sections.forEach((s) => observer.observe(s.el));
      window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
    }

    // 6. Scroll-Triggered Section & Staggered Card Animations
    const itemSelector = [
      '.cs-card',
      '.cs-card-panel',
      '.cs-arch-card',
      '.cs-decision-card',
      '.cs-node',
      '.cs-meta-item',
      '.cs-gallery-card',
      '.cs-callout',
      '.cs-pipeline-node',
      '.cs-flow-node',
      '.risk-tier-card',
      '.tier-card',
      '.cs-screenshot-frame',
      '.cs-prose'
    ].join(',');

    if (!reduced.matches && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('cs-anim-ready');

      const heroChildren = Array.from(hero.children);
      heroChildren.forEach((child, idx) => {
        child.classList.add('cs-hero-animate');
        child.style.setProperty('--cs-stagger', `${Math.min(idx * 75, 360)}ms`);
      });
      requestAnimationFrame(() => {
        heroChildren.forEach((child) => child.classList.add('is-revealed'));
      });

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -48px 0px', threshold: 0.06 }
      );

      sections.forEach((s) => {
        s.el.classList.add('cs-reveal-section');
        const items = Array.from(s.el.querySelectorAll(itemSelector));
        items.forEach((item, idx) => {
          item.classList.add('cs-reveal-item');
          item.style.setProperty('--cs-stagger', `${Math.min(idx * 65, 390)}ms`);
        });
        const rect = s.el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) {
          s.el.classList.add('is-revealed');
        } else {
          revealObserver.observe(s.el);
        }
      });

      window.addEventListener('pagehide', () => revealObserver.disconnect(), { once: true });
    }

    function updateProgress() {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      const pct = Math.round(ratio * 100);
      progressFill.style.width = `${pct}%`;
      metaPct.textContent = `${pct}%`;
      doc.style.setProperty('--cs-scroll', ratio.toFixed(4));
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    // 7. Case Study WebGL FBO Fluid Ripple + Hover Distortion + Custom Cursor
    initCaseStudyEffects(document.body.dataset.project || 'aheadguard', reduced);
  }

  function initCaseStudyEffects(projectKey, reduced) {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const backdropEl = document.querySelector('.cs-theme-backdrop');
    if (!backdropEl || reduced.matches) return;

    const PROJECT_IMGS = {
      aheadguard: '../../assets/backgrounds/projects/aheadguard_ai_bg_1796286036527.jpg',
      valtora: '../../assets/backgrounds/projects/valtora_universe_bg_1796286036937.jpg',
      lifehub: '../../assets/backgrounds/projects/lifehub_ecosystem_bg_1796286037564.jpg',
      teluguva: '../../assets/backgrounds/projects/teluguva_heritage_bg_1796286039045.jpg',
      devyatra: '../../assets/backgrounds/projects/devyatra_journey_bg_1796286039192.jpg',
      launchlens: '../../assets/backgrounds/a_wide_cinematic_ultra_detailed_dark_sci_fi_ethe.png'
    };
    const imgUrl = PROJECT_IMGS[projectKey] || PROJECT_IMGS.aheadguard;

    // Context-aware cursor (desktop fine pointer only)
    let csCursor = null;
    let cX = -100, cY = -100, cTX = -100, cTY = -100, cVis = false;
    if (finePointer.matches) {
      csCursor = document.createElement('div');
      csCursor.className = 'cs-env-cursor';
      csCursor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(csCursor);
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'cs-webgl-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    backdropEl.insertBefore(canvas, backdropEl.firstChild);

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    function link(vsSrc, fsSrc) {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      return prog;
    }

    const quadVs = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fboFs = `
      precision highp float;
      uniform sampler2D uPrev;
      uniform vec2 uMouse;
      uniform float uVel;
      uniform float uAspect;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main() {
        float c = texture2D(uPrev, vUv).r;
        float n1 = texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).r;
        float n2 = texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).r;
        float n3 = texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).r;
        float n4 = texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).r;
        float blur = (c * 2.0 + n1 + n2 + n3 + n4) / 6.0;
        vec2 d = vUv - uMouse;
        d.x *= uAspect;
        float active = uVel > 0.004 ? clamp(uVel * 1.45 + 0.25, 0.0, 1.0) : 0.0;
        float brush = smoothstep(0.095, 0.0, length(d)) * active * 0.85;
        float nextV = clamp(blur * 0.968 + brush, 0.0, 1.0);
        gl_FragColor = vec4(nextV, nextV, nextV, 1.0);
      }
    `;

    const mainFs = `
      precision highp float;
      uniform sampler2D uTex;
      uniform sampler2D uRipple;
      uniform vec2 uTexel;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uHover;
      uniform float uVel;
      uniform float uViewAspect;
      uniform float uImgAspect;
      uniform float uHasTex;
      varying vec2 vUv;

      vec2 coverUv(vec2 uv, float va, float ia) {
        vec2 r = uv;
        if (va > ia) {
          r.y = (uv.y - 0.5) * (ia / max(0.001, va)) + 0.5;
        } else {
          r.x = (uv.x - 0.5) * (va / max(0.001, ia)) + 0.5;
        }
        return clamp((r - 0.5) * 0.94 + 0.5, 0.002, 0.998);
      }

      vec3 sampleSoft(sampler2D tex, vec2 uv, float r) {
        vec3 c = texture2D(tex, uv).rgb * 0.50;
        c += texture2D(tex, clamp(uv + vec2( r,  r), 0.002, 0.998)).rgb * 0.25;
        c += texture2D(tex, clamp(uv + vec2(-r, -r), 0.002, 0.998)).rgb * 0.25;
        return c;
      }

      void main() {
        if (uHasTex < 0.5) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
          return;
        }
        float hC = texture2D(uRipple, vUv).r;
        float hR = texture2D(uRipple, vUv + vec2(uTexel.x * 4.0, 0.0)).r;
        float hL = texture2D(uRipple, vUv - vec2(uTexel.x * 4.0, 0.0)).r;
        float hU = texture2D(uRipple, vUv + vec2(0.0, uTexel.y * 4.0)).r;
        float hD = texture2D(uRipple, vUv - vec2(0.0, uTexel.y * 4.0)).r;
        vec2 grad = vec2(hR - hL, hU - hD);

        float waterMask = smoothstep(0.32, 0.03, vUv.y);
        vec2 waterWave = vec2(sin(vUv.y * 58.0 - uTime * 1.3 + vUv.x * 8.0) * 0.0024, 0.0) * waterMask;
        vec2 parallax = vec2(-uPointer.x, uPointer.y) * 0.018;

        float warp = 0.095 * (1.0 + uHover * 0.95);
        vec2 baseUv = vUv - grad * warp + parallax + waterWave;
        float chroma = 0.045 + uVel * 0.08 + uHover * 0.06;
        float blurR = 0.0045 * (1.0 - clamp(hC * 0.65, 0.0, 0.65));

        vec3 col = sampleSoft(uTex, coverUv(baseUv, uViewAspect, uImgAspect), blurR);
        if (length(grad) > 0.002) {
          col.r = sampleSoft(uTex, coverUv(baseUv + grad * chroma, uViewAspect, uImgAspect), blurR).r;
          col.b = sampleSoft(uTex, coverUv(baseUv - grad * chroma, uViewAspect, uImgAspect), blurR).b;
        }

        col += vec3(0.08, 0.10, 0.09) * hC * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const fboProg = link(quadVs, fboFs);
    const mainProg = link(quadVs, mainFs);
    if (!fboProg || !mainProg) return;

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const fboSize = 192;
    function makeTarget() {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fboSize, fboSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb };
    }
    let rtA = makeTarget();
    let rtB = makeTarget();

    const bgTex = gl.createTexture();
    let hasTex = 0;
    let imgAspect = 16 / 9;
    const img = new Image();
    img.onload = () => {
      imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      hasTex = 1;
    };
    img.src = imgUrl;

    let w = window.innerWidth, h = window.innerHeight;
    function resizeCanvas() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.25 : 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let uvX = 0.5, uvY = 0.5, prevUvX = 0.5, prevUvY = 0.5;
    let pX = 0, pY = 0, sPX = 0, sPY = 0, vel = 0;
    let targetHover = 0, smoothHover = 0;

    window.addEventListener('pointermove', (e) => {
      uvX = Math.min(1, Math.max(0, e.clientX / Math.max(1, w)));
      uvY = Math.min(1, Math.max(0, 1 - e.clientY / Math.max(1, h)));
      pX = uvX - 0.5;
      pY = (e.clientY / Math.max(1, h)) - 0.5;
      if (csCursor && e.pointerType === 'mouse') {
        cTX = e.clientX;
        cTY = e.clientY;
        if (!cVis) { cVis = true; cX = cTX; cY = cTY; csCursor.classList.add('is-visible'); }
        const cardHit = e.target && e.target.closest ? e.target.closest('.cs-card,.cs-card-panel,.cs-arch-card,.cs-decision-card,.cs-node,.cs-gallery-card,.cs-screenshot-frame') : null;
        const linkHit = e.target && e.target.closest ? e.target.closest('a,button,[role="button"]') : null;
        csCursor.classList.toggle('is-card', Boolean(cardHit) && !linkHit);
        csCursor.classList.toggle('is-link', Boolean(linkHit));
        targetHover = (cardHit || linkHit) ? 1 : 0;
        if (cardHit || linkHit) vel = Math.max(vel, 0.35);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (csCursor) { cVis = false; csCursor.classList.remove('is-visible', 'is-link', 'is-card'); }
      targetHover = 0;
    });

    let raf = 0;
    let start = 0;
    function frame(ts) {
      if (document.hidden) { raf = 0; return; }
      if (!start) start = ts;
      const t = (ts - start) / 1000;

      const instV = Math.min(1, Math.hypot(uvX - prevUvX, uvY - prevUvY) * 22);
      prevUvX = uvX; prevUvY = uvY;
      vel += (instV - vel) * 0.25;
      sPX += (pX - sPX) * 0.08;
      sPY += (pY - sPY) * 0.08;
      smoothHover += (targetHover - smoothHover) * 0.1;

      if (csCursor && cVis) {
        cX += (cTX - cX) * 0.18;
        cY += (cTY - cY) * 0.18;
        csCursor.style.transform = `translate3d(${cX.toFixed(1)}px, ${cY.toFixed(1)}px, 0)`;
      }

      // FBO pass
      gl.bindFramebuffer(gl.FRAMEBUFFER, rtA.fb);
      gl.viewport(0, 0, fboSize, fboSize);
      gl.useProgram(fboProg);
      const aPos1 = gl.getAttribLocation(fboProg, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.enableVertexAttribArray(aPos1);
      gl.vertexAttribPointer(aPos1, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, rtB.tex);
      gl.uniform1i(gl.getUniformLocation(fboProg, 'uPrev'), 0);
      gl.uniform2f(gl.getUniformLocation(fboProg, 'uMouse'), uvX, uvY);
      gl.uniform1f(gl.getUniformLocation(fboProg, 'uVel'), vel);
      gl.uniform1f(gl.getUniformLocation(fboProg, 'uAspect'), w / Math.max(1, h));
      gl.uniform2f(gl.getUniformLocation(fboProg, 'uTexel'), 1 / fboSize, 1 / fboSize);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const tmp = rtA; rtA = rtB; rtB = tmp;

      // Main pass
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(mainProg);
      const aPos2 = gl.getAttribLocation(mainProg, 'aPos');
      gl.enableVertexAttribArray(aPos2);
      gl.vertexAttribPointer(aPos2, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.uniform1i(gl.getUniformLocation(mainProg, 'uTex'), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, rtB.tex);
      gl.uniform1i(gl.getUniformLocation(mainProg, 'uRipple'), 1);
      gl.uniform2f(gl.getUniformLocation(mainProg, 'uTexel'), 1 / fboSize, 1 / fboSize);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uTime'), t);
      gl.uniform2f(gl.getUniformLocation(mainProg, 'uPointer'), sPX, sPY);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uHover'), smoothHover);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uVel'), vel);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uViewAspect'), w / Math.max(1, h));
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uImgAspect'), imgAspect);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uHasTex'), hasTex);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = window.requestAnimationFrame(frame);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !raf) raf = window.requestAnimationFrame(frame);
    });
    window.addEventListener('pagehide', () => {
      if (raf) window.cancelAnimationFrame(raf);
      gl.deleteTexture(bgTex);
      gl.deleteTexture(rtA.tex);
      gl.deleteTexture(rtB.tex);
      gl.deleteFramebuffer(rtA.fb);
      gl.deleteFramebuffer(rtB.fb);
      gl.deleteBuffer(vbo);
    }, { once: true });

    raf = window.requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', initCaseStudyNav);
})();
