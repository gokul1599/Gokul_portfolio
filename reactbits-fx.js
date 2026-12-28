/**
 * GOKUL LABS — REACT BITS-INSPIRED FOREGROUND INTERACTIONS
 * Lightweight vanilla JS implementation of:
 *   - Pill Nav (sliding indicator across #nav-desktop .nav-list)
 *   - Mobile Drawer Stagger + Scroll Lock sync
 *   - Specular Button + subtle Magnetic CTA attraction (capped <= 3px)
 *   - Click Spark feedback on primary actions
 *   - Spotlight Card pointer highlight on project & studio cards
 *   - Scroll Reveal for section headings, skill groups, and journey rows
 *
 * Strictly foreground UI only; never modifies environment.js or case-study-bg.js.
 */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* 1. PILL NAV — Sliding Active & Hover Indicator */
  function initPillNav() {
    const navList = document.querySelector('#nav-desktop .nav-list');
    if (!navList) return;
    const links = Array.from(navList.querySelectorAll('.nav-link'));
    if (!links.length) return;

    const pill = document.createElement('span');
    pill.className = 'rb-nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    navList.appendChild(pill);

    let hoveredLink = null;
    function moveTo(target) {
      if (!target) return;
      const listRect = navList.getBoundingClientRect();
      const linkRect = target.getBoundingClientRect();
      if (!linkRect.width) return;
      const x = linkRect.left - listRect.left;
      pill.style.width = `${linkRect.width.toFixed(1)}px`;
      pill.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      pill.classList.add('is-ready');
    }

    function syncActive() {
      const target = hoveredLink || navList.querySelector('.nav-link.active') || links[0];
      moveTo(target);
    }

    links.forEach((link) => {
      link.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        hoveredLink = link;
        moveTo(link);
      });
      link.addEventListener('focus', () => moveTo(link));
    });

    navList.addEventListener('pointerleave', () => {
      hoveredLink = null;
      syncActive();
    });

    if ('MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        if (!hoveredLink) syncActive();
      });
      links.forEach((l) => mo.observe(l, { attributes: true, attributeFilter: ['class'] }));
      window.addEventListener('pagehide', () => mo.disconnect(), { once: true });
    }

    window.addEventListener('resize', syncActive, { passive: true });
    requestAnimationFrame(syncActive);
  }

  /* 2. MOBILE DRAWER STAGGER */
  function initMobileStagger() {
    const drawer = document.getElementById('mobile-nav');
    if (!drawer) return;
    const items = drawer.querySelectorAll('.mobile-nav-link, .mobile-util-btn');
    items.forEach((el, idx) => {
      el.style.setProperty('--rb-stagger', `${Math.min(idx * 38, 280)}ms`);
    });
  }

  /* 3. SPECULAR BUTTONS + RESTRAINED MAGNETIC ATTRACTION + CLICK SPARK */
  function initButtonsAndSparks() {
    const specularSelectors = [
      '.btn-primary',
      '.btn-secondary',
      '.hero-link-cta.is-primary',
      '.hero-link-cta.is-featured',
      '.work-action-primary',
      '.ig-project-cta',
      '.bw-repo-link',
      '.ai-open-btn',
      '.cs-action-btn.primary',
      'a.btn-primary',
      'a.btn-secondary'
    ].join(',');

    document.querySelectorAll(specularSelectors).forEach((el) => {
      el.classList.add('rb-specular');
      if (finePointer.matches && !reduced.matches) {
        el.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = el.getBoundingClientRect();
          const rx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
          const ry = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
          el.style.setProperty('--rx', `${rx.toFixed(1)}%`);
          el.style.setProperty('--ry', `${ry.toFixed(1)}%`);
        }, { passive: true });
      }
    });

    // Subtle magnetic pull (<= 3px) on primary CTAs only (desktop fine-pointer)
    if (finePointer.matches && !reduced.matches) {
      const magneticSelectors = [
        '.hero-link-cta.is-primary',
        '.work-action-primary',
        '.btn-primary',
        'a.btn-primary',
        '.bw-repo-link'
      ].join(',');
      document.querySelectorAll(magneticSelectors).forEach((el) => {
        el.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = el.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
          const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
          const dx = Math.max(-3, Math.min(3, nx * 3));
          const dy = Math.max(-3, Math.min(3, ny * 3));
          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        }, { passive: true });
        el.addEventListener('pointerleave', () => {
          el.style.transform = '';
        });
      });
    }

    // Click Spark on primary action buttons
    if (!reduced.matches) {
      const sparkSelectors = [
        '.hero-link-cta.is-primary',
        '.btn-primary',
        '.work-action-primary',
        '#btn-copy-email',
        '#ai-discovery-open-btn',
        'a.btn-primary'
      ].join(',');

      document.addEventListener('click', (e) => {
        const hit = e.target && e.target.closest ? e.target.closest(sparkSelectors) : null;
        if (!hit || e.detail === 0) return; // Skip keyboard Enter synthetic 0,0 coords
        const cx = e.clientX;
        const cy = e.clientY;
        const count = 6;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + 0.25;
          const dist = 16 + (i % 2) * 6;
          const dot = document.createElement('span');
          dot.className = 'rb-spark-dot';
          dot.setAttribute('aria-hidden', 'true');
          dot.style.left = `${cx - 2.5}px`;
          dot.style.top = `${cy - 2.5}px`;
          dot.style.setProperty('--sx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
          dot.style.setProperty('--sy', `${(Math.sin(ang) * dist).toFixed(1)}px`);
          document.body.appendChild(dot);
          window.setTimeout(() => dot.remove(), 400);
        }
      }, { passive: true });
    }
  }

  /* 4. SPOTLIGHT CARDS — Project Cards, Studio Cards, Case Study Panels */
  function initSpotlightCards() {
    const cardSelectors = [
      '.ig-project-block',
      '.ai-discovery-card',
      '.built-with-card',
      '.rec-section-card',
      '.cs-card-panel',
      '.cs-arch-card',
      '.cs-decision-card'
    ].join(',');

    const cards = document.querySelectorAll(cardSelectors);
    cards.forEach((card) => {
      card.classList.add('rb-spotlight');
      if (finePointer.matches && !reduced.matches) {
        card.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = card.getBoundingClientRect();
          const sx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
          const sy = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
          card.style.setProperty('--sx', `${sx.toFixed(1)}%`);
          card.style.setProperty('--sy', `${sy.toFixed(1)}%`);
        }, { passive: true });
      }
    });
  }

  /* 5. SCROLL REVEALS, SHINY TEXT & STAGGERED SKILL/JOURNEY LISTS */
  function initTextAndListReveals() {
    const philosophy = document.querySelector('.philosophy-formula');
    if (philosophy && !reduced.matches) philosophy.classList.add('rb-shiny-text');

    if (reduced.matches || !('IntersectionObserver' in window)) return;

    const revealTargets = document.querySelectorAll(
      '.section-heading, .contact-headline, .stack-index-row, .journey-index-row'
    );
    if (!revealTargets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    revealTargets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('rb-scroll-reveal', 'is-in');
      } else {
        el.classList.add('rb-scroll-reveal');
        if (el.classList.contains('stack-index-row') || el.classList.contains('journey-index-row')) {
          el.style.transitionDelay = `${Math.min((idx % 4) * 55, 220)}ms`;
        }
        io.observe(el);
      }
    });

    window.addEventListener('pagehide', () => io.disconnect(), { once: true });
  }

  /* 6. FOOTER LOGO LOOP — Seamless Marquee Track Clone */
  function initLogoLoop() {
    const loop = document.querySelector('.footer-links.rb-logo-loop');
    if (!loop) return;
    const track = loop.querySelector('.rb-logo-track');
    if (!track || loop.querySelector('.rb-logo-marquee')) return;

    const marquee = document.createElement('div');
    marquee.className = 'rb-logo-marquee';
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));

    marquee.appendChild(track);
    marquee.appendChild(clone);
    loop.appendChild(marquee);
  }

  /* 7. SELECTED WORK — Dark-Card Cascade + Black-Pill Selector Split Showcase */
  function initWorkDeck() {
    const reel = document.querySelector('#work .ig-projects-reel');
    if (!reel) return;
    const blocks = Array.from(reel.querySelectorAll('.ig-project-block'));
    const rows = Array.from(reel.querySelectorAll('.work-selector-row'));
    const counter = document.getElementById('work-deck-counter');
    const progress = document.getElementById('work-deck-progress');
    const prevBtn = document.getElementById('work-deck-prev');
    const nextBtn = document.getElementById('work-deck-next');
    if (blocks.length < 2 || !prevBtn || !nextBtn) return;

    reel.classList.add('is-deck');
    let activeIdx = 0;

    function renderDeck() {
      const n = blocks.length;
      const nextIdx = (activeIdx + 1) % n;
      const prevIdx = (activeIdx - 1 + n) % n;
      blocks.forEach((block, i) => {
        block.classList.remove('is-deck-active', 'is-deck-next', 'is-deck-prev', 'is-deck-far');
        if (i === activeIdx) block.classList.add('is-deck-active');
        else if (i === nextIdx) block.classList.add('is-deck-next');
        else if (i === prevIdx) block.classList.add('is-deck-prev');
        else block.classList.add('is-deck-far');
      });

      rows.forEach((row, i) => {
        const isActive = i === activeIdx;
        const isDone = i < activeIdx;
        row.classList.toggle('is-active', isActive);
        row.classList.toggle('is-done', isDone);
        row.classList.toggle('is-upcoming', i > activeIdx);
        const btn = row.querySelector('.work-selector-item');
        const glyph = row.querySelector('.work-item-glyph');
        if (btn) btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (glyph) glyph.textContent = isActive ? '←' : (isDone ? '✓' : '☐');
      });

      if (counter) {
        counter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      }
      if (progress) {
        progress.style.width = `${((activeIdx + 1) / n) * 100}%`;
      }
    }

    function goTo(idx) {
      const n = blocks.length;
      activeIdx = ((idx % n) + n) % n;
      renderDeck();
    }

    prevBtn.addEventListener('click', () => goTo(activeIdx - 1));
    nextBtn.addEventListener('click', () => goTo(activeIdx + 1));
    rows.forEach((row, i) => {
      const btn = row.querySelector('.work-selector-item');
      if (btn) btn.addEventListener('click', () => goTo(i));
    });

    blocks.forEach((block, i) => {
      block.addEventListener('click', (e) => {
        if (window.matchMedia('(max-width: 960px)').matches) return;
        if (i !== activeIdx) {
          e.preventDefault();
          goTo(i);
        }
      });
    });

    renderDeck();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPillNav();
    initMobileStagger();
    initButtonsAndSparks();
    initSpotlightCards();
    initTextAndListReveals();
    initLogoLoop();
    initWorkDeck();
  });
})();
