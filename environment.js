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
    { id: 'work', label: '01 · SELECTED WORK', motif: 'aheadguard' },
    { id: 'about', label: '02 · ABOUT THE BUILDER', motif: 'about' },
    { id: 'learn', label: '03 · BUILD → LEARN → REPEAT', motif: 'learn' },
    { id: 'ai-assistant', label: '03 · AI PORTFOLIO ASSISTANT', motif: 'learn' },
    { id: 'studio-architecture', label: '03 · STUDIO ARCHITECTURE', motif: 'learn' },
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

  const PROJECT_WORLD_ASSETS = {
    aheadguard: {
      edgeHi: '#B6E6F2', edgeMid: '#2C6A82', edgeDark: '#050D1A'
    },
    valtora: {
      edgeHi: '#EAE0C8', edgeMid: '#6F588C', edgeDark: '#100A1B'
    },
    lifehub: {
      edgeHi: '#E5E8DE', edgeMid: '#4F7361', edgeDark: '#08140F'
    },
    teluguva: {
      edgeHi: '#EAD9BC', edgeMid: '#7D5738', edgeDark: '#150E0A'
    },
    devyatra: {
      edgeHi: '#D8E7F5', edgeMid: '#42597A', edgeDark: '#070C17'
    },
    launchlens: {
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
  let dragLastY = 0;
  let dragDistance = 0;

  let hoveredPanelIdx = -1;
  let manualNavLockUntil = 0;
  let hasMousePointer = false;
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
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return null;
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
      const W = width < 768 ? 1024 : (width < 1100 ? 1536 : 2048);
      const H = width < 768 ? 2048 : (width < 1100 ? 3072 : 4096);
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      ctx.scale(W / 2048, H / 4096);

      function drawSoft(fn, blurLarge, blurTight) {
        const b1 = blurLarge || 16;
        const b2 = blurTight || 5;
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = b1;
        ctx.fillStyle = '#d4d4d4';
        ctx.strokeStyle = '#e0e0e0';
        fn();
        ctx.shadowBlur = b2;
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

      function drawAt(cx, cy, rotDeg, scale, fn) {
        ctx.save();
        ctx.translate(cx, cy);
        if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);
        if (scale && scale !== 1) ctx.scale(scale, scale);
        fn();
        ctx.restore();
      }

      // BAND 1 (y = 80..920) — HERO & TOP
      // [NEW LARGE] 1. Robotic Mechanical Hand (reaching toward digital node)
      drawAt(280, 410, -14, 1.12, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          roundRect(-56, 110, 112, 64, 14); ctx.stroke();
          ctx.fillRect(-34, 126, 16, 36);
          ctx.fillRect(18, 126, 16, 36);
          roundRect(-72, -10, 144, 116, 24); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 48, 22, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 48, 9, 0, Math.PI * 2); ctx.fill();
          const fx = [-54, -18, 18, 54];
          const fh = [115, 134, 122, 96];
          for (let i = 0; i < 4; i++) {
            const x = fx[i], h = fh[i];
            roundRect(x - 12, -14 - h, 24, h, 10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x - 11, -14 - h * 0.36); ctx.lineTo(x + 11, -14 - h * 0.36); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x - 11, -14 - h * 0.70); ctx.lineTo(x + 11, -14 - h * 0.70); ctx.stroke();
            ctx.beginPath(); ctx.arc(x, -14 - h * 0.36, 5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x, -14 - h * 0.70, 5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.save();
          ctx.translate(-74, 52);
          ctx.rotate(-0.65);
          roundRect(-12, -88, 24, 88, 10); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -44, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.beginPath(); ctx.arc(-6, -186, 16, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(-6, -186, 30, 0, Math.PI * 2); ctx.stroke();
        });
      });

      // [EXISTING] Terminal >_
      drawAt(970, 185, 0, 1.05, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          roundRect(-105, -68, 210, 136, 16); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-105, -30); ctx.lineTo(105, -30); ctx.stroke();
          ctx.beginPath(); ctx.arc(-78, -49, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(-58, -49, 5, 0, Math.PI * 2); ctx.fill();
          ctx.font = 'bold 64px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('>_', 0, 20);
        });
      });

      // [EXISTING] AI Robot
      drawAt(1650, 310, 6, 1.1, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(0, -142); ctx.lineTo(0, -108); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -152, 12, 0, Math.PI * 2); ctx.fill();
          roundRect(-78, -108, 156, 108, 28); ctx.stroke();
          roundRect(-52, -80, 104, 42, 14); ctx.fill();
          roundRect(-100, -74, 18, 40, 6); ctx.fill();
          roundRect(82, -74, 18, 40, 6); ctx.fill();
          roundRect(-68, 14, 136, 100, 22); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-68, 36); ctx.lineTo(-108, 92); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(68, 36); ctx.lineTo(108, 92); ctx.stroke();
        });
      });

      // [EXISTING] Server Stack
      drawAt(640, 740, 0, 1.05, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          for (let i = 0; i < 3; i++) {
            const y = -72 + i * 52;
            roundRect(-96, y, 192, 40, 9); ctx.stroke();
            ctx.beginPath(); ctx.arc(-68, y + 20, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-38, y + 15, 104, 10);
          }
        });
      });

      // [NEW SMALL] 9. Cloud Computing
      drawAt(1340, 690, 0, 1.0, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-72, 26);
          ctx.bezierCurveTo(-110, 26, -116, -24, -76, -34);
          ctx.bezierCurveTo(-72, -78, -14, -92, 14, -62);
          ctx.bezierCurveTo(46, -82, 92, -56, 86, -20);
          ctx.bezierCurveTo(116, -14, 114, 26, 78, 26);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-26, 10); ctx.lineTo(-26, -36); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-42, -20); ctx.lineTo(-26, -36); ctx.lineTo(-10, -20); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(26, -36); ctx.lineTo(26, 10); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(26, 10); ctx.lineTo(42, -6); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, 58); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 68, 10, 0, Math.PI * 2); ctx.fill();
        });
      });

      // BAND 2 (y = 950..1850) — 3D GALLERY & UPPER WORK
      // [EXISTING] Laptop / Workstation
      drawAt(310, 1210, -5, 1.08, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          roundRect(-124, -88, 248, 152, 16); ctx.stroke();
          ctx.fillRect(-94, -56, 90, 12);
          ctx.fillRect(-94, -30, 150, 10);
          ctx.fillRect(-94, -6, 118, 10);
          ctx.fillRect(-94, 18, 172, 10);
          ctx.beginPath();
          ctx.moveTo(-148, 74);
          ctx.lineTo(148, 74);
          ctx.lineTo(172, 112);
          ctx.lineTo(-172, 112);
          ctx.closePath();
          ctx.stroke();
        });
      });

      // [NEW LARGE] 2. Artificial Intelligence Brain
      drawAt(1620, 1230, 4, 1.15, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(0, -138);
          ctx.bezierCurveTo(-96, -142, -158, -76, -152, -4);
          ctx.bezierCurveTo(-150, 56, -104, 104, -44, 110);
          ctx.bezierCurveTo(-18, 112, -8, 134, 0, 134);
          ctx.bezierCurveTo(8, 134, 18, 112, 44, 110);
          ctx.bezierCurveTo(104, 104, 150, 56, 152, -4);
          ctx.bezierCurveTo(158, -76, 96, -142, 0, -138);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -124); ctx.lineTo(0, 116); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-110, -40); ctx.quadraticCurveTo(-56, -68, -22, -26); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(110, -40); ctx.quadraticCurveTo(56, -68, 22, -26); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-114, 30); ctx.quadraticCurveTo(-60, 4, -24, 42); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(114, 30); ctx.quadraticCurveTo(60, 4, 24, 42); ctx.stroke();
          const pts = [[-76, -68], [-44, -12], [-84, 44], [76, -68], [44, -12], [84, 44], [0, -52], [0, 26]];
          const edges = [[0, 1], [1, 2], [0, 6], [6, 3], [3, 4], [4, 5], [1, 7], [4, 7], [6, 7]];
          ctx.lineWidth = 5;
          for (const [a, b] of edges) {
            ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
          }
          for (const [nx, ny] of pts) {
            ctx.beginPath(); ctx.arc(nx, ny, 10, 0, Math.PI * 2); ctx.fill();
          }
        });
      });

      // [NEW MEDIUM] 5. Browser Window
      drawAt(960, 1460, 0, 1.05, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          roundRect(-150, -104, 300, 208, 16); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-150, -64); ctx.lineTo(150, -64); ctx.stroke();
          roundRect(-130, -94, 76, 22, 6); ctx.fill();
          roundRect(-44, -94, 76, 22, 6); ctx.stroke();
          roundRect(-126, -50, 252, 24, 10); ctx.stroke();
          roundRect(-126, -10, 74, 96, 8); ctx.stroke();
          roundRect(-36, -10, 162, 44, 8); ctx.fill();
          roundRect(-36, 46, 76, 40, 8); ctx.stroke();
          roundRect(52, 46, 74, 40, 8); ctx.stroke();
        });
      });

      // [NEW SMALL] 8. Software Bug
      drawAt(480, 1640, 20, 0.95, () => {
        drawSoft(() => {
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.ellipse(0, 14, 46, 58, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -52, 24, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, 70); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-12, -72); ctx.quadraticCurveTo(-30, -102, -48, -100); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(12, -72); ctx.quadraticCurveTo(30, -102, 48, -100); ctx.stroke();
          for (let i = -1; i <= 1; i++) {
            const ly = 12 + i * 26;
            ctx.beginPath(); ctx.moveTo(-44, ly); ctx.lineTo(-76, ly - 10); ctx.lineTo(-90, ly + 10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(44, ly); ctx.lineTo(76, ly - 10); ctx.lineTo(90, ly + 10); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(82, -62, 16, 0, Math.PI * 2); ctx.stroke();
          ctx.fillRect(79, -71, 6, 12);
          ctx.fillRect(79, -55, 6, 5);
        });
      });

      // [EXISTING] 404 Error & Warning Triangle
      drawAt(1520, 1730, -4, 1.05, () => {
        drawSoft(() => {
          ctx.font = 'bold 116px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('404', -40, 0);
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(132, -48);
          ctx.lineTo(182, 36);
          ctx.lineTo(82, 36);
          ctx.closePath();
          ctx.stroke();
          ctx.fillRect(127, -22, 10, 26);
          ctx.fillRect(127, 14, 10, 10);
        });
      });

      // BAND 3 (y = 1850..2750) — MID WORK & ARCHITECTURE
      // [NEW LARGE] 10. GPU Processor
      drawAt(350, 2190, 7, 1.15, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          roundRect(-130, -130, 260, 260, 22); ctx.stroke();
          roundRect(-84, -84, 168, 168, 14); ctx.stroke();
          roundRect(-62, -62, 54, 54, 8); ctx.fill();
          roundRect(8, -62, 54, 54, 8); ctx.fill();
          roundRect(-62, 8, 54, 54, 8); ctx.fill();
          roundRect(8, 8, 54, 54, 8); ctx.fill();
          for (let i = -3; i <= 3; i++) {
            const p = i * 32;
            ctx.beginPath(); ctx.moveTo(p, -130); ctx.lineTo(p, -162); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(p, 130); ctx.lineTo(p, 162); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-130, p); ctx.lineTo(-162, p); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(130, p); ctx.lineTo(162, p); ctx.stroke();
          }
        });
      });

      // [EXISTING] Programming Symbols </>
      drawAt(1010, 2030, 0, 1.08, () => {
        drawSoft(() => {
          ctx.font = 'bold 114px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('</>', 0, 0);
        });
      });

      // [NEW MEDIUM] 7. Cybersecurity Shield
      drawAt(1650, 2110, -5, 1.08, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(0, -132);
          ctx.lineTo(116, -90);
          ctx.bezierCurveTo(118, 22, 68, 96, 0, 138);
          ctx.bezierCurveTo(-68, 96, -118, 22, -116, -90);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, -24, 30, Math.PI, 0);
          ctx.stroke();
          roundRect(-42, -20, 84, 68, 12); ctx.fill();
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-88, -60); ctx.lineTo(-42, -60); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(42, -60); ctx.lineTo(88, -60); ctx.stroke();
        });
      });

      // [NEW MEDIUM] 4. Database Cylinder
      drawAt(1320, 2500, 0, 1.08, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.beginPath(); ctx.ellipse(0, -86, 102, 32, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-102, -86); ctx.lineTo(-102, 86); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(102, -86); ctx.lineTo(102, 86); ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const y = -28 + i * 57;
            ctx.beginPath(); ctx.ellipse(0, y, 102, 32, 0, 0, Math.PI); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(64, -14, 7, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(64, 42, 7, 0, Math.PI * 2); ctx.fill();
        });
      });

      // [EXISTING] AI Symbol { AI }
      drawAt(740, 2580, 0, 1.05, () => {
        drawSoft(() => {
          ctx.font = 'bold 84px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('{ AI }', 0, 0);
        });
      });

      // [NEW SMALL] 11. Git Branching Visualization
      drawAt(280, 2670, 0, 1.05, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-40, -110); ctx.lineTo(-40, 110); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-40, -70);
          ctx.bezierCurveTo(28, -70, 38, -28, 38, 0);
          ctx.bezierCurveTo(38, 34, 24, 68, -40, 68);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(38, -16);
          ctx.quadraticCurveTo(86, -16, 86, 26);
          ctx.stroke();
          const commits = [[-40, -104], [-40, -70], [-40, 68], [-40, 106], [38, -16], [38, 22], [86, 26]];
          for (const [cx, cy] of commits) {
            ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
          }
        });
      });

      // BAND 4 (y = 2750..3550) — ABOUT, JOURNEY & SKILLS
      // [NEW MEDIUM] 6. Smartphone
      drawAt(350, 3060, -9, 1.08, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          roundRect(-78, -142, 156, 284, 26); ctx.stroke();
          roundRect(-26, -124, 52, 10, 5); ctx.fill();
          roundRect(-34, 122, 68, 8, 4); ctx.fill();
          roundRect(-54, -96, 108, 66, 12); ctx.fill();
          for (let r = 0; r < 2; r++) {
            for (let col = 0; col < 3; col++) {
              roundRect(-52 + col * 38, -10 + r * 38, 28, 28, 7); ctx.stroke();
            }
          }
          roundRect(-54, 74, 108, 32, 8); ctx.stroke();
        });
      });

      // [NEW LARGE] 3. Industrial Robotic Arm
      drawAt(1600, 3060, -4, 1.15, () => {
        drawSoft(() => {
          ctx.lineWidth = 11;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          roundRect(-92, 118, 184, 46, 12); ctx.stroke();
          roundRect(-56, 76, 112, 42, 10); ctx.fill();
          ctx.beginPath(); ctx.moveTo(0, 76); ctx.lineTo(-84, -36); ctx.stroke();
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(28, 76); ctx.lineTo(-42, -16); ctx.stroke();
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.moveTo(-84, -36); ctx.lineTo(44, -124); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 76, 18, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(-84, -36, 20, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(44, -124, 15, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(44, -124); ctx.lineTo(86, -152); ctx.lineTo(116, -138); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(44, -124); ctx.lineTo(82, -96); ctx.lineTo(116, -108); ctx.stroke();
        });
      });

      // [EXISTING] Microchip & PCB Circuit Traces
      drawAt(980, 3260, 0, 1.08, () => {
        drawSoft(() => {
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          roundRect(-78, -78, 156, 156, 18); ctx.stroke();
          roundRect(-34, -34, 68, 68, 10); ctx.fill();
          for (let i = 0; i < 4; i++) {
            const o = -51 + i * 34;
            ctx.beginPath(); ctx.moveTo(o, -78); ctx.lineTo(o, -116); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(o, 78); ctx.lineTo(o, 116); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-78, o); ctx.lineTo(-116, o); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(78, o); ctx.lineTo(116, o); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(-116, -17); ctx.lineTo(-220, -17); ctx.lineTo(-276, 39); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(116, 17); ctx.lineTo(220, 17); ctx.lineTo(276, -39); ctx.stroke();
        });
      });

      // [EXISTING] Desktop Monitor
      drawAt(480, 3520, 4, 1.0, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          roundRect(-114, -76, 228, 148, 14); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(0, 108); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-48, 108); ctx.lineTo(48, 108); ctx.stroke();
          ctx.fillRect(-82, -44, 92, 12);
          ctx.fillRect(-82, -18, 148, 10);
          ctx.fillRect(-82, 8, 118, 10);
        });
      });

      // BAND 5 (y = 3550..4050) — CONTACT & CLOSING
      // [NEW MEDIUM] 12. VR Headset
      drawAt(1260, 3760, -6, 1.12, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.arc(0, 10, 126, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-112, -32);
          ctx.quadraticCurveTo(0, -52, 112, -32);
          ctx.quadraticCurveTo(126, 22, 108, 66);
          ctx.lineTo(34, 66);
          ctx.quadraticCurveTo(0, 38, -34, 66);
          ctx.lineTo(-108, 66);
          ctx.quadraticCurveTo(-126, 22, -112, -32);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath(); ctx.arc(-48, 14, 28, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(48, 14, 28, 0, Math.PI * 2); ctx.fill();
          roundRect(-130, -10, 18, 48, 6); ctx.fill();
          roundRect(112, -10, 18, 48, 6); ctx.fill();
        });
      });

      // [EXISTING] Mini Robot
      drawAt(350, 3850, 0, 1.0, () => {
        drawSoft(() => {
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(0, -48); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -84, 10, 0, Math.PI * 2); ctx.fill();
          roundRect(-56, -48, 112, 84, 20); ctx.stroke();
          roundRect(-36, -24, 72, 28, 10); ctx.fill();
          roundRect(-44, 48, 88, 68, 14); ctx.stroke();
        });
      });

      const rTex = new THREE.CanvasTexture(c);
      rTex.wrapS = THREE.ClampToEdgeWrapping;
      rTex.wrapT = THREE.ClampToEdgeWrapping;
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

        float sampleMural(vec2 uv) {
          float h = texture2D(uReliefTex, clamp(uv, 0.002, 0.998)).r;
          float grain = texture2D(uNoiseTex, uv * vec2(3.2, 6.4)).r * 0.06;
          return clamp(h + grain, 0.0, 1.15);
        }

        float filmGrain(vec2 uv, float t) {
          return fract(sin(dot(uv * 128.0 + t * 0.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        }

        void main() {
          // #E8E8E8 monochrome architectural plaster wall
          vec3 plasterBase = vec3(0.910, 0.910, 0.910);
          float plasterTex = texture2D(uNoiseTex, vUv * 2.6).r;
          vec3 col = plasterBase + (plasterTex - 0.5) * 0.028;

          // Non-repeating clamped UV mapping across the tall 2048x4096 museum mural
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

          // Soft smoke-like FBO brush trail + active cursor spotlight (exact match to case-study-bg.js)
          vec2 spotDelta = (vUv - uSpotUv) * vec2(uViewportAspect, 1.0);
          float spotDist = length(spotDelta);
          float spotNoise = texture2D(uNoiseTex, vUv * 2.2 + vec2(uTime * 0.03, -uTime * 0.02)).r;
          float spotBeam = smoothstep(0.32, 0.01, spotDist + (spotNoise - 0.5) * 0.05);
          float trailMask = clamp(texture2D(uRippleTex, vUv).r * 1.45, 0.0, 1.0);
          float revealMask = clamp(max(spotBeam * 0.96, trailMask), 0.0, 1.0);

          float vis = mix(0.20, 1.0, revealMask);
          vec3 sculpted = plasterBase * ao + (keyLight - 0.32) * 0.36 + rimLight * 0.13;
          sculpted = mix(sculpted, vec3(0.176, 0.353, 0.278), rimLight * 0.045);
          col = mix(col, sculpted, vis);

          col += filmGrain(vUv, uTime) * 0.007;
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
        bgUniforms.uSpotUv.value.set(uvX, uvY);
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
      const nearFooter =
        smoothScrollY + window.innerHeight >= document.documentElement.scrollHeight - 420;
      const showPill =
        smoothScrollY > 240 &&
        best.motif !== 'contact' &&
        best.id !== 'studio-architecture' &&
        !nearFooter &&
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
    clearHoverStates();
    manualNavLockUntil = performance.now() + 80;
    const stepDeg = 360 / Math.max(1, galleryPanels.length);
    const targetBase = -idx * stepDeg;
    const currentTotal = galleryAutoAngle + smoothScrollAngle + galleryManualOffset;
    const currentMod = ((currentTotal % 360) + 360) % 360;
    const targetMod = ((targetBase % 360) + 360) % 360;
    let diff = targetMod - currentMod;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    galleryManualOffset += diff;
    galleryManualDelta = 0;
    applyGalleryFrame(0, false);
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
    const pausedByHover = hoveredPanelIdx >= 0;
    if (!staticMode) {
      if (galleryRunway) {
        const r = galleryRunway.getBoundingClientRect();
        const span = Math.max(1, r.height - height);
        scrollProg = clamp(-r.top / span, 0, 1);
      } else {
        scrollProg = clamp(smoothScrollY / Math.max(420, height * 0.9), 0, 1);
      }
      if (!pausedByHover) {
        const stepDeg = 360 / Math.max(1, galleryPanels.length);
        scrollAngleTarget = -scrollProg * (360 - stepDeg);
        smoothScrollAngle = galleryVisible ? lerp(smoothScrollAngle, scrollAngleTarget, 0.16) : scrollAngleTarget;
      }
    } else if (staticMode) {
      smoothScrollAngle = 0;
      clearHoverStates();
    }

    // Auto-rotation disabled: gallery rotates strictly on scroll/wheel, drag, arrows, or selector click

    if (Math.abs(galleryManualDelta) > 0.05) {
      const deltaBlend = staticMode ? 1 : 1 - Math.pow(1 - 0.14, clamp(dtSec * 60, 1, 8));
      const step = galleryManualDelta * deltaBlend;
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

    if (!staticMode && !galleryVisible && galleryManualDelta === 0 && Math.abs(galleryVelocity) <= 0.01) {
      return;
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
      const op = absDiff <= 72 ? 1 : clamp(1 - (absDiff - 72) / 108, 0.22, 1);
      const focusZ = staticMode ? 0 : clamp(1 - absDiff / 60, 0, 1) * (mobile ? 18 : 34);
      const spiralStepY = document.body.classList.contains('projects-standalone-page')
        ? (mobile ? 34 : 66)
        : (mobile ? 26 : 46);
      const spiralY = staticMode ? 0 : (diff / 60) * spiralStepY;
      const spiralScale = staticMode ? 1 : clamp(1.06 - (absDiff / 180) * 0.28, 0.78, 1.06);
      const spiralTilt = staticMode ? 0 : clamp(-diff * 0.04, -6, 6);
      const panel = galleryPanels[i];
      panel.style.setProperty('--panel-opacity', op.toFixed(3));
      panel.style.setProperty('--panel-pe', absDiff > 105 ? 'none' : 'auto');
      panel.style.setProperty('--panel-focus-z', `${focusZ.toFixed(1)}px`);
      panel.style.setProperty('--panel-spiral-y', `${spiralY.toFixed(1)}px`);
      panel.style.setProperty('--panel-spiral-scale', spiralScale.toFixed(4));
      panel.style.setProperty('--panel-spiral-tilt', `${spiralTilt.toFixed(2)}deg`);

      const st = hoverStates[i];
      const pointerOk = finePointer.matches || hasMousePointer;
      const isHov = !staticMode && pointerOk && hoveredPanelIdx === i;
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

    if (galleryCursor && !staticMode && (finePointer.matches || hasMousePointer) && hoveredPanelIdx >= 0) {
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
    pointerVel = pointerVel * 0.85 + Math.min(1.0, Math.hypot(du, dv) * 28) * 0.35;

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

    if (heroStage) {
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
      dragLastY = e.clientY;
      dragDistance = 0;
      galleryVelocity = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      const isStandalone = document.body.classList.contains('projects-standalone-page');
      const deg = (isStandalone ? (dx - dy * 0.65) : dx) * 0.24;
      galleryManualOffset += deg;
      galleryVelocity = deg * 0.7;
    }, { passive: true });
    const onWheelRotate = (e) => {
      if (reducedMotion.matches || document.documentElement.dataset.mode === 'read') return;
      const isStandalone = document.body.classList.contains('projects-standalone-page');
      if (!isStandalone && !galleryViewport.contains(e.target)) return;
      if (isStandalone) e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 0.5) return;
      manualNavLockUntil = performance.now() + 250;
      clearHoverStates();
      galleryManualDelta -= clamp(delta, -240, 240) * 0.28;
    };
    if (document.body.classList.contains('projects-standalone-page')) {
      window.addEventListener('wheel', onWheelRotate, { passive: false });
    } else {
      galleryViewport.addEventListener('wheel', onWheelRotate, { passive: true });
    }
    window.addEventListener('pointerup', () => {
      dragging = false;
    }, { passive: true });
    window.addEventListener('pointercancel', () => {
      dragging = false;
    }, { passive: true });
    window.addEventListener('blur', () => {
      dragging = false;
    });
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
        if (performance.now() < manualNavLockUntil) return;
        hasMousePointer = true;
        hoveredPanelIdx = i;
        if (galleryShell) galleryShell.classList.add('has-hover');
        for (let k = 0; k < galleryPanels.length; k++) galleryPanels[k].classList.toggle('is-hovered', k === i);
        cursorTargetX = e.clientX;
        cursorTargetY = e.clientY;
        cursorX = e.clientX;
        cursorY = e.clientY;
        if (galleryCursor && (finePointer.matches || hasMousePointer)) galleryCursor.classList.add('is-visible');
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

  // Immersive Garden Line-by-Line Project Index Interaction
  const igRowsWrap = document.getElementById('ig-list-rows');
  const igRows = Array.from(document.querySelectorAll('.ig-list-row[data-project]'));
  const igPrevLink = document.getElementById('ig-preview-link');
  const igPrevImg = document.getElementById('ig-preview-img');
  const igPrevSpecs = document.getElementById('ig-preview-specs');
  const igPrevDesc = document.getElementById('ig-preview-desc');
  const igPrevStudy = document.getElementById('ig-preview-study');
  const igPrevLive = document.getElementById('ig-preview-live');
  const igPrevRepo = document.getElementById('ig-preview-repo');

  function activateListProject(row) {
    if (!row) return;
    igRows.forEach((r) => r.classList.toggle('is-active', r === row));
    const { img, alt, specs, desc, study, live, repo } = row.dataset;
    if (igPrevImg && img) {
      igPrevImg.src = img;
      igPrevImg.alt = alt || '';
    }
    if (igPrevLink && study) {
      igPrevLink.href = study;
      igPrevLink.setAttribute('aria-label', `Explore ${alt || 'project'} case study`);
    }
    if (igPrevSpecs && specs) igPrevSpecs.textContent = specs;
    if (igPrevDesc && desc) igPrevDesc.textContent = desc;
    if (igPrevStudy && study) igPrevStudy.href = study;
    if (igPrevLive && live) igPrevLive.href = live;
    if (igPrevRepo && repo) igPrevRepo.href = repo;
  }

  if (igRowsWrap && igRows.length) {
    igRows.forEach((row) => {
      const key = row.dataset.project;
      row.addEventListener('pointerenter', () => {
        igRowsWrap.classList.add('has-hover');
        activateListProject(row);
        if (!reducedMotion.matches) setDomProjectHover(key);
      });
      row.addEventListener('focusin', () => {
        activateListProject(row);
      });
    });
    igRowsWrap.addEventListener('pointerleave', () => {
      igRowsWrap.classList.remove('has-hover');
      setDomProjectHover(null);
    });
  }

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

  function hideEnvCursor() {
    if (envCursor) {
      envCursorActive = false;
      envCursor.classList.remove('is-visible', 'is-link', 'is-project');
    }
    if (galleryCursor) {
      galleryCursor.classList.remove('is-visible');
    }
  }

  function updateEnvCursorState(target) {
    if (!envCursor) return;
    const inGalleryPanel = target && target.closest ? target.closest('.gallery-3d-panel, .gallery-panel') : null;
    if (inGalleryPanel) {
      envCursor.classList.remove('is-visible', 'is-link', 'is-project');
      return;
    }
    if (envCursorActive) envCursor.classList.add('is-visible');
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
    document.documentElement.style.setProperty('--env-mx', `${(pointerUvX * 100).toFixed(1)}%`);
    document.documentElement.style.setProperty('--env-my', `${((1 - pointerUvY) * 100).toFixed(1)}%`);
    if (envCursor && e.pointerType !== 'touch') {
      envCursorTargetX = e.clientX;
      envCursorTargetY = e.clientY;
      if (!envCursorActive || !rafId) {
        envCursorActive = true;
        envCursorX = e.clientX;
        envCursorY = e.clientY;
        envCursor.style.transform = `translate3d(${envCursorX.toFixed(1)}px, ${envCursorY.toFixed(1)}px, 0)`;
      }
      updateEnvCursorState(e.target);
    }
    pointerX = e.clientX / Math.max(1, width) - 0.5;
    pointerY = e.clientY / Math.max(1, height) - 0.5;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (!envCursor || !envCursorActive || envCursorTargetX < 0) return;
    const hit = document.elementFromPoint(envCursorTargetX, envCursorTargetY);
    if (hit) updateEnvCursorState(hit);
  }, { passive: true });

  document.addEventListener('pointerleave', hideEnvCursor);
  window.addEventListener('pointercancel', hideEnvCursor, { passive: true });
  window.addEventListener('blur', hideEnvCursor);

  window.addEventListener('resize', resize, { passive: true });
  envCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
  });
  envCanvas.addEventListener('webglcontextrestored', () => kick());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hideEnvCursor();
    else kick();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { hideEnvCursor(); renderFrame(0); }
    else kick();
  });

  const modeObserver = new MutationObserver(() => {
    if (document.documentElement.dataset.mode === 'read') { hideEnvCursor(); renderFrame(0); }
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
