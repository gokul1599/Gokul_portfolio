/**
 * GOKUL LABS — Cinematic Portfolio Introduction Controller
 * Strict sequential 3-scene typographic sequence:
 *   Scene 01: WELCOME TO
 *   Scene 02: MY PORTFOLIO
 *   Scene 03: BUILD -> LEARN -> REPEAT
 * Respects prefers-reduced-motion, sessionStorage, and Skip Intro.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'gokul_intro_seen';
  const overlay = document.getElementById('cinematic-intro');
  if (!overlay) return;

  const skipBtn = document.getElementById('cinematic-intro-skip');
  const scene1 = overlay.querySelector('[data-intro-scene="1"]');
  const scene2 = overlay.querySelector('[data-intro-scene="2"]');
  const scene3 = overlay.querySelector('[data-intro-scene="3"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const timers = [];
  let finished = false;

  function schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearAllTimers() {
    while (timers.length) {
      window.clearTimeout(timers.pop());
    }
  }

  function markSessionSeen() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {
      // Storage unavailable (private mode/restricted): fail safely without breaking page
    }
  }

  function isSessionSeen() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function finishIntro(immediate = false) {
    if (finished) return;
    finished = true;
    clearAllTimers();
    markSessionSeen();

    document.removeEventListener('keydown', onKeydown);

    const finalizeDom = () => {
      document.documentElement.classList.remove('intro-active');
      overlay.classList.remove('is-leaving');
      overlay.setAttribute('aria-hidden', 'true');
      [scene1, scene2, scene3].forEach((s) => {
        if (s) s.classList.remove('is-active', 'is-exiting');
      });
      if (skipBtn && document.activeElement === skipBtn) {
        skipBtn.blur();
      }
      window.dispatchEvent(new CustomEvent('gokul:intro-complete'));
    };

    if (immediate || reducedMotion.matches) {
      finalizeDom();
      return;
    }

    overlay.classList.add('is-leaving');
    schedule(finalizeDom, 520);
  }

  function onKeydown(e) {
    if (e.key === 'Escape' && !finished) {
      e.preventDefault();
      finishIntro(true);
    }
  }

  // Expose minimal safe API for testing/inspection
  window.GokulIntro = {
    finish: () => finishIntro(true),
    isActive: () => !finished && document.documentElement.classList.contains('intro-active')
  };

  if (reducedMotion.matches || isSessionSeen() || !scene1 || !scene2 || !scene3) {
    finishIntro(true);
    return;
  }

  // Ensure intro-active is set on first session entry
  document.documentElement.classList.add('intro-active');
  overlay.setAttribute('aria-hidden', 'false');

  if (skipBtn) {
    skipBtn.addEventListener('click', () => finishIntro(true));
  }
  document.addEventListener('keydown', onKeydown);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) finishIntro(true);
  });

  const isMobile = window.innerWidth < 768;
  // Timing budget (~4.4s desktop, ~3.8s mobile)
  const T = isMobile
    ? {
        s1Exit: 760,
        s2Start: 1120,
        s2Exit: 1980,
        s3Start: 2360,
        s3Leave: 3320,
        failsafe: 5500
      }
    : {
        s1Exit: 880,
        s2Start: 1260,
        s2Exit: 2300,
        s3Start: 2700,
        s3Leave: 3860,
        failsafe: 6200
      };

  // Scene 01: WELCOME TO
  scene1.classList.add('is-active');

  schedule(() => {
    if (finished) return;
    scene1.classList.add('is-exiting');
  }, T.s1Exit);

  // Scene 02: MY PORTFOLIO (only after Scene 01 exits completely)
  schedule(() => {
    if (finished) return;
    scene1.classList.remove('is-active', 'is-exiting');
    scene2.classList.add('is-active');
  }, T.s2Start);

  schedule(() => {
    if (finished) return;
    scene2.classList.add('is-exiting');
  }, T.s2Exit);

  // Scene 03: BUILD -> LEARN -> REPEAT (only after Scene 02 exits completely)
  schedule(() => {
    if (finished) return;
    scene2.classList.remove('is-active', 'is-exiting');
    scene3.classList.add('is-active');
  }, T.s3Start);

  // Final transition into existing homepage
  schedule(() => {
    if (finished) return;
    scene3.classList.add('is-exiting');
    finishIntro(false);
  }, T.s3Leave);

  // Hard failsafe so visitor is never blocked
  schedule(() => finishIntro(true), T.failsafe);
})();
