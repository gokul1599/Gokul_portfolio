/**
 * GOKUL LABS — THREE.JS LIVING ENVIRONMENT & 3D PROJECT EXHIBITION
 * Coordinates:
 *   1. Persistent Three.js WebGL Environment (#living-environment-canvas):
 *      - Custom GLSL atmospheric sky/horizon shader with continuous palette interpolation
 *      - Dynamic 3D lighting (ambient, directional, project-tinted point light)
 *      - Atmospheric 3D particle field with depth parallax
 *      - 5 project-specific 3D architectural sculptures morphing smoothly with scroll & hover
 *   2. GSAP + ScrollTrigger synchronization for camera depth & chapter/project transitions
 *   3. Continuous 3D Rotating 5-Project Exhibition (#immersive-3d-gallery)
 *      with pinned scroll orbit, drag, keyboard, hover 3D tilt, and opposite image parallax
 */
(function () {
  'use strict';

  const envCanvas = document.getElementById('living-environment-canvas');
  if (!envCanvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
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

  // Continuous environment palettes synced with tokens.css custom properties
  function readToken(name, fallback) {
    try {
      const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return val || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function buildEnvState(key, fbTop, fbMid, fbBot, fbGlow, fbAccent) {
    return {
      top: readToken(`--env-${key}-top`, fbTop),
      mid: readToken(`--env-${key}-mid`, fbMid),
      bot: readToken(`--env-${key}-bot`, fbBot),
      glow: readToken(`--env-${key}-glow`, fbGlow),
      accent: readToken(`--env-${key}-accent`, fbAccent)
    };
  }

  const ENV_STATES = {
    hero:       buildEnvState('hero', '#0A0F0D', '#101815', '#161E18', '#E5CFA0', '#8FB89A'),
    aheadguard: buildEnvState('aheadguard', '#09110E', '#0F1B16', '#16261F', '#9ED9BD', '#5BA886'),
    valtora:    buildEnvState('valtora', '#110E0A', '#1A140E', '#241B12', '#F0CFA0', '#D4A86A'),
    lifehub:    buildEnvState('lifehub', '#0A100C', '#111A14', '#18241C', '#CBE2CE', '#89B090'),
    teluguva:   buildEnvState('teluguva', '#120C0A', '#1C130F', '#261A14', '#F0C7B0', '#D48C6A'),
    devyatra:   buildEnvState('devyatra', '#110F0A', '#1B170F', '#241E14', '#EED3A1', '#C8A366'),
    launchlens: buildEnvState('launchlens', '#061018', '#0A1926', '#0F2233', '#9BE2FC', '#38BDF8'),
    about:      buildEnvState('about', '#0A0E0C', '#111714', '#181F1A', '#DFD3B8', '#8AA992'),
    learn:      buildEnvState('learn', '#090D0C', '#101614', '#161E1B', '#D8CEB6', '#84A48D'),
    contact:    buildEnvState('contact', '#070A09', '#0D1310', '#141B16', '#F2D59B', '#9CC4A6')
  };

  const BG_IMAGE_URLS = [
    'assets/backgrounds/a_wide_cinematic_dark_elegant_sci_fi_ethereal_w.png',
    'assets/backgrounds/a_wide_cinematic_ultra_detailed_dark_sci_fi_ethe.png',
    'assets/backgrounds/a_wide_cinematic_dark_atmospheric_3d_cgi_web_po.png',
    'assets/backgrounds/a_cinematic_ultra_detailed_dark_dreamy_sci_fi.png'
  ];

  const PROJECT_WORLD_ASSETS = {
    aheadguard: {
      url: 'assets/backgrounds/projects/aheadguard_ai_bg_1796286036527.jpg',
      edgeHi: '#B6E6F2', edgeMid: '#2C6A82', edgeDark: '#050D1A'
    },
    valtora: {
      url: 'assets/backgrounds/projects/valtora_universe_bg_1796286036937.jpg',
      edgeHi: '#EAE0C8', edgeMid: '#6F588C', edgeDark: '#100A1B'
    },
    lifehub: {
      url: 'assets/backgrounds/projects/lifehub_ecosystem_bg_1796286037564.jpg',
      edgeHi: '#E5E8DE', edgeMid: '#4F7361', edgeDark: '#08140F'
    },
    teluguva: {
      url: 'assets/backgrounds/projects/teluguva_heritage_bg_1796286039045.jpg',
      edgeHi: '#EAD9BC', edgeMid: '#7D5738', edgeDark: '#150E0A'
    },
    devyatra: {
      url: 'assets/backgrounds/projects/devyatra_journey_bg_1796286039192.jpg',
      edgeHi: '#D8E7F5', edgeMid: '#42597A', edgeDark: '#070C17'
    },
    launchlens: {
      url: 'assets/backgrounds/a_wide_cinematic_ultra_detailed_dark_sci_fi_ethe.png',
      edgeHi: '#BCEBFD', edgeMid: '#0284C7', edgeDark: '#061018'
    }
  };

  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  let rafId = 0;
  let startTs = 0;
  let lastFrameSec = 0;

  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let pointerUvX = 0.5;
  let pointerUvY = 0.5;
  let prevUvX = 0.5;
  let prevUvY = 0.5;
  let pointerVel = 0;
  let hoveredDomProject = null;
  const hoverUniformState = { uHoverProgress: 0, uDispStrength: 0.045 };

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

  // --- Gallery Elements & State ---
  const galleryShell = document.getElementById('immersive-3d-gallery');
  const galleryViewport = document.getElementById('gallery-3d-viewport');
  const galleryTrack = document.getElementById('gallery-3d-track');
  const galleryPanels = Array.from(document.querySelectorAll('.gallery-3d-panel'));
  const galleryDots = Array.from(document.querySelectorAll('.gallery-dot'));
  const galleryPrevBtn = document.getElementById('gallery-prev-btn');
  const galleryNextBtn = document.getElementById('gallery-next-btn');
  const galleryRunway = document.getElementById('gallery-pin-runway');
  const galleryCursor = document.getElementById('gallery-cursor');

  const GALLERY_PROJECTS = [
    {
      num: '01 / 06',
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
      num: '02 / 06',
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
      num: '03 / 06',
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
      num: '04 / 06',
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
      num: '05 / 06',
      motif: 'devyatra',
      cat: 'GEOSPATIAL · HERITAGE ATLAS',
      title: 'DevYatra / Templeora',
      desc: 'Interactive geospatial atlas mapping Indian temples across 36 states & UTs with historical context and pilgrimage route planning.',
      pills: ['Next.js 16', 'MapLibre GL', 'TypeScript', 'Tailwind'],
      study: 'work/devyatra/index.html',
      live: 'https://templeora.vercel.app/',
      github: 'https://github.com/gokul1599/DEVYATRA'
    },
    {
      num: '06 / 06',
      motif: 'launchlens',
      cat: 'DEVELOPER TOOLS · WEB QUALITY',
      title: 'LaunchLens',
      desc: 'Open-source website quality intelligence platform scanning performance, accessibility, SEO, broken links, mobile responsiveness, and security configuration.',
      pills: ['Next.js 15', 'Playwright', 'Lighthouse', 'Neon', 'Drizzle'],
      study: 'work/launchlens/index.html',
      live: 'https://launchlens-web.vercel.app/',
      github: 'https://github.com/gokul1599/launchlens'
    }
  ];

  let galleryVisible = true;
  let galleryAutoAngle = 0;
  let scrollAngleTarget = 0;
  let smoothScrollAngle = 0;
  let galleryManualOffset = 0;
  let galleryAngle = 0;
  let galleryVelocity = 0;
  let galleryManualDelta = 0;
  let activeGalleryIdx = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragDistance = 0;

  let hoveredPanelIdx = -1;
  let hoverBoost = 0;
  let cursorTargetX = -120;
  let cursorTargetY = -120;
  let cursorX = -120;
  let cursorY = -120;

  const hoverStates = galleryPanels.map(() => ({
    tx: 0, ty: 0, cx: 0, cy: 0,
    tImgX: 0, tImgY: 0, cImgX: 0, cImgY: 0,
    hz: 0, hs: 1, is: 1.02
  }));

  // --- Three.js Persistent WebGL World ---
  let threeWorld = null;
  const scrollCamState = { z: 9.2, y: 0.15, rotY: 0 };
  const scrollTriggers = [];

  function initThreeWorld() {
    if (typeof window.THREE === 'undefined') return null;
    const THREE = window.THREE;
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: envCanvas,
        alpha: false,
        antialias: width >= 768,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      return null;
    }

    const mobile = width < 768;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(0, scrollCamState.y, scrollCamState.z);

    const disposables = [];

    // 1. FBO Ping-Pong Fluid / Ripple Simulation + UV Displacement & Chromatic Aberration Shader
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
    disposables.push(fboA, fboB);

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
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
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
    const fboQuad = new THREE.Mesh(fboGeo, fboMat);
    fboScene.add(fboQuad);
    disposables.push(fboGeo, fboMat);

    // Load 4 Environment Textures (Hero, Projects, About, Contact) with safe 1x1 dark fallback
    const fallbackData = new Uint8Array([10, 15, 13, 255]);
    const fallbackTex = new THREE.DataTexture(fallbackData, 1, 1, THREE.RGBAFormat);
    fallbackTex.needsUpdate = true;
    disposables.push(fallbackTex);

    const envTextures = [fallbackTex, fallbackTex, fallbackTex, fallbackTex];
    const texAspects = new THREE.Vector4(16 / 9, 16 / 9, 16 / 9, 16 / 9);
    const projTextures = {};
    const projAspects = {};
    Object.keys(PROJECT_WORLD_ASSETS).forEach((key) => {
      projTextures[key] = fallbackTex;
      projAspects[key] = 16 / 9;
    });

    function createSeamlessNoiseTex(size, seed) {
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
      function fbm(u, v, baseFreq, octaves, s) {
        let val = 0, amp = 0.5, freq = baseFreq, norm = 0;
        for (let i = 0; i < octaves; i++) {
          val += amp * pNoise(u, v, freq, s + i * 97);
          norm += amp; freq *= 2; amp *= 0.5;
        }
        return val / norm;
      }
      const data = new Uint8Array(size * size * 4);
      for (let y = 0; y < size; y++) {
        const v = y / size;
        for (let x = 0; x < size; x++) {
          const u = x / size;
          const idx = (y * size + x) * 4;
          const macro = fbm(u, v, 4, 4, seed);
          const ridgeSrc = fbm(u + macro * 0.14, v - macro * 0.14, 7, 4, seed + 409);
          const ridge = 1.0 - Math.abs(ridgeSrc * 2.0 - 1.0);
          const detail = fbm(u, v, 20, 3, seed + 911);
          data[idx] = Math.round(macro * 255);
          data[idx + 1] = Math.round(ridge * 255);
          data[idx + 2] = Math.round(detail * 255);
          data[idx + 3] = 255;
        }
      }
      const nTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
      nTex.wrapS = THREE.RepeatWrapping;
      nTex.wrapT = THREE.RepeatWrapping;
      nTex.minFilter = THREE.LinearFilter;
      nTex.magFilter = THREE.LinearFilter;
      nTex.needsUpdate = true;
      disposables.push(nTex);
      return nTex;
    }

    function createTechReliefTexture() {
      const S = 1024;
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, S, S);

      function drawSoft(fn) {
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#d8d8d8';
        ctx.strokeStyle = '#e8e8e8';
        fn();
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffffff';
        fn();
        ctx.restore();
      }

      function roundRect(x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      }

      // 1. Sculpted AI Robot (top-left)
      drawSoft(() => {
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(190, 92); ctx.lineTo(190, 124); ctx.stroke();
        ctx.beginPath(); ctx.arc(190, 82, 12, 0, Math.PI * 2); ctx.fill();
        roundRect(118, 124, 144, 100, 26); ctx.stroke();
        roundRect(142, 150, 96, 38, 14); ctx.fill();
        roundRect(98, 156, 18, 36, 6); ctx.fill();
        roundRect(264, 156, 18, 36, 6); ctx.fill();
        roundRect(126, 238, 128, 92, 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(126, 258); ctx.lineTo(88, 308); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(254, 258); ctx.lineTo(292, 308); ctx.stroke();
      });

      // 2. Sculpted Computer / Laptop Workstation (top-right)
      drawSoft(() => {
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        roundRect(650, 96, 244, 154, 16); ctx.stroke();
        ctx.fillRect(678, 128, 90, 12);
        ctx.fillRect(678, 154, 150, 10);
        ctx.fillRect(678, 178, 118, 10);
        ctx.fillRect(678, 202, 172, 10);
        ctx.beginPath();
        ctx.moveTo(626, 258);
        ctx.lineTo(918, 258);
        ctx.lineTo(944, 296);
        ctx.lineTo(600, 296);
        ctx.closePath();
        ctx.stroke();
      });

      // 3. Sculpted Terminal & Cloud / Server Stack (top-center)
      drawSoft(() => {
        ctx.lineWidth = 10;
        roundRect(390, 92, 170, 116, 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(390, 126); ctx.lineTo(560, 126); ctx.stroke();
        ctx.font = 'bold 58px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('>_', 475, 168);
        // Server stack bars
        roundRect(402, 248, 146, 34, 8); ctx.stroke();
        roundRect(402, 294, 146, 34, 8); ctx.stroke();
        ctx.beginPath(); ctx.arc(424, 265, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(424, 311, 6, 0, Math.PI * 2); ctx.fill();
      });

      // 4. Sculpted 404 Error & Warning Symbol (center-left)
      drawSoft(() => {
        ctx.font = 'bold 116px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('404', 196, 470);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(368, 422);
        ctx.lineTo(416, 504);
        ctx.lineTo(320, 504);
        ctx.closePath();
        ctx.stroke();
        ctx.fillRect(363, 448, 10, 26);
        ctx.fillRect(363, 482, 10, 10);
      });

      // 5. Sculpted Neural / AI Hub & Code Brackets </> (center-right)
      drawSoft(() => {
        ctx.font = 'bold 104px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('</>', 790, 460);
        ctx.font = 'bold 64px ui-monospace, Menlo, monospace';
        ctx.fillText('{ AI }', 550, 468);
      });

      // 6. Sculpted AI Microchip & Dense PCB Circuit Traces (bottom-right & spanning center)
      drawSoft(() => {
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        roundRect(660, 690, 160, 160, 18); ctx.stroke();
        roundRect(706, 736, 68, 68, 10); ctx.fill();
        for (let i = 0; i < 4; i++) {
          const offset = 688 + i * 34;
          ctx.beginPath(); ctx.moveTo(offset, 690); ctx.lineTo(offset, 650); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(offset, 850); ctx.lineTo(offset, 892); ctx.stroke();
          const yOff = 718 + i * 34;
          ctx.beginPath(); ctx.moveTo(660, yOff); ctx.lineTo(618, yOff); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(820, yOff); ctx.lineTo(862, yOff); ctx.stroke();
        }
        // Long PCB traces filling across edges
        ctx.beginPath();
        ctx.moveTo(618, 752); ctx.lineTo(520, 752); ctx.lineTo(462, 810); ctx.lineTo(360, 810);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(862, 786); ctx.lineTo(940, 786); ctx.lineTo(990, 736);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(74, 620); ctx.lineTo(180, 620); ctx.lineTo(234, 566); ctx.lineTo(340, 566);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(520, 600); ctx.lineTo(630, 600); ctx.lineTo(682, 548);
        ctx.stroke();
      });

      // 7. Second Desktop Monitor & Mini Robot (bottom-left)
      drawSoft(() => {
        ctx.lineWidth = 10;
        roundRect(96, 700, 210, 140, 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(201, 840); ctx.lineTo(201, 876); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(156, 876); ctx.lineTo(246, 876); ctx.stroke();
        ctx.fillRect(126, 732, 92, 12);
        ctx.fillRect(126, 758, 148, 10);
        ctx.fillRect(126, 784, 118, 10);
        // Mini Bot next to monitor
        roundRect(410, 696, 110, 84, 20); ctx.stroke();
        roundRect(430, 720, 70, 28, 10); ctx.fill();
        ctx.beginPath(); ctx.moveTo(465, 670); ctx.lineTo(465, 696); ctx.stroke();
        ctx.beginPath(); ctx.arc(465, 662, 10, 0, Math.PI * 2); ctx.fill();
        roundRect(422, 792, 86, 68, 14); ctx.stroke();
      });

      const rTex = new THREE.CanvasTexture(c);
      rTex.wrapS = THREE.RepeatWrapping;
      rTex.wrapT = THREE.RepeatWrapping;
      rTex.minFilter = THREE.LinearFilter;
      rTex.magFilter = THREE.LinearFilter;
      rTex.needsUpdate = true;
      disposables.push(rTex);
      return rTex;
    }

    const noiseTex = createSeamlessNoiseTex(128, 1337);
    const techReliefTex = createTechReliefTexture();
    let currProjKey = 'aheadguard';
    let nextProjKey = 'aheadguard';
    const projReveal = { progress: 3.2 };

    const bgUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uSpotUv: { value: new THREE.Vector2(0.5, 0.5) },
      uRippleTex: { value: fboB.texture },
      uReliefTex: { value: techReliefTex },
      uTexel: { value: new THREE.Vector2(1 / fboSize, 1 / fboSize) },
      uDispStrength: { value: 0.045 },
      uHoverProgress: { value: 0 },
      uVelocity: { value: 0 },
      uViewportAspect: { value: width / Math.max(1, height) },
      uTexAspects: { value: texAspects },
      uEnvWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
      uTex0: { value: envTextures[0] },
      uTex1: { value: envTextures[1] },
      uTex2: { value: envTextures[2] },
      uTex3: { value: envTextures[3] },
      uProjCurrTex: { value: fallbackTex },
      uProjNextTex: { value: fallbackTex },
      uProjCurrAspect: { value: 16 / 9 },
      uProjNextAspect: { value: 16 / 9 },
      uNoiseTex: { value: noiseTex },
      uProjMaskProgress: { value: 3.2 },
      uProjEdgeHi: { value: new THREE.Color(PROJECT_WORLD_ASSETS.aheadguard.edgeHi) },
      uProjEdgeMid: { value: new THREE.Color(PROJECT_WORLD_ASSETS.aheadguard.edgeMid) },
      uProjEdgeDark: { value: new THREE.Color(PROJECT_WORLD_ASSETS.aheadguard.edgeDark) },
      uColorTop: { value: new THREE.Color(ENV_STATES.hero.top) },
      uColorMid: { value: new THREE.Color(ENV_STATES.hero.mid) },
      uColorBot: { value: new THREE.Color(ENV_STATES.hero.bot) },
      uGlowColor: { value: new THREE.Color(ENV_STATES.hero.glow) },
      uAccentColor: { value: new THREE.Color(ENV_STATES.hero.accent) },
      uGlowIntensity: { value: 0.62 }
    };

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: bgUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uPointer;
        uniform vec2 uSpotUv;
        uniform sampler2D uRippleTex;
        uniform vec2 uTexel;
        uniform float uDispStrength;
        uniform float uHoverProgress;
        uniform float uVelocity;
        uniform float uViewportAspect;
        uniform vec4 uTexAspects;
        uniform vec4 uEnvWeights;
        uniform sampler2D uTex0;
        uniform sampler2D uTex1;
        uniform sampler2D uTex2;
        uniform sampler2D uTex3;
        uniform sampler2D uProjCurrTex;
        uniform sampler2D uProjNextTex;
        uniform float uProjCurrAspect;
        uniform float uProjNextAspect;
        uniform sampler2D uNoiseTex;
        uniform sampler2D uReliefTex;
        uniform float uProjMaskProgress;
        uniform vec3 uProjEdgeHi;
        uniform vec3 uProjEdgeMid;
        uniform vec3 uProjEdgeDark;
        uniform vec3 uColorTop;
        uniform vec3 uColorMid;
        uniform vec3 uColorBot;
        uniform vec3 uGlowColor;
        uniform vec3 uAccentColor;
        uniform float uGlowIntensity;
        varying vec2 vUv;

        vec2 getCoverUv(vec2 uv, float texAspect, float viewAspect) {
          vec2 res = uv;
          if (viewAspect > texAspect) {
            float scale = texAspect / max(0.001, viewAspect);
            res.y = (uv.y - 0.5) * scale + 0.5;
          } else {
            float scale = viewAspect / max(0.001, texAspect);
            res.x = (uv.x - 0.5) * scale + 0.5;
          }
          // Subtle zoomed-in margin so pointer parallax never exposes edges
          res = (res - 0.5) * 0.94 + 0.5;
          return clamp(res, 0.002, 0.998);
        }

        float reliefHeight(vec2 p, float t) {
          vec2 q = vec2(fract(p.x * 0.78 + 0.5), fract(p.y * 0.72 + 0.5 + sin(t * 0.05) * 0.004));
          float h = texture2D(uReliefTex, q).r;
          float grain = texture2D(uNoiseTex, p * 0.65).r * 0.10;
          return clamp(h + grain, 0.0, 1.15);
        }

        float filmGrain(vec2 uv, float t) {
          return fract(sin(dot(uv * 128.0 + t * 0.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        }

        void main() {
          // #E8E8E8 mottled plaster gallery wall
          vec3 plasterBase = vec3(0.910, 0.910, 0.910);
          float plasterTex = texture2D(uNoiseTex, vUv * 2.6).r;
          vec3 col = plasterBase + (plasterTex - 0.5) * 0.034;

          // Scrolling 3D bas-relief heightfield + studio key lighting
          vec2 rUv = (vUv - 0.5) * vec2(uViewportAspect, 1.0)
                   + vec2(uPointer.x * 0.018, -uPointer.y * 0.018 - uScroll * 2.8);
          float eps = 0.008;
          float hC = reliefHeight(rUv, uTime);
          float hR = reliefHeight(rUv + vec2(eps, 0.0), uTime);
          float hL = reliefHeight(rUv - vec2(eps, 0.0), uTime);
          float hU = reliefHeight(rUv + vec2(0.0, eps), uTime);
          float hD = reliefHeight(rUv - vec2(0.0, eps), uTime);
          vec3 norm = normalize(vec3((hL - hR) * 6.5, (hD - hU) * 6.5, 1.0));
          float keyLight = dot(norm, normalize(vec3(-0.55, 0.68, 0.48)));
          float rimLight = smoothstep(0.25, 0.95, hC);

          // Sculpted white/shadow plaster relief
          vec3 reliefCol = plasterBase + (keyLight - 0.35) * 0.19 + rimLight * 0.065;

          // Soft smoke-like FBO brush trail + active cursor spotlight
          vec2 spotDelta = (vUv - uSpotUv) * vec2(uViewportAspect, 1.0);
          float spotDist = length(spotDelta);
          float spotNoise = texture2D(uNoiseTex, vUv * 2.2 + vec2(uTime * 0.03, -uTime * 0.02)).r;
          float spotRadius = mix(0.28, 0.42, uHoverProgress);
          float spotBeam = smoothstep(spotRadius, 0.01, spotDist + (spotNoise - 0.5) * 0.05);
          float trailMask = clamp(texture2D(uRippleTex, vUv).r * 1.45, 0.0, 1.0);
          float revealMask = clamp(max(spotBeam * 0.96, trailMask), 0.0, 1.0);

          // Faint relief at rest (~0.14), vivid high-contrast 3D sculpted relief on hover
          float vis = mix(0.14, 1.0, revealMask);
          vec3 sculpted = plasterBase + (keyLight - 0.35) * 0.44 + rimLight * 0.14;
          col = mix(col, sculpted, vis);

          // Rich, crisp iridescent tech highlights inside the spotlight/trail
          float pastelZone = revealMask * smoothstep(0.08, 0.72, hC);
          vec3 pastelCyan = vec3(0.72, 0.88, 0.95);
          vec3 pastelSage = vec3(0.74, 0.90, 0.82);
          vec3 pastelGold = vec3(0.95, 0.89, 0.72);
          float phase = sin(vUv.x * 9.0 + vUv.y * 7.0 + uTime * 0.6);
          vec3 pastelTint = mix(pastelSage, mix(pastelCyan, pastelGold, 0.5 + 0.5 * cos(vUv.y * 11.0)), 0.5 + 0.5 * phase);
          col = mix(col, pastelTint, pastelZone * 0.68);

          col += filmGrain(vUv, uTime) * 0.008;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const bgQuad = new THREE.Mesh(bgGeo, bgMat);
    bgQuad.frustumCulled = false;
    bgQuad.renderOrder = -10;
    scene.add(bgQuad);
    disposables.push(bgGeo, bgMat);

    // 2. Dynamic 3D Lighting
    const ambientLight = new THREE.AmbientLight(0xf6f3ec, 0.78);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e4, 0.95);
    dirLight.position.set(5, 6, 7);
    scene.add(dirLight);

    const accentLight = new THREE.PointLight(0x4b604f, 0.85, 28);
    accentLight.position.set(3.2, 0.8, 3.6);
    scene.add(accentLight);

    // 3. Multi-Layer Atmospheric Particles (Golden Dust Motes + Distant Stars)
    const isTablet = width >= 768 && width < 1100;
    const dustCount = mobile ? 45 : (isTablet ? 90 : 165);
    const starCount = mobile ? 30 : (isTablet ? 60 : 115);

    function createParticleLayer(count, spreadX, spreadY, zMin, zMax, baseSize, warmBias) {
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spreadX;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
        pos[i * 3 + 2] = zMin + Math.random() * (zMax - zMin);
        seed[i * 3] = Math.random() * 6.283;
        seed[i * 3 + 1] = 0.4 + Math.random() * 0.9;
        seed[i * 3 + 2] = 0.5 + Math.random() * 1.1;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uSize: { value: baseSize * Math.min(window.devicePixelRatio || 1, 1.75) },
          uColor: { value: new THREE.Color(warmBias ? 0xf2d59b : 0xa9cbb4) },
          uOpacity: { value: warmBias ? 0.58 : 0.38 }
        },
        vertexShader: `
          attribute vec3 aSeed;
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uSize;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.35 * aSeed.y + aSeed.x) * 0.38;
            p.x += cos(uTime * 0.25 * aSeed.y + aSeed.x * 1.3) * 0.28;
            p.xy -= uPointer * (0.45 * aSeed.z);
            vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = uSize * aSeed.z * (8.0 / max(1.0, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
            vAlpha = 0.45 + 0.55 * sin(uTime * 0.9 * aSeed.y + aSeed.x * 2.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float glow = smoothstep(0.5, 0.04, d);
            gl_FragColor = vec4(uColor, glow * uOpacity * vAlpha);
          }
        `
      });
      const pts = new THREE.Points(geo, mat);
      pts.visible = false;
      disposables.push(geo, mat);
      return { pts, mat };
    }

    const dustLayer = createParticleLayer(dustCount, 18, 11, -3.5, 2.2, mobile ? 14 : 18, true);
    const starLayer = createParticleLayer(starCount, 24, 14, -9.0, -4.0, mobile ? 9 : 12, false);

    // 3B. Translucent 3D Silk Ribbons (complementing the artwork's golden & sage ribbons)
    const ribbonSpecs = [
      { y: 0.9, z: -2.6, amp: 1.05, freq: 0.42, color: 0xe8cfa0, op: 0.16, radius: 0.055 },
      { y: -0.6, z: -3.2, amp: 0.85, freq: 0.34, color: 0x8eb89c, op: 0.14, radius: 0.045 }
    ];
    const ribbons = ribbonSpecs.map((spec, idx) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const x = (t - 0.5) * 18;
        const y = spec.y + Math.sin(t * Math.PI * 2.2 + idx * 1.4) * spec.amp;
        const z = spec.z + Math.cos(t * Math.PI * 1.6 + idx) * 0.9;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, mobile ? 36 : 64, spec.radius, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.op,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      disposables.push(geo, mat);
      return { mesh, mat, baseOp: spec.op, spec };
    });

    const targetTop = new THREE.Color();
    const targetMid = new THREE.Color();
    const targetBot = new THREE.Color();
    const targetGlow = new THREE.Color();
    const targetAccent = new THREE.Color();
    const targetEnvWeights = new THREE.Vector4(1, 0, 0, 0);

    function computeEnvWeights(outVec) {
      const workEl = document.getElementById('work');
      const aboutEl = document.getElementById('about');
      const contactEl = document.getElementById('contact');
      const y = smoothScrollY + height * 0.45;
      const wStart = workEl ? workEl.offsetTop : height * 0.9;
      const aStart = aboutEl ? aboutEl.offsetTop : wStart + height * 1.8;
      const cStart = contactEl ? contactEl.offsetTop : aStart + height * 1.4;

      const span = Math.max(240, height * 0.55);
      const tWork = clamp((y - (wStart - span * 0.5)) / span, 0, 1);
      const tAbout = clamp((y - (aStart - span * 0.5)) / span, 0, 1);
      const tContact = clamp((y - (cStart - span * 0.5)) / span, 0, 1);

      const w0 = 1 - tWork;
      const w1 = tWork * (1 - tAbout);
      const w2 = tAbout * (1 - tContact);
      const w3 = tContact;
      const sum = Math.max(0.0001, w0 + w1 + w2 + w3);
      outVec.set(w0 / sum, w1 / sum, w2 / sum, w3 / sum);
    }

    return {
      resize(w, h) {
        const isMob = w < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.25 : 1.75));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        bgUniforms.uViewportAspect.value = w / Math.max(1, h);
        fboUniforms.uAspect.value = w / Math.max(1, h);
      },
      render(tSec, activeStateKey, px, py, hoverAmt, uvX, uvY, vel) {
        // Step FBO Ping-Pong Fluid Ripple Simulation
        fboUniforms.uPrevTex.value = fboB.texture;
        fboUniforms.uMouse.value.set(uvX, uvY);
        fboUniforms.uVelocity.value = vel;
        renderer.setRenderTarget(fboA);
        renderer.render(fboScene, fboCamera);
        renderer.setRenderTarget(null);
        const tmp = fboA;
        fboA = fboB;
        fboB = tmp;
        bgUniforms.uRippleTex.value = fboB.texture;

        const st = ENV_STATES[activeStateKey] || ENV_STATES.hero;
        targetTop.set(st.top);
        targetMid.set(st.mid);
        targetBot.set(st.bot);
        targetGlow.set(st.glow);
        targetAccent.set(st.accent);

        computeEnvWeights(targetEnvWeights);
        if (PROJECT_WORLD_ASSETS[activeStateKey] && activeStateKey !== nextProjKey) {
          currProjKey = nextProjKey;
          nextProjKey = activeStateKey;
          bgUniforms.uProjCurrTex.value = projTextures[currProjKey] || fallbackTex;
          bgUniforms.uProjNextTex.value = projTextures[nextProjKey] || fallbackTex;
          bgUniforms.uProjCurrAspect.value = projAspects[currProjKey] || 16 / 9;
          bgUniforms.uProjNextAspect.value = projAspects[nextProjKey] || 16 / 9;
          const pMeta = PROJECT_WORLD_ASSETS[nextProjKey];
          bgUniforms.uProjEdgeHi.value.set(pMeta.edgeHi);
          bgUniforms.uProjEdgeMid.value.set(pMeta.edgeMid);
          bgUniforms.uProjEdgeDark.value.set(pMeta.edgeDark);
          if (typeof window.gsap !== 'undefined' && !reducedMotion.matches) {
            projReveal.progress = 0.25;
            window.gsap.to(projReveal, {
              progress: 3.2,
              duration: 1.15,
              ease: 'power2.inOut',
              overwrite: 'auto'
            });
          } else {
            projReveal.progress = 3.2;
          }
        }

        const blend = 0.08;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
        const scrollNorm = clamp(smoothScrollY / maxScroll, 0, 1);

        bgUniforms.uTime.value = tSec;
        bgUniforms.uScroll.value = scrollNorm;
        bgUniforms.uPointer.value.set(px, py);
        bgUniforms.uSpotUv.x = lerp(bgUniforms.uSpotUv.x, uvX, 0.16);
        bgUniforms.uSpotUv.y = lerp(bgUniforms.uSpotUv.y, uvY, 0.16);
        bgUniforms.uDispStrength.value = hoverUniformState.uDispStrength;
        bgUniforms.uHoverProgress.value = hoverUniformState.uHoverProgress;
        bgUniforms.uVelocity.value = vel;
        bgUniforms.uProjMaskProgress.value = projReveal.progress;
        bgUniforms.uEnvWeights.value.lerp(targetEnvWeights, 0.08);
        bgUniforms.uColorTop.value.lerp(targetTop, blend);
        bgUniforms.uColorMid.value.lerp(targetMid, blend);
        bgUniforms.uColorBot.value.lerp(targetBot, blend);
        bgUniforms.uGlowColor.value.lerp(targetGlow, blend);
        bgUniforms.uAccentColor.value.lerp(targetAccent, blend);
        bgUniforms.uGlowIntensity.value = lerp(bgUniforms.uGlowIntensity.value, 0.62 + hoverAmt * 0.22, 0.08);

        accentLight.color.lerp(targetAccent, blend);
        accentLight.intensity = lerp(accentLight.intensity, 1.05 + hoverAmt * 0.75, 0.08);

        // Particle layers and ribbons hidden to match clean plaster bas-relief aesthetic
        // Smooth camera depth + pointer parallax
        camera.position.z = scrollCamState.z - hoverAmt * 0.45;
        camera.position.y = scrollCamState.y - py * 0.45;
        camera.position.x = px * 0.65;
        camera.lookAt(0, 0, -1.2);

        renderer.render(scene, camera);
      },
      dispose() {
        for (let i = 0; i < disposables.length; i++) {
          if (disposables[i] && typeof disposables[i].dispose === 'function') {
            disposables[i].dispose();
          }
        }
        renderer.dispose();
      }
    };
  }

  threeWorld = initThreeWorld();

  // --- GSAP ScrollTrigger Synchronization ---
  function initScrollTriggers() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6
      }
    });
    tl.to(scrollCamState, { z: 7.4, y: -0.25, rotY: Math.PI * 1.4, ease: 'none' });
    scrollTriggers.push(tl.scrollTrigger);
  }
  initScrollTriggers();

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    if (threeWorld) threeWorld.resize(width, height);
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

    if (best.id === 'work') {
      const blocks = document.querySelectorAll('.ig-project-block[data-project]');
      let bestProj = null;
      let bestProjDist = Infinity;
      for (let i = 0; i < blocks.length; i++) {
        const r = blocks[i].getBoundingClientRect();
        const c = r.top + r.height * 0.5;
        const d = Math.abs(c - viewCenter);
        if (r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15 && d < bestProjDist) {
          bestProjDist = d;
          bestProj = blocks[i].dataset.project;
        }
      }
      if (bestProj && ENV_STATES[bestProj]) return bestProj;
      const activeProj = GALLERY_PROJECTS[activeGalleryIdx];
      return activeProj ? activeProj.motif : 'aheadguard';
    }
    return best.motif;
  }

  function setGalleryActiveUI(idx) {
    if (idx === activeGalleryIdx && galleryTrack?.dataset.activeInit === '1') return;
    activeGalleryIdx = idx;
    if (galleryTrack) galleryTrack.dataset.activeInit = '1';

    const item = GALLERY_PROJECTS[idx];
    if (!item) return;
    if (galleryShell) galleryShell.dataset.activeProject = item.motif;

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
    const stepDeg = 360 / Math.max(1, galleryPanels.length);
    const targetBase = -idx * stepDeg;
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

    let scrollProg = 0;
    if (!staticMode) {
      if (galleryRunway) {
        const r = galleryRunway.getBoundingClientRect();
        const span = Math.max(1, r.height - height);
        scrollProg = clamp(-r.top / span, 0, 1);
      } else {
        scrollProg = clamp(smoothScrollY / Math.max(420, height * 0.9), 0, 1);
      }
      const stepDeg = 360 / Math.max(1, galleryPanels.length);
      scrollAngleTarget = -scrollProg * (360 - stepDeg);
      smoothScrollAngle = galleryVisible ? lerp(smoothScrollAngle, scrollAngleTarget, 0.16) : scrollAngleTarget;
    } else if (staticMode) {
      smoothScrollAngle = 0;
      clearHoverStates();
    }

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
    const stepDeg = 360 / Math.max(1, galleryPanels.length);
    for (let i = 0; i < galleryPanels.length; i++) {
      const base = i * stepDeg;
      const diff = ((((galleryAngle + base) % 360) + 540) % 360) - 180;
      const absDiff = Math.abs(diff);
      if (absDiff < closestAbs) {
        closestAbs = absDiff;
        closestIdx = i;
      }
      const op = absDiff <= 78 ? 1 : clamp(1 - (absDiff - 78) / 92, 0.36, 1);
      const focusZ = staticMode ? 0 : clamp(1 - absDiff / 60, 0, 1) * (mobile ? 18 : 34);
      const panel = galleryPanels[i];
      panel.style.setProperty('--panel-opacity', op.toFixed(3));
      panel.style.setProperty('--panel-pe', absDiff > 105 ? 'none' : 'auto');
      panel.style.setProperty('--panel-focus-z', `${focusZ.toFixed(1)}px`);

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
    const activeMotif = (hoveredDomProject && ENV_STATES[hoveredDomProject]) ? hoveredDomProject : computeActiveChapter();

    Object.keys(motifWeights).forEach((key) => {
      const target = key === activeMotif ? 1 : 0;
      motifWeights[key] = lerp(motifWeights[key], target, 0.08);
    });

    const du = pointerUvX - prevUvX;
    const dv = pointerUvY - prevUvY;
    prevUvX = pointerUvX;
    prevUvY = pointerUvY;
    const instVel = clamp(Math.hypot(du, dv) * 22, 0, 1);
    pointerVel = lerp(pointerVel, instVel, 0.28);

    const anyHover = hoveredPanelIdx >= 0 || Boolean(hoveredDomProject);
    hoverBoost = lerp(hoverBoost, anyHover ? 1 : 0, 0.1);

    if (threeWorld) {
      threeWorld.render(tSec, activeMotif, smoothPointerX, smoothPointerY, hoverBoost, pointerUvX, pointerUvY, pointerVel);
    } else {
      document.documentElement.classList.add('env-no-webgl');
    }

    if (envCursor && envCursorActive && !reducedMotion.matches) {
      envCursorX = lerp(envCursorX, envCursorTargetX, 0.18);
      envCursorY = lerp(envCursorY, envCursorTargetY, 0.18);
      envCursor.style.transform = `translate3d(${envCursorX.toFixed(1)}px, ${envCursorY.toFixed(1)}px, 0)`;
    }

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
    link.addEventListener('click', (e) => {
      e.preventDefault();
      stepGalleryToIndex(idx);
      const heroSec = document.getElementById('hero');
      if (heroSec) heroSec.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  window.gokulGalleryStepTo = stepGalleryToIndex;

  window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY || 0;
    if (reducedMotion.matches || document.documentElement.dataset.mode === 'read') {
      smoothScrollY = targetScrollY;
      renderFrame(0);
    }
  }, { passive: true });

  // DOM-to-WebGL Sync: GSAP uniform tweening on project hover
  function setDomProjectHover(projectKey) {
    hoveredDomProject = projectKey || null;
    if (hoveredDomProject) {
      pointerVel = Math.max(pointerVel, 0.75);
    }
    if (typeof window.gsap !== 'undefined' && !reducedMotion.matches) {
      window.gsap.to(hoverUniformState, {
        uHoverProgress: hoveredDomProject ? 1 : 0,
        uDispStrength: hoveredDomProject ? 0.12 : 0.055,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    } else {
      hoverUniformState.uHoverProgress = hoveredDomProject ? 1 : 0;
      hoverUniformState.uDispStrength = hoveredDomProject ? 0.12 : 0.055;
    }
  }

  document.querySelectorAll('.ig-project-block[data-project]').forEach((block) => {
    const key = block.dataset.project;
    const targets = block.querySelectorAll('.ig-media-tile, .ig-underlined-link');
    targets.forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
        setDomProjectHover(key);
      });
      el.addEventListener('pointerleave', () => {
        if (hoveredDomProject === key) setDomProjectHover(null);
      });
    });
  });

  // Custom Immersive-G Context-Aware Cursor (desktop fine-pointer only)
  let envCursor = null;
  let envCursorDot = null;
  let envCursorX = -100;
  let envCursorY = -100;
  let envCursorTargetX = -100;
  let envCursorTargetY = -100;
  let envCursorActive = false;

  if (finePointer.matches && !reducedMotion.matches) {
    envCursor = document.createElement('div');
    envCursor.className = 'ig-env-cursor';
    envCursor.setAttribute('aria-hidden', 'true');
    envCursorDot = document.createElement('span');
    envCursorDot.className = 'ig-env-cursor-label';
    envCursor.appendChild(envCursorDot);
    document.body.appendChild(envCursor);
  }

  function updateEnvCursorState(target) {
    if (!envCursor) return;
    const projEl = target && target.closest ? target.closest('.ig-media-tile, .orbital-card') : null;
    const linkEl = target && target.closest ? target.closest('a, button, [role="button"], input, .ig-underlined-link') : null;
    envCursor.classList.toggle('is-project', Boolean(projEl));
    envCursor.classList.toggle('is-link', !projEl && Boolean(linkEl));
    if (envCursorDot) envCursorDot.textContent = projEl ? 'VIEW' : '';
  }

  window.addEventListener('pointermove', (e) => {
    if (reducedMotion.matches) return;
    pointerUvX = clamp(e.clientX / Math.max(1, width), 0, 1);
    pointerUvY = clamp(1 - e.clientY / Math.max(1, height), 0, 1);
    if (envCursor && e.pointerType === 'mouse') {
      envCursorTargetX = e.clientX;
      envCursorTargetY = e.clientY;
      if (!envCursorActive) {
        envCursorActive = true;
        envCursorX = e.clientX;
        envCursorY = e.clientY;
        envCursor.classList.add('is-visible');
      }
      updateEnvCursorState(e.target);
    }
    if (window.innerWidth < 960) return;
    pointerX = e.clientX / Math.max(1, width) - 0.5;
    pointerY = e.clientY / Math.max(1, height) - 0.5;
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    if (envCursor) {
      envCursorActive = false;
      envCursor.classList.remove('is-visible', 'is-link', 'is-project');
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  envCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
  });
  envCanvas.addEventListener('webglcontextrestored', () => kick());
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
    scrollTriggers.forEach((st) => st && st.kill && st.kill());
    if (threeWorld) threeWorld.dispose();
  }, { once: true });

  resize();
  kick();
})();
