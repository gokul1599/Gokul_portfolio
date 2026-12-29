/**
 * GOKUL KARPURAPU — Cinematic Architectural 3D Portal Reveal
 * Replaces the legacy character/curtain animation with dual metallic 3D panels,
 * a traveling central seam light, and staged editorial typography powered by GSAP.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'gokul_intro_seen';
  const overlay = document.getElementById('cinematic-intro');
  if (!overlay) return;

  const skipBtn = document.getElementById('cinematic-intro-skip');
  const panelLeft = document.getElementById('portal-panel-left');
  const panelRight = document.getElementById('portal-panel-right');
  const sheens = Array.from(overlay.querySelectorAll('.portal-panel-sheen'));
  const seam = document.getElementById('portal-seam');
  const seamBeam = seam ? seam.querySelector('.portal-seam-beam') : null;
  const seamCore = seam ? seam.querySelector('.portal-seam-core') : null;
  const typography = document.getElementById('portal-typography');
  const welcomeEl = document.getElementById('portal-welcome');
  const brandEl = document.getElementById('portal-brand');
  const roleText = overlay.querySelector('.portal-role-text');
  const philWords = Array.from(overlay.querySelectorAll('.portal-phil-word'));
  const philSeps = Array.from(overlay.querySelectorAll('.portal-phil-sep'));
  const ambient = overlay.querySelector('.portal-ambient');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const timers = [];
  let finished = false;
  let timeline = null;

  function schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    while (timers.length) window.clearTimeout(timers.pop());
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
  }

  function markSessionSeen() {
    try { window.sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  }

  function isSessionSeen() {
    try { return window.sessionStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
  }

  function onKeydown(e) {
    if (e.key === 'Escape' && !finished) {
      e.preventDefault();
      finishIntro(true);
    }
  }

  function finishIntro(immediate) {
    if (finished) return;
    finished = true;
    clearTimers();
    markSessionSeen();
    document.removeEventListener('keydown', onKeydown);

    const finalize = () => {
      document.documentElement.classList.remove('intro-active');
      overlay.classList.remove('is-leaving', 'is-portal-open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.display = 'none';
      overlay.style.pointerEvents = 'none';
      window.dispatchEvent(new CustomEvent('gokul:intro-complete'));
    };

    if (immediate) {
      finalize();
      return;
    }

    overlay.classList.add('is-leaving');
    schedule(finalize, 220);
  }

  window.GokulIntro = {
    finish: () => finishIntro(true),
    isActive: () => !finished && document.documentElement.classList.contains('intro-active')
  };

  const navEntry = window.performance && window.performance.getEntriesByType
    ? window.performance.getEntriesByType('navigation')[0]
    : null;
  const isReload = Boolean(navEntry && navEntry.type === 'reload');

  if (
    reducedMotion.matches ||
    document.documentElement.dataset.mode === 'read' ||
    (!isReload && isSessionSeen()) ||
    !panelLeft ||
    !panelRight
  ) {
    finishIntro(true);
    return;
  }

  document.documentElement.classList.add('intro-active');
  overlay.setAttribute('aria-hidden', 'false');
  overlay.style.display = 'flex';
  overlay.style.pointerEvents = 'auto';

  if (skipBtn) skipBtn.addEventListener('click', () => finishIntro(true));
  document.addEventListener('keydown', onKeydown);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) finishIntro(true);
  });

  const isMobile = window.innerWidth < 768;

  if (typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    timeline = gsap.timeline({
      onComplete: () => finishIntro(false)
    });

    // Initial hidden states for GPU-composited reveals (seam hidden until the end)
    gsap.set([welcomeEl, roleText, ...philWords], {
      yPercent: 115,
      opacity: 0
    });
    gsap.set(brandEl, {
      yPercent: 112,
      scale: 0.96,
      opacity: 0
    });
    gsap.set(philSeps, { scaleX: 0, opacity: 0 });
    if (sheens.length) gsap.set(sheens, { xPercent: -24, opacity: 0.55 });
    if (seam) gsap.set(seam, { opacity: 0 });
    if (seamBeam) gsap.set(seamBeam, { scaleY: 0, opacity: 0, transformOrigin: '50% 50%' });
    if (seamCore) gsap.set(seamCore, { opacity: 0 });

    // 0. Subtle metallic sheen sweeps across the closed panels
    if (sheens.length) {
      timeline.to(sheens, { xPercent: 24, opacity: 0.95, duration: 2.30, ease: 'sine.inOut' }, 0.05);
    }

    // 1. Staged identity typography reveal (0.12s -> 1.05s)
    timeline
      .to(welcomeEl, { yPercent: 0, opacity: 1, duration: 0.50, ease: 'power3.out' }, 0.12)
      .to(brandEl, { yPercent: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'power4.out' }, 0.28)
      .to(roleText, { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.56);

    // 2. Dedicated "LEARN. BUILD. REPEAT." staggered moment (0.94s -> 1.75s)
    philWords.forEach((word, idx) => {
      timeline.to(word, {
        yPercent: 0,
        opacity: 1,
        duration: 0.46,
        ease: 'power3.out'
      }, 0.94 + idx * 0.19);
      if (philSeps[idx]) {
        timeline.to(philSeps[idx], {
          scaleX: 1,
          opacity: 0.65,
          duration: 0.30,
          ease: 'power2.out'
        }, 1.06 + idx * 0.19);
      }
    });

    // 3. Typography lifts & hides, THEN the central white seam line ignites + micro-unseals, then swings open in 3D
    timeline
      .to(typography, {
        y: -22,
        scale: 0.985,
        opacity: 0,
        duration: 0.36,
        ease: 'power2.in',
        onComplete: () => {
          if (typography) typography.style.visibility = 'hidden';
        }
      }, 2.02)
      .to(skipBtn, {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.out'
      }, 2.10);

    if (seam) {
      timeline.to(seam, { opacity: 1, duration: 0.16, ease: 'power2.out' }, 2.34);
    }
    if (seamBeam) {
      timeline.to(seamBeam, { scaleY: 1, opacity: 1, duration: 0.32, ease: 'power3.out' }, 2.34);
    }
    if (seamCore) {
      timeline.to(seamCore, { opacity: 0.92, duration: 0.28, ease: 'power2.out' }, 2.36);
    }

    // Micro-unseal tension beat (2.52s -> 2.68s) before full 3D portal swing
    timeline
      .to(panelLeft, { xPercent: -1.4, z: isMobile ? 0 : 18, duration: 0.18, ease: 'power2.out' }, 2.50)
      .to(panelRight, { xPercent: 1.4, z: isMobile ? 0 : 18, duration: 0.18, ease: 'power2.out' }, 2.50)
      .add(() => {
        if (typography) typography.style.visibility = 'hidden';
        overlay.classList.add('is-portal-open');
      }, 2.66);

    if (seam) {
      timeline.to(seam, { opacity: 0, duration: 0.32, ease: 'power2.out' }, 2.70);
    }
    if (ambient) {
      timeline.to(ambient, { opacity: 0, duration: 0.95, ease: 'power2.out' }, 2.68);
    }

    timeline
      .to(panelLeft, {
        xPercent: -108,
        rotateY: isMobile ? 0 : 30,
        z: isMobile ? 0 : 140,
        scale: isMobile ? 0.98 : 1.04,
        duration: isMobile ? 0.85 : 1.15,
        ease: 'expo.inOut'
      }, 2.66)
      .to(panelRight, {
        xPercent: 108,
        rotateY: isMobile ? 0 : -30,
        z: isMobile ? 0 : 140,
        scale: isMobile ? 0.98 : 1.04,
        duration: isMobile ? 0.85 : 1.15,
        ease: 'expo.inOut'
      }, 2.66);
  } else {
    // Lightweight CSS fallback if GSAP failed to load
    overlay.classList.add('is-portal-fallback');
    schedule(() => overlay.classList.add('is-portal-open'), 1400);
    schedule(() => finishIntro(false), 2400);
  }

  // Hard failsafe so the homepage is never blocked
  schedule(() => finishIntro(true), 5500);
})();
