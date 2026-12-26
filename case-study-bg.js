/**
 * GOKUL LABS — CASE STUDY WEBGL FBO RELIEF ENGINE
 * Matches the homepage's persistent Three.js + GLSL FBO Ping-Pong fluid ripple
 * & cursor-spotlight architectural bas-relief wall (#E8E8E8), driven by six
 * project-specific 2048x4096 heightmap murals.
 */
(function () {
  'use strict';

  const PROJECT_ACCENTS = {
    aheadguard: '#0D665F',
    valtora:    '#73551D',
    lifehub:    '#2D5A47',
    teluguva:   '#964430',
    devyatra:   '#8B5E34',
    launchlens: '#0369A1'
  };

  /* ------------------------------------------------------------------------
     HEIGHTMAP PRIMITIVES (white height on black background, blurred for 3D normals)
     ------------------------------------------------------------------------ */
  function hStroke(ctx, drawFn, lw, val, blur) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw || 6;
    ctx.strokeStyle = `rgba(255, 255, 255, ${val !== undefined ? val : 0.72})`;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
    ctx.shadowBlur = blur !== undefined ? blur : 10;
    ctx.beginPath();
    drawFn(ctx);
    ctx.stroke();
    ctx.restore();
  }

  function hFill(ctx, drawFn, val, blur) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${val !== undefined ? val : 0.62})`;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = blur !== undefined ? blur : 14;
    ctx.beginPath();
    drawFn(ctx);
    ctx.fill();
    ctx.restore();
  }

  function hText(ctx, text, x, y, font, val) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(255, 255, 255, ${val !== undefined ? val : 0.76})`;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 12;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     6 PROJECT-SPECIFIC 2048x4096 HEIGHTMAP MURALS
     ------------------------------------------------------------------------ */
  function paintAheadGuardMural(ctx, W, H) {
    // 1. Monumental Protective Shield (upper-right)
    const sx = W * 0.80, sy = H * 0.14, sw = 620, sh = 740;
    hFill(ctx, (c) => {
      c.moveTo(sx, sy - sh * 0.48);
      c.bezierCurveTo(sx + sw * 0.46, sy - sh * 0.42, sx + sw * 0.50, sy - sh * 0.05, sx + sw * 0.44, sy + sh * 0.24);
      c.bezierCurveTo(sx + sw * 0.34, sy + sh * 0.46, sx + sw * 0.12, sy + sh * 0.54, sx, sy + sh * 0.58);
      c.bezierCurveTo(sx - sw * 0.12, sy + sh * 0.54, sx - sw * 0.34, sy + sh * 0.46, sx - sw * 0.44, sy + sh * 0.24);
      c.bezierCurveTo(sx - sw * 0.50, sy - sh * 0.05, sx - sw * 0.46, sy - sh * 0.42, sx, sy - sh * 0.48);
      c.closePath();
    }, 0.55, 18);
    hStroke(ctx, (c) => c.arc(sx, sy + sh * 0.02, 165, 0, Math.PI * 2), 8, 0.85);
    hStroke(ctx, (c) => {
      c.moveTo(sx - 64, sy + sh * 0.02);
      c.lineTo(sx - 12, sy + sh * 0.09);
      c.lineTo(sx + 78, sy - sh * 0.06);
    }, 16, 0.92);

    // 2. Protective Architectural Arches (left-mid)
    const ax = W * 0.16, ay = H * 0.36;
    for (let i = 0; i < 4; i++) {
      const r = 160 + i * 74;
      hStroke(ctx, (c) => {
        c.arc(ax, ay + 160, r, Math.PI, Math.PI * 2);
        c.moveTo(ax - r, ay + 160); c.lineTo(ax - r, ay + 460);
        c.moveTo(ax + r, ay + 160); c.lineTo(ax + r, ay + 460);
      }, 8, 0.68 - i * 0.08);
    }

    // 3. Concentric Trust Verification Seals (mid-right & lower-left)
    [
      [W * 0.78, H * 0.56, 260],
      [W * 0.24, H * 0.80, 290]
    ].forEach(([cx, cy, maxR]) => {
      [0.32, 0.56, 0.80, 1.0].forEach((m) => {
        hStroke(ctx, (c) => c.arc(cx, cy, maxR * m, 0, Math.PI * 2), 6, 0.66);
      });
    });

    // 4. Evidence Pathways & Inspection Nodes across full 4096 height
    const pts = [
      [W * 0.18, H * 0.12],
      [W * 0.48, H * 0.24],
      [W * 0.76, H * 0.42],
      [W * 0.32, H * 0.62],
      [W * 0.74, H * 0.84]
    ];
    hStroke(ctx, (c) => {
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], n = pts[i];
        c.bezierCurveTo((p[0] + n[0]) * 0.5, p[1] + 120, (p[0] + n[0]) * 0.5, n[1] - 120, n[0], n[1]);
      }
    }, 6, 0.65);
    pts.forEach(([px, py]) => {
      hFill(ctx, (c) => c.arc(px, py, 26, 0, Math.PI * 2), 0.82);
      hStroke(ctx, (c) => c.arc(px, py, 48, 0, Math.PI * 2), 5, 0.72);
    });
  }

  function paintValtoraMural(ctx, W, H) {
    // 1. Stepped Architectural Venture Foundations (lower-left -> mid)
    const bx = W * 0.08, by = H * 0.30;
    for (let i = 0; i < 6; i++) {
      hFill(ctx, (c) => c.roundRect(bx + i * 44, by - i * 86, 520 - i * 64, 72, 10), 0.66 - i * 0.04, 14);
    }
    const bx2 = W * 0.56, by2 = H * 0.88;
    for (let i = 0; i < 5; i++) {
      hFill(ctx, (c) => c.roundRect(bx2 + i * 38, by2 - i * 78, 460 - i * 58, 64, 10), 0.62 - i * 0.04, 14);
    }

    // 2. Sweeping Upward Growth Arcs across entire mural
    for (let band = 0; band < 3; band++) {
      const yBase = H * (0.28 + band * 0.28);
      for (let i = 0; i < 4; i++) {
        const off = i * 54;
        hStroke(ctx, (c) => {
          c.moveTo(W * 0.04, yBase - off * 0.3);
          c.bezierCurveTo(W * 0.36, yBase - 60 - off, W * 0.64, yBase - 260 - off * 0.5, W * 0.96, yBase - 380 + off * 0.3);
        }, i === 1 ? 8 : 5, 0.72);
      }
    }

    // 3. Concentric Strategic Planning & Opportunity Map Rings
    [
      [W * 0.80, H * 0.16, 320],
      [W * 0.24, H * 0.58, 280],
      [W * 0.78, H * 0.76, 300]
    ].forEach(([ox, oy, maxR]) => {
      [0.28, 0.52, 0.76, 1.0].forEach((m) => {
        hStroke(ctx, (c) => c.arc(ox, oy, maxR * m, Math.PI * 0.1, Math.PI * 1.85), 6, 0.7);
      });
      hFill(ctx, (c) => c.arc(ox, oy, 32, 0, Math.PI * 2), 0.85);
    });
  }

  function paintLifeHubMural(ctx, W, H) {
    // 1. Calm Concentric Habit-Tracking Rings
    [
      [W * 0.18, H * 0.18, 340],
      [W * 0.80, H * 0.52, 360],
      [W * 0.22, H * 0.84, 320]
    ].forEach(([cx, cy, maxR]) => {
      for (let i = 0; i < 5; i++) {
        const r = 80 + i * (maxR - 80) / 4;
        hStroke(ctx, (c) => c.arc(cx, cy, r, -Math.PI * 0.5 + i * 0.25, Math.PI * (1.2 - i * 0.08)), i === 2 ? 9 : 6, 0.74);
      }
    });

    // 2. Sculptural 12-Hour Daily Cycle Dials
    [
      [W * 0.82, H * 0.16, 260],
      [W * 0.18, H * 0.54, 240]
    ].forEach(([dx, dy, dr]) => {
      hFill(ctx, (c) => c.arc(dx, dy, dr, 0, Math.PI * 2), 0.45, 18);
      hStroke(ctx, (c) => c.arc(dx, dy, dr * 0.82, 0, Math.PI * 2), 6, 0.78);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        hStroke(ctx, (c) => {
          c.moveTo(dx + Math.cos(a) * dr * 0.84, dy + Math.sin(a) * dr * 0.84);
          c.lineTo(dx + Math.cos(a) * dr * 0.94, dy + Math.sin(a) * dr * 0.94);
        }, i % 3 === 0 ? 8 : 4, 0.82);
      }
    });

    // 3. Modular Habit / Calendar Grids
    [
      [W * 0.54, H * 0.30],
      [W * 0.54, H * 0.74]
    ].forEach(([gx, gy]) => {
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 5; col++) {
          const active = (r + col) % 3 === 0;
          hFill(ctx, (c) => c.roundRect(gx + col * 84, gy + r * 84, 66, 66, 16), active ? 0.78 : 0.42, 10);
        }
      }
    });
  }

  function paintTeluguvaMural(ctx, W, H) {
    // 1. Palm-Leaf Manuscript Ruling Bands & Binding Holes
    for (let i = 0; i < 6; i++) {
      const py = H * (0.08 + i * 0.16);
      hStroke(ctx, (c) => {
        c.moveTo(W * 0.05, py); c.lineTo(W * 0.95, py);
        c.moveTo(W * 0.05, py + 22); c.lineTo(W * 0.95, py + 22);
      }, 4, 0.52);
      [W * 0.28, W * 0.72].forEach((hx) => {
        hStroke(ctx, (c) => c.arc(hx, py + 11, 14, 0, Math.PI * 2), 5, 0.72);
      });
    }

    // 2. Authentic Sculptural Telugu Letterforms across the full mural
    const glyphs = [
      { ch: 'అ', x: W * 0.18, y: H * 0.14, size: 280 },
      { ch: 'తె', x: W * 0.80, y: H * 0.18, size: 260 },
      { ch: 'లు', x: W * 0.20, y: H * 0.40, size: 250 },
      { ch: 'గు', x: W * 0.78, y: H * 0.46, size: 270 },
      { ch: 'వ', x: W * 0.22, y: H * 0.68, size: 260 },
      { ch: 'క', x: W * 0.78, y: H * 0.72, size: 250 },
      { ch: 'జ్ఞ', x: W * 0.50, y: H * 0.88, size: 240 }
    ];
    glyphs.forEach((g) => {
      hText(ctx, g.ch, g.x, g.y, `400 ${g.size}px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif`, 0.82);
    });

    // 3. Calligraphic Curves & Muggu/Lotus Petals
    [H * 0.28, H * 0.58, H * 0.82].forEach((cy) => {
      hStroke(ctx, (c) => {
        c.moveTo(W * 0.04, cy);
        c.bezierCurveTo(W * 0.30, cy - 120, W * 0.66, cy + 120, W * 0.96, cy - 40);
      }, 6, 0.68);
    });
    [
      [W * 0.82, H * 0.32],
      [W * 0.18, H * 0.82]
    ].forEach(([kx, ky]) => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        hStroke(ctx, (c) => c.ellipse(kx + Math.cos(a) * 68, ky + Math.sin(a) * 68, 38, 16, a, 0, Math.PI * 2), 5, 0.66);
      }
    });
  }

  function paintDevYatraMural(ctx, W, H) {
    // 1. Monumental Stepped Temple Gopuram Silhouettes
    [
      [W * 0.80, H * 0.28, 440, 7],
      [W * 0.22, H * 0.74, 420, 6]
    ].forEach(([gx, baseY, maxW, tiers]) => {
      for (let i = 0; i < tiers; i++) {
        const tw = maxW - i * 54;
        hFill(ctx, (c) => c.roundRect(gx - tw / 2, baseY - i * 68, tw, 56, 6), 0.66 - i * 0.04, 14);
      }
      hFill(ctx, (c) => {
        const topY = baseY - tiers * 68;
        c.moveTo(gx, topY - 72);
        c.lineTo(gx + 36, topY + 6);
        c.lineTo(gx - 36, topY + 6);
        c.closePath();
      }, 0.80, 12);
    });

    // 2. Carved Architectural Torana Arches
    [
      [W * 0.20, H * 0.22],
      [W * 0.78, H * 0.64]
    ].forEach(([ax, ay]) => {
      hStroke(ctx, (c) => {
        c.moveTo(ax - 150, ay + 320); c.lineTo(ax - 150, ay + 40);
        c.bezierCurveTo(ax - 150, ay - 90, ax - 55, ay - 145, ax, ay - 190);
        c.bezierCurveTo(ax + 55, ay - 145, ax + 150, ay - 90, ax + 150, ay + 40);
        c.lineTo(ax + 150, ay + 320);
      }, 10, 0.78);
    });

    // 3. Topographic Elevation Contours & Pilgrimage Route Waymarkers
    for (let i = 0; i < 8; i++) {
      const y = H * (0.36 + i * 0.07);
      hStroke(ctx, (c) => {
        c.moveTo(0, y);
        c.bezierCurveTo(W * 0.30, y - 140, W * 0.65, y + 140, W, y - 30);
      }, 5, 0.56);
    }
    const route = [
      [W * 0.16, H * 0.14],
      [W * 0.50, H * 0.36],
      [W * 0.76, H * 0.50],
      [W * 0.42, H * 0.86]
    ];
    route.forEach(([rx, ry]) => {
      hFill(ctx, (c) => c.arc(rx, ry, 22, 0, Math.PI * 2), 0.84);
      hStroke(ctx, (c) => c.arc(rx, ry, 44, 0, Math.PI * 2), 5, 0.72);
    });
  }

  function paintLaunchLensMural(ctx, W, H) {
    // 1. Large Sculptural Magnifying Lens Assemblies + Calibration Ticks
    [
      [W * 0.78, H * 0.18, 300],
      [W * 0.24, H * 0.66, 280]
    ].forEach(([lx, ly, lr]) => {
      hFill(ctx, (c) => c.arc(lx, ly, lr, 0, Math.PI * 2), 0.48, 18);
      [0.84, 0.64, 0.42].forEach((m, idx) => {
        hStroke(ctx, (c) => c.arc(lx, ly, lr * m, 0, Math.PI * 2), idx === 0 ? 10 : 6, 0.82);
      });
      hStroke(ctx, (c) => {
        c.moveTo(lx + lr * 0.72, ly + lr * 0.72);
        c.lineTo(lx + lr * 1.24, ly + lr * 1.24);
      }, 28, 0.78);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const inner = lr * 0.88, outer = lr * (i % 4 === 0 ? 0.98 : 0.93);
        hStroke(ctx, (c) => {
          c.moveTo(lx + Math.cos(a) * inner, ly + Math.sin(a) * inner);
          c.lineTo(lx + Math.cos(a) * outer, ly + Math.sin(a) * outer);
        }, i % 4 === 0 ? 7 : 4, 0.80);
      }
    });

    // 2. Precision Measurement Grids
    [
      [W * 0.10, H * 0.16],
      [W * 0.58, H * 0.54]
    ].forEach(([gx, gy]) => {
      for (let i = 0; i <= 5; i++) {
        hStroke(ctx, (c) => { c.moveTo(gx, gy + i * 76); c.lineTo(gx + 380, gy + i * 76); }, 4, 0.56);
      }
      for (let j = 0; j <= 5; j++) {
        hStroke(ctx, (c) => { c.moveTo(gx + j * 76, gy); c.lineTo(gx + j * 76, gy + 380); }, 4, 0.56);
      }
    });

    // 3. Six Quality Checkpoint Validation Rings
    for (let k = 0; k < 6; k++) {
      const cx = W * (0.14 + k * 0.14);
      const cy = H * (0.44 + (k % 2 === 0 ? -0.04 : 0.04));
      hFill(ctx, (c) => c.arc(cx, cy, 42, 0, Math.PI * 2), 0.72);
      hStroke(ctx, (c) => {
        c.moveTo(cx - 14, cy); c.lineTo(cx - 3, cy + 12); c.lineTo(cx + 16, cy - 12);
      }, 7, 0.92);
    }
  }

  function createProjectReliefTexture(THREE, projectKey) {
    const W = 2048;
    const H = 4096;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    switch (projectKey) {
      case 'aheadguard': paintAheadGuardMural(ctx, W, H); break;
      case 'valtora':    paintValtoraMural(ctx, W, H); break;
      case 'lifehub':    paintLifeHubMural(ctx, W, H); break;
      case 'teluguva':   paintTeluguvaMural(ctx, W, H); break;
      case 'devyatra':   paintDevYatraMural(ctx, W, H); break;
      case 'launchlens': paintLaunchLensMural(ctx, W, H); break;
      default:           paintAheadGuardMural(ctx, W, H); break;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  function createSeamlessNoiseTex(THREE, size, seed) {
    function hash2D(ix, iy, period, s) {
      const px = ((ix % period) + period) % period;
      const py = ((iy % period) + period) % period;
      let n = (px * 374761393 + py * 668265263 + s * 1442695041) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    }
    function pNoise(u, v, freq, s) {
      const x = u * freq, y = v * freq;
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const nx0 = hash2D(ix, iy, freq, s) * (1 - sx) + hash2D(ix + 1, iy, freq, s) * sx;
      const nx1 = hash2D(ix, iy + 1, freq, s) * (1 - sx) + hash2D(ix + 1, iy + 1, freq, s) * sx;
      return nx0 * (1 - sy) + nx1 * sy;
    }
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const val = pNoise(u, v, 8, seed) * 0.55 + pNoise(u, v, 16, seed + 17) * 0.30 + pNoise(u, v, 32, seed + 53) * 0.15;
        const c = Math.max(0, Math.min(255, Math.floor(val * 255)));
        const idx = (y * size + x) * 4;
        data[idx] = c; data[idx + 1] = c; data[idx + 2] = c; data[idx + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  /* ------------------------------------------------------------------------
     STATIC 2D FALLBACK (when WebGL is unavailable, e.g., --disable-gpu)
     ------------------------------------------------------------------------ */
  function renderStaticFallback(canvas, projectKey) {
    const w = Math.max(1024, window.innerWidth);
    const h = Math.max(768, window.innerHeight);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#E8E8E8';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.14;
    switch (projectKey) {
      case 'aheadguard': paintAheadGuardMural(ctx, w, h * 2); break;
      case 'valtora':    paintValtoraMural(ctx, w, h * 2); break;
      case 'lifehub':    paintLifeHubMural(ctx, w, h * 2); break;
      case 'teluguva':   paintTeluguvaMural(ctx, w, h * 2); break;
      case 'devyatra':   paintDevYatraMural(ctx, w, h * 2); break;
      case 'launchlens': paintLaunchLensMural(ctx, w, h * 2); break;
      default:           paintAheadGuardMural(ctx, w, h * 2); break;
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     MAIN INIT — HOMEPAGE-IDENTICAL THREE.JS + FBO PING-PONG RELIEF ENGINE
     ------------------------------------------------------------------------ */
  window.initCaseStudyReliefBackground = function (projectKey, backdropEl, reducedMotionQuery) {
    if (!backdropEl) return;

    let canvas = backdropEl.querySelector('.cs-relief-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'cs-relief-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      backdropEl.insertBefore(canvas, backdropEl.firstChild);
    }

    const probe = document.createElement('canvas');
    const hasWebGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
    if (typeof window.THREE === 'undefined' || !hasWebGL) {
      renderStaticFallback(canvas, projectKey);
      return;
    }

    const THREE = window.THREE;
    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: width >= 768,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      renderStaticFallback(canvas, projectKey);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 2));
    renderer.setSize(width, height, false);

    const mobile = width < 768;
    const fboSize = mobile ? 128 : 256;
    const fboOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false
    };
    let fboA = new THREE.WebGLRenderTarget(fboSize, fboSize, fboOpts);
    let fboB = new THREE.WebGLRenderTarget(fboSize, fboSize, fboOpts);

    const fboScene = new THREE.Scene();
    const fboCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fboUniforms = {
      uPrevTex: { value: fboB.texture },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: 0 },
      uAspect: { value: width / height },
      uTexel: { value: new THREE.Vector2(1 / fboSize, 1 / fboSize) },
      uDecay: { value: 0.972 }
    };
    const fboGeo = new THREE.PlaneGeometry(2, 2);
    const fboMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: fboUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: `
        uniform sampler2D uPrevTex;
        uniform vec2 uMouse;
        uniform float uVelocity;
        uniform float uAspect;
        uniform vec2 uTexel;
        uniform float uDecay;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(uPrevTex, vUv);
          vec4 n1 = texture2D(uPrevTex, vUv + vec2(uTexel.x, 0.0));
          vec4 n2 = texture2D(uPrevTex, vUv - vec2(uTexel.x, 0.0));
          vec4 n3 = texture2D(uPrevTex, vUv + vec2(0.0, uTexel.y));
          vec4 n4 = texture2D(uPrevTex, vUv - vec2(0.0, uTexel.y));
          float blurred = (c.r * 2.0 + n1.r + n2.r + n3.r + n4.r) / 6.0;
          vec2 diff = vUv - uMouse;
          diff.x *= uAspect;
          float d = length(diff);
          float activeBrush = uVelocity > 0.004 ? clamp(uVelocity * 1.45 + 0.28, 0.0, 1.0) : 0.0;
          float brush = smoothstep(0.09, 0.0, d) * activeBrush * 0.88;
          float nextVal = clamp(blurred * uDecay + brush, 0.0, 1.0);
          gl_FragColor = vec4(nextVal, nextVal, nextVal, 1.0);
        }
      `
    });
    fboScene.add(new THREE.Mesh(fboGeo, fboMat));

    const noiseTex = createSeamlessNoiseTex(THREE, 128, 1337);
    const reliefTex = createProjectReliefTexture(THREE, projectKey);
    const accentColor = new THREE.Color(PROJECT_ACCENTS[projectKey] || '#2D5A47');

    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uSpotUv: { value: new THREE.Vector2(0.5, 0.5) },
      uRippleTex: { value: fboB.texture },
      uReliefTex: { value: reliefTex },
      uNoiseTex: { value: noiseTex },
      uAccentColor: { value: accentColor },
      uViewportAspect: { value: width / Math.max(1, height) }
    };

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: bgUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uPointer;
        uniform vec2 uSpotUv;
        uniform sampler2D uRippleTex;
        uniform sampler2D uReliefTex;
        uniform sampler2D uNoiseTex;
        uniform vec3 uAccentColor;
        uniform float uViewportAspect;
        varying vec2 vUv;

        float sampleMural(vec2 uv) {
          float h = texture2D(uReliefTex, clamp(uv, 0.002, 0.998)).r;
          float grain = texture2D(uNoiseTex, uv * vec2(3.2, 6.4)).r * 0.06;
          return clamp(h + grain, 0.0, 1.15);
        }

        float filmGrain(vec2 uv, float t) {
          return fract(sin(dot(uv * 128.0 + t * 0.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        }

        void main() {
          vec3 plasterBase = vec3(0.910, 0.910, 0.910);
          float plasterTex = texture2D(uNoiseTex, vUv * 2.6).r;
          vec3 col = plasterBase + (plasterTex - 0.5) * 0.028;

          float viewSpan = uViewportAspect < 1.0 ? 0.36 : 0.27;
          float driftX = sin(uTime * 0.14) * 0.004;
          float driftY = cos(uTime * 0.11) * 0.003;
          float qx = clamp((vUv.x - 0.5) * 0.90 + 0.5 + uPointer.x * 0.014 + driftX, 0.002, 0.998);
          float qy = clamp((1.0 - uScroll) * (1.0 - viewSpan) + vUv.y * viewSpan - uPointer.y * 0.012 + driftY, 0.002, 0.998);
          vec2 rUv = vec2(qx, qy);

          float epsX = 0.0026;
          float epsY = 0.0013;
          float hC = sampleMural(rUv);
          float hR = sampleMural(rUv + vec2(epsX, 0.0));
          float hL = sampleMural(rUv - vec2(epsX, 0.0));
          float hU = sampleMural(rUv + vec2(0.0, epsY));
          float hD = sampleMural(rUv - vec2(0.0, epsY));
          vec3 norm = normalize(vec3((hL - hR) * 7.5, (hD - hU) * 7.5, 1.0));
          float keyLight = dot(norm, normalize(vec3(-0.55, 0.72, 0.42)));
          float rimLight = smoothstep(0.18, 0.92, hC);
          float ao = 1.0 - smoothstep(0.04, 0.42, hC) * 0.045;

          vec2 spotDelta = (vUv - uSpotUv) * vec2(uViewportAspect, 1.0);
          float spotDist = length(spotDelta);
          float spotNoise = texture2D(uNoiseTex, vUv * 2.2 + vec2(uTime * 0.03, -uTime * 0.02)).r;
          float spotBeam = smoothstep(0.32, 0.01, spotDist + (spotNoise - 0.5) * 0.05);
          float trailMask = clamp(texture2D(uRippleTex, vUv).r * 1.45, 0.0, 1.0);
          float revealMask = clamp(max(spotBeam * 0.96, trailMask), 0.0, 1.0);

          float vis = mix(0.20, 1.0, revealMask);
          vec3 sculpted = plasterBase * ao + (keyLight - 0.32) * 0.36 + rimLight * 0.13;
          sculpted = mix(sculpted, uAccentColor, rimLight * 0.045);
          col = mix(col, sculpted, vis);

          col += filmGrain(vUv, uTime) * 0.007;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    let pointerX = 0, pointerY = 0, smoothPX = 0, smoothPY = 0;
    let pointerUvX = 0.5, pointerUvY = 0.5, prevUvX = 0.5, prevUvY = 0.5, pointerVel = 0;
    let targetScrollY = window.scrollY || 0, smoothScrollY = targetScrollY;
    let rafId = 0, startTs = 0;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
      pointerY = -((e.clientY / Math.max(1, height)) * 2 - 1);
      pointerUvX = e.clientX / Math.max(1, width);
      pointerUvY = 1 - e.clientY / Math.max(1, height);
    }, { passive: true });

    window.addEventListener('scroll', () => {
      targetScrollY = window.scrollY || 0;
    }, { passive: true });

    window.addEventListener('resize', () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 2));
      renderer.setSize(width, height, false);
      bgUniforms.uViewportAspect.value = width / Math.max(1, height);
      fboUniforms.uAspect.value = width / Math.max(1, height);
    }, { passive: true });

    function renderOnce(tSec) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.12;
      smoothPX += (pointerX - smoothPX) * 0.08;
      smoothPY += (pointerY - smoothPY) * 0.08;

      const du = pointerUvX - prevUvX;
      const dv = pointerUvY - prevUvY;
      prevUvX = pointerUvX;
      prevUvY = pointerUvY;
      pointerVel = pointerVel * 0.85 + Math.min(1.0, Math.hypot(du, dv) * 28) * 0.35;

      fboUniforms.uPrevTex.value = fboB.texture;
      fboUniforms.uMouse.value.set(pointerUvX, pointerUvY);
      fboUniforms.uVelocity.value = pointerVel;
      renderer.setRenderTarget(fboA);
      renderer.render(fboScene, fboCamera);
      renderer.setRenderTarget(null);
      const tmp = fboA; fboA = fboB; fboB = tmp;

      bgUniforms.uTime.value = tSec;
      bgUniforms.uScroll.value = Math.min(1, Math.max(0, smoothScrollY / maxScroll));
      bgUniforms.uPointer.value.set(smoothPX, smoothPY);
      bgUniforms.uSpotUv.value.set(pointerUvX, pointerUvY);
      bgUniforms.uRippleTex.value = fboB.texture;
      renderer.render(bgScene, bgCamera);
    }

    if (reducedMotionQuery && reducedMotionQuery.matches) {
      renderOnce(0);
      return;
    }

    function tick(ts) {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (!startTs) startTs = ts;
      renderOnce((ts - startTs) / 1000);
      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId && !(reducedMotionQuery && reducedMotionQuery.matches)) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    window.addEventListener('pagehide', () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      [fboA, fboB, fboGeo, fboMat, bgGeo, bgMat, noiseTex, reliefTex].forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
    }, { once: true });

    rafId = window.requestAnimationFrame(tick);
  };
})();
