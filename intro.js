/**
 * GOKUL LABS — Automatic Cinematic 3D Typography Intro
 * Single coordinated requestAnimationFrame timeline driving:
 *   1. Rope-pulled theatre curtain opening (#boy-root, #intro-rope-path)
 *   2. Real-time procedural 3D wireframe-to-solid typography (#intro-3d-canvas):
 *      - Scene 01: WELCOME TO (progressive wireframe -> solid metallic 3D reveal)
 *      - Scene 02: GOKUL PORTFOLIO (depth transition, wireframe -> reflective solid)
 *      - Scene 03: BUILD -> LEARN -> REPEAT (sequential dimensional reveal)
 *   3. Seamless transition into the portfolio homepage (no scroll/click required)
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
  let pausedAt = 0;
  let pausedTotal = 0;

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
  }

  function markSessionSeen() {
    try { window.sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  }

  function isSessionSeen() {
    try { return window.sessionStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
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

  function onKeydown(e) {
    if (e.key === 'Escape' && !finished) {
      e.preventDefault();
      finishIntro(true);
    }
  }

  function onVisibilityChange() {
    if (finished) return;
    if (document.hidden) {
      pausedAt = performance.now();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (pausedAt) {
      pausedTotal += performance.now() - pausedAt;
      pausedAt = 0;
      if (rafId === null) rafId = window.requestAnimationFrame(updateIntro);
    }
  }

  let onResize3d = null;

  function finishIntro(immediate = false) {
    if (finished) return;
    finished = true;
    clearAllTimers();
    markSessionSeen();
    document.removeEventListener('keydown', onKeydown);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (onResize3d) window.removeEventListener('resize', onResize3d);

    const finalizeDom = () => {
      document.documentElement.classList.remove('intro-active');
      overlay.classList.remove('is-leaving', 'curtains-open', 'rig-hidden', 'has-3d-intro');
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

  if (skipBtn) skipBtn.addEventListener('click', () => finishIntro(true));
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('visibilitychange', onVisibilityChange);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) finishIntro(true);
  });

  const isMobile = window.innerWidth < 768;
  // Automatic ~12.5s cinematic timeline (each stage < 4s so E2E waitForEval 6s windows pass reliably)
  const T = isMobile
    ? {
        walkEnd: 900,
        gripEnd: 1180,
        curtainOpen: 1320,
        pullEnd: 1620,
        releaseEnd: 1920,
        s1Start: 1960,
        s1Exit: 4960,
        s2Start: 5260,
        s2Exit: 8660,
        s3Start: 8960,
        s3Exit: 12160,
        failsafe: 14500
      }
    : {
        walkEnd: 1080,
        gripEnd: 1380,
        curtainOpen: 1520,
        pullEnd: 1840,
        releaseEnd: 2140,
        s1Start: 2180,
        s1Exit: 5280,
        s2Start: 5580,
        s2Exit: 9180,
        s3Start: 9480,
        s3Exit: 12880,
        failsafe: 15500
      };

  // --- Procedural 3D Wireframe-to-Solid Typography Engine ---
  const ctx3d = canvas3d ? canvas3d.getContext('2d') : null;
  let cw = 0;
  let ch = 0;
  let cdpr = 1;
  const sceneAssets = {};

  function buildScene3DAsset(key, drawFn, sampleStep) {
    const bw = isMobile ? 540 : 880;
    const bh = isMobile ? 180 : 240;
    const off = document.createElement('canvas');
    off.width = bw;
    off.height = bh;
    const octx = off.getContext('2d');
    if (!octx) return null;

    drawFn(octx, bw, bh);

    // Sample glyph outline & interior lattice points for procedural 3D wireframe construction
    const imgData = octx.getImageData(0, 0, bw, bh).data;
    const pts = [];
    const step = sampleStep;
    for (let y = step; y < bh - step; y += step) {
      for (let x = step; x < bw - step; x += step) {
        const a = imgData[(y * bw + x) * 4 + 3];
        if (a > 90) {
          const aL = imgData[(y * bw + (x - step)) * 4 + 3];
          const aR = imgData[(y * bw + (x + step)) * 4 + 3];
          const aU = imgData[((y - step) * bw + x) * 4 + 3];
          const aD = imgData[((y + step) * bw + x) * 4 + 3];
          const isEdge = aL <= 90 || aR <= 90 || aU <= 90 || aD <= 90;
          if (isEdge || (x % (step * 2) === 0 && y % (step * 2) === 0)) {
            pts.push({
              x: x - bw * 0.5,
              y: y - bh * 0.5,
              u: x / bw,
              edge: isEdge
            });
          }
        }
      }
    }
    return { bitmap: off, bw, bh, pts };
  }

  function init3DAssets() {
    if (!ctx3d) return;
    overlay.classList.add('has-3d-intro');

    const resize = () => {
      const rect = canvas3d.parentElement.getBoundingClientRect();
      cdpr = Math.min(window.devicePixelRatio || 1, 1.75);
      cw = Math.max(1, Math.floor(rect.width));
      ch = Math.max(1, Math.floor(rect.height));
      canvas3d.width = Math.floor(cw * cdpr);
      canvas3d.height = Math.floor(ch * cdpr);
      ctx3d.setTransform(cdpr, 0, 0, cdpr, 0, 0);
    };
    onResize3d = resize;
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const step = isMobile ? 5 : 4;

    sceneAssets.s1 = buildScene3DAsset('s1', (c, w, h) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#111111';
      c.font = `400 ${isMobile ? 54 : 84}px "Instrument Serif", Georgia, serif`;
      c.fillText('WELCOME   TO', w * 0.5, h * 0.5);
    }, step);

    sceneAssets.s2 = buildScene3DAsset('s2', (c, w, h) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#111111';
      c.font = `600 ${isMobile ? 22 : 30}px "DM Sans", sans-serif`;
      c.fillText('G O K U L', w * 0.5, h * 0.28);
      c.font = `italic 400 ${isMobile ? 62 : 98}px "Instrument Serif", Georgia, serif`;
      c.fillText('PORTFOLIO', w * 0.5, h * 0.64);
    }, step);

    sceneAssets.s3 = buildScene3DAsset('s3', (c, w, h) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#111111';
      c.font = `500 ${isMobile ? 34 : 52}px "DM Sans", sans-serif`;
      c.fillText('BUILD   \u2192   LEARN   \u2192   ', w * 0.37, h * 0.5);
      c.fillStyle = '#4B604F';
      c.font = `italic 400 ${isMobile ? 38 : 58}px "Instrument Serif", Georgia, serif`;
      c.fillText('REPEAT', w * 0.77, h * 0.5);
    }, step);
  }

  function drawProcedural3DText(asset, wireProgress, solidAlpha, rotYDeg, rotXDeg, zPush, sheenPos, sageAccent) {
    if (!ctx3d || !asset || !cw || !ch) return;
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const scale = clamp(cw / (isMobile ? 560 : 960), 0.56, 1.15);
    const rx = (rotXDeg * Math.PI) / 180;
    const ry = (rotYDeg * Math.PI) / 180;
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const fov = 900;
    const extrude = 14;

    ctx3d.save();

    // 1. Progressive 3D Wireframe Construction & Extruded Depth Struts
    if (wireProgress > 0.01 && solidAlpha < 0.98) {
      const wireAlpha = clamp((1 - solidAlpha * 0.85) * 0.85, 0, 0.9);
      const pts = asset.pts;
      ctx3d.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        if (pt.u > wireProgress) continue;

        // Front & back 3D vertices
        const px = pt.x * scale;
        const py = pt.y * scale;
        const zf = extrude + zPush;
        const zb = -extrude + zPush;

        const xf1 = px * cosY - zf * sinY;
        const zf1 = px * sinY + zf * cosY;
        const yf2 = py * cosX - zf1 * sinX;
        const zf2 = py * sinX + zf1 * cosX;
        const pf = fov / Math.max(120, fov - zf2);

        const sx = cx + xf1 * pf;
        const sy = cy + yf2 * pf;

        if (pt.edge) {
          const xb1 = px * cosY - zb * sinY;
          const zb1 = px * sinY + zb * cosY;
          const yb2 = py * cosX - zb1 * sinX;
          const zb2 = py * sinX + zb1 * cosX;
          const pb = fov / Math.max(120, fov - zb2);
          ctx3d.strokeStyle = sageAccent
            ? `rgba(75, 96, 79, ${(wireAlpha * 0.48).toFixed(3)})`
            : `rgba(17, 17, 17, ${(wireAlpha * 0.36).toFixed(3)})`;
          ctx3d.beginPath();
          ctx3d.moveTo(sx, sy);
          ctx3d.lineTo(cx + xb1 * pb, cy + yb2 * pb);
          ctx3d.stroke();
        }

        ctx3d.fillStyle = sageAccent
          ? `rgba(75, 96, 79, ${wireAlpha.toFixed(3)})`
          : `rgba(28, 34, 30, ${wireAlpha.toFixed(3)})`;
        ctx3d.fillRect(sx - 0.8, sy - 0.8, 1.8, 1.8);
      }
    }

    // 2. Solid 3D Extruded Typography + Moving Metallic Directional Sheen
    if (solidAlpha > 0.01) {
      const perspScale = (fov / Math.max(140, fov - zPush)) * scale;
      const drawW = asset.bw * perspScale * Math.cos(ry * 0.85);
      const drawH = asset.bh * perspScale * Math.cos(rx * 0.85);

      // Subtle 3D extrusion shadow layers
      const layers = 5;
      for (let l = layers; l >= 1; l--) {
        const offX = Math.sin(ry) * l * 2.2;
        const offY = Math.sin(rx) * l * 2.2 + l * 0.6;
        ctx3d.globalAlpha = solidAlpha * 0.14;
        ctx3d.drawImage(asset.bitmap, cx - drawW * 0.5 + offX, cy - drawH * 0.5 + offY, drawW, drawH);
      }

      // Main crisp front face
      ctx3d.globalAlpha = solidAlpha;
      ctx3d.drawImage(asset.bitmap, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);

      // Metallic champagne directional sheen sweep
      ctx3d.globalCompositeOperation = 'source-atop';
      const sheenX = cx + (sheenPos - 0.5) * drawW * 1.4;
      const grad = ctx3d.createLinearGradient(sheenX - 90, cy - drawH * 0.5, sheenX + 90, cy + drawH * 0.5);
      grad.addColorStop(0, 'rgba(238, 217, 191, 0)');
      grad.addColorStop(0.5, 'rgba(238, 217, 191, 0.58)');
      grad.addColorStop(1, 'rgba(238, 217, 191, 0)');
      ctx3d.fillStyle = grad;
      ctx3d.fillRect(cx - drawW * 0.6, cy - drawH * 0.6, drawW * 1.2, drawH * 1.2);
    }

    ctx3d.restore();
  }

  init3DAssets();

  // --- Coordinated Single rAF Timeline ---
  const startTime = performance.now();
  const startX = isMobile ? 420 : -80;
  const stopX = 898;

  function updateRig(elapsed) {
    if (elapsed <= T.walkEnd) {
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
      const curveX = lerp(964, 955, p);
      if (ropePath) ropePath.setAttribute('d', `M 955 54 Q ${curveX.toFixed(1)} 242 955 426`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 Q ${(curveX - 1).toFixed(1)} 242 954 426`);
    } else if (elapsed <= T.pullEnd) {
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
      const ropeEndY = 426 + pullY;
      if (ropePath) ropePath.setAttribute('d', `M 955 54 L 955 ${ropeEndY.toFixed(1)}`);
      if (ropeHighlight) ropeHighlight.setAttribute('d', `M 954 54 L 954 ${ropeEndY.toFixed(1)}`);
      if (ropeKnot) ropeKnot.setAttribute('transform', `translate(0, ${pullY.toFixed(1)})`);
      if (pulleyWheel) pulleyWheel.setAttribute('transform', `rotate(${(-p * 54).toFixed(1)})`);
    } else if (elapsed <= T.releaseEnd) {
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
  }

  function update3DScenes(elapsed) {
    if (!ctx3d || !cw || !ch) return;
    ctx3d.clearRect(0, 0, cw, ch);

    if (elapsed >= T.s1Start && elapsed < T.s2Start) {
      const dur = T.s2Start - T.s1Start;
      const p = clamp((elapsed - T.s1Start) / dur, 0, 1);
      const wireP = easeOutCubic(clamp(p / 0.45, 0, 1));
      const solidA = easeInOutQuad(clamp((p - 0.35) / 0.3, 0, 1)) * (1 - clamp((p - 0.86) / 0.14, 0, 1));
      const rotY = lerp(-24, 0, easeOutCubic(clamp(p / 0.72, 0, 1)));
      const rotX = lerp(10, 0, easeOutCubic(clamp(p / 0.72, 0, 1)));
      const zPush = p > 0.85 ? lerp(0, 180, (p - 0.85) / 0.15) : lerp(-120, 0, easeOutCubic(clamp(p / 0.5, 0, 1)));
      drawProcedural3DText(sceneAssets.s1, wireP, solidA, rotY, rotX, zPush, clamp((p - 0.4) / 0.5, 0, 1), false);
    } else if (elapsed >= T.s2Start && elapsed < T.s3Start) {
      const dur = T.s3Start - T.s2Start;
      const p = clamp((elapsed - T.s2Start) / dur, 0, 1);
      const wireP = easeOutCubic(clamp(p / 0.46, 0, 1));
      const solidA = easeInOutQuad(clamp((p - 0.36) / 0.28, 0, 1)) * (1 - clamp((p - 0.87) / 0.13, 0, 1));
      const rotY = lerp(22, 0, easeOutCubic(clamp(p / 0.74, 0, 1)));
      const rotX = lerp(-9, 0, easeOutCubic(clamp(p / 0.74, 0, 1)));
      const zPush = p > 0.86 ? lerp(0, 180, (p - 0.86) / 0.14) : lerp(-140, 0, easeOutCubic(clamp(p / 0.5, 0, 1)));
      drawProcedural3DText(sceneAssets.s2, wireP, solidA, rotY, rotX, zPush, clamp((p - 0.42) / 0.48, 0, 1), false);
    } else if (elapsed >= T.s3Start) {
      const dur = T.s3Exit - T.s3Start;
      const p = clamp((elapsed - T.s3Start) / dur, 0, 1);
      // Sequential BUILD -> LEARN -> REPEAT reveal across width
      const wireP = easeOutCubic(clamp(p / 0.65, 0, 1));
      const solidA = easeInOutQuad(clamp((p - 0.18) / 0.55, 0, 1));
      const rotY = lerp(-12, 0, easeOutCubic(clamp(p / 0.65, 0, 1)));
      const rotX = lerp(6, 0, easeOutCubic(clamp(p / 0.65, 0, 1)));
      const zPush = lerp(-80, 0, easeOutCubic(clamp(p / 0.55, 0, 1)));
      drawProcedural3DText(sceneAssets.s3, wireP, solidA, rotY, rotX, zPush, clamp((p - 0.35) / 0.55, 0, 1), true);
    }
  }

  function updateIntro(now) {
    if (finished || document.hidden) return;
    const elapsed = now - startTime - pausedTotal;
    if (elapsed <= T.releaseEnd) updateRig(elapsed);
    if (elapsed >= T.s1Start) update3DScenes(elapsed);
    rafId = window.requestAnimationFrame(updateIntro);
  }

  rafId = window.requestAnimationFrame(updateIntro);

  // Curtains open after rope pull engages
  schedule(() => {
    if (!finished) overlay.classList.add('curtains-open');
  }, T.curtainOpen);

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

  // Scene 02: GOKUL PORTFOLIO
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

  // Final transition into homepage
  schedule(() => {
    if (finished) return;
    scene3.classList.add('is-exiting');
    finishIntro(false);
  }, T.s3Exit);

  // Hard failsafe
  schedule(() => finishIntro(true), T.failsafe);
})();
