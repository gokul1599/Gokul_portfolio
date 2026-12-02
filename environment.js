/**
 * GOKUL LABS — THE LIVING INTELLIGENCE ENVIRONMENT & SCULPTURAL 3D HERO
 * Single coordinated requestAnimationFrame loop driving:
 *   1. #hero-sky-canvas: 3D-projected geodesic sculptural form + orbital rings + sunlit atmosphere
 *   2. #living-environment-canvas: Continuous scroll-driven terrain, connected intelligence & 5 project worlds
 */
(function () {
  'use strict';

  const envCanvas = document.getElementById('living-environment-canvas');
  const heroCanvas = document.getElementById('hero-sky-canvas');
  if (!envCanvas) return;
  const ctx = envCanvas.getContext('2d');
  if (!ctx) return;
  const heroCtx = heroCanvas ? heroCanvas.getContext('2d') : null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chapterPill = document.getElementById('scroll-chapter-pill');
  const chapterText = document.getElementById('scroll-chapter-text');
  const scrollCue = document.getElementById('hero-scroll-cue');
  const heroStage = document.querySelector('.avi-hero-stage');

  const chapters = [
    { id: 'hero', label: '00 · LIVING ENVIRONMENT', motif: 'hero' },
    { id: 'work', label: '01 · 3D PROJECT GALLERY', motif: 'aheadguard' },
    { id: 'about', label: '02 · ABOUT THE BUILDER', motif: 'about' },
    { id: 'learn', label: '03 · BUILD → LEARN → REPEAT', motif: 'learn' },
    { id: 'contact', label: '04 · CONNECT', motif: 'contact' }
  ];

  // Sculptural 3D icosahedron vertices & edges for hero centerpiece
  const PHI = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const icoEdges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) icoEdges.push([i, j]);
    }
  }

  // Build triangular faces of the icosahedron for shaded 3D facet depth
  const icoFaces = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const dij = Math.hypot(rawVerts[i][0] - rawVerts[j][0], rawVerts[i][1] - rawVerts[j][1], rawVerts[i][2] - rawVerts[j][2]);
      if (dij >= 1.15) continue;
      for (let k = j + 1; k < rawVerts.length; k++) {
        const dik = Math.hypot(rawVerts[i][0] - rawVerts[k][0], rawVerts[i][1] - rawVerts[k][1], rawVerts[i][2] - rawVerts[k][2]);
        const djk = Math.hypot(rawVerts[j][0] - rawVerts[k][0], rawVerts[j][1] - rawVerts[k][1], rawVerts[j][2] - rawVerts[k][2]);
        if (dik < 1.15 && djk < 1.15) icoFaces.push([i, j, k]);
      }
    }
  }

  // Inner counter-rotating octahedron core
  const innerVerts = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1]
  ];
  const innerEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];

  let width = 0;
  let height = 0;
  let heroDpr = 1;
  let heroW = 0;
  let heroH = 0;
  let cachedHeroSky = null;
  let lastEnvDrawTs = -1;
  let heroVisible = true;
  let rafId = 0;
  let startTs = 0;

  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  const motifWeights = {
    hero: 1,
    aheadguard: 0,
    valtora: 0,
    lifehub: 0,
    teluguva: 0,
    devyatra: 0,
    about: 0,
    learn: 0,
    contact: 0
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function resize() {
    const mobile = window.innerWidth < 768;
    const compact = window.innerWidth <= 960;
    // Background atmospheric terrain is soft gradients/lines; DPR 1 avoids 56-75% excess pixel fill on tablet/HiDPI
    const envDpr = 1;
    heroDpr = compact ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    envCanvas.width = Math.floor(width * envDpr);
    envCanvas.height = Math.floor(height * envDpr);
    ctx.setTransform(envDpr, 0, 0, envDpr, 0, 0);

    if (heroCanvas && heroCtx && heroCanvas.parentElement) {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      heroW = Math.max(1, Math.floor(rect.width));
      heroH = Math.max(1, Math.floor(rect.height));
      heroCanvas.width = Math.floor(heroW * heroDpr);
      heroCanvas.height = Math.floor(heroH * heroDpr);
      heroCtx.setTransform(heroDpr, 0, 0, heroDpr, 0, 0);
      cachedHeroSky = heroCtx.createLinearGradient(0, 0, 0, heroH);
      cachedHeroSky.addColorStop(0, '#D6DED3');
      cachedHeroSky.addColorStop(0.38, '#E3E4DA');
      cachedHeroSky.addColorStop(0.75, '#EBE4D7');
      cachedHeroSky.addColorStop(1, '#EED9BF');
    }
    lastEnvDrawTs = -1;
    renderFrame(0);
  }

  function renderHeroSculpture(tSec, px, py, mobile) {
    if (!heroCtx || !heroW || !heroH || !heroVisible) return;

    if (cachedHeroSky) {
      heroCtx.fillStyle = cachedHeroSky;
      heroCtx.fillRect(0, 0, heroW, heroH);
    }

    // Volumetric upper-right light
    const glow = heroCtx.createRadialGradient(heroW * 0.76, heroH * 0.28, 12, heroW * 0.76, heroH * 0.28, heroW * 0.52);
    glow.addColorStop(0, 'rgba(255, 251, 243, 0.56)');
    glow.addColorStop(0.6, 'rgba(238, 217, 191, 0.20)');
    glow.addColorStop(1, 'rgba(238, 217, 191, 0)');
    heroCtx.fillStyle = glow;
    heroCtx.fillRect(0, 0, heroW, heroH);

    // 3D-projected geodesic sculpture centered in hero stage
    const cx = heroW * 0.5 + px * 22;
    const cy = heroH * 0.49 + py * 14;
    const radius = Math.min(heroW, heroH) * (mobile ? 0.31 : 0.33);
    const rx = 0.38 + py * 0.45 + Math.sin(tSec * 0.35) * 0.12;
    const ry = tSec * 0.22 + px * 0.75;

    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);

    const projected = rawVerts.map(([vx, vy, vz]) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const persp = 2.6 / (2.6 - z2 * 0.75);
      return {
        x: cx + x1 * radius * persp,
        y: cy + y2 * radius * persp,
        rx: x1,
        ry: y2,
        z: z2
      };
    });

    heroCtx.save();

    // Soft ground shadow beneath floating sculpture
    const shadowGrad = heroCtx.createRadialGradient(cx, cy + radius * 1.18, 4, cx, cy + radius * 1.18, radius * 0.95);
    shadowGrad.addColorStop(0, 'rgba(34, 44, 36, 0.14)');
    shadowGrad.addColorStop(0.55, 'rgba(34, 44, 36, 0.05)');
    shadowGrad.addColorStop(1, 'rgba(34, 44, 36, 0)');
    heroCtx.fillStyle = shadowGrad;
    heroCtx.beginPath();
    heroCtx.ellipse(cx, cy + radius * 1.18, radius * 0.95, radius * 0.16, 0, 0, Math.PI * 2);
    heroCtx.fill();

    // Outer architectural orbital ellipses
    for (let r = 0; r < 3; r++) {
      heroCtx.beginPath();
      heroCtx.ellipse(
        cx,
        cy,
        radius * (1.24 + r * 0.2),
        radius * (0.38 + r * 0.13),
        (r === 0 ? -0.26 : r === 1 ? 0.34 : 0.04) + px * 0.12,
        0,
        Math.PI * 2
      );
      heroCtx.strokeStyle = r === 2 ? 'rgba(75, 96, 79, 0.10)' : r === 0 ? 'rgba(75, 96, 79, 0.24)' : 'rgba(138, 118, 86, 0.19)';
      heroCtx.lineWidth = r === 2 ? 0.8 : 1;
      heroCtx.stroke();
    }

    // Painter-sorted translucent shaded facets for sculptural 3D volume
    const sortedFaces = icoFaces
      .map(([ia, ib, ic]) => {
        const a = projected[ia];
        const b = projected[ib];
        const c = projected[ic];
        const avgZ = (a.z + b.z + c.z) / 3;
        const ux = b.rx - a.rx;
        const uy = b.ry - a.ry;
        const uz = b.z - a.z;
        const vx = c.rx - a.rx;
        const vy = c.ry - a.ry;
        const vz = c.z - a.z;
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        // Directional warm-top-right key light
        const light = clamp((nx / nLen) * 0.48 + (ny / nLen) * -0.58 + Math.abs(nz / nLen) * 0.66, 0, 1);
        return { a, b, c, avgZ, light };
      })
      .sort((f1, f2) => f1.avgZ - f2.avgZ);

    for (let i = 0; i < sortedFaces.length; i++) {
      const { a, b, c, avgZ, light } = sortedFaces[i];
      if (avgZ < -0.25) continue;
      const fillAlpha = clamp(0.04 + light * 0.14, 0.03, 0.19);
      const rCol = Math.round(lerp(182, 248, light));
      const gCol = Math.round(lerp(194, 240, light));
      const bCol = Math.round(lerp(182, 224, light));
      heroCtx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${fillAlpha.toFixed(3)})`;
      heroCtx.beginPath();
      heroCtx.moveTo(a.x, a.y);
      heroCtx.lineTo(b.x, b.y);
      heroCtx.lineTo(c.x, c.y);
      heroCtx.closePath();
      heroCtx.fill();
    }

    // Counter-rotating inner octahedron core
    const irx = -rx * 0.8 + 0.4;
    const iry = -ry * 1.15;
    const icosX = Math.cos(irx);
    const isinX = Math.sin(irx);
    const icosY = Math.cos(iry);
    const isinY = Math.sin(iry);
    const innerProj = innerVerts.map(([vx, vy, vz]) => {
      const s = radius * 0.44;
      const x1 = vx * icosY - vz * isinY;
      const z1 = vx * isinY + vz * icosY;
      const y2 = vy * icosX - z1 * isinX;
      const z2 = vy * isinX + z1 * icosX;
      const persp = 2.6 / (2.6 - z2 * 0.45);
      return { x: cx + x1 * s * persp, y: cy + y2 * s * persp };
    });
    heroCtx.strokeStyle = 'rgba(138, 118, 86, 0.28)';
    heroCtx.lineWidth = 0.9;
    for (let i = 0; i < innerEdges.length; i++) {
      const a = innerProj[innerEdges[i][0]];
      const b = innerProj[innerEdges[i][1]];
      heroCtx.beginPath();
      heroCtx.moveTo(a.x, a.y);
      heroCtx.lineTo(b.x, b.y);
      heroCtx.stroke();
    }

    // Geodesic wireframe edges shaded by depth
    for (let i = 0; i < icoEdges.length; i++) {
      const a = projected[icoEdges[i][0]];
      const b = projected[icoEdges[i][1]];
      const depthAlpha = clamp(0.14 + ((a.z + b.z) * 0.5 + 1) * 0.22, 0.1, 0.58);
      heroCtx.strokeStyle = `rgba(38, 52, 41, ${depthAlpha.toFixed(3)})`;
      heroCtx.lineWidth = depthAlpha > 0.34 ? 1.45 : 0.9;
      heroCtx.beginPath();
      heroCtx.moveTo(a.x, a.y);
      heroCtx.lineTo(b.x, b.y);
      heroCtx.stroke();
    }

    // Sculptural nodes
    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];
      const alpha = clamp(0.24 + (p.z + 1) * 0.32, 0.18, 0.82);
      heroCtx.fillStyle = `rgba(65, 86, 69, ${alpha.toFixed(3)})`;
      heroCtx.beginPath();
      heroCtx.arc(p.x, p.y, p.z > 0 ? 3.4 : 2.1, 0, Math.PI * 2);
      heroCtx.fill();
    }
    heroCtx.restore();
  }

  function computeActiveChapter() {
    const viewCenter = window.innerHeight * 0.45;
    let best = chapters[0];
    let bestDist = Infinity;

    for (let i = 0; i < chapters.length; i++) {
      const el = document.getElementById(chapters[i].id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - viewCenter);
      if (rect.top < window.innerHeight * 0.78 && rect.bottom > window.innerHeight * 0.15 && dist < bestDist) {
        bestDist = dist;
        best = chapters[i];
      }
    }

    if (chapterPill && chapterText) {
      const showPill =
        smoothScrollY > 240 &&
        best.motif !== 'contact' &&
        !reducedMotion.matches &&
        document.documentElement.dataset.mode !== 'read';
      chapterPill.classList.toggle('is-visible', showPill);
      if (chapterText.textContent !== best.label) {
        chapterText.textContent = best.label;
      }
    }

    if (scrollCue) {
      scrollCue.classList.toggle('is-hidden', smoothScrollY > 90);
    }

    return best.motif;
  }

  function drawTopographicTerrain(tSec, scrollRatio, px, py, mobile) {
    const contourCount = mobile ? 4 : 7;
    ctx.save();
    for (let i = 0; i < contourCount; i++) {
      const depth = (i + 1) / contourCount;
      const yBase = height * (0.18 + i * 0.115) - ((scrollRatio * 140 * depth) % (height * 0.35));
      const amp = (18 + i * 7) * (mobile ? 0.65 : 1);
      const phase = tSec * (0.12 + depth * 0.06) + i * 0.9 + scrollRatio * 2.4;

      ctx.beginPath();
      const steps = mobile ? 14 : 24;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * width + px * (18 * depth);
        const wave =
          Math.sin(u * Math.PI * 2.2 + phase) * amp +
          Math.cos(u * Math.PI * 4.1 - phase * 0.7) * (amp * 0.38);
        const y = yBase + wave + py * (10 * depth);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const alpha = 0.075 + depth * 0.055;
      ctx.strokeStyle = `rgba(75, 96, 79, ${alpha.toFixed(3)})`;
      ctx.lineWidth = i % 2 === 0 ? 1.25 : 0.85;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawConnectedIntelligence(tSec, scrollRatio, px, py, mobile) {
    const nodes = mobile
      ? [
          { x: 0.16, y: 0.26 },
          { x: 0.82, y: 0.34 },
          { x: 0.24, y: 0.68 },
          { x: 0.78, y: 0.76 }
        ]
      : [
          { x: 0.12, y: 0.22 },
          { x: 0.42, y: 0.18 },
          { x: 0.76, y: 0.25 },
          { x: 0.88, y: 0.54 },
          { x: 0.62, y: 0.72 },
          { x: 0.24, y: 0.66 },
          { x: 0.10, y: 0.84 }
        ];

    const pts = nodes.map((n, idx) => ({
      x: (n.x + Math.sin(tSec * 0.25 + idx + scrollRatio * 2) * 0.015) * width + px * 22,
      y: (n.y + Math.cos(tSec * 0.22 + idx * 1.4 - scrollRatio * 1.8) * 0.018) * height + py * 14
    }));

    ctx.save();
    ctx.strokeStyle = 'rgba(75, 96, 79, 0.09)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 24, b.x, b.y);
      ctx.stroke();

      if (!mobile || i % 2 === 0) {
        const u = (tSec * 0.18 + i * 0.23) % 1;
        const cx = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * ((a.x + b.x) * 0.5) + u * u * b.x;
        const cy = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * ((a.y + b.y) * 0.5 - 24) + u * u * b.y;
        ctx.fillStyle = 'rgba(75, 96, 79, 0.36)';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = 0; i < pts.length; i++) {
      ctx.fillStyle = 'rgba(75, 96, 79, 0.24)';
      ctx.beginPath();
      ctx.arc(pts[i].x, pts[i].y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawProjectMotifs(tSec, px, py, mobile) {
    const cx = width * 0.8 + px * 26;
    const cy = height * 0.44 + py * 18;

    if (motifWeights.aheadguard > 0.02) {
      const w = motifWeights.aheadguard;
      ctx.save();
      ctx.globalAlpha = w * 0.3;
      ctx.strokeStyle = '#4B604F';
      ctx.lineWidth = 1.2;
      for (let r = 1; r <= 3; r++) {
        const rad = (mobile ? 50 : 80) * r;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k + tSec * 0.08 * (r % 2 === 0 ? 1 : -1);
          const hx = cx + Math.cos(ang) * rad;
          const hy = cy + Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
      }
      const scanY = cy - 120 + ((tSec * 46) % 240);
      ctx.strokeStyle = 'rgba(75, 96, 79, 0.55)';
      ctx.beginPath();
      ctx.moveTo(cx - 130, scanY);
      ctx.lineTo(cx + 130, scanY);
      ctx.stroke();
      ctx.restore();
    }

    if (motifWeights.valtora > 0.02) {
      const w = motifWeights.valtora;
      ctx.save();
      ctx.globalAlpha = w * 0.3;
      ctx.strokeStyle = '#6A5B43';
      ctx.fillStyle = '#6A5B43';
      const branches = mobile ? 5 : 8;
      for (let i = 0; i < branches; i++) {
        const ang = (Math.PI * 2 * i) / branches + tSec * 0.06;
        const dist = (mobile ? 75 : 135) + Math.sin(tSec * 0.7 + i) * 16;
        const bx = cx + Math.cos(ang) * dist;
        const by = cy + Math.sin(ang) * dist;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (motifWeights.lifehub > 0.02) {
      const w = motifWeights.lifehub;
      ctx.save();
      ctx.globalAlpha = w * 0.28;
      ctx.strokeStyle = '#4B604F';
      for (let r = 0; r < 3; r++) {
        const rad = (mobile ? 48 : 74) + r * 38;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, tSec * 0.18 + r, tSec * 0.18 + r + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (motifWeights.teluguva > 0.02) {
      const w = motifWeights.teluguva;
      ctx.save();
      ctx.globalAlpha = w * 0.24;
      ctx.strokeStyle = '#5D6B5E';
      const cardW = mobile ? 130 : 210;
      const cardH = mobile ? 160 : 250;
      ctx.strokeRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH);
      ctx.strokeRect(cx - cardW / 2 + 12, cy - cardH / 2 + 12, cardW, cardH);
      ctx.font = mobile ? '400 28px sans-serif' : '400 44px sans-serif';
      ctx.fillStyle = 'rgba(75, 96, 79, 0.36)';
      ctx.textAlign = 'center';
      ctx.fillText('తెలుగు', cx, cy + 12);
      ctx.restore();
    }

    if (motifWeights.devyatra > 0.02) {
      const w = motifWeights.devyatra;
      ctx.save();
      ctx.globalAlpha = w * 0.28;
      ctx.strokeStyle = '#5F5647';
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * (mobile ? 30 : 46), r * (mobile ? 19 : 28), -0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(cx - 120, cy + 52);
      ctx.quadraticCurveTo(cx, cy - 75, cx + 120, cy + 38);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  const galleryShell = document.getElementById('immersive-3d-gallery');
  const galleryViewport = document.getElementById('gallery-3d-viewport');
  const galleryTrack = document.getElementById('gallery-3d-track');
  const galleryPanels = Array.from(document.querySelectorAll('.gallery-3d-panel'));
  const galleryDots = Array.from(document.querySelectorAll('.gallery-dot'));
  const galleryPrevBtn = document.getElementById('gallery-prev-btn');
  const galleryNextBtn = document.getElementById('gallery-next-btn');

  const GALLERY_PROJECTS = [
    {
      num: '01 / 05',
      motif: 'aheadguard',
      cat: 'AI · DIGITAL TRUST · CYBERSECURITY',
      title: 'AheadGuard AI',
      desc: 'Pre-action digital safety platform investigating suspicious links, recruitment offers, recruiter identities, and payment requests before users commit.',
      pills: ['Next.js 15', 'React 19', 'TypeScript', 'Neon PostgreSQL', 'TinyFish'],
      study: 'work/aheadguard/index.html',
      live: 'https://aheadguard-ai.vercel.app/',
      github: 'https://github.com/gokul1599/AheadGuard-Ai'
    },
    {
      num: '02 / 05',
      motif: 'valtora',
      cat: 'AI CO-FOUNDER · VENTURE STRATEGY',
      title: 'VALTORA',
      desc: 'Analytical AI co-founder transforming raw startup ideas into structured 12-module venture blueprints covering validation, market sizing, and 90-day execution.',
      pills: ['Next.js 16', 'React 19', 'Groq', 'Prisma 7', 'Three.js'],
      study: 'work/valtora/index.html',
      live: 'https://valtora-swart.vercel.app/',
      github: 'https://github.com/gokul1599/valtora'
    },
    {
      num: '03 / 05',
      motif: 'lifehub',
      cat: 'PERSONAL OS · CLOUD SYNC',
      title: 'LifeHub',
      desc: 'Unified personal operating system consolidating habits, focus timers, tasks, and daily planning into one calm workspace.',
      pills: ['React 19', 'Vite', 'Appwrite', 'Tailwind CSS'],
      study: 'work/lifehub/index.html',
      live: 'https://lifehub-sage.vercel.app/',
      github: 'https://github.com/gokul1599/lifehub'
    },
    {
      num: '04 / 05',
      motif: 'teluguva',
      cat: 'LANGUAGE AI · OCR · VOICE',
      title: 'Teluguva',
      desc: 'Bilingual English-to-Telugu translation, document OCR, and natural voice playback designed for parents and Telugu families.',
      pills: ['Next.js', 'Tesseract OCR', 'Groq', 'Web Speech'],
      study: 'work/teluguva/index.html',
      live: 'https://teluguva.vercel.app',
      github: 'https://github.com/gokul1599/teluguva'
    },
    {
      num: '05 / 05',
      motif: 'devyatra',
      cat: 'GEOSPATIAL · HERITAGE ATLAS',
      title: 'DevYatra / Templeora',
      desc: 'Interactive geospatial atlas mapping Indian temples across 36 states & UTs with historical context and pilgrimage route planning.',
      pills: ['Next.js 16', 'MapLibre GL', 'TypeScript', 'Tailwind'],
      study: 'work/devyatra/index.html',
      live: 'https://templeora.vercel.app/',
      github: 'https://github.com/gokul1599/DEVYATRA'
    }
  ];

  const galleryRunway = document.getElementById('gallery-pin-runway');
  const galleryCursor = document.getElementById('gallery-cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  let galleryVisible = true;
  let galleryAutoAngle = 0;
  let scrollAngleTarget = 0;
  let smoothScrollAngle = 0;
  let galleryManualOffset = 0;
  let galleryAngle = 0;
  let galleryVelocity = 0;
  let galleryManualDelta = 0;
  let lastFrameSec = 0;
  let activeGalleryIdx = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragDistance = 0;

  let hoveredPanelIdx = -1;
  let cursorTargetX = -120;
  let cursorTargetY = -120;
  let cursorX = -120;
  let cursorY = -120;

  const hoverStates = galleryPanels.map(() => ({
    tx: 0, ty: 0, cx: 0, cy: 0,
    tImgX: 0, tImgY: 0, cImgX: 0, cImgY: 0,
    hz: 0, hs: 1, is: 1.02
  }));

  function setGalleryActiveUI(idx) {
    if (idx === activeGalleryIdx && galleryTrack?.dataset.activeInit === '1') return;
    activeGalleryIdx = idx;
    if (galleryTrack) galleryTrack.dataset.activeInit = '1';

    const item = GALLERY_PROJECTS[idx];
    if (!item) return;

    const numEl = document.getElementById('gallery-active-num');
    const catEl = document.getElementById('gallery-active-cat');
    const titleEl = document.getElementById('gallery-active-title');
    const descEl = document.getElementById('gallery-active-desc');
    const pillsEl = document.getElementById('gallery-active-pills');
    const studyEl = document.getElementById('gallery-active-study');
    const liveEl = document.getElementById('gallery-active-live');
    const ghEl = document.getElementById('gallery-active-github');

    if (numEl) numEl.textContent = item.num;
    if (catEl) catEl.textContent = item.cat;
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (pillsEl) {
      pillsEl.textContent = '';
      for (let i = 0; i < item.pills.length; i++) {
        const s = document.createElement('span');
        s.textContent = item.pills[i];
        pillsEl.appendChild(s);
      }
    }
    if (studyEl) studyEl.setAttribute('href', item.study);
    if (liveEl) liveEl.setAttribute('href', item.live);
    if (ghEl) ghEl.setAttribute('href', item.github);

    for (let i = 0; i < galleryPanels.length; i++) {
      galleryPanels[i].classList.toggle('is-active', i === idx);
    }
    for (let i = 0; i < galleryDots.length; i++) {
      const active = i === idx;
      galleryDots[i].classList.toggle('is-active', active);
      galleryDots[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }

  function stepGalleryToIndex(idx) {
    const targetBase = -idx * 72;
    const currentTotal = galleryAutoAngle + smoothScrollAngle + galleryManualOffset;
    const currentMod = ((currentTotal % 360) + 360) % 360;
    const targetMod = ((targetBase % 360) + 360) % 360;
    let diff = targetMod - currentMod;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    galleryManualDelta += diff;
    if (reducedMotion.matches || document.documentElement.dataset.mode === 'read') {
      galleryManualOffset += galleryManualDelta;
      galleryManualDelta = 0;
      applyGalleryFrame(0, true);
    }
  }

  function stepGalleryBy(step) {
    const nextIdx = (activeGalleryIdx + step + GALLERY_PROJECTS.length) % GALLERY_PROJECTS.length;
    stepGalleryToIndex(nextIdx);
  }

  function clearHoverStates() {
    hoveredPanelIdx = -1;
    if (galleryShell) galleryShell.classList.remove('has-hover');
    if (galleryCursor) galleryCursor.classList.remove('is-visible');
    for (let i = 0; i < galleryPanels.length; i++) {
      galleryPanels[i].classList.remove('is-hovered');
      const s = hoverStates[i];
      s.tx = 0; s.ty = 0; s.tImgX = 0; s.tImgY = 0;
    }
  }

  function applyGalleryFrame(dtSec, forceStatic) {
    if (!galleryTrack || !galleryPanels.length) return;
    const staticMode = forceStatic || reducedMotion.matches || document.documentElement.dataset.mode === 'read';
    const mobile = width < 768;

    // 1. Read pinned scroll runway progress (only when not in static mode)
    let scrollProg = 0;
    if (!staticMode && galleryRunway) {
      const r = galleryRunway.getBoundingClientRect();
      const span = Math.max(1, r.height - height);
      scrollProg = clamp(-r.top / span, 0, 1);
      scrollAngleTarget = -scrollProg * 288;
      smoothScrollAngle = galleryVisible ? lerp(smoothScrollAngle, scrollAngleTarget, 0.16) : scrollAngleTarget;
    } else if (staticMode) {
      smoothScrollAngle = 0;
      clearHoverStates();
    }

    // 2. Coherent continuous autoplay (~40s per 360deg revolution) + manual delta + inertia
    if (!staticMode && galleryVisible && !dragging) {
      galleryAutoAngle -= dtSec * 9;
    }

    if (Math.abs(galleryManualDelta) > 0.05) {
      const step = galleryManualDelta * (staticMode ? 1 : 0.14);
      galleryManualOffset += step;
      galleryManualDelta -= step;
    } else if (galleryManualDelta !== 0) {
      galleryManualOffset += galleryManualDelta;
      galleryManualDelta = 0;
    }

    if (!dragging && Math.abs(galleryVelocity) > 0.01) {
      galleryManualOffset += galleryVelocity;
      galleryVelocity *= 0.91;
    } else if (!dragging) {
      galleryVelocity = 0;
    }

    galleryAngle = galleryAutoAngle + smoothScrollAngle + galleryManualOffset;
    galleryTrack.style.setProperty('--gallery-angle', `${galleryAngle.toFixed(2)}deg`);

    if (!staticMode && galleryShell) {
      const baseDepth = mobile ? 220 : width < 1024 ? 310 : 440;
      const camDepth = baseDepth - Math.sin(scrollProg * Math.PI) * (mobile ? 18 : 34);
      galleryShell.style.setProperty('--gallery-depth', `${camDepth.toFixed(1)}px`);
    }

    let closestIdx = 0;
    let closestAbs = Infinity;
    for (let i = 0; i < galleryPanels.length; i++) {
      const base = i * 72;
      const diff = ((((galleryAngle + base) % 360) + 540) % 360) - 180;
      const absDiff = Math.abs(diff);
      if (absDiff < closestAbs) {
        closestAbs = absDiff;
        closestIdx = i;
      }
      // Keep all 5 panels visible around the circular ring; front panel = 1.0, rear panels recede to 0.36
      const op = absDiff <= 78 ? 1 : clamp(1 - (absDiff - 78) / 92, 0.36, 1);
      const focusZ = staticMode ? 0 : clamp(1 - absDiff / 60, 0, 1) * (mobile ? 18 : 34);
      const panel = galleryPanels[i];
      panel.style.setProperty('--panel-opacity', op.toFixed(3));
      panel.style.setProperty('--panel-pe', absDiff > 105 ? 'none' : 'auto');
      panel.style.setProperty('--panel-focus-z', `${focusZ.toFixed(1)}px`);

      // 3. Smooth spring-like interpolation for per-panel hover tilt & opposite image parallax
      const st = hoverStates[i];
      const isHov = !staticMode && finePointer.matches && hoveredPanelIdx === i;
      st.cx = lerp(st.cx, isHov ? st.tx : 0, 0.16);
      st.cy = lerp(st.cy, isHov ? st.ty : 0, 0.16);
      st.cImgX = lerp(st.cImgX, isHov ? st.tImgX : 0, 0.14);
      st.cImgY = lerp(st.cImgY, isHov ? st.tImgY : 0, 0.14);
      st.hz = lerp(st.hz, isHov ? 46 : 0, 0.16);
      st.hs = lerp(st.hs, isHov ? 1.055 : 1, 0.16);
      st.is = lerp(st.is, isHov ? 1.08 : 1.02, 0.16);

      panel.style.setProperty('--tilt-x', `${st.cx.toFixed(2)}deg`);
      panel.style.setProperty('--tilt-y', `${st.cy.toFixed(2)}deg`);
      panel.style.setProperty('--hover-z', `${st.hz.toFixed(1)}px`);
      panel.style.setProperty('--hover-scale', st.hs.toFixed(4));
      panel.style.setProperty('--img-px', `${st.cImgX.toFixed(2)}px`);
      panel.style.setProperty('--img-py', `${st.cImgY.toFixed(2)}px`);
      panel.style.setProperty('--img-scale', st.is.toFixed(4));
    }

    if (galleryCursor && !staticMode && finePointer.matches && hoveredPanelIdx >= 0) {
      cursorX = lerp(cursorX, cursorTargetX, 0.22);
      cursorY = lerp(cursorY, cursorTargetY, 0.22);
      galleryCursor.style.transform = `translate3d(${(cursorX + 14).toFixed(1)}px, ${(cursorY + 14).toFixed(1)}px, 0) scale(1)`;
    }

    setGalleryActiveUI(closestIdx);
  }

  function renderFrame(tSec) {
    const mobile = width < 768;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
    const scrollRatio = clamp(smoothScrollY / maxScroll, 0, 1);

    const activeMotif = computeActiveChapter();
    Object.keys(motifWeights).forEach((key) => {
      const target = key === activeMotif ? 1 : 0;
      motifWeights[key] = lerp(motifWeights[key], target, 0.08);
    });

    // Throttle full-viewport background canvas to ~30fps when idle to avoid main-thread saturation on tablet/HiDPI
    const scrolling = Math.abs(targetScrollY - smoothScrollY) > 0.5;
    if (lastEnvDrawTs < 0 || scrolling || (tSec - lastEnvDrawTs) >= 0.032) {
      lastEnvDrawTs = tSec;
      const closingBlend = clamp((scrollRatio - 0.78) / 0.22, 0, 1);
      const topR = Math.round(lerp(243, 224, closingBlend));
      const topG = Math.round(lerp(243, 227, closingBlend));
      const topB = Math.round(lerp(241, 221, closingBlend));
      const botR = Math.round(lerp(238, 210, closingBlend));
      const botG = Math.round(lerp(232, 216, closingBlend));
      const botB = Math.round(lerp(220, 208, closingBlend));

      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
      bg.addColorStop(1, `rgb(${botR}, ${botG}, ${botB})`);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const sunX = width * (0.76 - scrollRatio * 0.28) + smoothPointerX * 28;
      const sunY = height * (0.22 + scrollRatio * 0.22) + smoothPointerY * 18;
      const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, width * 0.56);
      glow.addColorStop(0, 'rgba(238, 217, 191, 0.42)');
      glow.addColorStop(0.55, 'rgba(214, 222, 211, 0.20)');
      glow.addColorStop(1, 'rgba(214, 222, 211, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      drawTopographicTerrain(tSec, scrollRatio, smoothPointerX, smoothPointerY, mobile);
      drawConnectedIntelligence(tSec, scrollRatio, smoothPointerX, smoothPointerY, mobile);
      drawProjectMotifs(tSec, smoothPointerX, smoothPointerY, mobile);
    }

    renderHeroSculpture(tSec, smoothPointerX, smoothPointerY, mobile);

    if (heroStage && !mobile && !reducedMotion.matches && document.documentElement.dataset.mode !== 'read') {
      const heroShift = clamp(smoothScrollY * 0.07, 0, 32);
      heroStage.style.transform = `translate3d(0, ${heroShift.toFixed(1)}px, 0)`;
    } else if (heroStage) {
      heroStage.style.transform = '';
    }
    const dtSec = lastFrameSec > 0 ? clamp(tSec - lastFrameSec, 0, 0.06) : 0.016;
    lastFrameSec = tSec;
    applyGalleryFrame(dtSec, false);
  }

  function tick(ts) {
    if (reducedMotion.matches || document.documentElement.dataset.mode === 'read' || document.hidden) {
      rafId = 0;
      return;
    }
    if (!startTs) startTs = ts;
    smoothScrollY = lerp(smoothScrollY, targetScrollY, 0.12);
    smoothPointerX = lerp(smoothPointerX, pointerX, 0.08);
    smoothPointerY = lerp(smoothPointerY, pointerY, 0.08);
    renderFrame((ts - startTs) / 1000);
    rafId = window.requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && !reducedMotion.matches && document.documentElement.dataset.mode !== 'read' && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  let galleryObs = null;
  if (galleryShell && 'IntersectionObserver' in window) {
    galleryObs = new IntersectionObserver(
      (entries) => {
        galleryVisible = Boolean(entries[0]?.isIntersecting);
        if (!galleryVisible) {
          galleryManualDelta = 0;
          galleryVelocity = 0;
        }
      },
      { rootMargin: '80px 0px', threshold: 0 }
    );
    galleryObs.observe(galleryShell);
  }

  if (galleryPrevBtn) galleryPrevBtn.addEventListener('click', () => stepGalleryBy(-1));
  if (galleryNextBtn) galleryNextBtn.addEventListener('click', () => stepGalleryBy(1));
  for (let i = 0; i < galleryDots.length; i++) {
    galleryDots[i].addEventListener('click', () => {
      const idx = Number(galleryDots[i].dataset.index || 0);
      stepGalleryToIndex(idx);
    });
  }

  if (galleryViewport) {
    galleryViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepGalleryBy(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepGalleryBy(1); }
    });
    galleryViewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      dragDistance = 0;
      galleryVelocity = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragDistance += Math.abs(dx);
      const deg = dx * 0.24;
      galleryManualOffset += deg;
      galleryVelocity = deg * 0.7;
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      dragging = false;
    }, { passive: true });
    galleryViewport.addEventListener('click', (e) => {
      if (dragDistance > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
      dragDistance = 0;
    }, true);

    // Per-panel pointer hover 3D tilt, opposite image parallax, and contextual cursor
    for (let i = 0; i < galleryPanels.length; i++) {
      const panel = galleryPanels[i];
      panel.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || reducedMotion.matches || document.documentElement.dataset.mode === 'read') return;
        hoveredPanelIdx = i;
        if (galleryShell) galleryShell.classList.add('has-hover');
        for (let k = 0; k < galleryPanels.length; k++) galleryPanels[k].classList.toggle('is-hovered', k === i);
        cursorTargetX = e.clientX;
        cursorTargetY = e.clientY;
        cursorX = e.clientX;
        cursorY = e.clientY;
        if (galleryCursor && finePointer.matches) galleryCursor.classList.add('is-visible');
      });
      panel.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || hoveredPanelIdx !== i) return;
        const rect = panel.getBoundingClientRect();
        const nx = clamp(((e.clientX - rect.left) / Math.max(1, rect.width)) - 0.5, -0.5, 0.5);
        const ny = clamp(((e.clientY - rect.top) / Math.max(1, rect.height)) - 0.5, -0.5, 0.5);
        const st = hoverStates[i];
        st.tx = -ny * 14;
        st.ty = nx * 16;
        st.tImgX = -nx * 20;
        st.tImgY = -ny * 14;
        cursorTargetX = e.clientX;
        cursorTargetY = e.clientY;
      }, { passive: true });
      panel.addEventListener('pointerleave', () => {
        if (hoveredPanelIdx === i) clearHoverStates();
      });
    }
  }

  document.querySelectorAll('.selected-index a[href^="#project-"]').forEach((link, idx) => {
    link.addEventListener('click', () => {
      stepGalleryToIndex(idx);
    });
  });

  window.gokulGalleryStepTo = stepGalleryToIndex;

  let heroObs = null;
  if (heroStage && 'IntersectionObserver' in window) {
    heroObs = new IntersectionObserver(
      (entries) => {
        heroVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    heroObs.observe(heroStage);
  }

  window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY || 0;
    if (reducedMotion.matches || document.documentElement.dataset.mode === 'read') {
      smoothScrollY = targetScrollY;
      renderFrame(0);
    }
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (window.innerWidth < 960 || reducedMotion.matches) return;
    pointerX = e.clientX / Math.max(1, width) - 0.5;
    pointerY = e.clientY / Math.max(1, height) - 0.5;
  }, { passive: true });

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) kick();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) renderFrame(0);
    else kick();
  });

  const modeObserver = new MutationObserver(() => {
    if (document.documentElement.dataset.mode === 'read') renderFrame(0);
    else kick();
  });
  modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  window.addEventListener('pagehide', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    modeObserver.disconnect();
    if (galleryObs) galleryObs.disconnect();
    if (heroObs) heroObs.disconnect();
  }, { once: true });

  resize();
  kick();
})();
