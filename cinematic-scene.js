/* Crystalline installation: lazy Three.js, demand rendering, interactive spatial engine. */
(function () {
  'use strict';

  window.createCrystalInstallation = function (canvas) {
    const host = canvas.parentElement;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const cleanups = [];
    const params = { transmission: .88, roughness: .08, ior: 1.55 };

    let renderScene, disposeScene, frame = 0, visible = false, loading = false, failed = false;
    let disposed = false, time = 0, last = 0, tint = '';
    let currentSpatialMode = 'harmonic'; // 'harmonic' | 'core' | 'neural' | 'orbit'
    let applySpatialMode = null;
    let doResetView = null;
    let applyThemePalette = null;

    const publicApi = {
      update(values) { Object.assign(params, values); },
      highlight(layer) { tint = layer; },
      setMode(mode) {
        if (!['harmonic', 'core', 'neural', 'orbit'].includes(mode)) return;
        currentSpatialMode = mode;
        if (applySpatialMode) applySpatialMode(mode);
      },
      getMode() { return currentSpatialMode; },
      setTheme(theme) {
        if (applyThemePalette) applyThemePalette(theme);
      },
      resetView() {
        if (doResetView) doResetView();
      }
    };
    window.gokulArtifactInstallation = publicApi;

    const listen = (target, type, fn, options) => {
      target.addEventListener(type, fn, options);
      cleanups.push(() => target.removeEventListener(type, fn, options));
    };

    const readMode = () => document.documentElement.dataset.mode === 'read';

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function tick(now) {
      frame = 0;
      if (!visible || document.hidden || motion.matches || readMode() || disposed) return;
      time += last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      if (renderScene) renderScene(time, params, tint);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      stop();
      host.classList.toggle('scene-calm', motion.matches || readMode());
      host.dataset.renderState = failed ? 'fallback' : motion.matches || readMode() ? 'calm' : !visible || document.hidden ? 'paused' : renderScene ? 'running' : 'loading';
      if (!visible || document.hidden || motion.matches || readMode() || failed || disposed) return;
      if (renderScene) frame = requestAnimationFrame(tick);
      else load();
    }

    async function load() {
      if (loading) return;
      loading = true;
      try {
        if (!window.THREE) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'vendor/three.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }
        if (disposed) return;
        build();
        host.classList.add('scene-ready');
        sync();
      } catch (err) {
        console.warn('Three.js scene load fallback:', err);
        failed = true;
        host.classList.add('scene-fallback');
        host.dataset.renderState = 'fallback';
        if (disposeScene) disposeScene();
      }
    }

    function build() {
      const T = window.THREE;
      const compact = host.clientWidth < 560;
      const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.75));
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(38, 1, .1, 80);
      let baseCameraZ = 13.8;
      camera.position.set(0, 3.1, baseCameraZ);
      camera.lookAt(0, -.1, 0);

      const objects = new T.Group();
      scene.add(objects);

      const installation = new T.Group();
      objects.add(installation);
      installation.position.y = .55;

      // Outer Crystalline Polyhedron (Glass Cube with Double Edges)
      const cube = new T.Group();
      installation.add(cube);
      cube.rotation.set(.12, Math.PI / 4, 0);

      const glass = new T.MeshPhysicalMaterial({
        color: 0x9edb42,
        metalness: .12,
        roughness: .08,
        transmission: .88,
        ior: 1.55,
        transparent: true,
        opacity: .38,
        depthWrite: false,
        side: T.DoubleSide
      });
      const cubeGeometry = new T.BoxGeometry(3.25, 3.25, 3.25);
      const glassMesh = new T.Mesh(cubeGeometry, glass);
      cube.add(glassMesh);

      const edgeMat = new T.LineBasicMaterial({ color: 0xd9f99d, transparent: true, opacity: .72 });
      const outerEdges = new T.LineSegments(new T.EdgesGeometry(cubeGeometry), edgeMat);
      cube.add(outerEdges);

      const innerEdge = new T.LineSegments(
        new T.EdgesGeometry(new T.BoxGeometry(3.13, 3.13, 3.13)),
        new T.LineBasicMaterial({ color: 0x65a30d, transparent: true, opacity: .25 })
      );
      cube.add(innerEdge);

      // Quantum Core (Icosahedron with Emissive Pulse)
      const coreMat = new T.MeshStandardMaterial({
        color: 0x4d7c0f,
        emissive: 0x84cc16,
        emissiveIntensity: .75,
        metalness: .15,
        roughness: .23,
        flatShading: true
      });
      const core = new T.Mesh(new T.IcosahedronGeometry(.66, 1), coreMat);
      installation.add(core);

      // Sacred Inner Lattice (Wireframe Icosahedron)
      const latticeMat = new T.LineBasicMaterial({
        color: 0xa3e635,
        transparent: true,
        opacity: .34,
        blending: T.AdditiveBlending
      });
      const lattice = new T.LineSegments(
        new T.WireframeGeometry(new T.IcosahedronGeometry(1.24, 1)),
        latticeMat
      );
      installation.add(lattice);

      // Atmospheric Radial Glow Sprite
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = glowCanvas.height = 128;
      const ctx = glowCanvas.getContext('2d');
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, 'rgba(190,242,100,.85)');
      gradient.addColorStop(.18, 'rgba(163,230,53,.35)');
      gradient.addColorStop(.55, 'rgba(101,163,13,.08)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);

      const glowTexture = new T.CanvasTexture(glowCanvas);
      const glowMat = new T.SpriteMaterial({
        map: glowTexture,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
      const glow = new T.Sprite(glowMat);
      glow.scale.set(3.2, 3.2, 1);
      installation.add(glow);

      // Gyroscopic Orbital Rings & Satellites (3 Axes)
      const orbital = [];
      const orbitalGroup = new T.Group();
      installation.add(orbitalGroup);

      for (let i = 0; i < 3; i++) {
        const group = new T.Group();
        group.rotation.set(.65 + i * .65, .25 + i * .45, .2 + i * .55);
        orbitalGroup.add(group);
        const radius = 2.7 + i * .3;
        const ring = new T.Mesh(
          new T.TorusGeometry(radius, .007, 4, compact ? 90 : 160),
          new T.MeshBasicMaterial({
            color: i === 1 ? 0xffffff : 0x84cc16,
            transparent: true,
            opacity: i === 1 ? .55 : .3
          })
        );
        group.add(ring);

        const satellite = new T.Mesh(
          new T.SphereGeometry(i === 0 ? .09 : .055, 12, 8),
          new T.MeshStandardMaterial({
            color: 0xecfccb,
            emissive: 0xa3e635,
            emissiveIntensity: .7,
            metalness: .7,
            roughness: .15
          })
        );
        group.add(satellite);
        orbital.push({ group, ring, satellite, radius, phase: i * 2.2, baseSpeed: .07 + i * .015 });
      }

      // Pedestal & Reflective Stage Base
      const pedestalMat = new T.MeshStandardMaterial({ color: 0x05080c, metalness: .85, roughness: .25 });
      const pedestal = new T.Mesh(new T.CylinderGeometry(3.1, 3.15, .35, compact ? 64 : 100), pedestalMat);
      pedestal.position.y = -2.5;
      objects.add(pedestal);

      const top = new T.Mesh(
        new T.CylinderGeometry(2.93, 2.93, .035, compact ? 64 : 100),
        new T.MeshStandardMaterial({ color: 0x030507, metalness: .85, roughness: .22 })
      );
      top.position.y = -2.3;
      objects.add(top);

      for (const radius of [2.97, 1.65, .65]) {
        const ring = new T.Mesh(
          new T.TorusGeometry(radius, radius > 2 ? .015 : .006, 6, 100),
          new T.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: radius > 2 ? .9 : .45 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -2.275;
        objects.add(ring);
      }

      const floorGlow = new T.Sprite(
        new T.SpriteMaterial({ map: glowTexture, transparent: true, opacity: .38, depthWrite: false, blending: T.AdditiveBlending })
      );
      floorGlow.scale.set(8, 1.4, 1);
      floorGlow.position.set(0, -2.7, 0);
      objects.add(floorGlow);

      const beam = new T.Mesh(
        new T.CylinderGeometry(.018, .04, 7.5, 8, 1, true),
        new T.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: .13, depthWrite: false, blending: T.AdditiveBlending })
      );
      beam.position.y = 1.2;
      objects.add(beam);

      // Neural Point Cloud (Particle Swarm with Fibonacci Distribution)
      const particleCount = compact ? 80 : 220;
      const positions = new Float32Array(particleCount * 3);
      const originalPositions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount; i++) {
        // Golden ratio spherical spiral
        const phi = Math.acos(1 - 2 * (i + 0.5) / particleCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const radius = 1.8 + (i % 19) / 8.5;

        const px = Math.cos(theta) * Math.sin(phi) * radius;
        const py = Math.cos(phi) * radius * 0.95;
        const pz = Math.sin(theta) * Math.sin(phi) * radius * 0.75;

        positions[i * 3] = px;
        positions[i * 3 + 1] = py;
        positions[i * 3 + 2] = pz;

        originalPositions[i * 3] = px;
        originalPositions[i * 3 + 1] = py;
        originalPositions[i * 3 + 2] = pz;
      }

      const particleGeo = new T.BufferGeometry();
      particleGeo.setAttribute('position', new T.BufferAttribute(positions, 3));
      const particleMat = new T.PointsMaterial({
        color: 0xbef264,
        size: compact ? .028 : .022,
        transparent: true,
        opacity: .6,
        blending: T.AdditiveBlending,
        depthWrite: false
      });
      const particles = new T.Points(particleGeo, particleMat);
      objects.add(particles);

      // Lighting Architecture
      scene.add(new T.AmbientLight(0x1a2e12, .8));
      const key = new T.DirectionalLight(0xffffff, 2.5);
      key.position.set(3, 6, 5);
      scene.add(key);

      const rim = new T.PointLight(0xa3e635, 3, 20);
      rim.position.set(-3, 2, 3);
      scene.add(rim);

      const innerLight = new T.PointLight(0xbef264, 2.2, 8);
      installation.add(innerLight);

      // Pointer & Drag Physics System
      let pointerX = 0, pointerY = 0;
      let x = 0, y = 0;
      let isDragging = false;
      let startPointerX = 0, startPointerY = 0;
      let dragRotationY = 0, dragRotationX = 0;
      let velRotY = 0, velRotX = 0;
      let lastDragX = 0, lastDragY = 0;

      // Pointer down / drag start
      listen(host, 'pointerdown', (e) => {
        isDragging = true;
        startPointerX = e.clientX;
        startPointerY = e.clientY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        velRotY = 0;
        velRotX = 0;
        host.classList.add('is-dragging');
        if (host.setPointerCapture) {
          try { host.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      // Pointer move
      listen(host, 'pointermove', (e) => {
        const r = host.getBoundingClientRect();
        pointerX = (e.clientX - r.left) / r.width - .5;
        pointerY = (e.clientY - r.top) / r.height - .5;

        if (isDragging) {
          const deltaX = e.clientX - lastDragX;
          const deltaY = e.clientY - lastDragY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;

          velRotY = deltaX * 0.007;
          velRotX = deltaY * 0.005;

          dragRotationY += velRotY;
          dragRotationX += velRotX;
        }
      }, { passive: true });

      // Pointer up / end drag
      const endDrag = (e) => {
        if (!isDragging) return;
        isDragging = false;
        host.classList.remove('is-dragging');
        if (e && e.pointerId && host.hasPointerCapture && host.hasPointerCapture(e.pointerId)) {
          try { host.releasePointerCapture(e.pointerId); } catch (_) {}
        }
      };

      listen(host, 'pointerup', endDrag);
      listen(host, 'pointercancel', endDrag);
      listen(window, 'pointerup', endDrag);
      listen(window, 'pointercancel', endDrag);
      listen(host, 'pointerleave', () => {
        if (!isDragging) {
          pointerX = pointerY = 0;
        }
      });

      // Resize handling
      function resize() {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        baseCameraZ = camera.aspect < .85 ? 16 : 13.8;
        camera.position.z = baseCameraZ;
        camera.updateProjectionMatrix();
        if (!frame && renderScene && visible && !document.hidden && !motion.matches && !readMode()) {
          renderScene(time, params, tint);
        }
      }

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      // Mode Transition State Targets
      let modeTargetZ = 0;
      let modeTargetCoreScale = 1;
      let modeTargetSwarmRadius = 1;
      let modeOrbitalSpeedMult = 1;
      let currentZOffset = 0;
      let currentCoreScale = 1;
      let currentSwarmRadius = 1;
      let currentOrbitalSpeedMult = 1;

      function applyModeTransitions() {
        switch (currentSpatialMode) {
          case 'core':
            modeTargetZ = -2.2; // Move camera closer
            modeTargetCoreScale = 1.35;
            modeTargetSwarmRadius = 0.85;
            modeOrbitalSpeedMult = 0.6;
            break;
          case 'neural':
            modeTargetZ = 0.5;
            modeTargetCoreScale = 0.9;
            modeTargetSwarmRadius = 1.65; // Expand swarm outward
            modeOrbitalSpeedMult = 1.2;
            break;
          case 'orbit':
            modeTargetZ = 0.2;
            modeTargetCoreScale = 1.0;
            modeTargetSwarmRadius = 1.1;
            modeOrbitalSpeedMult = 2.4; // Accelerate orbitals
            break;
          case 'harmonic':
          default:
            modeTargetZ = 0;
            modeTargetCoreScale = 1.0;
            modeTargetSwarmRadius = 1.0;
            modeOrbitalSpeedMult = 1.0;
            break;
        }
      }

      // Main Render Loop
      renderScene = (elapsed, values, highlight) => {
        // Damping and drag physics
        if (!isDragging) {
          velRotY *= 0.94;
          velRotX *= 0.94;
          dragRotationY += velRotY;
          dragRotationX += velRotX;
        }

        x += (pointerX - x) * .04;
        y += (pointerY - y) * .04;

        // Smooth mode transitions
        currentZOffset += (modeTargetZ - currentZOffset) * 0.05;
        currentCoreScale += (modeTargetCoreScale - currentCoreScale) * 0.05;
        currentSwarmRadius += (modeTargetSwarmRadius - currentSwarmRadius) * 0.05;
        currentOrbitalSpeedMult += (modeOrbitalSpeedMult - currentOrbitalSpeedMult) * 0.05;

        const hero = document.getElementById('hero');
        const progress = hero ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight)) : 0;

        camera.position.z = baseCameraZ + progress * 1.2 + currentZOffset;

        // Apply interactive drag rotation + natural resting breathing
        const naturalBreathY = Math.sin(elapsed * .12) * .13;
        const naturalBreathX = Math.cos(elapsed * .16) * .06;

        cube.rotation.y = Math.PI / 4 + naturalBreathY + x * .15 + progress * .35 + dragRotationY;
        cube.rotation.x = .04 + naturalBreathX + y * .1 + progress * .12 + dragRotationX;

        installation.position.y = .55 + Math.sin(elapsed * .65) * .065 - progress * .3;

        // Core dynamics
        core.scale.setScalar(currentCoreScale * (1 + Math.sin(elapsed * 2.5) * 0.04));
        core.rotation.set(elapsed * .08, elapsed * .13 + dragRotationY * 0.5, elapsed * .04);
        lattice.rotation.y = -elapsed * .035 + dragRotationY * 0.3;

        const isCoreMode = currentSpatialMode === 'core';
        const isNeuralMode = currentSpatialMode === 'neural';

        coreMat.emissiveIntensity = isCoreMode ? 1.6 + Math.sin(elapsed * 4) * .3 :
          (highlight === 'ai' || highlight === 'tools' ? 1.3 : .7 + Math.sin(elapsed) * .1);

        glow.material.opacity = isCoreMode ? .95 : (.7 + Math.sin(elapsed) * .08);

        // Orbital ring satellites
        for (const orbit of orbital) {
          const a = elapsed * (orbit.baseSpeed * currentOrbitalSpeedMult) + orbit.phase;
          orbit.satellite.position.set(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0);
          orbit.ring.rotation.z = elapsed * 0.02 * currentOrbitalSpeedMult;
        }

        // Neural particle swarm wave dynamics
        const posAttr = particleGeo.attributes.position;
        const posArr = posAttr.array;
        const waveTime = elapsed * (isNeuralMode ? 3.0 : 1.2);

        for (let i = 0; i < particleCount; i++) {
          const ox = originalPositions[i * 3];
          const oy = originalPositions[i * 3 + 1];
          const oz = originalPositions[i * 3 + 2];

          const wave = Math.sin(waveTime + i * 0.25) * 0.08;
          const rMult = currentSwarmRadius + wave;

          posArr[i * 3] = ox * rMult;
          posArr[i * 3 + 1] = oy * rMult;
          posArr[i * 3 + 2] = oz * rMult;
        }
        posAttr.needsUpdate = true;

        particles.rotation.y = elapsed * .014 + dragRotationY * 0.2;
        objects.rotation.y = x * .07;
        objects.rotation.x = y * .025;

        glass.transmission = values.transmission;
        glass.roughness = values.roughness;
        glass.ior = values.ior;

        renderer.render(scene, camera);
      };

      disposeScene = () => {
        resizeObserver.disconnect();
        scene.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            for (const mat of [].concat(object.material)) mat.dispose();
          }
        });
        glowTexture.dispose();
        renderer.dispose();
      };

      listen(canvas, 'webglcontextlost', (e) => {
        e.preventDefault();
        failed = true;
        stop();
        host.classList.add('scene-fallback');
        host.dataset.renderState = 'fallback';
      });

      listen(canvas, 'webglcontextrestored', () => {
        failed = false;
        host.classList.remove('scene-fallback');
        build();
        sync();
      });

      // Wire Mode Chips Click Handlers
      const modeChips = document.querySelectorAll('.mode-chip');
      modeChips.forEach((chip) => {
        listen(chip, 'click', (e) => {
          e.stopPropagation();
          const targetMode = chip.dataset.spatialMode;
          setSpatialMode(targetMode);
          if (window.GokulAudio && window.GokulAudio.play) {
            window.GokulAudio.play('mode');
          }
        });
      });

      function setSpatialMode(mode) {
        if (!['harmonic', 'core', 'neural', 'orbit'].includes(mode)) return;
        currentSpatialMode = mode;
        applyModeTransitions();

        // Update active chip state
        modeChips.forEach((chip) => {
          const isActive = chip.dataset.spatialMode === mode;
          chip.classList.toggle('active', isActive);
          chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        // Trigger request render if paused
        if (!frame && visible && !document.hidden && !motion.matches && !readMode()) {
          frame = requestAnimationFrame(tick);
        }
      }

      function resetView() {
        dragRotationX = 0;
        dragRotationY = 0;
        velRotX = 0;
        velRotY = 0;
        setSpatialMode('harmonic');
      }

      applySpatialMode = (mode) => setSpatialMode(mode);
      doResetView = () => resetView();
      applyThemePalette = (theme) => {
        const isDark = theme === 'dark';
        glass.color.setHex(isDark ? 0x9edb42 : 0xf0732d);
        edgeMat.color.setHex(isDark ? 0xd9f99d : 0x111111);
        edgeMat.opacity = isDark ? 0.72 : 0.45;
        coreMat.color.setHex(isDark ? 0x4d7c0f : 0xc2410c);
        coreMat.emissive.setHex(isDark ? 0x84cc16 : 0xf0732d);
        latticeMat.color.setHex(isDark ? 0xa3e635 : 0xf0732d);
        beam.material.color.setHex(isDark ? 0xa3e635 : 0xf0732d);
        pedestalMat.color.setHex(isDark ? 0x05080c : 0x1c1917);
        orbital.forEach((o, i) => {
          o.ring.material.color.setHex(i === 1 ? (isDark ? 0xffffff : 0x111111) : (isDark ? 0x84cc16 : 0xf0732d));
          o.satellite.material.emissive.setHex(isDark ? 0xa3e635 : 0xf0732d);
        });
        if (!frame && visible && !document.hidden && !motion.matches && !readMode()) {
          frame = requestAnimationFrame(tick);
        }
      };

      const initialTheme = document.body.classList.contains('theme-dark') ? 'dark' : 'editorial';
      applyThemePalette(initialTheme);

      if (currentSpatialMode !== 'harmonic') {
        applyModeTransitions();
      }

      resize();
      renderScene(0, params, tint);
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      sync();
    }, { rootMargin: '120px' });
    observer.observe(host);

    const modeObserver = new MutationObserver(sync);
    modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

    listen(document, 'visibilitychange', sync);
    listen(motion, 'change', sync);

    listen(window, 'pagehide', (e) => {
      stop();
      if (!e.persisted) {
        disposed = true;
        observer.disconnect();
        modeObserver.disconnect();
        cleanups.forEach((fn) => fn());
        if (disposeScene) disposeScene();
      }
    });

    listen(window, 'pageshow', sync);

    return publicApi;
  };
})();
