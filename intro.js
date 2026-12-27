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

  // --- Phase 2: React Bits Galaxy WebGL Shader Intro Scene ---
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
        antialias: false,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      return;
    }

    overlay.classList.add('has-3d-intro');
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight)) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uDensity: { value: isMobile ? 0.85 : 1.05 },
      uStarSpeed: { value: 0.55 },
      uGlowIntensity: { value: 0.36 },
      uTwinkle: { value: 0.35 }
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uMouse;
        uniform float uMouseActive;
        uniform float uDensity;
        uniform float uStarSpeed;
        uniform float uGlowIntensity;
        uniform float uTwinkle;
        varying vec2 vUv;

        #define NUM_LAYERS 4.0

        float Hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float tri(float x) {
          return abs(fract(x) * 2.0 - 1.0);
        }

        float trisn(float x) {
          float t = fract(x);
          return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
        }

        vec3 hsv2rgb(vec3 c) {
          vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
          vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
          return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        float Star(vec2 uv, float flare) {
          float d = length(uv);
          float m = (0.045 * uGlowIntensity) / max(d, 0.0025);
          float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 900.0));
          m += rays * flare * uGlowIntensity;
          uv *= mat2(0.7071, -0.7071, 0.7071, 0.7071);
          rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 900.0));
          m += rays * 0.35 * flare * uGlowIntensity;
          m *= smoothstep(1.0, 0.15, d);
          return m;
        }

        vec3 StarLayer(vec2 uv) {
          vec3 col = vec3(0.0);
          vec2 gv = fract(uv) - 0.5;
          vec2 id = floor(uv);
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 offs = vec2(float(x), float(y));
              vec2 si = id + offs;
              float seed = Hash21(si);
              float size = fract(seed * 345.32);
              float glossLocal = tri(uStarSpeed / (3.0 * seed + 1.0));
              float flareSize = smoothstep(0.86, 1.0, size) * glossLocal;

              float r = Hash21(si + 1.0);
              float g = Hash21(si + 3.0);
              float hue = mix(0.54, 0.78, r);
              if (g > 0.72) hue = 0.11; // Warm gold accents among cool cosmic stars
              vec3 base = hsv2rgb(vec3(hue, mix(0.32, 0.65, r), 0.95));

              vec2 pad = vec2(
                trisn(seed * 34.0 + uTime * 0.08),
                trisn(seed * 38.0 + uTime * 0.06)
              ) * 0.25;
              float star = Star(gv - offs - pad, flareSize);
              float twinkle = mix(1.0, sin(uTime * 2.6 + seed * 18.0) * 0.5 + 0.5, uTwinkle);
              col += star * size * twinkle * base;
            }
          }
          return col;
        }

        void main() {
          vec2 focal = uResolution * 0.5;
          vec2 uv = (gl_FragCoord.xy - focal) / max(1.0, uResolution.y);

          // Gentle pointer repulsion & cosmic drift
          vec2 mouseUv = (uMouse - 0.5) * vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
          vec2 toCursor = uv - mouseUv;
          float dist = length(toCursor);
          uv += normalize(toCursor + 0.0001) * (0.045 / (dist + 0.16)) * uMouseActive;

          float autoRot = uTime * 0.045;
          float c = cos(autoRot);
          float s = sin(autoRot);
          uv = mat2(c, -s, s, c) * uv;

          // Deep cosmic galaxy backdrop + subtle central nebula glow
          vec3 col = mix(vec3(0.016, 0.022, 0.046), vec3(0.045, 0.065, 0.125), smoothstep(0.95, 0.0, length(uv)));
          col += vec3(0.055, 0.095, 0.085) * exp(-length(uv) * 2.4);

          for (float i = 0.0; i < 1.0; i += 1.0 / NUM_LAYERS) {
            float depth = fract(i + uTime * uStarSpeed * 0.16);
            float scale = mix(16.0 * uDensity, 0.6 * uDensity, depth);
            float fade = depth * smoothstep(1.0, 0.85, depth);
            col += StarLayer(uv * scale + i * 453.32) * fade;
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    const resize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const pr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * pr, h * pr);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const startMs = performance.now();
    let smoothMx = 0.5;
    let smoothMy = 0.5;
    let mouseActive = 0;

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      mouseActive = 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    function renderLoop(now) {
      if (finished) return;
      if (!document.hidden) {
        const t = (now - startMs) * 0.001;
        smoothMx += ((pointerX + 0.5) - smoothMx) * 0.08;
        smoothMy += ((0.5 - pointerY) - smoothMy) * 0.08;
        uniforms.uTime.value = t;
        uniforms.uMouse.value.set(smoothMx, smoothMy);
        uniforms.uMouseActive.value += (mouseActive - uniforms.uMouseActive.value) * 0.06;
        renderer.render(scene, camera);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    }

    rafId = window.requestAnimationFrame(renderLoop);

    threeCleanup = () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      geo.dispose();
      mat.dispose();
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
