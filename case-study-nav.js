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

    // Context-aware cursor (desktop fine pointer only; background images removed)
    let csCursor = null;
    let cX = -100, cY = -100, cTX = -100, cTY = -100, cVis = false;
    if (finePointer.matches) {
      csCursor = document.createElement('div');
      csCursor.className = 'cs-env-cursor';
      csCursor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(csCursor);

      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        cTX = e.clientX;
        cTY = e.clientY;
        if (!cVis) { cVis = true; cX = cTX; cY = cTY; csCursor.classList.add('is-visible'); }
        const t = e.target;
        const linkHit = t && t.closest ? t.closest('a, button') : null;
        const cardHit = t && t.closest ? t.closest('.cs-card, .cs-card-panel, .cs-arch-card, .cs-decision-card') : null;
        csCursor.classList.toggle('is-card', Boolean(cardHit) && !linkHit);
        csCursor.classList.toggle('is-link', Boolean(linkHit));
      }, { passive: true });

      window.addEventListener('pointerleave', () => {
        cVis = false;
        csCursor.classList.remove('is-visible', 'is-link', 'is-card');
      });

      function tickCursor() {
        if (cVis) {
          cX += (cTX - cX) * 0.22;
          cY += (cTY - cY) * 0.22;
          csCursor.style.transform = `translate3d(${cX.toFixed(1)}px, ${cY.toFixed(1)}px, 0)`;
        }
        window.requestAnimationFrame(tickCursor);
      }
      window.requestAnimationFrame(tickCursor);
    }
  }

  document.addEventListener('DOMContentLoaded', initCaseStudyNav);
})();
