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
  const kineticFrame = document.getElementById('portal-kinetic-frame');
  const kineticBar = document.getElementById('portal-kinetic-bar');
  const anamorphicSweep = document.getElementById('portal-anamorphic-sweep');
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

  // React Bits SplitText helper: splits heading into individually animatable characters
  function splitToChars(el) {
    if (!el) return [];
    const text = el.textContent || '';
    el.textContent = '';
    const chars = [];
    for (const ch of text) {
      if (ch === ' ') {
        const space = document.createElement('span');
        space.className = 'rb-split-space';
        space.setAttribute('aria-hidden', 'true');
        space.innerHTML = '&nbsp;';
        el.appendChild(space);
      } else {
        const span = document.createElement('span');
        span.className = 'rb-split-char';
        span.setAttribute('aria-hidden', 'true');
        span.style.setProperty('--char-idx', String(chars.length));
        span.textContent = ch;
        el.appendChild(span);
        chars.push(span);
      }
    }
    return chars;
  }

  // React Bits DecryptedText helper: scrambles glyphs left-to-right before locking final text
  function scrambleReveal(el, durationMs) {
    if (!el) return;
    const target = el.dataset.finalText || el.textContent || '';
    el.dataset.finalText = target;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/';
    const start = performance.now();
    const len = target.length;

    function step(now) {
      if (finished) {
        el.textContent = target;
        return;
      }
      const p = Math.min(1, (now - start) / Math.max(1, durationMs));
      const locked = Math.floor(p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = target[i];
        if (ch === ' ' || ch === '·' || i < locked) {
          out += ch;
        } else {
          out += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }
      el.textContent = out;
      if (p < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    window.requestAnimationFrame(step);
  }

  if (typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    const brandChars = splitToChars(brandEl);

    timeline = gsap.timeline({
      onComplete: () => finishIntro(false)
    });

    // Initial hidden states for React Bits SplitText + BlurText + DecryptedText reveals
    gsap.set([welcomeEl, roleText, ...philWords], {
      yPercent: 115,
      opacity: 0
    });
    if (brandChars.length) {
      gsap.set(brandChars, {
        yPercent: 110,
        rotateX: isMobile ? 0 : -28,
        filter: isMobile ? 'none' : 'blur(7px)',
        opacity: 0
      });
    } else {
      gsap.set(brandEl, { yPercent: 112, scale: 0.96, opacity: 0 });
    }
    gsap.set(philSeps, { scaleX: 0, opacity: 0 });
    if (kineticFrame) gsap.set(kineticFrame, { scale: 0.90, opacity: 0 });
    if (kineticBar) gsap.set(kineticBar, { scaleX: 0, opacity: 0 });
    if (anamorphicSweep) gsap.set(anamorphicSweep, { scaleX: 0, opacity: 0 });
    if (sheens.length) gsap.set(sheens, { xPercent: -28, opacity: 0.50 });
    if (seam) gsap.set(seam, { opacity: 0 });
    if (seamBeam) gsap.set(seamBeam, { scaleY: 0, opacity: 0, transformOrigin: '50% 50%' });
    if (seamCore) gsap.set(seamCore, { opacity: 0 });

    // 0. Envato-style anamorphic light sweep + metallic sheen + Jitter framing brackets
    if (sheens.length) {
      timeline.to(sheens, { xPercent: 28, opacity: 0.95, duration: 4.10, ease: 'sine.inOut' }, 0.05);
    }
    if (anamorphicSweep) {
      timeline
        .to(anamorphicSweep, { scaleX: 1, opacity: 0.85, duration: 0.85, ease: 'expo.out' }, 0.08)
        .to(anamorphicSweep, { opacity: 0, duration: 0.95, ease: 'power2.out' }, 1.15);
    }
    if (kineticFrame) {
      timeline.to(kineticFrame, { scale: 1, opacity: 1, duration: 0.95, ease: 'power3.out' }, 0.16);
    }

    // 1. React Bits DecryptedText + Jitter tracking contraction + SplitText + BlurText (0.35s -> 2.15s)
    timeline
      .fromTo(
        welcomeEl,
        { yPercent: 115, letterSpacing: '0.50em', opacity: 0 },
        {
          yPercent: 0,
          letterSpacing: '0.28em',
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          onStart: () => scrambleReveal(welcomeEl, 620)
        },
        0.35
      );

    if (brandChars.length) {
      timeline.to(brandChars, {
        yPercent: 0,
        rotateX: 0,
        filter: 'blur(0px)',
        opacity: 1,
        duration: 0.82,
        stagger: 0.038,
        ease: 'power4.out',
        onComplete: () => {
          if (brandEl) brandEl.classList.add('portal-shiny-active');
        }
      }, 0.72);
    } else {
      timeline.to(brandEl, { yPercent: 0, scale: 1, opacity: 1, duration: 0.90, ease: 'power4.out' }, 0.72);
    }

    timeline.to(roleText, {
      yPercent: 0,
      opacity: 1,
      duration: 0.68,
      ease: 'power3.out',
      onStart: () => scrambleReveal(roleText, 640)
    }, 1.75);

    if (kineticBar) {
      timeline.to(kineticBar, { scaleX: 1, opacity: 0.92, duration: 0.82, ease: 'expo.out' }, 1.92);
    }

    // 2. Renderforest-inspired 3-beat kinetic philosophy + intentional editorial hold (2.35s -> 4.30s)
    philWords.forEach((word, idx) => {
      timeline.fromTo(
        word,
        { yPercent: 115, scale: 0.92, filter: isMobile ? 'none' : 'blur(6px)', opacity: 0 },
        { yPercent: 0, scale: 1, filter: 'blur(0px)', opacity: 1, duration: 0.60, ease: 'power3.out' },
        2.35 + idx * 0.36
      );
      if (philSeps[idx]) {
        timeline.to(philSeps[idx], {
          scaleX: 1,
          opacity: 0.68,
          duration: 0.42,
          ease: 'power2.out'
        }, 2.52 + idx * 0.36);
      }
    });

    // 3. Choreographed exit: frame contracts slightly as typography lifts into mask, THEN central seam ignites
    if (kineticFrame) {
      timeline.to(kineticFrame, {
        scale: 0.95,
        opacity: 0,
        duration: 0.46,
        ease: 'power2.in'
      }, 4.30);
    }
    timeline
      .to(typography, {
        y: -26,
        scale: 0.985,
        opacity: 0,
        duration: 0.50,
        ease: 'power2.in',
        onComplete: () => {
          if (typography) typography.style.visibility = 'hidden';
        }
      }, 4.34)
      .to(skipBtn, {
        opacity: 0,
        duration: 0.32,
        ease: 'power2.out'
      }, 4.42);

    if (seam) {
      timeline.to(seam, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 4.78);
    }
    if (seamBeam) {
      timeline.to(seamBeam, { scaleY: 1, opacity: 1, duration: 0.44, ease: 'power3.out' }, 4.78);
    }
    if (seamCore) {
      timeline.to(seamCore, { opacity: 0.92, duration: 0.38, ease: 'power2.out' }, 4.82);
    }

    // Micro-unseal tension beat (5.05s -> 5.26s) before full 3D portal swing
    timeline
      .to(panelLeft, { xPercent: -1.6, z: isMobile ? 0 : 20, duration: 0.24, ease: 'power2.out' }, 5.05)
      .to(panelRight, { xPercent: 1.6, z: isMobile ? 0 : 20, duration: 0.24, ease: 'power2.out' }, 5.05)
      .add(() => {
        if (typography) typography.style.visibility = 'hidden';
        overlay.classList.add('is-portal-open');
      }, 5.26);

    if (seam) {
      timeline.to(seam, { opacity: 0, duration: 0.38, ease: 'power2.out' }, 5.32);
    }
    if (ambient) {
      timeline.to(ambient, { opacity: 0, duration: 1.15, ease: 'power2.out' }, 5.28);
    }

    timeline
      .to(panelLeft, {
        xPercent: -108,
        rotateY: isMobile ? 0 : 32,
        z: isMobile ? 0 : 150,
        scale: isMobile ? 0.98 : 1.04,
        duration: isMobile ? 1.05 : 1.35,
        ease: 'expo.inOut'
      }, 5.26)
      .to(panelRight, {
        xPercent: 108,
        rotateY: isMobile ? 0 : -32,
        z: isMobile ? 0 : 150,
        scale: isMobile ? 0.98 : 1.04,
        duration: isMobile ? 1.05 : 1.35,
        ease: 'expo.inOut'
      }, 5.26);
  } else {
    // Lightweight CSS fallback if GSAP failed to load
    overlay.classList.add('is-portal-fallback');
    schedule(() => overlay.classList.add('is-portal-open'), 2600);
    schedule(() => finishIntro(false), 3900);
  }

  // Hard failsafe so the homepage is never blocked
  schedule(() => finishIntro(true), 9000);
})();
