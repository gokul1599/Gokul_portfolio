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

    // 5. Added Embossed Symbols: Fingerprint, Verified ID Card, Verified Document, Padlock, Keyhole
    // 5a. Prominent: Sculpted Fingerprint (upper-left hero space)
    const fx = W * 0.22, fy = H * 0.22;
    hFill(ctx, (c) => c.ellipse(fx, fy, 128, 168, -0.08, 0, Math.PI * 2), 0.30, 18);
    for (let r = 0; r < 8; r++) {
      const rx = 24 + r * 14, ry = 36 + r * 17;
      hStroke(ctx, (c) => {
        c.ellipse(fx, fy, rx, ry, -0.08, Math.PI * (0.12 + r * 0.03), Math.PI * (1.88 - r * 0.04));
      }, 5, 0.78 - r * 0.03);
    }

    // 5b. Prominent: Verified Identity Card (mid-center)
    const ix = W * 0.42, iy = H * 0.45;
    hFill(ctx, (c) => c.roundRect(ix - 165, iy - 105, 330, 210, 18), 0.48, 14);
    hStroke(ctx, (c) => c.roundRect(ix - 165, iy - 105, 330, 210, 18), 5, 0.78);
    hStroke(ctx, (c) => c.arc(ix - 95, iy - 24, 28, 0, Math.PI * 2), 5, 0.82);
    hStroke(ctx, (c) => {
      c.moveTo(ix - 135, iy + 55);
      c.bezierCurveTo(ix - 135, iy + 18, ix - 55, iy + 18, ix - 55, iy + 55);
    }, 5, 0.82);
    for (let l = 0; l < 3; l++) {
      hStroke(ctx, (c) => { c.moveTo(ix - 18, iy - 42 + l * 36); c.lineTo(ix + 122, iy - 42 + l * 36); }, 6, 0.72);
    }
    hStroke(ctx, (c) => {
      c.moveTo(ix + 82, iy + 48); c.lineTo(ix + 100, iy + 66); c.lineTo(ix + 132, iy + 30);
    }, 7, 0.90);

    // 5c. Prominent: Verified Document / Certificate (lower-right)
    const dx = W * 0.74, dy = H * 0.74;
    hFill(ctx, (c) => c.roundRect(dx - 125, dy - 160, 250, 320, 14), 0.48, 14);
    hStroke(ctx, (c) => c.roundRect(dx - 125, dy - 160, 250, 320, 14), 5, 0.76);
    for (let l = 0; l < 5; l++) {
      hStroke(ctx, (c) => { c.moveTo(dx - 86, dy - 104 + l * 38); c.lineTo(dx + (l === 4 ? 10 : 86), dy - 104 + l * 38); }, 5, 0.70);
    }
    hStroke(ctx, (c) => c.arc(dx + 58, dy + 92, 34, 0, Math.PI * 2), 5, 0.86);
    hStroke(ctx, (c) => {
      c.moveTo(dx + 44, dy + 124); c.lineTo(dx + 44, dy + 152);
      c.moveTo(dx + 72, dy + 124); c.lineTo(dx + 72, dy + 152);
    }, 5, 0.78);

    // 5d. Smaller Detail: Minimal Padlock (upper-center)
    const lx = W * 0.56, ly = H * 0.13;
    hFill(ctx, (c) => c.roundRect(lx - 42, ly - 10, 84, 68, 12), 0.56, 10);
    hStroke(ctx, (c) => c.arc(lx, ly - 10, 26, Math.PI, Math.PI * 2), 7, 0.82);

    // 5e. Smaller Detail: Keyhole Security Symbol (lower-left)
    const kx = W * 0.14, ky = H * 0.63;
    hStroke(ctx, (c) => c.arc(kx, ky, 46, 0, Math.PI * 2), 5, 0.76);
    hFill(ctx, (c) => {
      c.arc(kx, ky - 10, 16, 0, Math.PI * 2);
      c.moveTo(kx - 9, ky + 2); c.lineTo(kx + 9, ky + 2); c.lineTo(kx + 14, ky + 32); c.lineTo(kx - 14, ky + 32); c.closePath();
    }, 0.80, 8);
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

    // 4. Added Embossed Symbols: Lightbulb, Business Blueprint, Compass, Building Flag, Interlocking Blocks
    // 4a. Prominent: Sculpted Lightbulb (initial idea, upper-center)
    const lbx = W * 0.50, lby = H * 0.15;
    hFill(ctx, (c) => {
      c.arc(lbx, lby - 28, 92, Math.PI * 0.78, Math.PI * 0.22, false);
      c.bezierCurveTo(lbx + 62, lby + 48, lbx + 42, lby + 74, lbx + 42, lby + 104);
      c.lineTo(lbx - 42, lby + 104);
      c.bezierCurveTo(lbx - 42, lby + 74, lbx - 62, lby + 48, lbx - 71, lby + 30);
      c.closePath();
    }, 0.46, 14);
    hStroke(ctx, (c) => c.arc(lbx, lby - 28, 92, Math.PI * 0.78, Math.PI * 0.22, false), 6, 0.82);
    hStroke(ctx, (c) => {
      c.moveTo(lbx - 24, lby + 28); c.lineTo(lbx - 16, lby - 24);
      c.lineTo(lbx, lby - 8); c.lineTo(lbx + 16, lby - 24); c.lineTo(lbx + 24, lby + 28);
    }, 5, 0.84);
    [116, 134, 152].forEach((off) => {
      hStroke(ctx, (c) => { c.moveTo(lbx - 36, lby + off); c.lineTo(lbx + 36, lby + off); }, 7, 0.78);
    });

    // 4b. Prominent: Business Blueprint (mid-right)
    const bpx = W * 0.75, bpy = H * 0.44;
    hFill(ctx, (c) => c.roundRect(bpx - 170, bpy - 120, 340, 240, 12), 0.44, 14);
    hStroke(ctx, (c) => {
      c.roundRect(bpx - 170, bpy - 120, 340, 240, 12);
      c.moveTo(bpx - 170, bpy - 20); c.lineTo(bpx + 30, bpy - 20);
      c.moveTo(bpx + 30, bpy - 120); c.lineTo(bpx + 30, bpy + 120);
      c.moveTo(bpx - 50, bpy - 20); c.lineTo(bpx - 50, bpy + 120);
    }, 5, 0.78);
    for (let t = -140; t <= 140; t += 40) {
      hStroke(ctx, (c) => { c.moveTo(bpx + t, bpy - 120); c.lineTo(bpx + t, bpy - 104); }, 3, 0.72);
    }

    // 4c. Prominent: Classic Compass (lower-left)
    const cmx = W * 0.24, cmy = H * 0.80;
    hFill(ctx, (c) => c.arc(cmx, cmy, 136, 0, Math.PI * 2), 0.42, 16);
    hStroke(ctx, (c) => c.arc(cmx, cmy, 136, 0, Math.PI * 2), 7, 0.82);
    hStroke(ctx, (c) => c.arc(cmx, cmy, 108, 0, Math.PI * 2), 4, 0.68);
    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2;
      hStroke(ctx, (c) => {
        c.moveTo(cmx + Math.cos(ang) * 108, cmy + Math.sin(ang) * 108);
        c.lineTo(cmx + Math.cos(ang) * 134, cmy + Math.sin(ang) * 134);
      }, 6, 0.86);
    }
    hFill(ctx, (c) => {
      c.moveTo(cmx + 68, cmy - 68); c.lineTo(cmx + 14, cmy + 14);
      c.lineTo(cmx - 68, cmy + 68); c.lineTo(cmx - 14, cmy - 14); c.closePath();
    }, 0.88, 10);

    // 4d. Smaller Detail: Flag on Miniature Building (upper-left)
    const flx = W * 0.26, fly = H * 0.08;
    hFill(ctx, (c) => c.roundRect(flx - 36, fly + 34, 72, 48, 6), 0.56, 10);
    hStroke(ctx, (c) => { c.moveTo(flx, fly + 34); c.lineTo(flx, fly - 24); }, 5, 0.84);
    hFill(ctx, (c) => { c.moveTo(flx, fly - 24); c.lineTo(flx + 48, fly - 8); c.lineTo(flx, fly + 8); c.closePath(); }, 0.82, 8);

    // 4e. Smaller Detail: Interlocking Geometric Building Blocks (mid-center)
    const ibx = W * 0.48, iby = H * 0.62;
    hFill(ctx, (c) => c.roundRect(ibx - 64, iby, 76, 52, 8), 0.60, 10);
    hFill(ctx, (c) => c.roundRect(ibx - 16, iby - 42, 76, 52, 8), 0.68, 10);
    hFill(ctx, (c) => c.roundRect(ibx + 28, iby + 12, 68, 48, 8), 0.58, 10);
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

    // 4. Added Embossed Symbols: Hourglass, Task Checklist, Growing Plant, Open Book, Balance Scale
    // 4a. Prominent: Sculpted Hourglass (upper-center)
    const hgx = W * 0.49, hgy = H * 0.16;
    hStroke(ctx, (c) => {
      c.moveTo(hgx - 84, hgy - 120); c.lineTo(hgx + 84, hgy - 120);
      c.moveTo(hgx - 84, hgy + 120); c.lineTo(hgx + 84, hgy + 120);
    }, 10, 0.84);
    hFill(ctx, (c) => {
      c.moveTo(hgx - 68, hgy - 114);
      c.bezierCurveTo(hgx - 68, hgy - 32, hgx - 14, hgy - 10, hgx - 12, hgy);
      c.bezierCurveTo(hgx - 14, hgy + 10, hgx - 68, hgy + 32, hgx - 68, hgy + 114);
      c.lineTo(hgx + 68, hgy + 114);
      c.bezierCurveTo(hgx + 68, hgy + 32, hgx + 14, hgy + 10, hgx + 12, hgy);
      c.bezierCurveTo(hgx + 14, hgy - 10, hgx + 68, hgy - 32, hgx + 68, hgy - 114);
      c.closePath();
    }, 0.44, 14);
    hFill(ctx, (c) => {
      c.moveTo(hgx - 46, hgy + 112);
      c.quadraticCurveTo(hgx, hgy + 54, hgx + 46, hgy + 112);
      c.closePath();
    }, 0.78, 8);
    hStroke(ctx, (c) => { c.moveTo(hgx, hgy + 6); c.lineTo(hgx, hgy + 72); }, 4, 0.76);

    // 4b. Prominent: Task Checklist / Clipboard (mid-left)
    const clx = W * 0.34, cly = H * 0.37;
    hFill(ctx, (c) => c.roundRect(clx - 115, cly - 150, 230, 300, 18), 0.48, 14);
    hFill(ctx, (c) => c.roundRect(clx - 46, cly - 168, 92, 34, 10), 0.76, 10);
    for (let t = 0; t < 4; t++) {
      const ty = cly - 86 + t * 62;
      hStroke(ctx, (c) => c.roundRect(clx - 82, ty - 16, 32, 32, 6), 4, 0.78);
      if (t < 3) {
        hStroke(ctx, (c) => { c.moveTo(clx - 76, ty); c.lineTo(clx - 66, ty + 10); c.lineTo(clx - 52, ty - 10); }, 5, 0.90);
      }
      hStroke(ctx, (c) => { c.moveTo(clx - 32, ty); c.lineTo(clx + 84, ty); }, 6, 0.72);
    }

    // 4c. Prominent: Growing Plant (lower-right)
    const plx = W * 0.78, ply = H * 0.80;
    hFill(ctx, (c) => {
      c.moveTo(plx - 62, ply + 50); c.lineTo(plx + 62, ply + 50);
      c.lineTo(plx + 44, ply + 132); c.lineTo(plx - 44, ply + 132); c.closePath();
    }, 0.62, 12);
    hStroke(ctx, (c) => {
      c.moveTo(plx, ply + 50);
      c.bezierCurveTo(plx - 12, ply - 10, plx + 12, ply - 70, plx, ply - 135);
    }, 7, 0.82);
    [
      [plx - 4, ply - 10, -0.55, 58, 26],
      [plx + 4, ply - 48, 0.50, 62, 28],
      [plx - 2, ply - 94, -0.45, 54, 24],
      [plx + 2, ply - 132, 0.35, 46, 22]
    ].forEach(([lx, ly, rot, rx, ry]) => {
      hFill(ctx, (c) => c.ellipse(lx + Math.cos(rot) * rx * 0.7, ly - 10, rx, ry, rot, 0, Math.PI * 2), 0.72, 10);
    });

    // 4d. Smaller Detail: Minimal Open Book (center)
    const obx = W * 0.48, oby = H * 0.54;
    hStroke(ctx, (c) => {
      c.moveTo(obx, oby - 26); c.lineTo(obx, oby + 46);
      c.moveTo(obx, oby - 26); c.quadraticCurveTo(obx - 46, oby - 42, obx - 86, oby - 24);
      c.lineTo(obx - 86, oby + 44); c.quadraticCurveTo(obx - 46, oby + 26, obx, oby + 46);
      c.moveTo(obx, oby - 26); c.quadraticCurveTo(obx + 46, oby - 42, obx + 86, oby - 24);
      c.lineTo(obx + 86, oby + 44); c.quadraticCurveTo(obx + 46, oby + 26, obx, oby + 46);
    }, 5, 0.78);

    // 4e. Smaller Detail: Balance Scale (lower-center)
    const bsx = W * 0.48, bsy = H * 0.88;
    hStroke(ctx, (c) => {
      c.moveTo(bsx, bsy - 56); c.lineTo(bsx, bsy + 52);
      c.moveTo(bsx - 38, bsy + 52); c.lineTo(bsx + 38, bsy + 52);
      c.moveTo(bsx - 74, bsy - 40); c.lineTo(bsx + 74, bsy - 40);
      c.arc(bsx - 74, bsy + 8, 28, 0, Math.PI, false);
      c.arc(bsx + 74, bsy + 8, 28, 0, Math.PI, false);
    }, 5, 0.78);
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

    // 4. Added Embossed Symbols: Open Telugu Book, Traditional Writing Pen, Telugu Speech Bubble "అ", Ink Pot, Rolled Scroll
    // 4a. Prominent: Sculpted Open Telugu Book (upper-center)
    const bkx = W * 0.50, bky = H * 0.18;
    hFill(ctx, (c) => {
      c.moveTo(bkx, bky - 92);
      c.quadraticCurveTo(bkx - 100, bky - 126, bkx - 196, bky - 90);
      c.lineTo(bkx - 196, bky + 96);
      c.quadraticCurveTo(bkx - 100, bky + 62, bkx, bky + 96);
      c.quadraticCurveTo(bkx + 100, bky + 62, bkx + 196, bky + 96);
      c.lineTo(bkx + 196, bky - 90);
      c.quadraticCurveTo(bkx + 100, bky - 126, bkx, bky - 92);
      c.closePath();
    }, 0.46, 14);
    hStroke(ctx, (c) => { c.moveTo(bkx, bky - 92); c.lineTo(bkx, bky + 96); }, 6, 0.82);
    hText(ctx, 'తెలుగు', bkx - 98, bky - 16, '400 42px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif', 0.88);
    hText(ctx, 'భాష', bkx + 98, bky - 16, '400 42px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif', 0.88);
    for (let l = 0; l < 2; l++) {
      hStroke(ctx, (c) => {
        c.moveTo(bkx - 156, bky + 34 + l * 28); c.lineTo(bkx - 36, bky + 34 + l * 28);
        c.moveTo(bkx + 36, bky + 34 + l * 28); c.lineTo(bkx + 156, bky + 34 + l * 28);
      }, 4, 0.68);
    }

    // 4b. Prominent: Traditional Writing Pen (Kalam) + Calligraphic Ink Stroke (mid-center)
    const pnx = W * 0.49, pny = H * 0.48;
    hFill(ctx, (c) => {
      c.moveTo(pnx - 86, pny + 88);
      c.lineTo(pnx - 42, pny + 68);
      c.lineTo(pnx + 92, pny - 66);
      c.lineTo(pnx + 68, pny - 90);
      c.lineTo(pnx - 66, pny + 44);
      c.closePath();
    }, 0.64, 12);
    hStroke(ctx, (c) => {
      c.moveTo(pnx - 86, pny + 88); c.lineTo(pnx - 54, pny + 56);
      c.moveTo(pnx - 94, pny + 102);
      c.bezierCurveTo(pnx - 20, pny + 130, pnx + 40, pny + 80, pnx + 115, pny + 108);
    }, 5, 0.84);

    // 4c. Prominent: Sculpted Speech Bubble with "అ" (lower-center)
    const sbx = W * 0.50, sby = H * 0.72;
    hFill(ctx, (c) => {
      c.roundRect(sbx - 140, sby - 98, 280, 186, 46);
      c.moveTo(sbx - 68, sby + 84);
      c.lineTo(sbx - 98, sby + 138);
      c.lineTo(sbx - 18, sby + 84);
    }, 0.48, 14);
    hStroke(ctx, (c) => c.roundRect(sbx - 140, sby - 98, 280, 186, 46), 5, 0.80);
    hText(ctx, 'అ', sbx, sby - 6, '400 108px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif', 0.90);

    // 4d. Smaller Detail: Traditional Ink Pot (mid-left)
    const ikx = W * 0.16, iky = H * 0.54;
    hFill(ctx, (c) => {
      c.ellipse(ikx, iky + 24, 46, 36, 0, 0, Math.PI * 2);
      c.roundRect(ikx - 20, iky - 26, 40, 24, 6);
    }, 0.62, 10);
    hStroke(ctx, (c) => { c.moveTo(ikx - 28, iky - 26); c.lineTo(ikx + 28, iky - 26); }, 6, 0.82);

    // 4e. Smaller Detail: Rolled Palm-Leaf Scroll (lower-right)
    const scx = W * 0.80, scy = H * 0.86;
    hFill(ctx, (c) => c.roundRect(scx - 96, scy - 32, 192, 64, 24), 0.56, 10);
    hStroke(ctx, (c) => {
      c.arc(scx + 76, scy, 24, 0, Math.PI * 2);
      c.moveTo(scx - 12, scy - 32); c.lineTo(scx - 12, scy + 32);
    }, 5, 0.80);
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

    // 4. Added Embossed Symbols: Temple Bell, Diya, Pilgrimage Footprints, Kalasha, Carved Stone Pillar
    // 4a. Prominent: Traditional Indian Temple Bell (upper-center)
    const blx = W * 0.49, bly = H * 0.16;
    hStroke(ctx, (c) => {
      c.moveTo(blx, bly - 138); c.lineTo(blx, bly - 96);
      c.arc(blx, bly - 86, 16, 0, Math.PI * 2);
    }, 6, 0.82);
    hFill(ctx, (c) => {
      c.moveTo(blx - 42, bly - 68);
      c.quadraticCurveTo(blx, bly - 84, blx + 42, bly - 68);
      c.bezierCurveTo(blx + 54, bly - 12, blx + 92, bly + 48, blx + 112, bly + 82);
      c.lineTo(blx - 112, bly + 82);
      c.bezierCurveTo(blx - 92, bly + 48, blx - 54, bly - 12, blx - 42, bly - 68);
      c.closePath();
    }, 0.56, 14);
    [bly - 24, bly + 46, bly + 76].forEach((ry) => {
      hStroke(ctx, (c) => { c.moveTo(blx - 76, ry); c.lineTo(blx + 76, ry); }, 5, 0.82);
    });
    hFill(ctx, (c) => c.arc(blx, bly + 104, 18, 0, Math.PI * 2), 0.86, 8);

    // 4b. Prominent: Traditional Diya Oil Lamp (mid-left)
    const dyx = W * 0.22, dyy = H * 0.49;
    hFill(ctx, (c) => {
      c.moveTo(dyx - 108, dyy + 18);
      c.quadraticCurveTo(dyx, dyy + 112, dyx + 118, dyy + 12);
      c.quadraticCurveTo(dyx + 48, dyy + 34, dyx - 108, dyy + 18);
      c.closePath();
    }, 0.62, 12);
    hFill(ctx, (c) => {
      c.moveTo(dyx + 86, dyy + 6);
      c.bezierCurveTo(dyx + 116, dyy - 26, dyx + 102, dyy - 68, dyx + 86, dyy - 92);
      c.bezierCurveTo(dyx + 70, dyy - 68, dyx + 56, dyy - 26, dyx + 86, dyy + 6);
      c.closePath();
    }, 0.84, 10);

    // 4c. Prominent: Pilgrimage Footprints along lower route
    [
      [W * 0.44, H * 0.72, -0.35],
      [W * 0.52, H * 0.77, -0.30],
      [W * 0.60, H * 0.82, -0.25]
    ].forEach(([px, py, rot]) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      hFill(ctx, (c) => {
        c.ellipse(0, 12, 22, 34, 0, 0, Math.PI * 2);
        c.ellipse(0, -26, 16, 18, 0, 0, Math.PI * 2);
      }, 0.64, 10);
      for (let t = -2; t <= 2; t++) {
        hFill(ctx, (c) => c.arc(t * 9, -48 - (2 - Math.abs(t)) * 3, 4.5, 0, Math.PI * 2), 0.78, 6);
      }
      ctx.restore();
    });

    // 4d. Smaller Detail: Traditional Kalasha (center-mid)
    const klx = W * 0.52, kly = H * 0.56;
    hFill(ctx, (c) => {
      c.ellipse(klx, kly + 18, 44, 38, 0, 0, Math.PI * 2);
      c.roundRect(klx - 18, kly - 32, 36, 20, 6);
    }, 0.62, 10);
    hFill(ctx, (c) => c.arc(klx, kly - 44, 16, 0, Math.PI * 2), 0.78, 8);

    // 4e. Smaller Detail: Carved Stone Pillar (mid-right)
    const plx = W * 0.86, ply = H * 0.45;
    hFill(ctx, (c) => {
      c.roundRect(plx - 36, ply + 76, 72, 24, 4);
      c.roundRect(plx - 22, ply - 76, 44, 152, 4);
      c.roundRect(plx - 36, ply - 100, 72, 24, 4);
    }, 0.58, 10);
    [-10, 0, 10].forEach((ox) => {
      hStroke(ctx, (c) => { c.moveTo(plx + ox, ply - 66); c.lineTo(plx + ox, ply + 66); }, 3, 0.78);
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

    // 4. Added Embossed Symbols: Browser Window, Smartphone, Performance Speedometer, Accessibility, Broken-Link Chain
    // 4a. Prominent: Browser Window (upper-center)
    const bwx = W * 0.48, bwy = H * 0.17;
    hFill(ctx, (c) => c.roundRect(bwx - 170, bwy - 118, 340, 236, 18), 0.44, 14);
    hStroke(ctx, (c) => {
      c.roundRect(bwx - 170, bwy - 118, 340, 236, 18);
      c.moveTo(bwx - 170, bwy - 66); c.lineTo(bwx + 170, bwy - 66);
    }, 5, 0.80);
    [-138, -116, -94].forEach((ox) => {
      hFill(ctx, (c) => c.arc(bwx + ox, bwy - 92, 7, 0, Math.PI * 2), 0.86, 6);
    });
    for (let l = 0; l < 3; l++) {
      hStroke(ctx, (c) => { c.moveTo(bwx - 130, bwy - 22 + l * 42); c.lineTo(bwx + (l === 2 ? 40 : 130), bwy - 22 + l * 42); }, 6, 0.70);
    }

    // 4b. Prominent: Smartphone for Responsive Testing (lower-right)
    const spx = W * 0.82, spy = H * 0.78;
    hFill(ctx, (c) => c.roundRect(spx - 86, spy - 156, 172, 312, 26), 0.48, 14);
    hStroke(ctx, (c) => {
      c.roundRect(spx - 86, spy - 156, 172, 312, 26);
      c.roundRect(spx - 68, spy - 120, 136, 236, 10);
      c.moveTo(spx - 24, spy - 138); c.lineTo(spx + 24, spy - 138);
    }, 5, 0.78);
    hFill(ctx, (c) => c.roundRect(spx - 48, spy - 94, 96, 52, 8), 0.70, 8);
    hStroke(ctx, (c) => {
      c.moveTo(spx - 48, spy - 12); c.lineTo(spx + 48, spy - 12);
      c.moveTo(spx - 48, spy + 22); c.lineTo(spx + 28, spy + 22);
    }, 5, 0.72);

    // 4c. Prominent: Performance Speedometer / Gauge (mid-left, near calibration)
    const gax = W * 0.24, gay = H * 0.37;
    hFill(ctx, (c) => c.arc(gax, gay + 20, 136, Math.PI, Math.PI * 2), 0.40, 14);
    hStroke(ctx, (c) => c.arc(gax, gay + 20, 136, Math.PI, Math.PI * 2), 8, 0.84);
    for (let t = 0; t <= 6; t++) {
      const ang = Math.PI + (t / 6) * Math.PI;
      hStroke(ctx, (c) => {
        c.moveTo(gax + Math.cos(ang) * 106, gay + 20 + Math.sin(ang) * 106);
        c.lineTo(gax + Math.cos(ang) * 130, gay + 20 + Math.sin(ang) * 130);
      }, 5, 0.82);
    }
    hFill(ctx, (c) => c.arc(gax, gay + 20, 18, 0, Math.PI * 2), 0.88, 8);
    hStroke(ctx, (c) => { c.moveTo(gax, gay + 20); c.lineTo(gax + 78, gay - 52); }, 8, 0.92);

    // 4d. Smaller Detail: Accessibility Symbol (lower-center)
    const acx = W * 0.50, acy = H * 0.80;
    hStroke(ctx, (c) => c.arc(acx, acy, 58, 0, Math.PI * 2), 5, 0.76);
    hFill(ctx, (c) => c.arc(acx, acy - 26, 10, 0, Math.PI * 2), 0.86, 6);
    hStroke(ctx, (c) => {
      c.moveTo(acx - 28, acy - 8); c.lineTo(acx + 28, acy - 8);
      c.moveTo(acx, acy - 8); c.lineTo(acx, acy + 14);
      c.moveTo(acx, acy + 14); c.lineTo(acx - 16, acy + 36);
      c.moveTo(acx, acy + 14); c.lineTo(acx + 16, acy + 36);
    }, 5, 0.84);

    // 4e. Smaller Detail: Broken-Link Chain Symbol (center-mid)
    const chx = W * 0.44, chy = H * 0.58;
    ctx.save();
    ctx.translate(chx, chy);
    ctx.rotate(-0.65);
    hStroke(ctx, (c) => c.roundRect(-62, -16, 46, 32, 16), 6, 0.82);
    hStroke(ctx, (c) => c.roundRect(16, -16, 46, 32, 16), 6, 0.82);
    hStroke(ctx, (c) => {
      c.moveTo(-4, -24); c.lineTo(-8, -36);
      c.moveTo(4, 24); c.lineTo(8, 36);
    }, 4, 0.78);
    ctx.restore();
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
