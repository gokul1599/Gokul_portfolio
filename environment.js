/**
 * GOKUL LABS — THE LIVING INTELLIGENCE ENVIRONMENT
 * Continuous scroll-driven Canvas 2D architecture:
 *   Layer 1: Atmospheric base (volumetric warmth, depth gradient)
 *   Layer 2: Intelligent terrain (multi-plane harmonic topographic contours)
 *   Layer 3: Connected intelligence (architectural pathways, nodes, signal pulses)
 *   Layer 4: Project-specific chapter motifs:
 *     - aheadguard : Digital Trust lattice & identity scan line
 *     - valtora    : Venture Intelligence branching nodes & orbital expansion
 *     - lifehub    : Personal Systems modular grid & rhythmic rings
 *     - teluguva   : Language Intelligence document relief, OCR beam & "తెలుగు" watermark
 *     - devyatra   : Geospatial Heritage contours, coordinate ticks & route arc
 */
(function () {
  'use strict';

  const canvas = document.getElementById('living-environment-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chapterPill = document.getElementById('scroll-chapter-pill');
  const chapterText = document.getElementById('scroll-chapter-text');
  const scrollCue = document.getElementById('hero-scroll-cue');
  const heroStage = document.querySelector('.avi-hero-stage');

  const chapters = [
    { id: 'hero', label: '00 · LIVING ENVIRONMENT', motif: 'hero' },
    { id: 'project-aheadguard', label: '01 · AHEADGUARD AI — DIGITAL TRUST', motif: 'aheadguard' },
    { id: 'project-valtora', label: '02 · VALTORA — VENTURE INTELLIGENCE', motif: 'valtora' },
    { id: 'project-lifehub', label: '03 · LIFEHUB — PERSONAL SYSTEMS', motif: 'lifehub' },
    { id: 'project-teluguva', label: '04 · TELUGUVA — LANGUAGE AI', motif: 'teluguva' },
    { id: 'project-devyatra', label: '05 · DEVYATRA — GEOSPATIAL ATLAS', motif: 'devyatra' },
    { id: 'about', label: '06 · ABOUT THE BUILDER', motif: 'about' },
    { id: 'learn', label: '07 · BUILD → LEARN → REPEAT', motif: 'learn' },
    { id: 'contact', label: '08 · CONNECT', motif: 'contact' }
  ];

  const projectCards = Array.from(document.querySelectorAll('.work-gallery-card[data-project]'));

  let width = 0;
  let height = 0;
  let dpr = 1;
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
    dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(0);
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

    // Highlight active project card subtly
    projectCards.forEach((card) => {
      card.classList.toggle('is-env-active', best.id === card.id);
    });

    if (chapterPill && chapterText) {
      const showPill =
        smoothScrollY > 240 &&
        best.motif !== 'contact' &&
        !reducedMotion.matches &&
        document.documentElement.dataset.mode !== 'read';
      chapterPill.classList.toggle('is-visible', showPill);
      chapterPill.classList.toggle('is-dark', best.motif === 'contact');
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

      // Traveling signal pulse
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
    const cx = width * 0.82 + px * 26;
    const cy = height * 0.42 + py * 18;

    // 1. AheadGuard AI — Digital Trust lattice & scan line
    if (motifWeights.aheadguard > 0.02) {
      const w = motifWeights.aheadguard;
      ctx.save();
      ctx.globalAlpha = w * 0.26;
      ctx.strokeStyle = '#4B604F';
      ctx.lineWidth = 1.1;
      for (let r = 1; r <= 3; r++) {
        const rad = (mobile ? 48 : 74) * r;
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
      // Subtle verification scan beam
      const scanY = cy - 110 + ((tSec * 44) % 220);
      ctx.strokeStyle = 'rgba(75, 96, 79, 0.5)';
      ctx.beginPath();
      ctx.moveTo(cx - 120, scanY);
      ctx.lineTo(cx + 120, scanY);
      ctx.stroke();
      ctx.restore();
    }

    // 2. VALTORA — Venture Intelligence branching network
    if (motifWeights.valtora > 0.02) {
      const w = motifWeights.valtora;
      ctx.save();
      ctx.globalAlpha = w * 0.28;
      ctx.strokeStyle = '#6A5B43';
      ctx.fillStyle = '#6A5B43';
      const branches = mobile ? 5 : 8;
      for (let i = 0; i < branches; i++) {
        const ang = (Math.PI * 2 * i) / branches + tSec * 0.06;
        const dist = (mobile ? 70 : 120) + Math.sin(tSec * 0.7 + i) * 14;
        const bx = cx + Math.cos(ang) * dist;
        const by = cy + Math.sin(ang) * dist;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. LifeHub — Personal Systems modular rings
    if (motifWeights.lifehub > 0.02) {
      const w = motifWeights.lifehub;
      ctx.save();
      ctx.globalAlpha = w * 0.24;
      ctx.strokeStyle = '#4B604F';
      for (let r = 0; r < 3; r++) {
        const rad = (mobile ? 46 : 68) + r * 36;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, tSec * 0.18 + r, tSec * 0.18 + r + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Teluguva — Language Intelligence document relief & authentic Telugu script mark
    if (motifWeights.teluguva > 0.02) {
      const w = motifWeights.teluguva;
      ctx.save();
      ctx.globalAlpha = w * 0.22;
      ctx.strokeStyle = '#5D6B5E';
      const cardW = mobile ? 120 : 190;
      const cardH = mobile ? 150 : 230;
      ctx.strokeRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH);
      ctx.strokeRect(cx - cardW / 2 + 12, cy - cardH / 2 + 12, cardW, cardH);
      ctx.font = mobile ? '400 26px sans-serif' : '400 40px sans-serif';
      ctx.fillStyle = 'rgba(75, 96, 79, 0.35)';
      ctx.textAlign = 'center';
      ctx.fillText('తెలుగు', cx, cy + 12);
      ctx.restore();
    }

    // 5. DevYatra / Templeora — Geospatial Heritage contour rings & route arc
    if (motifWeights.devyatra > 0.02) {
      const w = motifWeights.devyatra;
      ctx.save();
      ctx.globalAlpha = w * 0.26;
      ctx.strokeStyle = '#5F5647';
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * (mobile ? 28 : 42), r * (mobile ? 18 : 26), -0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(cx - 110, cy + 50);
      ctx.quadraticCurveTo(cx, cy - 70, cx + 110, cy + 35);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function renderFrame(tSec) {
    const mobile = width < 768;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
    const scrollRatio = clamp(smoothScrollY / maxScroll, 0, 1);

    // Smoothly transition into deeper sage/charcoal warmth near the closing footer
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

    // Volumetric sunlit atmosphere drifting subtly with scroll
    const sunX = width * (0.76 - scrollRatio * 0.28) + smoothPointerX * 28;
    const sunY = height * (0.22 + scrollRatio * 0.22) + smoothPointerY * 18;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, width * 0.56);
    glow.addColorStop(0, 'rgba(238, 217, 191, 0.42)');
    glow.addColorStop(0.55, 'rgba(214, 222, 211, 0.20)');
    glow.addColorStop(1, 'rgba(214, 222, 211, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const activeMotif = computeActiveChapter();
    Object.keys(motifWeights).forEach((key) => {
      const target = key === activeMotif ? 1 : 0;
      motifWeights[key] = lerp(motifWeights[key], target, 0.06);
    });

    drawTopographicTerrain(tSec, scrollRatio, smoothPointerX, smoothPointerY, mobile);
    drawConnectedIntelligence(tSec, scrollRatio, smoothPointerX, smoothPointerY, mobile);
    drawProjectMotifs(tSec, smoothPointerX, smoothPointerY, mobile);

    // Subtle hero-to-content vertical depth shift on desktop
    if (heroStage && !mobile && !reducedMotion.matches && document.documentElement.dataset.mode !== 'read') {
      const heroShift = clamp(smoothScrollY * 0.08, 0, 36);
      heroStage.style.transform = `translate3d(0, ${heroShift.toFixed(1)}px, 0)`;
    } else if (heroStage) {
      heroStage.style.transform = '';
    }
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
    if (reducedMotion.matches) {
      renderFrame(0);
    } else {
      kick();
    }
  });

  const modeObserver = new MutationObserver(() => {
    if (document.documentElement.dataset.mode === 'read') {
      renderFrame(0);
    } else {
      kick();
    }
  });
  modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  window.addEventListener('pagehide', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    modeObserver.disconnect();
  }, { once: true });

  resize();
  kick();
})();
