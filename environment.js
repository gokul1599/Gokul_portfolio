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

    const texLoader = new THREE.TextureLoader();
    const envTextures = [fallbackTex, fallbackTex, fallbackTex, fallbackTex];
    const texAspects = new THREE.Vector4(16 / 9, 16 / 9, 16 / 9, 16 / 9);
    const texLoaded = [false, false, false, false];

    BG_IMAGE_URLS.forEach((url, idx) => {
      texLoader.load(
        url,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
          else if ('sRGBEncoding' in THREE) tex.encoding = THREE.sRGBEncoding;
          tex.needsUpdate = true;
          envTextures[idx] = tex;
          texLoaded[idx] = true;
          if (tex.image && tex.image.width && tex.image.height) {
            const asp = tex.image.width / Math.max(1, tex.image.height);
            if (idx === 0) texAspects.x = asp;
            else if (idx === 1) texAspects.y = asp;
            else if (idx === 2) texAspects.z = asp;
            else texAspects.w = asp;
          }
          bgUniforms[`uTex${idx}`].value = tex;
          disposables.push(tex);
        },
        undefined,
        () => {}
      );
    });

    // Load 5 Project-Specific World Textures + Seamless Noise Texture for Organic Reveal
    const projTextures = {};
    const projAspects = {};
    Object.keys(PROJECT_WORLD_ASSETS).forEach((key) => {
      projTextures[key] = fallbackTex;
      projAspects[key] = 16 / 9;
      texLoader.load(
        PROJECT_WORLD_ASSETS[key].url,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
          else if ('sRGBEncoding' in THREE) tex.encoding = THREE.sRGBEncoding;
          tex.needsUpdate = true;
          projTextures[key] = tex;
          if (tex.image && tex.image.width && tex.image.height) {
            projAspects[key] = tex.image.width / Math.max(1, tex.image.height);
          }
          if (currProjKey === key) {
            bgUniforms.uProjCurrTex.value = tex;
            bgUniforms.uProjCurrAspect.value = projAspects[key];
          }
          if (nextProjKey === key) {
            bgUniforms.uProjNextTex.value = tex;
            bgUniforms.uProjNextAspect.value = projAspects[key];
          }
          disposables.push(tex);
        },
        undefined,
        () => {}
      );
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

    const noiseTex = createSeamlessNoiseTex(128, 1337);
    let currProjKey = 'aheadguard';
    let nextProjKey = 'aheadguard';
    const projReveal = { progress: 3.2 };

    const bgUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uRippleTex: { value: fboB.texture },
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

        vec3 sampleSoft(sampler2D tex, vec2 uv, float r) {
          vec3 c = texture2D(tex, uv).rgb * 0.50;
          c += texture2D(tex, clamp(uv + vec2( r,  r), 0.002, 0.998)).rgb * 0.25;
          c += texture2D(tex, clamp(uv + vec2(-r, -r), 0.002, 0.998)).rgb * 0.25;
          return c;
        }

        vec3 sampleWorld(vec2 uv, vec2 pointerParallax, float t, float rippleAmt) {
          // Gentle water reflection ripple in lower ~28% of frame
          float waterMask = smoothstep(0.32, 0.03, uv.y);
          vec2 waterWave = vec2(
            sin(uv.y * 62.0 - t * 1.35 + uv.x * 9.0) * 0.0028,
            cos(uv.x * 38.0 + t * 0.95) * 0.0014
          ) * waterMask;

          // Subtle ribbon breathing drift in upper/mid atmosphere
          float skyMask = smoothstep(0.22, 0.78, uv.y);
          vec2 ribbonDrift = vec2(
            sin(uv.y * 5.0 + t * 0.24) * 0.0032,
            cos(uv.x * 4.0 - t * 0.18) * 0.0022
          ) * skyMask;

          vec2 pUv = uv + pointerParallax * mix(0.012, 0.026, skyMask) + waterWave + ribbonDrift;
          float blurR = 0.0045 * (1.0 - clamp(rippleAmt * 0.65, 0.0, 0.65));

          vec3 img = vec3(0.0);
          if (uEnvWeights.x > 0.002) {
            img += sampleSoft(uTex0, getCoverUv(pUv, uTexAspects.x, uViewportAspect), blurR) * uEnvWeights.x;
          }
          if (uEnvWeights.z > 0.002) {
            img += sampleSoft(uTex2, getCoverUv(pUv, uTexAspects.z, uViewportAspect), blurR) * uEnvWeights.z;
          }
          if (uEnvWeights.w > 0.002) {
            img += sampleSoft(uTex3, getCoverUv(pUv, uTexAspects.w, uViewportAspect), blurR) * uEnvWeights.w;
          }
          if (uEnvWeights.y > 0.002) {
            vec3 pNext = sampleSoft(uProjNextTex, getCoverUv(pUv, uProjNextAspect, uViewportAspect), blurR);
            vec3 cProj = pNext;
            if (uProjMaskProgress < 3.15) {
              vec3 pCurr = sampleSoft(uProjCurrTex, getCoverUv(pUv, uProjCurrAspect, uViewportAspect), blurR);
              float nt = t * 0.055;
              vec2 nCentered = uv - 0.5;
              float cR1 = cos(0.32 + nt * 0.15), sR1 = sin(0.32 + nt * 0.15);
              vec2 rotA = mat2(cR1, -sR1, sR1, cR1) * (nCentered * 1.35 * vec2(uViewportAspect * 0.65, 0.65)) + 0.5;
              float cR2 = cos(-0.48 - nt * 0.12), sR2 = sin(-0.48 - nt * 0.12);
              vec2 rotB = mat2(cR2, -sR2, sR2, cR2) * (nCentered * 2.25 * vec2(uViewportAspect * 0.65, 0.65)) + 0.5;
              vec2 nWarp = vec2(sin(uv.y * 5.2 + nt * 1.4), cos(uv.x * 4.8 - nt * 1.2)) * 0.045;
              float nMacro = texture2D(uNoiseTex, rotA + nWarp).r;
              float nRidge = texture2D(uNoiseTex, rotB - nWarp * 1.35).g;
              float nDetail = texture2D(uNoiseTex, uv * 3.4 - nt * 0.08).b;
              float maskNoise = clamp(mix(nMacro, nRidge, 0.45) + (nDetail - 0.5) * 0.10, 0.0, 1.0);

              float cornerDist = length((uv - vec2(1.0)) * vec2(uViewportAspect, 1.0));
              float effectiveRadius = max(0.0, uProjMaskProgress - 0.35);
              float score = effectiveRadius - cornerDist + (maskNoise * 0.34 - 0.36);
              float fullLock = smoothstep(2.92, 3.16, uProjMaskProgress);
              float nextMask = clamp(max(smoothstep(-0.015, 0.02, score), fullLock), 0.0, 1.0);
              float edgeActivity = smoothstep(0.35, 0.37, uProjMaskProgress) * (1.0 - fullLock);

              cProj = mix(pCurr, pNext, nextMask);
              float bandBorder = (smoothstep(-0.088, -0.056, score) - smoothstep(-0.056, -0.024, score)) * edgeActivity;
              float band1 = (smoothstep(-0.056, -0.024, score) - smoothstep(-0.024, 0.004, score)) * edgeActivity;
              float band2 = (smoothstep(-0.024, 0.004, score) - smoothstep(0.004, 0.034, score)) * edgeActivity;
              float band3 = (smoothstep(0.004, 0.034, score) - smoothstep(0.034, 0.072, score)) * edgeActivity;
              cProj = mix(cProj, uProjEdgeDark, bandBorder * 0.62);
              cProj = mix(cProj, uProjEdgeHi, band1 * 0.85);
              cProj = mix(cProj, uProjEdgeMid, band2 * 0.80);
              cProj = mix(cProj, uProjEdgeDark, band3 * 0.72);
            }
            img += cProj * uEnvWeights.y;
          }

          // Subtle luminous ribbon & water shimmer modulation
          float luma = dot(img, vec3(0.299, 0.587, 0.114));
          float ribbonPulse = 0.92 + 0.14 * sin(t * 0.65 + uv.x * 5.2 - uv.y * 3.1);
          img += img * smoothstep(0.34, 0.78, luma) * (0.14 * ribbonPulse + uHoverProgress * 0.10);

          // Subtle water highlight shimmer
          float shimmer = smoothstep(0.55, 0.95, sin(uv.x * 45.0 + t * 1.4) * cos(uv.y * 70.0 - t * 1.1));
          img += uGlowColor * shimmer * waterMask * 0.045;

          return img;
        }

        float filmGrain(vec2 uv, float t) {
          return fract(sin(dot(uv * 128.0 + t * 0.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        }

        void main() {
          float hC = texture2D(uRippleTex, vUv).r;
          float hR = texture2D(uRippleTex, vUv + vec2(uTexel.x * 4.0, 0.0)).r;
          float hL = texture2D(uRippleTex, vUv - vec2(uTexel.x * 4.0, 0.0)).r;
          float hU = texture2D(uRippleTex, vUv + vec2(0.0, uTexel.y * 4.0)).r;
          float hD = texture2D(uRippleTex, vUv - vec2(0.0, uTexel.y * 4.0)).r;
          vec2 grad = vec2(hR - hL, hU - hD);

          vec2 pointerShift = vec2(-uPointer.x, uPointer.y);
          float warp = (uDispStrength * 1.85) * (1.0 + uHoverProgress * 0.9);
          vec2 baseUv = vUv - grad * warp;
          float chroma = (0.045 + uVelocity * 0.08 + uHoverProgress * 0.06);

          vec3 col = sampleWorld(baseUv, pointerShift, uTime, hC);
          if (length(grad) > 0.002) {
            col.r = sampleWorld(baseUv + grad * chroma, pointerShift, uTime, hC).r;
            col.b = sampleWorld(baseUv - grad * chroma, pointerShift, uTime, hC).b;
          }

          // Atmospheric volumetric pointer glow & mist separation
          vec2 glowCenter = vec2(0.5 + uPointer.x * 0.24, 0.54 - uPointer.y * 0.18);
          float glow = smoothstep(0.75, 0.0, distance(vUv, glowCenter)) * (0.09 + uHoverProgress * 0.07);
          col += uGlowColor * glow;

          // Ripple crest highlight
          float rim = clamp(length(grad) * 4.5, 0.0, 1.0);
          col = mix(col, uAccentColor, rim * 0.18);
          col = mix(col, uGlowColor, hC * 0.14);

          // Dark editorial color grade & vignette to guarantee crisp foreground ivory readability
          vec3 gradeBase = mix(uColorBot, uColorTop, smoothstep(0.0, 1.0, vUv.y));
          float vignette = smoothstep(0.20, 1.12, distance(vUv, vec2(0.5, 0.48)));
          float bottomBand = smoothstep(0.34, 0.0, vUv.y) * 0.26;
          col = mix(col, gradeBase, 0.34 + vignette * 0.30 + bottomBand);
          col *= (1.0 - vignette * 0.20);
          col += filmGrain(vUv, uTime) * 0.015;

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
      scene.add(pts);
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
      scene.add(mesh);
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

        // Update 2-layer atmospheric particles
        dustLayer.mat.uniforms.uTime.value = tSec;
        dustLayer.mat.uniforms.uPointer.value.set(px, py);
        dustLayer.mat.uniforms.uColor.value.lerp(targetGlow, blend);
        dustLayer.pts.rotation.y = tSec * 0.018 + scrollCamState.rotY * 0.22;

        starLayer.mat.uniforms.uTime.value = tSec * 0.65;
        starLayer.mat.uniforms.uPointer.value.set(px * 0.35, py * 0.35);
        starLayer.pts.rotation.y = -tSec * 0.008 + scrollCamState.rotY * 0.12;

        // Animate 3D translucent silk ribbons
        for (let i = 0; i < ribbons.length; i++) {
          const r = ribbons[i];
          r.mesh.position.y = Math.sin(tSec * r.spec.freq + i * 1.2) * 0.22 - py * 0.25;
          r.mesh.rotation.z = Math.sin(tSec * 0.24 + i) * 0.035 + px * 0.06;
          r.mat.opacity = r.baseOp * (1 + hoverAmt * 0.35);
        }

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
