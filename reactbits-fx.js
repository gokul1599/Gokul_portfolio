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
      const target = hoveredLink || navList.querySelector('.nav-link.active');
      if (!target) {
        pill.classList.remove('is-ready');
        return;
      }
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
      { rootMargin: '0px 0px 120px 0px', threshold: 0.01 }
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

  /* 7. SELECTED WORK — React Bits Card Swap (Autoplay + Pause on Hover) */
  function initWorkDeck() {
    const reel = document.querySelector('#work .ig-projects-reel');
    if (!reel) return;
    const blocks = Array.from(reel.querySelectorAll('.ig-project-block'));
    const rows = Array.from(reel.querySelectorAll('.work-selector-row'));
    const counter = document.getElementById('work-deck-counter');
    const progress = document.getElementById('work-deck-progress');
    const detailPanel = document.getElementById('work-active-detail');
    const detailEyebrow = document.getElementById('work-detail-eyebrow');
    const detailTitle = document.getElementById('work-detail-title');
    const detailProblem = document.getElementById('work-detail-problem');
    const detailSolution = document.getElementById('work-detail-solution');
    const detailHelps = document.getElementById('work-detail-helps');
    const detailStack = document.getElementById('work-detail-stack');
    const detailCase = document.getElementById('work-detail-case');
    const detailLive = document.getElementById('work-detail-live');
    const detailGithub = document.getElementById('work-detail-github');
    const prevBtn = document.getElementById('work-deck-prev');
    const nextBtn = document.getElementById('work-deck-next');
    if (blocks.length < 2 || !prevBtn || !nextBtn) return;

    reel.classList.add('is-deck');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = window.matchMedia('(max-width: 960px)');
    let activeIdx = 0;
    let isHovered = false;
    let swapTimer = null;
    let dropTimeout = null;

    function syncActiveDetails(block) {
      if (!block) return;
      const eyebrow = block.querySelector('.ig-project-eyebrow');
      const title = block.querySelector('.ig-u-text');
      const stack = block.querySelector('.ig-project-stack');
      const caseLink = block.querySelector('.work-action-primary');
      const links = block.querySelectorAll('.work-action-link');
      if (detailEyebrow && eyebrow) detailEyebrow.textContent = eyebrow.textContent.trim();
      if (detailTitle && title) detailTitle.textContent = title.textContent.trim();
      if (detailProblem) detailProblem.textContent = block.dataset.problem || '';
      if (detailSolution) detailSolution.textContent = block.dataset.solution || '';
      if (detailHelps) detailHelps.textContent = block.dataset.helps || '';
      if (detailStack && stack) detailStack.textContent = stack.textContent.trim();
      if (detailCase && caseLink) detailCase.setAttribute('href', caseLink.getAttribute('href') || '#');
      if (detailLive && links[0]) detailLive.setAttribute('href', links[0].getAttribute('href') || '#');
      if (detailGithub && links[1]) detailGithub.setAttribute('href', links[1].getAttribute('href') || '#');
    }

    function renderDeck() {
      const n = blocks.length;
      blocks.forEach((block, i) => {
        const offset = (i - activeIdx + n) % n;
        block.classList.remove(
          'is-swap-slot-0',
          'is-swap-slot-1',
          'is-swap-slot-2',
          'is-swap-slot-3',
          'is-swap-slot-back',
          'is-swap-dropping'
        );
        if (offset === 0) block.classList.add('is-swap-slot-0');
        else if (offset === 1) block.classList.add('is-swap-slot-1');
        else if (offset === 2) block.classList.add('is-swap-slot-2');
        else if (offset === 3) block.classList.add('is-swap-slot-3');
        else block.classList.add('is-swap-slot-back');
      });

      rows.forEach((row, i) => {
        const isActive = i === activeIdx;
        const isDone = i < activeIdx;
        const dist = Math.min(Math.abs(i - activeIdx), n - Math.abs(i - activeIdx));
        row.classList.toggle('is-active', isActive);
        row.classList.toggle('is-done', isDone);
        row.classList.toggle('is-upcoming', i > activeIdx);
        row.classList.remove('is-curve-0', 'is-curve-1', 'is-curve-2', 'is-curve-3');
        row.classList.add(`is-curve-${Math.min(dist, 3)}`);
        const btn = row.querySelector('.work-selector-item');
        const glyph = row.querySelector('.work-item-glyph');
        if (btn) btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (glyph) glyph.textContent = isActive ? '←' : (isDone ? '✓' : '☐');
      });

      syncActiveDetails(blocks[activeIdx]);

      if (counter) {
        counter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      }
      if (progress) {
        progress.style.width = `${((activeIdx + 1) / n) * 100}%`;
      }
    }

    function stopAutoSwap() {
      if (swapTimer) {
        clearInterval(swapTimer);
        swapTimer = null;
      }
    }

    function startAutoSwap() {
      stopAutoSwap();
      if (reducedMotion || mobileQuery.matches || isHovered) return;
      swapTimer = setInterval(() => {
        if (!isHovered && !document.hidden) {
          goTo(activeIdx + 1, true);
        }
      }, 1500);
    }

    function goTo(idx, animateDrop = false) {
      const n = blocks.length;
      const targetIdx = ((idx % n) + n) % n;
      if (targetIdx === activeIdx) return;

      if (dropTimeout) {
        clearTimeout(dropTimeout);
        dropTimeout = null;
      }

      if (animateDrop && !reducedMotion && !mobileQuery.matches) {
        const outgoing = blocks[activeIdx];
        outgoing.classList.add('is-swap-dropping');
        dropTimeout = setTimeout(() => {
          activeIdx = targetIdx;
          renderDeck();
        }, 180);
      } else {
        activeIdx = targetIdx;
        renderDeck();
      }
    }

    prevBtn.addEventListener('click', () => {
      goTo(activeIdx - 1, false);
      startAutoSwap();
    });
    nextBtn.addEventListener('click', () => {
      goTo(activeIdx + 1, true);
      startAutoSwap();
    });
    rows.forEach((row, i) => {
      const btn = row.querySelector('.work-selector-item');
      if (btn) {
        btn.addEventListener('click', () => {
          goTo(i, false);
          startAutoSwap();
        });
      }
    });

    blocks.forEach((block, i) => {
      block.addEventListener('mouseenter', () => {
        isHovered = true;
        reel.classList.add('is-swap-paused');
        stopAutoSwap();
      });
      block.addEventListener('mouseleave', () => {
        isHovered = false;
        reel.classList.remove('is-swap-paused');
        startAutoSwap();
      });
      block.addEventListener('click', (e) => {
        if (mobileQuery.matches) return;
        if (i !== activeIdx) {
          e.preventDefault();
          goTo(i, false);
          startAutoSwap();
        }
      });
    });

    if (detailPanel) {
      detailPanel.addEventListener('mouseenter', () => {
        isHovered = true;
        reel.classList.add('is-swap-paused');
        stopAutoSwap();
      });
      detailPanel.addEventListener('mouseleave', () => {
        isHovered = false;
        reel.classList.remove('is-swap-paused');
        startAutoSwap();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoSwap();
      else startAutoSwap();
    });

    renderDeck();
    startAutoSwap();
  }

  /* 8. INTRO — React Bits Tech Text (Blueprint Guides + Vector Outline Sweep & Cursor) */
  function initIntroTechText() {
    const intro = document.getElementById('cinematic-intro');
    const stage = intro ? intro.querySelector('.intro-stage') : null;
    if (!intro || !stage) return;

    stage.classList.add('has-tech-text');

    const wrapWordToChars = (el) => {
      if (!el || el.dataset.techWrapped === '1') return;
      const text = el.textContent;
      if (!text || !text.trim()) return;
      el.dataset.techWrapped = '1';
      el.textContent = '';
      for (const ch of text) {
        if (ch === ' ') {
          el.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = 'rb-tech-char';
          span.textContent = ch;
          el.appendChild(span);
        }
      }
    };

    stage.querySelectorAll('.intro-word-to, .intro-word-my, .intro-phil-word').forEach(wrapWordToChars);
    stage.querySelectorAll('.intro-char').forEach((el) => el.classList.add('rb-tech-char'));

    const allChars = Array.from(stage.querySelectorAll('.rb-tech-char'));
    if (!allChars.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion) {
      // Initial blueprint vector-outline sweep across scenes as they appear
      const runSweep = (sceneSelector, delayMs) => {
        window.setTimeout(() => {
          const scene = stage.querySelector(sceneSelector);
          if (!scene) return;
          const chars = Array.from(scene.querySelectorAll('.rb-tech-char'));
          chars.forEach((ch, idx) => {
            window.setTimeout(() => {
              ch.classList.add('is-tech-outline');
              window.setTimeout(() => ch.classList.remove('is-tech-outline'), 220);
            }, idx * 45);
          });
        }, delayMs);
      };

      runSweep('.intro-scene-1', 650);
      runSweep('.intro-scene-2', 2350);
      runSweep('.intro-scene-3', 4200);
    }

    // Interactive cursor tracking: letters near cursor become vector outlines
    intro.addEventListener('pointermove', (e) => {
      if (reducedMotion || intro.classList.contains('is-leaving')) return;
      const mx = e.clientX;
      const my = e.clientY;
      allChars.forEach((ch) => {
        const rect = ch.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dist = Math.hypot(mx - cx, my - cy);
        ch.classList.toggle('is-tech-outline', dist < 68);
      });
    });

    // Click ripple across active scene letters
    intro.addEventListener('click', (e) => {
      if (reducedMotion || e.target.closest('#cinematic-intro-skip')) return;
      const activeScene = stage.querySelector('.intro-scene.is-active') || stage;
      const chars = Array.from(activeScene.querySelectorAll('.rb-tech-char'));
      chars.forEach((ch, idx) => {
        window.setTimeout(() => {
          ch.classList.add('is-tech-ripple');
          window.setTimeout(() => ch.classList.remove('is-tech-ripple'), 240);
        }, idx * 35);
      });
    });
  }

    /* 9. PAGE-WIDE — React Bits Star Border */
  function initStarBorders() {
    const targets = document.querySelectorAll(
      '.hero-link-cta, #work-active-detail, .work-detail-primary, .btn-primary, #cinematic-intro-skip'
    );
    targets.forEach((el) => el.classList.add('rb-star-border'));
    document.querySelectorAll('.hero-link-cta').forEach((el) => el.classList.add('rb-specular'));
  }

  /* 10. ACTIVE THEORY-INSPIRED 3D WEBGL SPINE + BOKEH STAGE */
  function initActiveTheoryGallery() {
    const shell = document.getElementById('immersive-3d-gallery');
    const canvas = document.getElementById('gallery-webgl-canvas');
    const track = document.getElementById('gallery-3d-track');
    if (!shell || !canvas) return;

    shell.classList.add('is-active-theory');

    const atButtons = Array.from(shell.querySelectorAll('.gallery-at-item'));
    const panels = Array.from(shell.querySelectorAll('.gallery-3d-panel'));

    const syncAtButtons = () => {
      const activeIdx = panels.findIndex((p) => p.classList.contains('is-active'));
      if (activeIdx < 0) return;
      atButtons.forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === activeIdx);
      });
    };

    atButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.atIndex || 0);
        if (typeof window.gokulGalleryStepTo === 'function') {
          window.gokulGalleryStepTo(idx);
        }
        atButtons.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      });
    });

    if (panels.length && 'MutationObserver' in window) {
      const panelObserver = new MutationObserver(syncAtButtons);
      panels.forEach((p) => panelObserver.observe(p, { attributes: true, attributeFilter: ['class'] }));
      window.addEventListener('pagehide', () => panelObserver.disconnect(), { once: true });
      syncAtButtons();
    }

    // Kinetic monospace scramble + chromatic split on active card title when scrolling
    let lastAngleStr = track ? track.style.getPropertyValue('--gallery-angle') : '';
    let scrambleTimer = null;
    const triggerKineticScramble = () => {
      const activePanel = shell.querySelector('.gallery-3d-panel.is-active');
      const nameEl = activePanel ? activePanel.querySelector('.gallery-panel-name') : null;
      if (!nameEl || reduced.matches) return;
      nameEl.classList.add('is-kinetic-scramble');
      if (scrambleTimer) window.clearTimeout(scrambleTimer);
      scrambleTimer = window.setTimeout(() => {
        shell.querySelectorAll('.gallery-panel-name.is-kinetic-scramble').forEach((n) => {
          n.classList.remove('is-kinetic-scramble');
        });
      }, 190);
    };

    if (track && 'MutationObserver' in window && !reduced.matches) {
      const angleObs = new MutationObserver(() => {
        const cur = track.style.getPropertyValue('--gallery-angle');
        if (cur && cur !== lastAngleStr) {
          lastAngleStr = cur;
          triggerKineticScramble();
        }
      });
      angleObs.observe(track, { attributes: true, attributeFilter: ['style'] });
      window.addEventListener('pagehide', () => angleObs.disconnect(), { once: true });
    }

    // Three.js Active Theory Central Iridescent 3D Spine + Volumetric Bokeh Particles
    if (typeof window.THREE !== 'undefined' && !reduced.matches) {
      const THREE = window.THREE;
      let renderer = null;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      } catch (e) {
        renderer = null;
      }
      if (!renderer) return;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 11.5);

      const spineGroup = new THREE.Group();
      scene.add(spineGroup);

      const segGeo = new THREE.TorusGeometry(0.88, 0.19, 10, 28);
      const segMat = new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        metalness: 0.78,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        emissive: 0x0f172a,
        emissiveIntensity: 0.35
      });

      const segments = [];
      const segCount = 16;
      for (let i = 0; i < segCount; i++) {
        const mesh = new THREE.Mesh(segGeo, segMat);
        const y = (i - (segCount - 1) / 2) * 0.62;
        const scale = 0.72 + Math.sin((i / (segCount - 1)) * Math.PI) * 0.48;
        mesh.position.set(0, y, 0);
        mesh.scale.set(scale, scale * 0.78, scale);
        mesh.rotation.x = Math.PI * 0.38;
        mesh.rotation.z = i * 0.28;
        spineGroup.add(mesh);
        segments.push(mesh);
      }

      const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.65);
      scene.add(ambientLight);

      const cyanLight = new THREE.PointLight(0x22d3ee, 5.5, 22);
      cyanLight.position.set(-4.2, 3.2, 5.0);
      scene.add(cyanLight);

      const violetLight = new THREE.PointLight(0xc084fc, 5.0, 22);
      violetLight.position.set(4.2, -2.6, 4.6);
      scene.add(violetLight);

      const mintLight = new THREE.PointLight(0x34d399, 3.2, 18);
      mintLight.position.set(0, 4.5, 3.5);
      scene.add(mintLight);

      // Soft circular sprite texture for bokeh particles
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 64;
      spriteCanvas.height = 64;
      const sctx = spriteCanvas.getContext('2d');
      const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
      const spriteTex = new THREE.CanvasTexture(spriteCanvas);

      const particleCount = window.innerWidth < 768 ? 48 : 96;
      const pPos = new Float32Array(particleCount * 3);
      const pCol = new Float32Array(particleCount * 3);
      const palette = [
        new THREE.Color(0x22d3ee),
        new THREE.Color(0xc084fc),
        new THREE.Color(0xa7f3d0),
        new THREE.Color(0xfbbf24)
      ];
      for (let i = 0; i < particleCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 14;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
        const c = palette[i % palette.length];
        pCol[i * 3] = c.r;
        pCol[i * 3 + 1] = c.g;
        pCol[i * 3 + 2] = c.b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.24,
        map: spriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      let ptrX = 0;
      let ptrY = 0;
      let curX = 0;
      let curY = 0;
      const onPtrMove = (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = shell.getBoundingClientRect();
        ptrX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        ptrY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      };
      shell.addEventListener('pointermove', onPtrMove, { passive: true });

      const resizeCanvas = () => {
        const w = Math.max(1, shell.clientWidth);
        const h = Math.max(1, shell.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });

      let rafId = 0;
      const startTime = performance.now();
      const renderFrame = (now) => {
        rafId = window.requestAnimationFrame(renderFrame);
        if (document.hidden) return;
        const t = (now - startTime) * 0.001;
        curX += (ptrX - curX) * 0.06;
        curY += (ptrY - curY) * 0.06;

        const angleDeg = parseFloat(track ? track.style.getPropertyValue('--gallery-angle') : '0') || 0;
        const angleRad = (angleDeg * Math.PI) / 180;

        spineGroup.rotation.y = angleRad * 1.15 + curX * 0.28;
        spineGroup.rotation.x = -curY * 0.18;
        for (let i = 0; i < segments.length; i++) {
          segments[i].rotation.z = i * 0.28 + angleRad * 0.65 + Math.sin(t * 0.7 + i * 0.35) * 0.14;
        }

        particles.rotation.y = angleRad * 0.35 + t * 0.03;
        particles.position.y = Math.sin(t * 0.45) * 0.18;
        renderer.render(scene, camera);
      };
      rafId = window.requestAnimationFrame(renderFrame);

      window.addEventListener('pagehide', () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resizeCanvas);
        shell.removeEventListener('pointermove', onPtrMove);
        segGeo.dispose();
        segMat.dispose();
        pGeo.dispose();
        pMat.dispose();
        spriteTex.dispose();
        renderer.dispose();
      }, { once: true });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIntroTechText();
    initStarBorders();
    initActiveTheoryGallery();
    initPillNav();
    initMobileStagger();
    initButtonsAndSparks();
    initSpotlightCards();
    initTextAndListReveals();
    initLogoLoop();
    initWorkDeck();
  });
})();
