/**
 * GOKUL LABS — ART-DIRECTED 3D CASE STUDY ENVIRONMENTS
 * Six distinct, procedural Three.js architectural scenes sharing the homepage's
 * #E8E8E8 light-neutral studio identity, with real materials, studio shadows,
 * asymmetric framing, and calm scroll depth.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     PROCEDURAL MICRO-TEXTURES (no external assets, deterministic)
     ------------------------------------------------------------------------ */
  function makeGrainTexture(THREE, opts) {
    const o = opts || {};
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    let seed = o.seed || 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const base = o.base !== undefined ? o.base : 210;
    const amp = o.amp !== undefined ? o.amp : 28;
    const streakX = o.streakX || 1;
    for (let y = 0; y < size; y++) {
      const rowBias = streakX > 1 ? (rand() - 0.5) * amp * 0.65 : 0;
      for (let x = 0; x < size; x++) {
        const n = (rand() - 0.5) * amp + rowBias;
        const v = Math.max(0, Math.min(255, Math.round(base + n)));
        const idx = (y * size + x) * 4;
        d[idx] = v;
        d[idx + 1] = v - 1;
        d[idx + 2] = v - 3;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(o.repeatX || 2, o.repeatY || 2);
    tex.needsUpdate = true;
    return tex;
  }

  function makeTeluguTabletTexture(THREE, glyph, subtitle) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Warm palm-leaf / handmade paper base
    ctx.fillStyle = '#EFE3CE';
    ctx.fillRect(0, 0, 512, 512);

    // Horizontal manuscript ruling lines
    ctx.strokeStyle = 'rgba(168, 80, 58, 0.24)';
    ctx.lineWidth = 2;
    for (let y = 48; y < 480; y += 54) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(484, y);
      ctx.stroke();
    }

    // Outer terracotta border
    ctx.strokeStyle = 'rgba(150, 68, 48, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 472);

    // Authentic Telugu glyph
    ctx.fillStyle = '#241B17';
    ctx.font = '600 240px "Noto Sans Telugu", "Gautami", "Nirmala UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 256, 246);

    if (subtitle) {
      ctx.fillStyle = '#964430';
      ctx.font = '500 20px "DM Mono", monospace';
      ctx.fillText(subtitle, 256, 444);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeScaleTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#CFD6DC';
    ctx.fillRect(0, 0, 256, 1024);

    ctx.strokeStyle = '#334155';
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 18px "DM Mono", monospace';
    for (let y = 24; y < 1000; y += 16) {
      const major = (y - 24) % 80 === 0;
      ctx.lineWidth = major ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(major ? 78 : 42, y);
      ctx.stroke();
      if (major) {
        ctx.fillText(String(Math.round((y - 24) / 8)).padStart(2, '0'), 90, y + 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /* ------------------------------------------------------------------------
     SCENE BUILDERS (6 UNIQUE ARCHITECTURAL 3D ENVIRONMENTS)
     ------------------------------------------------------------------------ */

  // A. AHEADGUARD AI — Digital Trust & Security (Layered Translucent Glass + Graphite Gateway)
  function buildAheadGuardScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const stoneTex = makeGrainTexture(THREE, { seed: 101, base: 185, amp: 18 });
    disposables.push(stoneTex);

    const graphiteMat = new THREE.MeshStandardMaterial({
      color: '#889297',
      roughness: 0.65,
      metalness: 0.22,
      map: stoneTex
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: '#D4D7D6',
      roughness: 0.85,
      metalness: 0.04,
      map: stoneTex
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#B8E3DC',
      transparent: true,
      opacity: 0.42,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      side: THREE.DoubleSide
    });
    const tealEdgeMat = new THREE.MeshStandardMaterial({
      color: '#0D665F',
      roughness: 0.35,
      metalness: 0.45
    });
    const mintMarkerMat = new THREE.MeshStandardMaterial({
      color: '#5BA886',
      emissive: '#2D6A56',
      emissiveIntensity: 0.35,
      roughness: 0.3
    });
    disposables.push(graphiteMat, concreteMat, glassMat, tealEdgeMat, mintMarkerMat);

    // Architectural verification gateway floor plinth (right-aligned)
    const floorGeo = new THREE.BoxGeometry(8.5, 0.25, 11);
    const floor = new THREE.Mesh(floorGeo, concreteMat);
    floor.position.set(3.8, -3.1, -3.5);
    floor.receiveShadow = true;
    group.add(floor);
    disposables.push(floorGeo);

    // Monumental slate-concrete portal monoliths framing the secure passage on the right flank
    const pillarGeo = new THREE.BoxGeometry(0.95, 7.2, 1.3);
    const leftPillar = new THREE.Mesh(pillarGeo, graphiteMat);
    leftPillar.position.set(3.4, 0.3, -1.5);
    leftPillar.castShadow = true;
    leftPillar.receiveShadow = true;

    const rightPillar = new THREE.Mesh(pillarGeo, graphiteMat);
    rightPillar.position.set(7.6, 0.3, -2.4);
    rightPillar.castShadow = true;
    rightPillar.receiveShadow = true;

    const lintelGeo = new THREE.BoxGeometry(5.8, 0.65, 1.5);
    const lintel = new THREE.Mesh(lintelGeo, graphiteMat);
    lintel.position.set(5.5, 3.8, -1.95);
    lintel.rotation.y = -0.14;
    lintel.castShadow = true;
    group.add(leftPillar, rightPillar, lintel);
    disposables.push(pillarGeo, lintelGeo);

    // Layered translucent glass security baffles receding in depth
    const baffleGeo = new THREE.BoxGeometry(3.6, 5.2, 0.08);
    const frameGeo = new THREE.BoxGeometry(3.72, 0.08, 0.14);
    disposables.push(baffleGeo, frameGeo);

    const glassPanels = [];
    for (let i = 0; i < 4; i++) {
      const panelGroup = new THREE.Group();
      const glass = new THREE.Mesh(baffleGeo, glassMat);
      const topTrim = new THREE.Mesh(frameGeo, tealEdgeMat);
      topTrim.position.y = 2.6;
      const botTrim = new THREE.Mesh(frameGeo, tealEdgeMat);
      botTrim.position.y = -2.6;
      panelGroup.add(glass, topTrim, botTrim);
      panelGroup.position.set(5.2 + i * 0.45, 0.0 + i * 0.15, -0.4 - i * 1.75);
      panelGroup.rotation.y = -0.22 - i * 0.04;
      group.add(panelGroup);
      glassPanels.push(panelGroup);
    }

    // Subtle verification marker bars + recessed evidence pathway strips
    const markerGeo = new THREE.BoxGeometry(0.14, 1.35, 0.14);
    const pathGeo = new THREE.BoxGeometry(0.10, 0.04, 8.5);
    disposables.push(markerGeo, pathGeo);
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(markerGeo, mintMarkerMat);
      m.position.set(3.9 + k * 1.45, -1.8 + k * 0.65, -0.8 - k * 1.75);
      group.add(m);
    }
    const path1 = new THREE.Mesh(pathGeo, tealEdgeMat);
    path1.position.set(4.8, -2.95, -3.2);
    path1.rotation.y = -0.14;
    const path2 = new THREE.Mesh(pathGeo, mintMarkerMat);
    path2.position.set(5.2, -2.95, -3.2);
    path2.rotation.y = -0.14;
    group.add(path1, path2);

    // Supporting left-margin counterbalance monolith
    const subGeo = new THREE.BoxGeometry(1.1, 4.4, 0.8);
    const sub = new THREE.Mesh(subGeo, concreteMat);
    sub.position.set(-5.8, -1.5, -5.0);
    sub.rotation.y = 0.35;
    sub.castShadow = true;
    group.add(sub);
    disposables.push(subGeo);

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.4;
        glassPanels.forEach((p, idx) => {
          p.position.x = (5.2 + idx * 0.45) + Math.sin(t * 0.5 + idx * 0.9) * 0.06;
        });
      }
    };
  }

  // B. VALTORA — Ideas Becoming Businesses (Modular Sandstone Foundations + Brass Details)
  function buildValtoraScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const sandstoneTex = makeGrainTexture(THREE, { seed: 202, base: 215, amp: 32 });
    disposables.push(sandstoneTex);

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: '#D9C9AE',
      roughness: 0.88,
      metalness: 0.03,
      map: sandstoneTex
    });
    const limestoneMat = new THREE.MeshStandardMaterial({
      color: '#E2DFD7',
      roughness: 0.80,
      metalness: 0.04,
      map: sandstoneTex
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#B88F42',
      roughness: 0.28,
      metalness: 0.86
    });
    disposables.push(sandstoneMat, limestoneMat, brassMat);

    // Ascending stepped architectural citadel (right side: raw foundation -> refined venture)
    const tiers = [
      { w: 5.2, h: 0.9, d: 3.4, x: 4.4, y: -2.8, z: -2.6, mat: sandstoneMat },
      { w: 4.2, h: 0.95, d: 2.9, x: 4.1, y: -1.8, z: -2.1, mat: limestoneMat },
      { w: 3.2, h: 1.05, d: 2.3, x: 3.7, y: -0.7, z: -1.6, mat: sandstoneMat },
      { w: 2.3, h: 1.25, d: 1.8, x: 3.4, y: 0.55, z: -1.2, mat: limestoneMat },
      { w: 1.45, h: 1.6, d: 1.3, x: 3.2, y: 2.05, z: -0.9, mat: sandstoneMat }
    ];
    const floatingModules = [];
    tiers.forEach((t, idx) => {
      const geo = new THREE.BoxGeometry(t.w, t.h, t.d);
      const mesh = new THREE.Mesh(geo, t.mat);
      mesh.position.set(t.x, t.y, t.z);
      mesh.rotation.y = -0.26 + idx * 0.05;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      disposables.push(geo);

      // Precision brass inlay band on each architectural tier
      const brassGeo = new THREE.BoxGeometry(t.w + 0.06, 0.07, t.d + 0.06);
      const brass = new THREE.Mesh(brassGeo, brassMat);
      brass.position.set(t.x, t.y + t.h * 0.5 - 0.04, t.z);
      brass.rotation.y = mesh.rotation.y;
      group.add(brass);
      disposables.push(brassGeo);
      floatingModules.push({ mesh, brass, baseY: t.y, brassY: t.y + t.h * 0.5 - 0.04 });
    });

    // Vertical brass structural alignment rods
    const rodGeo = new THREE.CylinderGeometry(0.045, 0.045, 6.8, 12);
    disposables.push(rodGeo);
    [[2.5, -1.2], [4.6, -2.5]].forEach(([rx, rz]) => {
      const rod = new THREE.Mesh(rodGeo, brassMat);
      rod.position.set(rx, 0.1, rz);
      rod.castShadow = true;
      group.add(rod);
    });

    // Left-flank modular stone foundation blocks (early raw idea blocks)
    const blockGeo = new THREE.BoxGeometry(1.3, 0.85, 1.3);
    disposables.push(blockGeo);
    [[-5.6, -2.6, -4.2], [-4.8, -1.7, -4.8]].forEach(([bx, by, bz], i) => {
      const b = new THREE.Mesh(blockGeo, sandstoneMat);
      b.position.set(bx, by, bz);
      b.rotation.y = 0.28 + i * 0.22;
      b.castShadow = true;
      group.add(b);
    });

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.2;
        group.rotation.y = Math.sin(t * 0.18) * 0.03;
      }
    };
  }

  // C. LIFEHUB — Organising Life (Layered Planner Folios + Modular Time Blocks)
  function buildLifeHubScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const paperTex = makeGrainTexture(THREE, { seed: 303, base: 242, amp: 14 });
    disposables.push(paperTex);

    const ivoryPaperMat = new THREE.MeshStandardMaterial({
      color: '#F5F2EA',
      roughness: 0.70,
      metalness: 0.02,
      map: paperTex
    });
    const sageMat = new THREE.MeshStandardMaterial({
      color: '#6C8E79',
      roughness: 0.62,
      metalness: 0.05
    });
    const deepSageMat = new THREE.MeshStandardMaterial({
      color: '#2D5A47',
      roughness: 0.55,
      metalness: 0.08
    });
    const warmWoodMat = new THREE.MeshStandardMaterial({
      color: '#C7B69E',
      roughness: 0.78,
      metalness: 0.02
    });
    disposables.push(ivoryPaperMat, sageMat, deepSageMat, warmWoodMat);

    // Fanned sculptural planner folio pages (right flank)
    const folioGeo = new THREE.BoxGeometry(3.4, 5.4, 0.10);
    disposables.push(folioGeo);
    const folios = [];
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Mesh(folioGeo, i === 2 ? sageMat : ivoryPaperMat);
      f.position.set(3.8 + i * 0.34, -0.1 + i * 0.16, -1.0 - i * 0.85);
      f.rotation.y = -0.38 + i * 0.06;
      f.rotation.z = -0.04 + i * 0.015;
      f.castShadow = true;
      f.receiveShadow = true;
      group.add(f);
      folios.push({ mesh: f, baseRotZ: f.rotation.z });
    }

    // Modular physical time-management blocks arranged in a calm asymmetric matrix
    const blockGeo = new THREE.BoxGeometry(0.72, 0.72, 0.42);
    const wideBlockGeo = new THREE.BoxGeometry(1.56, 0.72, 0.42);
    disposables.push(blockGeo, wideBlockGeo);

    const gridOrigin = { x: 2.3, y: -2.4, z: 0.2 };
    const layout = [
      { c: 0, r: 0, w: 2, mat: deepSageMat },
      { c: 2, r: 0, w: 1, mat: ivoryPaperMat },
      { c: 0, r: 1, w: 1, mat: warmWoodMat },
      { c: 1, r: 1, w: 2, mat: sageMat },
      { c: 0, r: 2, w: 1, mat: ivoryPaperMat },
      { c: 1, r: 2, w: 1, mat: deepSageMat },
      { c: 2, r: 2, w: 1, mat: warmWoodMat }
    ];
    layout.forEach((item) => {
      const mesh = new THREE.Mesh(item.w === 2 ? wideBlockGeo : blockGeo, item.mat);
      const xOffset = item.w === 2 ? item.c * 0.84 + 0.42 : item.c * 0.84;
      mesh.position.set(gridOrigin.x + xOffset, gridOrigin.y + item.r * 0.86, gridOrigin.z - item.c * 0.16);
      mesh.rotation.y = -0.25;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    // Calm left-side ivory desk divider slab
    const dividerGeo = new THREE.BoxGeometry(1.8, 3.8, 0.14);
    const divider = new THREE.Mesh(dividerGeo, ivoryPaperMat);
    divider.position.set(-5.6, -1.2, -4.4);
    divider.rotation.y = 0.42;
    divider.castShadow = true;
    group.add(divider);
    disposables.push(dividerGeo);

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.1;
        folios.forEach((f, idx) => {
          f.mesh.rotation.z = f.baseRotZ + Math.sin(t * 0.4 + idx * 0.6) * 0.012;
        });
      }
    };
  }

  // D. TELUGUVA — Language, Culture & Discovery (Sculptural Telugu Tablets + Palm-Leaf Slats + Ink Ribbon)
  function buildTeluguvaScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const paperTex = makeGrainTexture(THREE, { seed: 404, base: 234, amp: 20, streakX: 4 });
    const texA = makeTeluguTabletTexture(THREE, 'అ', 'AKSHARA · 01');
    const texTe = makeTeluguTabletTexture(THREE, 'తె', 'TELUGU · 02');
    const texGna = makeTeluguTabletTexture(THREE, 'జ్ఞ', 'DISCOVERY · 03');
    disposables.push(paperTex, texA, texTe, texGna);

    const terracottaMat = new THREE.MeshStandardMaterial({
      color: '#A8503A',
      roughness: 0.78,
      metalness: 0.04
    });
    const palmLeafMat = new THREE.MeshStandardMaterial({
      color: '#E7D7BC',
      roughness: 0.84,
      metalness: 0.02,
      map: paperTex
    });
    const inkMat = new THREE.MeshStandardMaterial({
      color: '#221D1A',
      roughness: 0.35,
      metalness: 0.15
    });
    disposables.push(terracottaMat, palmLeafMat, inkMat);

    // Three monumental sculptural Telugu manuscript tablets on the right flank
    const tabletGeo = new THREE.BoxGeometry(2.5, 2.5, 0.18);
    disposables.push(tabletGeo);
    const tablets = [
      { tex: texTe, x: 4.1, y: 1.5, z: -1.4, ry: -0.32, rz: 0.03 },
      { tex: texA,  x: 5.2, y: -0.9, z: -2.8, ry: -0.22, rz: -0.04 },
      { tex: texGna, x: -5.4, y: -1.4, z: -4.2, ry: 0.38, rz: 0.02 }
    ];
    tablets.forEach((tb) => {
      const faceMat = new THREE.MeshStandardMaterial({ map: tb.tex, roughness: 0.74 });
      disposables.push(faceMat);
      const mats = [terracottaMat, terracottaMat, terracottaMat, terracottaMat, faceMat, palmLeafMat];
      const mesh = new THREE.Mesh(tabletGeo, mats);
      mesh.position.set(tb.x, tb.y, tb.z);
      mesh.rotation.set(0, tb.ry, tb.rz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    // Stacked traditional palm-leaf (Talapatra) slats with terracotta cord binding
    const slatGeo = new THREE.BoxGeometry(4.4, 0.12, 0.85);
    const cordGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.35, 12);
    disposables.push(slatGeo, cordGeo);
    for (let i = 0; i < 4; i++) {
      const slat = new THREE.Mesh(slatGeo, palmLeafMat);
      slat.position.set(3.8 + i * 0.12, -2.55 + i * 0.24, -1.2 - i * 0.18);
      slat.rotation.y = -0.26 + i * 0.05;
      slat.castShadow = true;
      group.add(slat);
    }
    [3.1, 4.7].forEach((cx) => {
      const cord = new THREE.Mesh(cordGeo, terracottaMat);
      cord.position.set(cx, -2.18, -1.45);
      group.add(cord);
    });

    // Sculptural 3D calligraphic ink stroke ribbon sweeping gracefully
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.6, -2.4, -0.4),
      new THREE.Vector3(3.1, -0.4, -0.8),
      new THREE.Vector3(4.9, 1.1, -2.0),
      new THREE.Vector3(6.2, 2.8, -3.2)
    ]);
    const ribbonGeo = new THREE.TubeGeometry(curve, 48, 0.075, 12, false);
    const ribbon = new THREE.Mesh(ribbonGeo, inkMat);
    ribbon.castShadow = true;
    group.add(ribbon);
    disposables.push(ribbonGeo);

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.15;
        group.rotation.y = Math.sin(t * 0.16) * 0.025;
      }
    };
  }

  // E. DEVYATRA / TEMPLEORA — Heritage & Pilgrimage (Gopuram + Carved Stone Pillars + Sandstone Terrain)
  function buildDevYatraScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const stoneTex = makeGrainTexture(THREE, { seed: 505, base: 204, amp: 34 });
    disposables.push(stoneTex);

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: '#CCA87E',
      roughness: 0.90,
      metalness: 0.03,
      map: stoneTex
    });
    const graniteMat = new THREE.MeshStandardMaterial({
      color: '#9C968D',
      roughness: 0.86,
      metalness: 0.05,
      map: stoneTex
    });
    const saffronMat = new THREE.MeshStandardMaterial({
      color: '#C77A34',
      roughness: 0.55,
      metalness: 0.18
    });
    disposables.push(sandstoneMat, graniteMat, saffronMat);

    // Monumental South Indian Gopuram-inspired stepped pyramidal tower (right horizon)
    const gopuramGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const w = 3.8 - i * 0.48;
      const d = 2.4 - i * 0.28;
      const h = 0.72;
      const tierGeo = new THREE.BoxGeometry(w, h, d);
      const tier = new THREE.Mesh(tierGeo, i % 2 === 0 ? sandstoneMat : graniteMat);
      tier.position.y = -2.2 + i * 0.76;
      tier.castShadow = true;
      tier.receiveShadow = true;
      gopuramGroup.add(tier);
      disposables.push(tierGeo);
    }
    // Barrel-vaulted Shala crown + Kalasha finials
    const crownGeo = new THREE.CylinderGeometry(0.45, 0.55, 1.35, 16);
    const crown = new THREE.Mesh(crownGeo, sandstoneMat);
    crown.rotation.z = Math.PI * 0.5;
    crown.position.y = 2.45;
    crown.castShadow = true;
    gopuramGroup.add(crown);
    disposables.push(crownGeo);

    const finialGeo = new THREE.ConeGeometry(0.11, 0.42, 12);
    disposables.push(finialGeo);
    [-0.36, 0, 0.36].forEach((fx) => {
      const fin = new THREE.Mesh(finialGeo, saffronMat);
      fin.position.set(fx, 3.05, 0);
      gopuramGroup.add(fin);
    });
    gopuramGroup.position.set(4.5, 0.1, -3.2);
    gopuramGroup.rotation.y = -0.32;
    group.add(gopuramGroup);

    // Carved temple pillars & corbelled arch framing the midground
    const shaftGeo = new THREE.CylinderGeometry(0.24, 0.28, 4.6, 8);
    const capGeo = new THREE.BoxGeometry(0.86, 0.32, 0.86);
    disposables.push(shaftGeo, capGeo);
    [[1.9, -1.2], [4.2, -0.6]].forEach(([px, pz]) => {
      const shaft = new THREE.Mesh(shaftGeo, graniteMat);
      shaft.position.set(px, -0.3, pz);
      shaft.castShadow = true;
      const cap = new THREE.Mesh(capGeo, sandstoneMat);
      cap.position.set(px, 2.1, pz);
      cap.castShadow = true;
      group.add(shaft, cap);
    });
    const beamGeo = new THREE.BoxGeometry(3.4, 0.46, 0.9);
    const beam = new THREE.Mesh(beamGeo, sandstoneMat);
    beam.position.set(3.05, 2.48, -0.9);
    beam.rotation.y = -0.25;
    beam.castShadow = true;
    group.add(beam);
    disposables.push(beamGeo);

    // Layered stepped sandstone ghat / pilgrimage pathway terraces
    for (let s = 0; s < 3; s++) {
      const stepGeo = new THREE.BoxGeometry(7.5 - s * 1.1, 0.35, 3.8);
      const step = new THREE.Mesh(stepGeo, sandstoneMat);
      step.position.set(3.5, -3.15 + s * 0.34, -2.5 - s * 0.5);
      step.receiveShadow = true;
      group.add(step);
      disposables.push(stepGeo);
    }

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.25;
        gopuramGroup.rotation.y = -0.32 + Math.sin(t * 0.15) * 0.025;
      }
    };
  }

  // F. LAUNCHLENS — Precision & Website Quality Inspection (Optical Instrument + Metal Gantry + Scales)
  function buildLaunchLensScene(THREE, scene, disposables) {
    const group = new THREE.Group();
    const metalTex = makeGrainTexture(THREE, { seed: 606, base: 208, amp: 14, streakX: 8 });
    const scaleTex = makeScaleTexture(THREE);
    disposables.push(metalTex, scaleTex);

    const aluminumMat = new THREE.MeshStandardMaterial({
      color: '#CDD4DB',
      roughness: 0.26,
      metalness: 0.84,
      map: metalTex
    });
    const slateMat = new THREE.MeshStandardMaterial({
      color: '#9AA5B1',
      roughness: 0.46,
      metalness: 0.45
    });
    const cobaltGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#7DD3FC',
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.06,
      clearcoat: 1.0,
      side: THREE.DoubleSide
    });
    const cobaltBeamMat = new THREE.MeshStandardMaterial({
      color: '#0369A1',
      emissive: '#0284C7',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.55
    });
    const scaleMat = new THREE.MeshStandardMaterial({
      map: scaleTex,
      roughness: 0.45,
      metalness: 0.4
    });
    disposables.push(aluminumMat, slateMat, cobaltGlassMat, cobaltBeamMat, scaleMat);

    // Precision vertical metrology gantry rails + etched scale bar (right flank)
    const railGeo = new THREE.BoxGeometry(0.22, 6.8, 0.28);
    const scaleGeo = new THREE.BoxGeometry(0.55, 5.8, 0.14);
    disposables.push(railGeo, scaleGeo);

    const railL = new THREE.Mesh(railGeo, slateMat);
    railL.position.set(3.7, 0.1, -1.5);
    railL.castShadow = true;
    const railR = new THREE.Mesh(railGeo, slateMat);
    railR.position.set(6.5, 0.1, -2.2);
    railR.castShadow = true;
    const scaleBar = new THREE.Mesh(scaleGeo, scaleMat);
    scaleBar.position.set(6.95, 0.1, -2.4);
    scaleBar.rotation.y = -0.22;
    group.add(railL, railR, scaleBar);

    // Sculptural optical inspection carriage & layered glass condenser plates
    const carriageGroup = new THREE.Group();
    const housingGeo = new THREE.BoxGeometry(3.2, 0.36, 1.4);
    const housing = new THREE.Mesh(housingGeo, aluminumMat);
    housing.castShadow = true;
    carriageGroup.add(housing);

    const glassPlateGeo = new THREE.BoxGeometry(2.6, 0.10, 1.8);
    const plate1 = new THREE.Mesh(glassPlateGeo, cobaltGlassMat);
    plate1.position.set(0, -0.55, 0.25);
    plate1.rotation.x = 0.18;
    const plate2 = new THREE.Mesh(glassPlateGeo, cobaltGlassMat);
    plate2.position.set(0, 0.65, -0.15);
    plate2.rotation.x = -0.12;
    carriageGroup.add(plate1, plate2);

    // Subtle cobalt calibration scanning light plane
    const scanGeo = new THREE.PlaneGeometry(2.9, 0.06);
    const scanLine = new THREE.Mesh(scanGeo, cobaltBeamMat);
    scanLine.position.set(0, -0.28, 0.72);
    carriageGroup.add(scanLine);

    carriageGroup.position.set(5.1, 0.6, -1.85);
    carriageGroup.rotation.y = -0.22;
    group.add(carriageGroup);
    disposables.push(housingGeo, glassPlateGeo, scanGeo);

    // Precision optical prism pedestal on lower-left counterbalance
    const baseGeo = new THREE.BoxGeometry(1.6, 0.5, 1.6);
    const prismGeo = new THREE.CylinderGeometry(0.65, 0.65, 1.4, 6);
    const base = new THREE.Mesh(baseGeo, slateMat);
    base.position.set(-5.4, -2.6, -4.4);
    const prism = new THREE.Mesh(prismGeo, cobaltGlassMat);
    prism.position.set(-5.4, -1.65, -4.4);
    group.add(base, prism);
    disposables.push(baseGeo, prismGeo);

    scene.add(group);
    return {
      group,
      update: (t, scroll) => {
        group.position.y = -scroll * 1.1;
        carriageGroup.position.y = 0.6 + Math.sin(t * 0.55) * 0.45;
      }
    };
  }

  /* ------------------------------------------------------------------------
     MAIN INITIALIZER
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
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = width >= 768;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E8E8E8');
    scene.fog = new THREE.Fog('#E8E8E8', 11, 27);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    function updateCameraRig() {
      const mobile = width < 768;
      const tablet = width >= 768 && width < 1200;
      camera.aspect = width / Math.max(1, height);
      camera.fov = mobile ? 48 : tablet ? 43 : 39;
      camera.position.set(mobile ? 1.9 : 0.4, 0.3, mobile ? 12.2 : tablet ? 10.6 : 9.4);
      camera.lookAt(mobile ? 2.4 : 0.6, 0, -1.5);
      camera.updateProjectionMatrix();
    }
    updateCameraRig();

    // Studio lighting rig
    const hemi = new THREE.HemisphereLight('#FAF8F2', '#BFC2BF', 1.15);
    scene.add(hemi);

    const keyColor = projectKey === 'devyatra' ? '#FFE9CF'
      : projectKey === 'valtora' ? '#FFF1DC'
      : projectKey === 'aheadguard' ? '#E6F7F4'
      : projectKey === 'launchlens' ? '#EBF5FF'
      : '#FFFFFF';
    const keyLight = new THREE.DirectionalLight(keyColor, 1.55);
    keyLight.position.set(-5.5, 8.5, 6.5);
    keyLight.castShadow = width >= 768;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimColor = projectKey === 'aheadguard' ? '#0D665F'
      : projectKey === 'valtora' ? '#B88F42'
      : projectKey === 'lifehub' ? '#2D5A47'
      : projectKey === 'teluguva' ? '#A8503A'
      : projectKey === 'devyatra' ? '#C77A34'
      : '#0369A1';
    const rimLight = new THREE.DirectionalLight(rimColor, 0.55);
    rimLight.position.set(7.0, 2.5, -4.0);
    scene.add(rimLight);

    const disposables = [];
    let world = null;
    switch (projectKey) {
      case 'aheadguard': world = buildAheadGuardScene(THREE, scene, disposables); break;
      case 'valtora':    world = buildValtoraScene(THREE, scene, disposables); break;
      case 'lifehub':    world = buildLifeHubScene(THREE, scene, disposables); break;
      case 'teluguva':   world = buildTeluguvaScene(THREE, scene, disposables); break;
      case 'devyatra':   world = buildDevYatraScene(THREE, scene, disposables); break;
      case 'launchlens': world = buildLaunchLensScene(THREE, scene, disposables); break;
      default:           world = buildAheadGuardScene(THREE, scene, disposables); break;
    }

    let targetScroll = 0;
    let smoothScroll = 0;
    const onScroll = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - height);
      targetScroll = Math.min(1, Math.max(0, (window.scrollY || 0) / maxS));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onResize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 2));
      renderer.setSize(width, height, false);
      updateCameraRig();
      if (reducedMotionQuery && reducedMotionQuery.matches) {
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });

    if (reducedMotionQuery && reducedMotionQuery.matches) {
      if (world && world.update) world.update(0, targetScroll);
      renderer.render(scene, camera);
      return;
    }

    let rafId = 0;
    let startTs = 0;
    function tick(ts) {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (!startTs) startTs = ts;
      const tSec = (ts - startTs) / 1000;
      smoothScroll += (targetScroll - smoothScroll) * 0.08;
      if (world && world.update) world.update(tSec, smoothScroll);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId && !(reducedMotionQuery && reducedMotionQuery.matches)) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    window.addEventListener('pagehide', () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
    }, { once: true });

    rafId = window.requestAnimationFrame(tick);
  };
})();
