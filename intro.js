/**
 * GOKUL LABS — Signature Rope-Pulled Theatre & Kinetic Typography Intro
 * Choreography:
 *   1. Boy walks from left to right towards hanging rope (x = 955)
 *   2. Boy reaches, grips rope, braces stance, and pulls rope downward
 *   3. Pulley rotates, rope tautens, charcoal-sage curtains sweep open
 *   4. Scene 01: WELCOME TO
 *   5. Scene 02: MY PORTFOLIO
 *   6. Scene 03: BUILD -> LEARN -> REPEAT
 *   7. Seamless transition into real homepage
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

  // Rig & Character SVG elements
  const boyRoot = document.getElementById('boy-root');
  const boyBody = document.getElementById('boy-body-group');
  const boyTorso = document.getElementById('boy-torso');
  const boyHead = document.getElementById('boy-head');
  const boyLegL = document.getElementById('boy-leg-l');
  const boyLegR = document.getElementById('boy-leg-r');
  const boyShinL = document.getElementById('boy-shin-l');
  const boyShinR = document.getElementById('boy-shin-r');
  const boyArmL = document.getElementById('boy-arm-l');
  const boyArmR = document.getElementById('boy-arm-r');
  const boyForearmR = document.getElementById('boy-forearm-r');
  const pulleyWheel = document.getElementById('intro-pulley-wheel');
  const ropePath = document.getElementById('intro-rope-path');
  const ropeHighlight = document.getElementById('intro-rope-highlight');
  const ropeKnot = document.getElementById('intro-rope-knot');

  const timers = [];
  let rafId = null;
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
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function markSessionSeen() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}
  }

  function isSessionSeen() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function finishIntro(immediate = false) {
    if (finished) return;
    finished = true;
    clearAllTimers();
    markSessionSeen();
    document.removeEventListener('keydown', onKeydown);

    const finalizeDom = () => {
      document.documentElement.classList.remove('intro-active');
      overlay.classList.remove('is-leaving', 'curtains-open', 'rig-hidden');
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

  window.GokulIntro = {
    finish: () => finishIntro(true),
    isActive: () => !finished && document.documentElement.classList.contains('intro-active')
  };

  if (reducedMotion.matches || isSessionSeen() || !scene1 || !scene2 || !scene3) {
    finishIntro(true);
    return;
  }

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
  // Timing choreography (~6.7s desktop, ~5.9s mobile)
  const T = isMobile
    ? {
        walkEnd: 950,
        gripEnd: 1250,
        curtainOpen: 1420,
        pullEnd: 1700,
        releaseEnd: 2050,
        s1Start: 2080,
        s1Exit: 3000,
        s2Start: 3320,
        s2Exit: 4380,
        s3Start: 4700,
        s3Exit: 5620,
        failsafe: 7500
      }
    : {
        walkEnd: 1180,
        gripEnd: 1500,
        curtainOpen: 1700,
        pullEnd: 2020,
        releaseEnd: 2380,
        s1Start: 2420,
        s1Exit: 3380,
        s2Start: 3720,
        s2Exit: 4860,
        s3Start: 5200,
        s3Exit: 6220,
        failsafe: 8200
      };

  // Start character & rope rAF loop (runs only until rig fades out)
  const startTime = performance.now();
  const startX = isMobile ? 420 : -80;
  const stopX = 898; // Positions hand precisely at x = 955 rope axis

  function updateRig(now) {
    if (finished) return;
    const elapsed = now - startTime;

    if (elapsed <= T.walkEnd) {
      // Phase 1: Walking left -> right
      const p = easeOutCubic(Math.min(1, elapsed / T.walkEnd));
      const x = lerp(startX, stopX, p);
      const fadeWalk = Math.min(1, Math.max(0, (1 - p) * 4));
      const stride = Math.sin(elapsed * 0.015) * 20 * fadeWalk;
      const bob = Math.abs(Math.sin(elapsed * 0.015)) * -3 * fadeWalk;

      if (boyRoot) boyRoot.setAttribute('transform', `translate(${x.toFixed(1)}, 0)`);
      if (boyBody) boyBody.setAttribute('transform', `translate(0, ${bob.toFixed(1)})`);
      if (boyLegL) boyLegL.setAttribute('transform', `rotate(${stride.toFixed(1)})`);
      if (boyLegR) boyLegR.setAttribute('transform', `rotate(${(-stride).toFixed(1)})`);
      if (boyShinL) boyShinL.setAttribute('transform', `rotate(${Math.max(0, -stride * 0.5).toFixed(1)})`);
      if (boyShinR) boyShinR.setAttribute('transform', `rotate(${Math.max(0, stride * 0.5).toFixed(1)})`);
      if (boyArmL) boyArmL.setAttribute('transform', `rotate(${(-stride * 0.8).toFixed(1)})`);
      if (boyArmR) boyArmR.setAttribute('transform', `rotate(${(stride * 0.8).toFixed(1)})`);
      if (boyForearmR) boyForearmR.setAttribute('transform', 'rotate(-14)');
      if (boyTorso) boyTorso.setAttribute('transform', 'rotate(2)');
      if (boyHead) boyHead.setAttribute('transform', `rotate(${(Math.sin(elapsed * 0.015) * 2 * fadeWalk).toFixed(1)})`);
    } else if (elapsed <= T.gripEnd) {
      // Phase 2: Reach & Grip rope at x = 955
      const p = easeInOutQuad((elapsed - T.walkEnd) / (T.gripEnd - T.walkEnd));
      if (boyRoot) boyRoot.setAttribute('transform', `translate(${stopX}, 0)`);
      if (boyLegL) boyLegL.setAttribute('transform', 'rotate(0)');
      if (boyLegR) boyLegR.setAttribute('transform', 'rotate(0)');
      if (boyShinL) boyShinL.setAttribute('transform', 'rotate(0)');
      if (boyShinR) boyShinR.setAttribute('transform', 'rotate(0)');
      if (boyArmR) boyArmR.setAttribute('transform', `rotate(${lerp(0, -78, p).toFixed(1)})`);
      if (boyForearmR) boyForearmR.setAttribute('transform', `rotate(${lerp(-14, -38, p).toFixed(1)})`);
      if (boyArmL) boyArmL.setAttribute('transform', `rotate(${lerp(0, -24, p).toFixed(1)})`);
      if (boyTorso) boyTorso.setAttribute('transform', `rotate(${lerp(2, -4, p).toFixed(1)})`);

      // Rope slack straightens taut
      const curveX = lerp(964, 955, p);
      if (ropePath) ropePath.setAttribute('d', `M 955 54 Q ${curveX.toFixed(1)} 242 955 426`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 Q ${(curveX - 1).toFixed(1)} 242 954 426`);
    } else if (elapsed <= T.pullEnd) {
      // Phase 3: Brace & Pull rope downward 50px
      const p = easeInOutQuad((elapsed - T.gripEnd) / (T.pullEnd - T.gripEnd));
      const pullY = lerp(0, 50, p);
      const bodyDrop = lerp(0, 18, p);
      const leanBack = lerp(-4, -15, p);

      if (boyBody) boyBody.setAttribute('transform', `translate(0, ${bodyDrop.toFixed(1)})`);
      if (boyTorso) boyTorso.setAttribute('transform', `rotate(${leanBack.toFixed(1)})`);
      if (boyLegL) boyLegL.setAttribute('transform', `rotate(${lerp(0, -14, p).toFixed(1)})`);
      if (boyShinL) boyShinL.setAttribute('transform', `rotate(${lerp(0, 22, p).toFixed(1)})`);
      if (boyLegR) boyLegR.setAttribute('transform', `rotate(${lerp(0, -10, p).toFixed(1)})`);
      if (boyShinR) boyShinR.setAttribute('transform', `rotate(${lerp(0, 16, p).toFixed(1)})`);
      if (boyArmR) boyArmR.setAttribute('transform', `rotate(${lerp(-78, -56, p).toFixed(1)})`);
      if (boyForearmR) boyForearmR.setAttribute('transform', `rotate(${lerp(-38, -22, p).toFixed(1)})`);

      // Synchronized rope, knot & pulley rotation
      const ropeEndY = 426 + pullY;
      if (ropePath) ropePath.setAttribute('d', `M 955 54 L 955 ${ropeEndY.toFixed(1)}`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 L 954 ${ropeEndY.toFixed(1)}`);
      if (ropeKnot) ropeKnot.setAttribute('transform', `translate(0, ${pullY.toFixed(1)})`);
      if (pulleyWheel) pulleyWheel.setAttribute('transform', `rotate(${(-p * 54).toFixed(1)})`);
    } else if (elapsed <= T.releaseEnd) {
      // Phase 4: Release & settle
      const p = easeOutCubic((elapsed - T.pullEnd) / (T.releaseEnd - T.pullEnd));
      if (boyBody) boyBody.setAttribute('transform', `translate(0, ${lerp(18, 0, p).toFixed(1)})`);
      if (boyTorso) boyTorso.setAttribute('transform', `rotate(${lerp(-15, 0, p).toFixed(1)})`);
      if (boyLegL) boyLegL.setAttribute('transform', `rotate(${lerp(-14, 0, p).toFixed(1)})`);
      if (boyShinL) boyShinL.setAttribute('transform', `rotate(${lerp(22, 0, p).toFixed(1)})`);
      if (boyLegR) boyLegR.setAttribute('transform', `rotate(${lerp(-10, 0, p).toFixed(1)})`);
      if (boyShinR) boyShinR.setAttribute('transform', `rotate(${lerp(16, 0, p).toFixed(1)})`);
      if (boyArmR) boyArmR.setAttribute('transform', `rotate(${lerp(-56, 0, p).toFixed(1)})`);
      if (boyForearmR) boyForearmR.setAttribute('transform', `rotate(${lerp(-22, 0, p).toFixed(1)})`);
      if (boyArmL) boyArmL.setAttribute('transform', `rotate(${lerp(-24, 0, p).toFixed(1)})`);
    }

    if (elapsed < T.releaseEnd) {
      rafId = window.requestAnimationFrame(updateRig);
    } else {
      rafId = null;
    }
  }

  rafId = window.requestAnimationFrame(updateRig);

  // Curtains open ONLY after rope pull engages
  schedule(() => {
    if (!finished) overlay.classList.add('curtains-open');
  }, T.curtainOpen);

  // Fade out character/rope rig before typography scenes begin
  schedule(() => {
    if (!finished) overlay.classList.add('rig-hidden');
  }, T.releaseEnd - 220);

  // Scene 01: WELCOME TO
  schedule(() => {
    if (!finished) scene1.classList.add('is-active');
  }, T.s1Start);

  schedule(() => {
    if (!finished) scene1.classList.add('is-exiting');
  }, T.s1Exit);

  // Scene 02: MY PORTFOLIO
  schedule(() => {
    if (finished) return;
    scene1.classList.remove('is-active', 'is-exiting');
    scene2.classList.add('is-active');
  }, T.s2Start);

  schedule(() => {
    if (!finished) scene2.classList.add('is-exiting');
  }, T.s2Exit);

  // Scene 03: BUILD -> LEARN -> REPEAT
  schedule(() => {
    if (finished) return;
    scene2.classList.remove('is-active', 'is-exiting');
    scene3.classList.add('is-active');
  }, T.s3Start);

  // Final transition into real homepage
  schedule(() => {
    if (finished) return;
    scene3.classList.add('is-exiting');
    finishIntro(false);
  }, T.s3Exit);

  // Hard failsafe
  schedule(() => finishIntro(true), T.failsafe);
})();
