/**
 * GOKUL LABS — Restored Character-Driven Rope-Pull Theatre Curtain + Three.js 3-Scene Intro
 * Sequence:
 *   1. Character Entrance (left -> right) -> Rope Grip -> Rope Pull -> Theatre Curtains Open (b61e8b9)
 *   2. Handoff to Current Three.js WebGL + GSAP 3-Scene Kinetic Typography Intro:
 *      - Scene 01: WELCOME TO
 *      - Scene 02: GOKUL PORTFOLIO
 *      - Scene 03: BUILD -> LEARN -> REPEAT (flexbox layout, zero arrow overlap)
 *   3. Instant skip, Escape key, reduced-motion, and clean WebGL disposal.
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
  const canvas3d = document.getElementById('intro-3d-canvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Restored Rig & Character SVG elements (from b61e8b9)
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
  let rigRafId = null;
  let finished = false;
  let pointerX = 0;
  let pointerY = 0;
  let threeCleanup = null;
  let gsapTl = null;

  function schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearAllTimers() {
    while (timers.length) window.clearTimeout(timers.pop());
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (rigRafId !== null) {
      window.cancelAnimationFrame(rigRafId);
      rigRafId = null;
    }
    if (gsapTl) {
      gsapTl.kill();
      gsapTl = null;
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

  function onPointerMove(e) {
    if (finished || window.innerWidth < 768) return;
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }

  function finishIntro(immediate) {
    if (finished) return;
    finished = true;
    clearAllTimers();
    markSessionSeen();
    document.removeEventListener('keydown', onKeydown);
    window.removeEventListener('pointermove', onPointerMove);

    const finalizeDom = () => {
      if (threeCleanup) {
        threeCleanup();
        threeCleanup = null;
      }
      document.documentElement.classList.remove('intro-active');
      overlay.classList.remove('is-leaving', 'is-stage-ready', 'has-3d-intro', 'curtains-open', 'rig-hidden');
      overlay.setAttribute('aria-hidden', 'true');
      [scene1, scene2, scene3].forEach((s) => {
        if (s) s.classList.remove('is-active', 'is-exiting');
      });
      if (skipBtn && document.activeElement === skipBtn) skipBtn.blur();
      window.dispatchEvent(new CustomEvent('gokul:intro-complete'));
    };

    if (immediate || reducedMotion.matches) {
      finalizeDom();
      return;
    }

    overlay.classList.add('is-leaving');
    schedule(finalizeDom, 520);
  }

  window.GokulIntro = {
    finish: () => finishIntro(true),
    isActive: () => !finished && document.documentElement.classList.contains('intro-active')
  };

  if (
    reducedMotion.matches ||
    document.documentElement.dataset.mode === 'read' ||
    isSessionSeen() ||
    !scene1 ||
    !scene2 ||
    !scene3
  ) {
    finishIntro(true);
    return;
  }

  document.documentElement.classList.add('intro-active');
  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('is-stage-ready');

  if (skipBtn) skipBtn.addEventListener('click', () => finishIntro(true));
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) finishIntro(true);
  });

  // --- Phase 1: Original Character-Driven Curtain Opening (b61e8b9) ---
  const isMobile = window.innerWidth < 768;
  const RIG_T = isMobile
    ? { walkEnd: 980, gripEnd: 1280, curtainOpen: 1460, pullEnd: 1780, releaseEnd: 2100 }
    : { walkEnd: 1180, gripEnd: 1500, curtainOpen: 1700, pullEnd: 2020, releaseEnd: 2380 };

  const startTime = performance.now();
  const startX = isMobile ? 420 : -80;
  const stopX = 898; // Positions hand precisely at x = 955 rope axis

  function updateRig(now) {
    if (finished) return;
    const elapsed = now - startTime;

    if (elapsed <= RIG_T.walkEnd) {
      const p = easeOutCubic(Math.min(1, elapsed / RIG_T.walkEnd));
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
    } else if (elapsed <= RIG_T.gripEnd) {
      const p = easeInOutQuad((elapsed - RIG_T.walkEnd) / (RIG_T.gripEnd - RIG_T.walkEnd));
      if (boyRoot) boyRoot.setAttribute('transform', `translate(${stopX}, 0)`);
      if (boyLegL) boyLegL.setAttribute('transform', 'rotate(0)');
      if (boyLegR) boyLegR.setAttribute('transform', 'rotate(0)');
      if (boyShinL) boyShinL.setAttribute('transform', 'rotate(0)');
      if (boyShinR) boyShinR.setAttribute('transform', 'rotate(0)');
      if (boyArmR) boyArmR.setAttribute('transform', `rotate(${lerp(0, -78, p).toFixed(1)})`);
      if (boyForearmR) boyForearmR.setAttribute('transform', `rotate(${lerp(-14, -38, p).toFixed(1)})`);
      if (boyArmL) boyArmL.setAttribute('transform', `rotate(${lerp(0, -24, p).toFixed(1)})`);
      if (boyTorso) boyTorso.setAttribute('transform', `rotate(${lerp(2, -4, p).toFixed(1)})`);

      const curveX = lerp(964, 955, p);
      if (ropePath) ropePath.setAttribute('d', `M 955 54 Q ${curveX.toFixed(1)} 242 955 426`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 Q ${(curveX - 1).toFixed(1)} 242 954 426`);
    } else if (elapsed <= RIG_T.pullEnd) {
      const p = easeInOutQuad((elapsed - RIG_T.gripEnd) / (RIG_T.pullEnd - RIG_T.gripEnd));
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

      const ropeEndY = 426 + pullY;
      if (ropePath) ropePath.setAttribute('d', `M 955 54 L 955 ${ropeEndY.toFixed(1)}`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 L 954 ${ropeEndY.toFixed(1)}`);
      if (ropeKnot) ropeKnot.setAttribute('transform', `translate(0, ${pullY.toFixed(1)})`);
      if (pulleyWheel) pulleyWheel.setAttribute('transform', `rotate(${(-p * 54).toFixed(1)})`);
    } else if (elapsed <= RIG_T.releaseEnd) {
      const p = easeOutCubic((elapsed - RIG_T.pullEnd) / (RIG_T.releaseEnd - RIG_T.pullEnd));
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

    if (elapsed < RIG_T.releaseEnd) {
      rigRafId = window.requestAnimationFrame(updateRig);
    } else {
      rigRafId = null;
    }
  }

  rigRafId = window.requestAnimationFrame(updateRig);

  // Curtains open ONLY after rope pull engages
  schedule(() => {
    if (!finished) overlay.classList.add('curtains-open');
  }, RIG_T.curtainOpen);

  // Fade out character/rope rig before Three.js typography scenes begin
  schedule(() => {
    if (!finished) overlay.classList.add('rig-hidden');
  }, RIG_T.releaseEnd - 220);

  // --- Phase 2: Current Three.js Architectural 3D Intro Scene ---
  const cameraState = {
    z: 8.4,
    y: 0.25,
    rotY: -0.25,
    ringScale: 0.9
  };

  function initThreeIntro() {
    if (!canvas3d || typeof window.THREE === 'undefined') return;
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return;
    const THREE = window.THREE;
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas3d,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      return;
    }

    overlay.classList.add('has-3d-intro');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.1, 60);
    camera.position.set(0, cameraState.y, cameraState.z);

    const ambient = new THREE.AmbientLight(0xf6f3ec, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.15);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const sageFill = new THREE.PointLight(0x7c9880, 0.9, 24);
    sageFill.position.set(-5, -2, 4);
    scene.add(sageFill);

    const archGroup = new THREE.Group();
    scene.add(archGroup);

    const disposables = [];

    const outerGeo = new THREE.IcosahedronGeometry(2.85, 1);
    const outerWireGeo = new THREE.WireframeGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({ color: 0x4b604f, transparent: true, opacity: 0.16 });
    const outerMesh = new THREE.LineSegments(outerWireGeo, outerMat);
    archGroup.add(outerMesh);
    disposables.push(outerGeo, outerWireGeo, outerMat);

    const ringGeo1 = new THREE.TorusGeometry(3.45, 0.012, 12, isMobile ? 64 : 110);
    const ringMat1 = new THREE.MeshStandardMaterial({ color: 0x8d7b60, roughness: 0.35, metalness: 0.45, transparent: true, opacity: 0.38 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = 0.24;
    archGroup.add(ring1);
    disposables.push(ringGeo1, ringMat1);

    const ringGeo2 = new THREE.TorusGeometry(4.2, 0.009, 10, isMobile ? 64 : 110);
    const ringMat2 = new THREE.MeshStandardMaterial({ color: 0x4b604f, roughness: 0.45, metalness: 0.25, transparent: true, opacity: 0.24 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = 0.32;
    archGroup.add(ring2);
    disposables.push(ringGeo2, ringMat2);

    const pCount = isMobile ? 70 : 150;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x4b604f, size: isMobile ? 0.045 : 0.038, transparent: true, opacity: 0.36 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    disposables.push(pGeo, pMat);

    const resize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const startMs = performance.now();
    let smoothPx = 0;
    let smoothPy = 0;

    function renderLoop(now) {
      if (finished) return;
      if (!document.hidden) {
        const t = (now - startMs) * 0.001;
        smoothPx += (pointerX - smoothPx) * 0.06;
        smoothPy += (pointerY - smoothPy) * 0.06;

        archGroup.rotation.y = cameraState.rotY + t * 0.14 + smoothPx * 0.18;
        archGroup.rotation.x = Math.sin(t * 0.35) * 0.08 - smoothPy * 0.12;
        archGroup.scale.setScalar(cameraState.ringScale);

        ring1.rotation.z = t * 0.12;
        ring2.rotation.y = -t * 0.1;
        particles.rotation.y = t * 0.03;

        camera.position.z = cameraState.z;
        camera.position.y = cameraState.y - smoothPy * 0.25;
        camera.position.x = smoothPx * 0.35;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    }

    rafId = window.requestAnimationFrame(renderLoop);

    threeCleanup = () => {
      window.removeEventListener('resize', resize);
      for (let i = 0; i < disposables.length; i++) {
        if (disposables[i] && typeof disposables[i].dispose === 'function') {
          disposables[i].dispose();
        }
      }
      renderer.dispose();
    };
  }

  // --- Handoff: Curtain Opens -> Start Existing Three.js + GSAP 3-Scene Intro ---
  function startExistingIntro() {
    if (finished) return;
    initThreeIntro();

    if (typeof window.gsap !== 'undefined') {
      gsapTl = window.gsap.timeline();
      gsapTl
        .to(cameraState, { z: 7.4, y: 0.05, rotY: 0.1, ringScale: 1.0, duration: 1.8, ease: 'power2.out' }, 0)
        .to(cameraState, { z: 6.4, y: -0.05, rotY: 0.65, ringScale: 1.08, duration: 1.9, ease: 'power2.inOut' }, 2.0)
        .to(cameraState, { z: 5.7, y: 0, rotY: 1.15, ringScale: 1.16, duration: 2.0, ease: 'power2.out' }, 4.0);
    }

    // Scene 01: WELCOME TO
    schedule(() => {
      if (!finished) scene1.classList.add('is-active');
    }, 40);

    schedule(() => {
      if (!finished) scene1.classList.add('is-exiting');
    }, 1720);

    // Scene 02: GOKUL PORTFOLIO
    schedule(() => {
      if (finished) return;
      scene1.classList.remove('is-active', 'is-exiting');
      scene2.classList.add('is-active');
    }, 1970);

    schedule(() => {
      if (!finished) scene2.classList.add('is-exiting');
    }, 3720);

    // Scene 03: BUILD -> LEARN -> REPEAT
    schedule(() => {
      if (finished) return;
      scene2.classList.remove('is-active', 'is-exiting');
      scene3.classList.add('is-active');
    }, 3970);

    // Seamless exit into portfolio hero
    schedule(() => {
      if (finished) return;
      scene3.classList.add('is-exiting');
      finishIntro(false);
    }, 5970);
  }

  schedule(startExistingIntro, RIG_T.releaseEnd);

  // Hard failsafe
  schedule(() => finishIntro(true), RIG_T.releaseEnd + 8000);
})();
