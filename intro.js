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
  const seam = document.getElementById('portal-seam');
  const seamBeam = seam ? seam.querySelector('.portal-seam-beam') : null;
  const seamCore = seam ? seam.querySelector('.portal-seam-core') : null;
  const typography = document.getElementById('portal-typography');
  const kickerText = overlay.querySelector('.portal-kicker-text');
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

  if (
    reducedMotion.matches ||
    document.documentElement.dataset.mode === 'read' ||
    isSessionSeen() ||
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

    // Initial hidden states for GPU-composited reveals
    gsap.set([kickerText, welcomeEl, brandEl, roleText, ...philWords], {
      yPercent: 115,
      opacity: 0
    });
    gsap.set(philSeps, { scaleX: 0, opacity: 0 });
    if (seamBeam) gsap.set(seamBeam, { scaleY: 0, opacity: 0, transformOrigin: '50% 0%' });
    if (seamCore) gsap.set(seamCore, { opacity: 0.25 });

    // 1. Central seam light travels vertically (0.00s -> 0.55s)
    if (seamBeam) {
      timeline.to(seamBeam, { scaleY: 1, opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.05);
    }
    if (seamCore) {
      timeline.to(seamCore, { opacity: 0.85, duration: 0.45, ease: 'power2.out' }, 0.15);
    }

    // 2. Staged identity typography reveal (0.28s -> 1.15s)
    timeline
      .to(kickerText, { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.28)
      .to(welcomeEl, { yPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.44)
      .to(brandEl, { yPercent: 0, opacity: 1, duration: 0.62, ease: 'power3.out' }, 0.58)
      .to(roleText, { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.84);

    // 3. Dedicated "LEARN. BUILD. REPEAT." staggered moment (1.15s -> 1.95s)
    philWords.forEach((word, idx) => {
      timeline.to(word, {
        yPercent: 0,
        opacity: 1,
        duration: 0.44,
        ease: 'power3.out'
      }, 1.15 + idx * 0.18);
      if (philSeps[idx]) {
        timeline.to(philSeps[idx], {
          scaleX: 1,
          opacity: 0.65,
          duration: 0.30,
          ease: 'power2.out'
        }, 1.28 + idx * 0.18);
      }
    });

    // 4. Typography lifts & hides cleanly BEFORE architectural panels separate in 3D (2.15s -> 3.60s)
    timeline
      .to(typography, {
        y: -18,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.in',
        onComplete: () => {
          if (typography) typography.style.visibility = 'hidden';
        }
      }, 2.15)
      .to(skipBtn, {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.out'
      }, 2.25)
      .add(() => {
        if (typography) typography.style.visibility = 'hidden';
        overlay.classList.add('is-portal-open');
      }, 2.52);

    if (seam) {
      timeline.to(seam, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 2.55);
    }
    if (ambient) {
      timeline.to(ambient, { opacity: 0, duration: 0.85, ease: 'power2.out' }, 2.58);
    }

    timeline
      .to(panelLeft, {
        xPercent: -104,
        rotateY: isMobile ? 0 : 22,
        z: isMobile ? 0 : 90,
        duration: isMobile ? 0.82 : 1.04,
        ease: 'expo.inOut'
      }, 2.52)
      .to(panelRight, {
        xPercent: 104,
        rotateY: isMobile ? 0 : -22,
        z: isMobile ? 0 : 90,
        duration: isMobile ? 0.82 : 1.04,
        ease: 'expo.inOut'
      }, 2.52);
  } else {
    // Lightweight CSS fallback if GSAP failed to load
    overlay.classList.add('is-portal-fallback');
    schedule(() => overlay.classList.add('is-portal-open'), 1400);
    schedule(() => finishIntro(false), 2400);
  }

  // Hard failsafe so the homepage is never blocked
  schedule(() => finishIntro(true), 5500);
})();
