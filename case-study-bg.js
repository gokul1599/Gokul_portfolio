/**
 * GOKUL LABS — UNIFIED CASE STUDY SCULPTURAL BAS-RELIEF BACKGROUND ENGINE
 * Renders a shared #E8E8E8 architectural plaster surface with directional studio lighting
 * and six project-specific embossed bas-relief compositions.
 */
(function () {
  'use strict';

  const THEMES = {
    aheadguard: {
      accent: 'rgba(15, 118, 110, 0.14)',
      accentStroke: 'rgba(15, 118, 110, 0.22)'
    },
    valtora: {
      accent: 'rgba(180, 138, 62, 0.15)',
      accentStroke: 'rgba(45, 90, 71, 0.20)'
    },
    lifehub: {
      accent: 'rgba(45, 90, 71, 0.14)',
      accentStroke: 'rgba(45, 90, 71, 0.22)'
    },
    teluguva: {
      accent: 'rgba(168, 80, 58, 0.14)',
      accentStroke: 'rgba(183, 121, 62, 0.22)'
    },
    devyatra: {
      accent: 'rgba(154, 107, 62, 0.15)',
      accentStroke: 'rgba(93, 107, 120, 0.22)'
    },
    launchlens: {
      accent: 'rgba(2, 132, 199, 0.14)',
      accentStroke: 'rgba(2, 132, 199, 0.22)'
    }
  };

  function createNoisePattern(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    let seed = 1337;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let i = 0; i < d.length; i += 4) {
      const v = 224 + Math.floor((rand() - 0.5) * 18);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v - 1;
      d[i + 3] = 28;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  /**
   * Draws an architectural bas-relief shape using directional top-left studio lighting:
   * - Soft charcoal-grey shadow offset (+dx, +dy)
   * - Raised ivory highlight offset (-dx, -dy)
   * - Subtle plaster body fill
   */
  function reliefStroke(ctx, drawFn, opts) {
    const o = opts || {};
    const lw = o.lineWidth || 2;
    const depth = o.depth || 3;
    const alpha = o.alpha !== undefined ? o.alpha : 1;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;

    // Shadow pass (bottom-right)
    ctx.save();
    ctx.translate(depth, depth);
    ctx.strokeStyle = `rgba(17, 17, 17, ${(0.075 * alpha).toFixed(3)})`;
    ctx.beginPath();
    drawFn(ctx);
    ctx.stroke();
    ctx.restore();

    // Highlight pass (top-left)
    ctx.save();
    ctx.translate(-depth * 0.75, -depth * 0.75);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 * alpha).toFixed(3)})`;
    ctx.beginPath();
    drawFn(ctx);
    ctx.stroke();
    ctx.restore();

    // Optional delicate mid-tone / accent ridge
    if (o.accent) {
      ctx.strokeStyle = o.accent;
      ctx.beginPath();
      drawFn(ctx);
      ctx.stroke();
    }
    ctx.restore();
  }

  function reliefFill(ctx, drawFn, opts) {
    const o = opts || {};
    const depth = o.depth || 5;
    const alpha = o.alpha !== undefined ? o.alpha : 1;

    ctx.save();
    // Soft ambient shadow
    ctx.save();
    ctx.translate(depth, depth * 1.15);
    ctx.fillStyle = `rgba(17, 17, 17, ${(0.055 * alpha).toFixed(3)})`;
    ctx.beginPath();
    drawFn(ctx);
    ctx.fill();
    ctx.restore();

    // Raised ivory rim
    ctx.save();
    ctx.translate(-depth * 0.65, -depth * 0.65);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.62 * alpha).toFixed(3)})`;
    ctx.beginPath();
    drawFn(ctx);
    ctx.fill();
    ctx.restore();

    // Plaster body (#ECECEA)
    ctx.fillStyle = o.fill || `rgba(236, 236, 234, ${(0.92 * alpha).toFixed(3)})`;
    ctx.beginPath();
    drawFn(ctx);
    ctx.fill();
    ctx.restore();
  }

  function reliefText(ctx, text, x, y, font, opts) {
    const o = opts || {};
    const depth = o.depth || 3.5;
    const alpha = o.alpha !== undefined ? o.alpha : 1;
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = `rgba(17, 17, 17, ${(0.07 * alpha).toFixed(3)})`;
    ctx.fillText(text, x + depth, y + depth);

    ctx.fillStyle = `rgba(255, 255, 255, ${(0.78 * alpha).toFixed(3)})`;
    ctx.fillText(text, x - depth * 0.7, y - depth * 0.7);

    ctx.fillStyle = o.fill || `rgba(232, 232, 230, ${(0.94 * alpha).toFixed(3)})`;
    ctx.fillText(text, x, y);
    if (o.accent) {
      ctx.strokeStyle = o.accent;
      ctx.lineWidth = 1;
      ctx.strokeText(text, x, y);
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     1. AHEADGUARD — Digital Trust, Protection & Verification
     ------------------------------------------------------------------------ */
  function drawAheadGuard(ctx, w, h, theme) {
    // Monumental partial protective shield emerging from top-right
    const sx = w * 0.88;
    const sy = h * 0.19;
    const sw = Math.min(w * 0.34, 440);
    const sh = sw * 1.18;
    reliefFill(ctx, (c) => {
      c.moveTo(sx, sy - sh * 0.48);
      c.bezierCurveTo(sx + sw * 0.46, sy - sh * 0.42, sx + sw * 0.50, sy - sh * 0.05, sx + sw * 0.44, sy + sh * 0.24);
      c.bezierCurveTo(sx + sw * 0.34, sy + sh * 0.46, sx + sw * 0.12, sy + sh * 0.54, sx, sy + sh * 0.58);
      c.bezierCurveTo(sx - sw * 0.12, sy + sh * 0.54, sx - sw * 0.34, sy + sh * 0.46, sx - sw * 0.44, sy + sh * 0.24);
      c.bezierCurveTo(sx - sw * 0.50, sy - sh * 0.05, sx - sw * 0.46, sy - sh * 0.42, sx, sy - sh * 0.48);
      c.closePath();
    }, { depth: 7, alpha: 0.95 });

    // Inner recessed verification seal + check-mark relief
    reliefStroke(ctx, (c) => {
      c.arc(sx, sy + sh * 0.02, sw * 0.24, 0, Math.PI * 2);
    }, { lineWidth: 2.5, depth: 3, accent: theme.accentStroke });
    reliefStroke(ctx, (c) => {
      c.moveTo(sx - sw * 0.09, sy + sh * 0.02);
      c.lineTo(sx - sw * 0.02, sy + sh * 0.09);
      c.lineTo(sx + sw * 0.11, sy - sh * 0.05);
    }, { lineWidth: 4, depth: 3, accent: theme.accentStroke });

    // Architectural protective arches (left-mid)
    const ax = w * 0.12;
    const ay = h * 0.48;
    for (let i = 0; i < 4; i++) {
      const r = 110 + i * 52;
      reliefStroke(ctx, (c) => {
        c.arc(ax, ay + 120, r, Math.PI * 1.05, Math.PI * 1.95);
        c.moveTo(ax - r, ay + 120);
        c.lineTo(ax - r, ay + 290);
        c.moveTo(ax + r, ay + 120);
        c.lineTo(ax + r, ay + 290);
      }, { lineWidth: 2, depth: 2.5, alpha: 0.85 - i * 0.12 });
    }

    // Concentric trust seal & evidence pathway nodes (lower-right)
    const tx = w * 0.80;
    const ty = h * 0.77;
    [54, 96, 144, 198].forEach((r, idx) => {
      reliefStroke(ctx, (c) => {
        c.arc(tx, ty, r, 0, Math.PI * 2);
      }, { lineWidth: idx === 1 ? 2.5 : 1.5, depth: 2.5, accent: idx === 1 ? theme.accentStroke : null });
    });

    // Evidence pathways connecting verification points
    const pts = [
      [w * 0.16, h * 0.18],
      [w * 0.36, h * 0.28],
      [w * 0.62, h * 0.42],
      [tx, ty]
    ];
    reliefStroke(ctx, (c) => {
      c.moveTo(pts[0][0], pts[0][1]);
      c.bezierCurveTo(w * 0.28, h * 0.16, w * 0.30, h * 0.34, pts[1][0], pts[1][1]);
      c.bezierCurveTo(w * 0.48, h * 0.24, w * 0.52, h * 0.48, pts[2][0], pts[2][1]);
      c.bezierCurveTo(w * 0.72, h * 0.40, w * 0.74, h * 0.66, pts[3][0], pts[3][1]);
    }, { lineWidth: 1.8, depth: 2, alpha: 0.75 });

    pts.forEach(([px, py]) => {
      reliefFill(ctx, (c) => c.arc(px, py, 10, 0, Math.PI * 2), { depth: 3 });
      reliefStroke(ctx, (c) => c.arc(px, py, 18, 0, Math.PI * 2), { lineWidth: 1.5, depth: 2, accent: theme.accentStroke });
    });
  }

  /* ------------------------------------------------------------------------
     2. VALTORA — Venture Creation, Business Strategy & Growth
     ------------------------------------------------------------------------ */
  function drawValtora(ctx, w, h, theme) {
    // Stepped architectural foundations (lower-left rising toward upper-right)
    const bx = w * 0.06;
    const by = h * 0.86;
    for (let i = 0; i < 5; i++) {
      const bw = 340 - i * 48;
      const bh = 54;
      const x = bx + i * 28;
      const y = by - i * 62;
      reliefFill(ctx, (c) => {
        c.roundRect(x, y, bw, bh, 6);
      }, { depth: 6 - i * 0.6, alpha: 0.92 - i * 0.06 });
    }

    // Upward venture growth arcs sweeping across canvas
    for (let i = 0; i < 5; i++) {
      const offset = i * 36;
      reliefStroke(ctx, (c) => {
        c.moveTo(w * 0.08, h * 0.78 - offset * 0.4);
        c.bezierCurveTo(
          w * 0.34, h * 0.72 - offset,
          w * 0.62, h * 0.38 - offset * 0.5,
          w * 0.94, h * 0.14 + offset * 0.35
        );
      }, {
        lineWidth: i === 2 ? 2.8 : 1.6,
        depth: 3,
        accent: i === 2 ? theme.accentStroke : null
      });
    }

    // Concentric strategic planning rings / opportunity map (upper-right)
    const ox = w * 0.82;
    const oy = h * 0.24;
    [68, 128, 194, 268].forEach((r, idx) => {
      reliefStroke(ctx, (c) => {
        c.arc(ox, oy, r, Math.PI * 0.15, Math.PI * 1.85);
      }, { lineWidth: 2, depth: 3, accent: idx === 1 ? theme.accent : null });
    });

    // Market terrain contours (mid-right)
    for (let i = 0; i < 4; i++) {
      const ry = 80 + i * 42;
      const rx = 130 + i * 62;
      reliefStroke(ctx, (c) => {
        c.ellipse(w * 0.78, h * 0.74, rx, ry, -0.22, 0, Math.PI * 2);
      }, { lineWidth: 1.5, depth: 2.2, alpha: 0.75 });
    }

    // Stage milestone nodes along the growth curve
    [
      [w * 0.24, h * 0.64],
      [w * 0.48, h * 0.47],
      [w * 0.72, h * 0.29],
      [ox, oy]
    ].forEach(([nx, ny], idx) => {
      reliefFill(ctx, (c) => c.arc(nx, ny, 14 + idx * 3, 0, Math.PI * 2), { depth: 4 });
      reliefStroke(ctx, (c) => c.arc(nx, ny, 24 + idx * 4, 0, Math.PI * 2), { lineWidth: 1.5, depth: 2, accent: theme.accentStroke });
    });
  }

  /* ------------------------------------------------------------------------
     3. LIFEHUB — Personal Life, Productivity & Balance
     ------------------------------------------------------------------------ */
  function drawLifeHub(ctx, w, h, theme) {
    // Large calm habit-tracking concentric rings (left-center)
    const cx = w * 0.14;
    const cy = h * 0.34;
    [90, 145, 200, 260, 325].forEach((r, idx) => {
      reliefStroke(ctx, (c) => {
        const start = -Math.PI * 0.5 + idx * 0.25;
        const end = start + Math.PI * (1.45 - idx * 0.1);
        c.arc(cx, cy, r, start, end);
      }, {
        lineWidth: idx === 2 ? 3.5 : 2,
        depth: 3,
        accent: idx === 2 ? theme.accentStroke : null
      });
    });

    // Sculptural clock / daily-cycle dial (upper-right)
    const dx = w * 0.86;
    const dy = h * 0.25;
    const dr = Math.min(w * 0.22, 240);
    reliefFill(ctx, (c) => c.arc(dx, dy, dr, 0, Math.PI * 2), { depth: 6, alpha: 0.85 });
    reliefStroke(ctx, (c) => c.arc(dx, dy, dr * 0.78, 0, Math.PI * 2), { lineWidth: 1.8, depth: 2.5 });
    // 12 calm hour markers
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      reliefStroke(ctx, (c) => {
        c.moveTo(dx + Math.cos(a) * dr * 0.82, dy + Math.sin(a) * dr * 0.82);
        c.lineTo(dx + Math.cos(a) * dr * 0.92, dy + Math.sin(a) * dr * 0.92);
      }, { lineWidth: i % 3 === 0 ? 3 : 1.5, depth: 2, accent: i % 3 === 0 ? theme.accentStroke : null });
    }

    // Abstract modular calendar / habit grid relief (lower-right)
    const gx = w * 0.66;
    const gy = h * 0.64;
    const cell = 38;
    const gap = 12;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const rx = gx + col * (cell + gap);
        const ry = gy + row * (cell + gap);
        const active = (row + col) % 3 === 0;
        reliefFill(ctx, (c) => c.roundRect(rx, ry, cell, cell, 10), {
          depth: active ? 4.5 : 2.5,
          alpha: active ? 0.95 : 0.65
        });
      }
    }

    // Flowing daily rhythm wave
    reliefStroke(ctx, (c) => {
      c.moveTo(0, h * 0.74);
      c.bezierCurveTo(w * 0.25, h * 0.62, w * 0.52, h * 0.86, w, h * 0.70);
    }, { lineWidth: 2.4, depth: 3, accent: theme.accentStroke });
  }

  /* ------------------------------------------------------------------------
     4. TELUGUVA — Telugu Language, Culture & Communication
     ------------------------------------------------------------------------ */
  function drawTeluguva(ctx, w, h, theme) {
    // Manuscript-inspired palm-leaf / layered page relief bands
    for (let i = 0; i < 3; i++) {
      const py = h * (0.14 + i * 0.30);
      reliefStroke(ctx, (c) => {
        c.moveTo(w * 0.05, py);
        c.lineTo(w * 0.95, py);
        c.moveTo(w * 0.05, py + 12);
        c.lineTo(w * 0.95, py + 12);
      }, { lineWidth: 1.4, depth: 2, alpha: 0.65 });
      // Traditional binding holes
      [w * 0.28, w * 0.72].forEach((hx) => {
        reliefStroke(ctx, (c) => c.arc(hx, py + 6, 8, 0, Math.PI * 2), { lineWidth: 1.5, depth: 2, accent: theme.accentStroke });
      });
    }

    // Verified authentic Telugu sculptural letterforms at varied architectural scales
    const glyphs = [
      { ch: 'అ', x: w * 0.14, y: h * 0.26, size: 190, accent: true },
      { ch: 'తె', x: w * 0.86, y: h * 0.24, size: 175, accent: false },
      { ch: 'లు', x: w * 0.16, y: h * 0.72, size: 165, accent: false },
      { ch: 'గు', x: w * 0.84, y: h * 0.76, size: 185, accent: true },
      { ch: 'వ', x: w * 0.52, y: h * 0.48, size: 130, accent: false }
    ];
    glyphs.forEach((g) => {
      reliefText(
        ctx,
        g.ch,
        g.x,
        g.y,
        `400 ${g.size}px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif`,
        { depth: 4.5, alpha: 0.95, accent: g.accent ? theme.accentStroke : null }
      );
    });

    // Flowing calligraphic stroke curves & subtle Kolam/Muggu-inspired lotus geometry
    reliefStroke(ctx, (c) => {
      c.moveTo(w * 0.06, h * 0.50);
      c.bezierCurveTo(w * 0.26, h * 0.34, w * 0.44, h * 0.68, w * 0.68, h * 0.48);
      c.bezierCurveTo(w * 0.82, h * 0.36, w * 0.90, h * 0.54, w * 0.96, h * 0.46);
    }, { lineWidth: 2.2, depth: 2.5, accent: theme.accentStroke });

    const kx = w * 0.86;
    const ky = h * 0.52;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      reliefStroke(ctx, (c) => {
        c.ellipse(kx + Math.cos(a) * 38, ky + Math.sin(a) * 38, 22, 10, a, 0, Math.PI * 2);
      }, { lineWidth: 1.4, depth: 2, alpha: 0.78 });
    }
  }

  /* ------------------------------------------------------------------------
     5. DEVYATRA / TEMPLEORA — Indian Heritage, Temples & Geography
     ------------------------------------------------------------------------ */
  function drawDevYatra(ctx, w, h, theme) {
    // Monumental stepped temple gopuram architectural silhouette (right)
    const gx = w * 0.84;
    const baseY = h * 0.78;
    const tiers = 6;
    for (let i = 0; i < tiers; i++) {
      const tw = 270 - i * 36;
      const th = 42;
      const ty = baseY - i * 48;
      reliefFill(ctx, (c) => {
        c.roundRect(gx - tw / 2, ty, tw, th, 4);
      }, { depth: 5.5 - i * 0.4, alpha: 0.92 });
    }
    // Finial / Kalasha crown
    reliefFill(ctx, (c) => {
      c.moveTo(gx, baseY - tiers * 48 - 44);
      c.lineTo(gx + 22, baseY - tiers * 48 + 4);
      c.lineTo(gx - 22, baseY - tiers * 48 + 4);
      c.closePath();
    }, { depth: 4 });

    // Carved temple architectural arch / Torana (left)
    const ax = w * 0.14;
    const ay = h * 0.36;
    reliefStroke(ctx, (c) => {
      c.moveTo(ax - 95, ay + 240);
      c.lineTo(ax - 95, ay + 40);
      c.bezierCurveTo(ax - 95, ay - 60, ax - 35, ay - 95, ax, ay - 125);
      c.bezierCurveTo(ax + 35, ay - 95, ax + 95, ay - 60, ax + 95, ay + 40);
      c.lineTo(ax + 95, ay + 240);
    }, { lineWidth: 3, depth: 3.5, accent: theme.accentStroke });

    // Topographic elevation contour lines across the landscape
    for (let i = 0; i < 6; i++) {
      const yOff = i * 44;
      reliefStroke(ctx, (c) => {
        c.moveTo(0, h * 0.68 + yOff * 0.4);
        c.bezierCurveTo(w * 0.28, h * 0.52 + yOff, w * 0.58, h * 0.84 - yOff * 0.5, w, h * 0.62 + yOff * 0.3);
      }, { lineWidth: 1.5, depth: 2, alpha: 0.72 });
    }

    // Pilgrimage route & heritage waymarkers
    const route = [
      [w * 0.14, h * 0.24],
      [w * 0.34, h * 0.40],
      [w * 0.58, h * 0.28],
      [w * 0.72, h * 0.58]
    ];
    reliefStroke(ctx, (c) => {
      c.moveTo(route[0][0], route[0][1]);
      c.bezierCurveTo(w * 0.24, h * 0.20, w * 0.26, h * 0.44, route[1][0], route[1][1]);
      c.bezierCurveTo(w * 0.44, h * 0.38, w * 0.48, h * 0.24, route[2][0], route[2][1]);
      c.bezierCurveTo(w * 0.68, h * 0.32, w * 0.66, h * 0.52, route[3][0], route[3][1]);
    }, { lineWidth: 2, depth: 2.5, accent: theme.accentStroke });

    route.forEach(([rx, ry]) => {
      reliefFill(ctx, (c) => c.arc(rx, ry, 9, 0, Math.PI * 2), { depth: 3 });
      reliefStroke(ctx, (c) => c.arc(rx, ry, 18, 0, Math.PI * 2), { lineWidth: 1.4, depth: 2 });
    });
  }

  /* ------------------------------------------------------------------------
     6. LAUNCHLENS — Website Quality, Inspection & Precision
     ------------------------------------------------------------------------ */
  function drawLaunchLens(ctx, w, h, theme) {
    // Large sculptural magnifying-lens & optical inspection rings (upper-right)
    const lx = w * 0.80;
    const ly = h * 0.28;
    const lr = Math.min(w * 0.22, 230);

    reliefFill(ctx, (c) => c.arc(lx, ly, lr, 0, Math.PI * 2), { depth: 7, alpha: 0.85 });
    [lr * 0.82, lr * 0.62, lr * 0.40].forEach((r, idx) => {
      reliefStroke(ctx, (c) => c.arc(lx, ly, r, 0, Math.PI * 2), {
        lineWidth: idx === 0 ? 2.5 : 1.6,
        depth: 2.5,
        accent: idx === 1 ? theme.accentStroke : null
      });
    });
    // Sculptural lens handle
    reliefStroke(ctx, (c) => {
      c.moveTo(lx + lr * 0.72, ly + lr * 0.72);
      c.lineTo(lx + lr * 1.24, ly + lr * 1.24);
    }, { lineWidth: 14, depth: 5, accent: theme.accentStroke });

    // Fine radial calibration ticks around the lens
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const inner = lr * 0.90;
      const outer = lr * (i % 4 === 0 ? 0.98 : 0.94);
      reliefStroke(ctx, (c) => {
        c.moveTo(lx + Math.cos(a) * inner, ly + Math.sin(a) * inner);
        c.lineTo(lx + Math.cos(a) * outer, ly + Math.sin(a) * outer);
      }, { lineWidth: i % 4 === 0 ? 2.2 : 1.2, depth: 1.5 });
    }

    // Precision inspection calibration grid & ruled axes (left-mid)
    const gx = w * 0.08;
    const gy = h * 0.24;
    for (let i = 0; i <= 5; i++) {
      const pos = i * 52;
      reliefStroke(ctx, (c) => {
        c.moveTo(gx, gy + pos);
        c.lineTo(gx + 240, gy + pos);
      }, { lineWidth: 1.2, depth: 1.8, alpha: 0.72 });
    }
    for (let j = 0; j <= 4; j++) {
      const pos = j * 60;
      reliefStroke(ctx, (c) => {
        c.moveTo(gx + pos, gy);
        c.lineTo(gx + pos, gy + 260);
      }, { lineWidth: 1.2, depth: 1.8, alpha: 0.72 });
    }

    // Six quality-checkpoint validation rings (lower-left to center)
    for (let k = 0; k < 6; k++) {
      const cx = w * (0.12 + k * 0.13);
      const cy = h * (0.76 + (k % 2 === 0 ? -0.04 : 0.04));
      reliefFill(ctx, (c) => c.arc(cx, cy, 24, 0, Math.PI * 2), { depth: 4 });
      reliefStroke(ctx, (c) => {
        c.moveTo(cx - 8, cy);
        c.lineTo(cx - 2, cy + 6);
        c.lineTo(cx + 9, cy - 6);
      }, { lineWidth: 2.2, depth: 2, accent: theme.accentStroke });
    }
  }

  function renderMural(canvas, projectKey) {
    const w = Math.max(1280, window.innerWidth);
    const h = Math.max(820, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Base #E8E8E8 architectural plaster wall
    ctx.fillStyle = '#E8E8E8';
    ctx.fillRect(0, 0, w, h);

    // Soft directional studio light wash from top-left
    const light = ctx.createRadialGradient(w * 0.18, h * 0.12, 20, w * 0.45, h * 0.45, Math.max(w, h) * 0.9);
    light.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    light.addColorStop(0.55, 'rgba(232, 232, 232, 0.0)');
    light.addColorStop(1, 'rgba(17, 17, 17, 0.04)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);

    // Subtle plaster grain
    const noiseTile = createNoisePattern(160);
    const pat = ctx.createPattern(noiseTile, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
    }

    const theme = THEMES[projectKey] || THEMES.aheadguard;
    switch (projectKey) {
      case 'aheadguard': drawAheadGuard(ctx, w, h, theme); break;
      case 'valtora':    drawValtora(ctx, w, h, theme); break;
      case 'lifehub':    drawLifeHub(ctx, w, h, theme); break;
      case 'teluguva':   drawTeluguva(ctx, w, h, theme); break;
      case 'devyatra':   drawDevYatra(ctx, w, h, theme); break;
      case 'launchlens': drawLaunchLens(ctx, w, h, theme); break;
      default:           drawAheadGuard(ctx, w, h, theme); break;
    }

    // Gentle center negative-space breathing vignette for crisp editorial text readability
    const centerBreath = ctx.createRadialGradient(w * 0.52, h * 0.46, w * 0.08, w * 0.52, h * 0.46, w * 0.55);
    centerBreath.addColorStop(0, 'rgba(232, 232, 232, 0.46)');
    centerBreath.addColorStop(1, 'rgba(232, 232, 232, 0.0)');
    ctx.fillStyle = centerBreath;
    ctx.fillRect(0, 0, w, h);
  }

  window.initCaseStudyReliefBackground = function (projectKey, backdropEl, reducedMotionQuery) {
    if (!backdropEl) return;
    let canvas = backdropEl.querySelector('.cs-relief-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'cs-relief-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      backdropEl.insertBefore(canvas, backdropEl.firstChild);
    }

    let lastW = 0;
    const draw = () => {
      const curW = window.innerWidth;
      if (Math.abs(curW - lastW) >= 48 || !lastW) {
        lastW = curW;
        renderMural(canvas, projectKey);
      }
    };
    draw();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(draw, 180);
    }, { passive: true });

    // Subtle scroll-synchronized depth shift (disabled under reduced-motion)
    if (!reducedMotionQuery || !reducedMotionQuery.matches) {
      const sheen = backdropEl.querySelector('.cs-relief-sheen');
      const updateParallax = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        canvas.style.transform = `translate3d(0, ${(-ratio * 24).toFixed(1)}px, 0) scale(1.03)`;
      };
      window.addEventListener('scroll', updateParallax, { passive: true });
      updateParallax();

      if (sheen && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        window.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const px = (e.clientX / Math.max(1, window.innerWidth)) * 100;
          const py = (e.clientY / Math.max(1, window.innerHeight)) * 100;
          sheen.style.setProperty('--cs-mx', `${px.toFixed(1)}%`);
          sheen.style.setProperty('--cs-my', `${py.toFixed(1)}%`);
        }, { passive: true });
      }
    }
  };
})();
