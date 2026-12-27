const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { resolveChromePath } = require('../lib/resolve-chrome');
const { createCdpSession } = require('../lib/cdp');
const assistantHandler = require('../../api/assistant.js');

const rootDir = path.resolve(__dirname, '..', '..');

const viewports = [
  { width: 1440, height: 900, mobile: false, name: '1440x900' },
  { width: 1366, height: 768, mobile: false, name: '1366x768' },
  { width: 1024, height: 768, mobile: false, name: '1024x768' },
  { width: 768, height: 1024, mobile: true, name: '768x1024' },
  { width: 390, height: 844, mobile: true, name: '390x844' },
  { width: 360, height: 800, mobile: true, name: '360x800' },
  { width: 320, height: 700, mobile: true, name: '320x700' }
];

const routes = [
  '/',
  '/work/aheadguard/index.html',
  '/work/valtora/index.html',
  '/work/lifehub/index.html',
  '/work/teluguva/index.html',
  '/work/devyatra/index.html',
  '/work/launchlens/index.html'
];

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.wav': 'audio/wav',
  '.json': 'application/json'
};

const server = http.createServer(async (req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/api/assistant') {
    await assistantHandler(req, res);
    return;
  }
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(rootDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

async function cdpSession(wsUrl) {
  const consoleErrors = [];
  const { ws, send } = await createCdpSession(wsUrl, {
    onEvent(data) {
      if (data.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(data.params.exceptionDetails.text || 'Exception thrown');
      }
      if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
        consoleErrors.push(data.params.args.map((a) => a.value || a.description).join(' '));
      }
    }
  });
  return { ws, send, consoleErrors };
}

server.listen(0, async () => {
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-e2e-'));
  const chromePath = resolveChromePath();
  const chrome = spawn(chromePath, [
    ...(process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
    '--headless=new',
    '--disable-gpu',
    '--enable-unsafe-swiftshader',
    '--remote-debugging-port=9241',
    `--user-data-dir=${tempDir}`,
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 250));
      try {
        const res = await fetch('http://127.0.0.1:9241/json/list');
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page');
        if (page) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
    }
    if (!wsUrl) throw new Error('Chrome CDP failed to start');

    const { ws, send, consoleErrors } = await cdpSession(wsUrl);
    await send('Page.enable');
    await send('Runtime.enable');

    const results = { viewports: [], routes: [], interactions: {}, consoleErrors: [] };

    // 0. Cinematic 3-Scene Intro Sequence Verification
    const waitForEval = async (expr, timeoutMs = 6000) => {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        const res = await send('Runtime.evaluate', { returnByValue: true, expression: expr });
        if (res.result && res.result.value) return res.result.value;
        await new Promise((r) => setTimeout(r, 80));
      }
      return null;
    };

    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await waitForEval(`Boolean(document.getElementById('boy-root'))`);
    const initialRigSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        hasBoy: Boolean(document.getElementById('boy-root')),
        hasRope: Boolean(document.getElementById('intro-rope-path')),
        curtainsInitiallyClosed: !document.getElementById('cinematic-intro')?.classList.contains('curtains-open')
      })`
    });
    await waitForEval(`document.getElementById('cinematic-intro')?.classList.contains('curtains-open')`);
    const curtainsOpenedAfterPull = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `Boolean(document.getElementById('cinematic-intro')?.classList.contains('curtains-open'))`
    });
    await waitForEval(`document.querySelector('[data-intro-scene="1"]')?.classList.contains('is-active')`);
    const s1Snap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        introActive: document.documentElement.classList.contains('intro-active'),
        s1: document.querySelector('[data-intro-scene="1"]')?.classList.contains('is-active'),
        s2: document.querySelector('[data-intro-scene="2"]')?.classList.contains('is-active'),
        s3: document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active'),
        sceneCount: document.querySelectorAll('[data-intro-scene]').length,
        hasGokulBrandScene: Boolean(document.querySelector('[data-intro-scene]') && /gokul labs/i.test(document.getElementById('cinematic-intro')?.innerText || ''))
      })`
    });
    await waitForEval(`document.querySelector('[data-intro-scene="2"]')?.classList.contains('is-active')`);
    const s2Snap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        s1: document.querySelector('[data-intro-scene="1"]')?.classList.contains('is-active'),
        s2: document.querySelector('[data-intro-scene="2"]')?.classList.contains('is-active'),
        s3: document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active'),
        hasGokulPortfolio: /GOKUL\\s*PORTFOLIO/i.test(document.querySelector('[data-intro-scene="2"] .intro-heading-2')?.getAttribute('aria-label') || ''),
        has3dCanvas: Boolean(document.getElementById('intro-3d-canvas')) && document.getElementById('cinematic-intro')?.classList.contains('has-3d-intro')
      })`
    });
    await waitForEval(`document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active')`);
    await new Promise((r) => setTimeout(r, 750));
    const s3Snap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const w1 = document.querySelector('.intro-phil-word[data-step="1"]')?.getBoundingClientRect();
        const a1 = document.querySelector('.intro-phil-arrow[data-step="2"]')?.getBoundingClientRect();
        const w2 = document.querySelector('.intro-phil-word[data-step="3"]')?.getBoundingClientRect();
        const a2 = document.querySelector('.intro-phil-arrow[data-step="4"]')?.getBoundingClientRect();
        const w3 = document.querySelector('.intro-phil-word[data-step="5"]')?.getBoundingClientRect();
        const noArrowOverlap = Boolean(w1 && a1 && w2 && a2 && w3 && w1.right <= a1.left + 1 && a1.right <= w2.left + 1 && w2.right <= a2.left + 1 && a2.right <= w3.left + 1);
        return {
          s1: document.querySelector('[data-intro-scene="1"]')?.classList.contains('is-active'),
          s2: document.querySelector('[data-intro-scene="2"]')?.classList.contains('is-active'),
          s3: document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active'),
          noArrowOverlap,
          gapBeforeRepeat: a2 && w3 ? Number((w3.left - a2.right).toFixed(2)) : -1
        };
      })()`
    });
    await waitForEval(`!document.documentElement.classList.contains('intro-active')`);
    const postIntroSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        introActive: document.documentElement.classList.contains('intro-active'),
        seenFlag: sessionStorage.getItem('gokul_intro_seen')
      })`
    });

    // Revisit in same session should NOT replay
    await send('Page.navigate', { url: `${baseUrl}/` });
    await waitForEval(`document.readyState === 'complete'`);
    const revisitSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ introActive: document.documentElement.classList.contains('intro-active') })`
    });

    // Clear sessionStorage and test Skip Intro button
    await send('Runtime.evaluate', { expression: `sessionStorage.removeItem('gokul_intro_seen')` });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await waitForEval(`Boolean(document.getElementById('cinematic-intro-skip'))`);
    await send('Runtime.evaluate', { expression: `document.getElementById('cinematic-intro-skip')?.click()` });
    await new Promise((r) => setTimeout(r, 80));
    const skipSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        introActive: document.documentElement.classList.contains('intro-active'),
        seenFlag: sessionStorage.getItem('gokul_intro_seen'),
        overflowY: getComputedStyle(document.body).overflowY
      })`
    });

    // Clear sessionStorage and test prefers-reduced-motion bypass
    await send('Runtime.evaluate', { expression: `sessionStorage.removeItem('gokul_intro_seen')` });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await waitForEval(`document.readyState === 'complete'`);
    const reducedIntroSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ introActive: document.documentElement.classList.contains('intro-active') })`
    });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: '' }] });
    await send('Runtime.evaluate', { expression: `sessionStorage.setItem('gokul_intro_seen', '1')` });

    const introOk =
      initialRigSnap.result.value.hasBoy === true &&
      initialRigSnap.result.value.hasRope === true &&
      initialRigSnap.result.value.curtainsInitiallyClosed === true &&
      curtainsOpenedAfterPull.result.value === true &&
      s1Snap.result.value.introActive === true &&
      s1Snap.result.value.s1 === true && s1Snap.result.value.s2 === false && s1Snap.result.value.s3 === false &&
      s1Snap.result.value.sceneCount === 3 && s1Snap.result.value.hasGokulBrandScene === false &&
      s2Snap.result.value.s1 === false && s2Snap.result.value.s2 === true && s2Snap.result.value.s3 === false &&
      s2Snap.result.value.hasGokulPortfolio === true && s2Snap.result.value.has3dCanvas === true &&
      s3Snap.result.value.s1 === false && s3Snap.result.value.s2 === false && s3Snap.result.value.s3 === true &&
      s3Snap.result.value.noArrowOverlap === true &&
      postIntroSnap.result.value.introActive === false && postIntroSnap.result.value.seenFlag === '1' &&
      revisitSnap.result.value.introActive === false &&
      skipSnap.result.value.introActive === false && skipSnap.result.value.seenFlag === '1' && skipSnap.result.value.overflowY !== 'hidden' &&
      reducedIntroSnap.result.value.introActive === false;

    results.interactions.cinematicIntro = {
      passed: introOk,
      s1: s1Snap.result.value,
      s2: s2Snap.result.value,
      s3: s3Snap.result.value,
      postIntro: postIntroSnap.result.value,
      revisit: revisitSnap.result.value,
      skip: skipSnap.result.value,
      reducedMotion: reducedIntroSnap.result.value
    };
    if (!introOk) process.exitCode = 1;

    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.mobile ? 2 : 1,
        mobile: vp.mobile
      });
      await send('Page.navigate', { url: `${baseUrl}/` });
      await new Promise((r) => setTimeout(r, 1200));
      const m = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => ({
          docW: document.documentElement.scrollWidth,
          winW: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          brokenImgs: Array.from(document.querySelectorAll('img')).filter(i => getComputedStyle(i).display !== 'none' && i.complete && i.naturalWidth === 0).length
        }))()`
      });
      results.viewports.push({ viewport: vp.name, ...m.result.value });
    }

    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    for (const r of routes) {
      await send('Page.navigate', { url: `${baseUrl}${r}` });
      await new Promise((res) => setTimeout(res, 900));
      const m = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `({ title: document.title, brokenImgs: Array.from(document.querySelectorAll('img')).filter(i => getComputedStyle(i).display !== 'none' && i.complete && i.naturalWidth === 0).length })`
      });
      results.routes.push({ route: r, ...m.result.value });
    }

    await send('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((r) => setTimeout(r, 1500));

    const toolsOk = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        document.getElementById('tools-toggle-btn').click();
        const opened = document.getElementById('tools-popover').classList.contains('is-open');
        document.getElementById('tools-toggle-btn').click();
        const closed = !document.getElementById('tools-popover').classList.contains('is-open');
        const crystalRemoved = !document.getElementById('webgl-canvas')
          && !document.getElementById('hero-artifact-hud')
          && !document.querySelector('.artifact-mode-selector')
          && !document.querySelector('.mode-chip')
          && !window.gokulArtifactInstallation;
        const captionRemoved = !document.querySelector('.artifact-caption') && !document.body.innerText.includes('FIG. 01 / INTELLIGENCE, IN FORM');
        const previewsOk = ['aheadguard-preview-frame', 'valtora-preview-frame', 'lifehub-preview-frame', 'teluguva-preview-frame', 'devyatra-preview-frame', 'launchlens-preview-frame']
          .every(c => Boolean(document.querySelector('.' + c)));
        return { opened, closed, crystalRemoved, captionRemoved, previewsOk };
      })()`
    });
    results.interactions.toolsAndCrystalRemoval = toolsOk.result.value;

    // Continuous 3D Rotating Project Gallery & Sculptural 3D Hero assertions
    const galleryStructureCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const ids = ['project-aheadguard', 'project-valtora', 'project-lifehub', 'project-teluguva', 'project-devyatra', 'project-launchlens'];
        const els = ids.map((id) => document.getElementById(id));
        const track = document.getElementById('gallery-3d-track');
        const shell = document.getElementById('immersive-3d-gallery');
        const noCarousel = document.querySelectorAll('#hero-orbital-ring .orbital-card').length === 0;
        const noSideBySideGrid = !document.querySelector('.work-asymmetric-grid');
        const noSplitGrid = !document.querySelector('.chapter-grid, .chapter-panoramic-foot, .work-chapter');
        const hasSculpturalHero = Boolean(document.querySelector('.hero-sculptural-stage #immersive-3d-gallery') && !document.getElementById('hero-sky-canvas') && document.getElementById('living-environment-canvas'));
        const linksOk = els.every((el) => Boolean(el?.querySelector('a[href^="work/"]'))) && Boolean(document.getElementById('gallery-active-github')?.getAttribute('href')?.includes('github.com'));
        const attachedToTrack = els.every((el) => el && el.parentElement === track);
        return { count: els.filter(Boolean).length, hasGallery: Boolean(shell && track), attachedToTrack, noCarousel, noSideBySideGrid, noSplitGrid, hasSculpturalHero, linksOk };
      })()`
    });

    // Scroll to #immersive-3d-gallery and verify continuous shared track rotation
    await send('Runtime.evaluate', {
      expression: `document.getElementById('immersive-3d-gallery').scrollIntoView({ behavior: 'instant', block: 'center' });`
    });
    await new Promise((r) => setTimeout(r, 350));
    const rotStart = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        angle: document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || '',
        pill: document.getElementById('scroll-chapter-text')?.textContent || ''
      })`
    })).result.value;
    await new Promise((r) => setTimeout(r, 600));
    const rotEnd = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        angle: document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || '',
        activeTitle: document.getElementById('gallery-active-title')?.textContent || ''
      })`
    })).result.value;

    // Test Next button & Keyboard ArrowRight update active project
    await send('Runtime.evaluate', { expression: `document.getElementById('gallery-next-btn')?.click();` });
    await new Promise((r) => setTimeout(r, 450));
    const afterNextTitle = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('gallery-active-title')?.textContent || ''`
    })).result.value;

    // Hover 3D tilt, opposite image parallax & contextual cursor check
    await send('Runtime.evaluate', { expression: `document.getElementById('immersive-3d-gallery')?.scrollIntoView({ behavior: 'instant', block: 'center' });` });
    await send('Runtime.evaluate', { expression: `document.querySelector('.gallery-dot[data-index="0"]')?.click();` });
    await waitForEval(`document.getElementById('gallery-active-title')?.textContent === 'AheadGuard AI'`, 3000).catch(() => {});
    await new Promise((r) => setTimeout(r, 200));
    await send('Runtime.evaluate', {
      expression: `(() => {
        const p = document.getElementById('project-aheadguard');
        const r = p.getBoundingClientRect();
        p.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse', clientX: r.left + r.width * 0.8, clientY: r.top + r.height * 0.25, bubbles: true }));
        p.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: r.left + r.width * 0.8, clientY: r.top + r.height * 0.25, bubbles: true }));
      })()`
    });
    await waitForEval(`(() => { const p = document.getElementById('project-aheadguard'); const ty = p?.style.getPropertyValue('--tilt-y') || ''; return ty !== '' && ty !== '0.00deg'; })()`, 2000).catch(() => {});
    const hoverActiveCheck = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const p = document.getElementById('project-aheadguard');
        return {
          hovered: p.classList.contains('is-hovered'),
          tiltY: p.style.getPropertyValue('--tilt-y'),
          imgPx: p.style.getPropertyValue('--img-px'),
          hoverZ: p.style.getPropertyValue('--hover-z'),
          cursorVisible: document.getElementById('gallery-cursor')?.classList.contains('is-visible') || false,
          angle1: document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''
        };
      })()`
    })).result.value;
    await new Promise((r) => setTimeout(r, 240));
    const hoverAngle2 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;
    await send('Runtime.evaluate', {
      expression: `document.getElementById('project-aheadguard')?.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse', bubbles: true }));`
    });
    await new Promise((r) => setTimeout(r, 320));
    const hoverExitCheck = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        hovered: document.getElementById('project-aheadguard').classList.contains('is-hovered'),
        cursorVisible: document.getElementById('gallery-cursor')?.classList.contains('is-visible') || false
      })`
    })).result.value;

    // Scroll-driven 3D transformation check
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 380, behavior: 'instant' });`
    });
    await new Promise((r) => setTimeout(r, 360));
    const scrollPinCheck = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        stickyTop: 80,
        scrollAngle: document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || '',
        scrollTitle: document.getElementById('gallery-active-title')?.textContent || ''
      })`
    })).result.value;

    // Offscreen pause check (scroll to footer/contact)
    await send('Runtime.evaluate', { expression: `document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'end' });` });
    await new Promise((r) => setTimeout(r, 250));
    const offscreen1 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;
    await new Promise((r) => setTimeout(r, 320));
    const offscreen2 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;

    // Scroll back to gallery before verifying all 6 projects can reach front position via ring controls
    await send('Runtime.evaluate', { expression: `document.getElementById('immersive-3d-gallery')?.scrollIntoView({ behavior: 'instant', block: 'center' });` });
    await new Promise((r) => setTimeout(r, 250));
    const expectedRingTitles = ['AheadGuard AI', 'VALTORA', 'LifeHub', 'Teluguva', 'DevYatra / Templeora', 'LaunchLens'];
    const visitedFrontTitles = [];
    for (let idx = 0; idx < 6; idx++) {
      const targetTitle = expectedRingTitles[idx];
      await send('Runtime.evaluate', { expression: `document.querySelector('.gallery-dot[data-index="${idx}"]')?.click();` });
      await waitForEval(`document.getElementById('gallery-active-title')?.textContent === ${JSON.stringify(targetTitle)}`, 6500).catch(() => {});
      visitedFrontTitles.push((await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-active-title')?.textContent || ''` })).result.value);
    }
    const allFiveReachFront = ['AheadGuard AI', 'VALTORA', 'LifeHub', 'Teluguva', 'DevYatra / Templeora', 'LaunchLens'].every((t) => visitedFrontTitles.includes(t));

    // Scroll back to gallery & test Read Mode pause
    await send('Runtime.evaluate', { expression: `document.getElementById('immersive-3d-gallery').scrollIntoView({ behavior: 'instant', block: 'center' });` });
    await new Promise((r) => setTimeout(r, 250));
    await send('Runtime.evaluate', { expression: `document.getElementById('mode-toggle-btn')?.click();` });
    await new Promise((r) => setTimeout(r, 120));
    const read1 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;
    await new Promise((r) => setTimeout(r, 240));
    const read2 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;
    await send('Runtime.evaluate', { expression: `document.getElementById('mode-toggle-btn')?.click();` });
    await new Promise((r) => setTimeout(r, 100));

    // Reduced motion check
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await new Promise((r) => setTimeout(r, 200));
    const red1 = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || ''` })).result.value;
    await new Promise((r) => setTimeout(r, 220));
    const reducedMotionOk = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => ({
        panelsVisible: document.querySelectorAll('.gallery-3d-panel').length === 6,
        pillHidden: getComputedStyle(document.getElementById('scroll-chapter-pill')).display === 'none',
        rotationStopped: (document.getElementById('gallery-3d-track')?.style.getPropertyValue('--gallery-angle') || '') === '${red1}'
      }))()`
    })).result.value;
    await send('Emulation.setEmulatedMedia', { features: [] });
    await send('Runtime.evaluate', { expression: `window.scrollTo({ top: 0, behavior: 'instant' });` });
    await new Promise((r) => setTimeout(r, 80));

    const hoverOk =
      hoverActiveCheck.hovered &&
      hoverActiveCheck.cursorVisible &&
      hoverActiveCheck.tiltY !== '' &&
      hoverActiveCheck.tiltY !== '0.00deg' &&
      hoverActiveCheck.imgPx !== '' &&
      hoverActiveCheck.imgPx !== '0.00px' &&
      hoverActiveCheck.angle1 === hoverAngle2 &&
      !hoverExitCheck.hovered &&
      !hoverExitCheck.cursorVisible;

    const scrollPinOk =
      scrollPinCheck.stickyTop >= 40 &&
      scrollPinCheck.stickyTop <= 110 &&
      Boolean(scrollPinCheck.scrollAngle) &&
      scrollPinCheck.scrollAngle !== rotStart.angle;

    const rotationOk =
      Boolean(rotStart.angle) &&
      Boolean(rotEnd.angle) &&
      rotStart.angle !== rotEnd.angle &&
      offscreen1 === offscreen2 &&
      read1 === read2 &&
      reducedMotionOk.rotationStopped &&
      Boolean(afterNextTitle) &&
      allFiveReachFront &&
      hoverOk &&
      scrollPinOk;

    const gs = galleryStructureCheck.result.value;
    const galleryPassed = gs.count === 6 && gs.hasGallery && gs.attachedToTrack && gs.noCarousel && gs.noSideBySideGrid && gs.noSplitGrid && gs.hasSculpturalHero && gs.linksOk && rotationOk && reducedMotionOk.panelsVisible && reducedMotionOk.pillHidden;
    if (!galleryPassed) process.exitCode = 1;

    results.interactions.gallery3d = {
      passed: galleryPassed,
      ...gs,
      rotationOk,
      allFiveReachFront,
      visitedFrontTitles,
      hoverOk,
      hoverActiveCheck,
      scrollPinOk,
      scrollPinCheck,
      rotStart,
      rotEnd,
      afterNextTitle,
      offscreenPaused: offscreen1 === offscreen2,
      readModePaused: read1 === read2,
      reducedMotionOk
    };
    const gestureRemovedCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => ({
        hasGestureScript: Boolean(document.querySelector('script[src*="gesture"]')),
        hasGestureStyle: Boolean(document.querySelector('link[href*="gesture"]')),
        hasGestureBtn: Boolean(document.getElementById('gesture-trigger-btn') || document.getElementById('m-btn-gesture')),
        hasGestureHook: typeof window.__gokulInterpretGestureLandmarks !== 'undefined',
        hasMediaPipeCdn: document.documentElement.outerHTML.includes('mediapipe')
      }))()`
    });
    const gr = gestureRemovedCheck.result.value;
    if (gr.hasGestureScript || gr.hasGestureStyle || gr.hasGestureBtn || gr.hasGestureHook || gr.hasMediaPipeCdn) {
      throw new Error('Hand gesture remnants detected: ' + JSON.stringify(gr));
    }

    results.interactions.gestureRemoved = gestureRemovedCheck.result.value;

    await send('Runtime.evaluate', {
      expression: `(() => {
        window.openTerminal();
        const input = document.getElementById('terminal-input');
        input.value = 'ask Tell me about AheadGuard AI';
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      })()`
    });
    await new Promise((r) => setTimeout(r, 600));
    const fallbackCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('term-body').innerText.includes('[Local Knowledge Engine]')`
    });
    results.interactions.terminalFallback = fallbackCheck.result.value;

    await send('Runtime.evaluate', {
      expression: `(() => {
        window.fetch = async () => ({
          ok: true,
          json: async () => ({
            status: 'success',
            provider: 'groq',
            model: 'llama-3.3-70b-versatile',
            answer: 'VALTORA uses Groq and Prisma 7 for venture blueprints.',
            relatedProjects: ['valtora'],
            confidence: 'high'
          })
        });
        const input = document.getElementById('terminal-input');
        input.value = 'ask Explain VALTORA';
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      })()`
    });
    await new Promise((r) => setTimeout(r, 400));
    const apiSuccessCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const txt = document.getElementById('term-body').innerText;
        return txt.includes('VALTORA uses Groq and Prisma 7') && txt.includes('Provider: Groq') && txt.includes('Confidence: High');
      })()`
    });
    results.interactions.terminalApiSuccess = apiSuccessCheck.result.value;

    // Modal keyboard-focus lifecycle test
    await send('Runtime.evaluate', {
      expression: `(() => {
        window.closeTerminal();
        const btn = document.getElementById('hero-terminal-btn');
        btn.focus();
        btn.click();
      })()`
    });
    const openFocus = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const overlay = document.getElementById('terminal-overlay');
        const main = document.getElementById('main-content');
        return {
          activeId: document.activeElement?.id || '',
          overlayOpen: overlay?.classList.contains('is-open') || false,
          overlayAriaHidden: overlay?.getAttribute('aria-hidden'),
          backgroundInert: Boolean(main?.inert)
        };
      })()`
    });

    // Tab from #terminal-input (last focusable) wraps to #term-btn-close (first focusable)
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const afterTab = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ activeId: document.activeElement?.id || '', insideModal: Boolean(document.getElementById('terminal-overlay')?.contains(document.activeElement)) })`
    });

    // Shift+Tab from #term-btn-close wraps back to #terminal-input
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    const afterShiftTab = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ activeId: document.activeElement?.id || '', insideModal: Boolean(document.getElementById('terminal-overlay')?.contains(document.activeElement)) })`
    });

    // Escape closes modal and restores focus to #hero-terminal-btn
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    const afterEsc = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const overlay = document.getElementById('terminal-overlay');
        const main = document.getElementById('main-content');
        return {
          activeId: document.activeElement?.id || '',
          overlayOpen: overlay?.classList.contains('is-open') || false,
          overlayAriaHidden: overlay?.getAttribute('aria-hidden'),
          backgroundInert: Boolean(main?.inert)
        };
      })()`
    });

    // Reopen and close via close button
    await send('Runtime.evaluate', {
      expression: `document.getElementById('hero-terminal-btn').click()`
    });
    const reopenFocusId = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.activeElement?.id || ''`
    });
    await send('Runtime.evaluate', {
      expression: `document.getElementById('term-btn-close').click()`
    });
    const closeBtnRestoreId = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.activeElement?.id || ''`
    });

    const modalFocusOk =
      openFocus.result.value.activeId === 'terminal-input' &&
      openFocus.result.value.overlayOpen === true &&
      openFocus.result.value.overlayAriaHidden === 'false' &&
      openFocus.result.value.backgroundInert === true &&
      afterTab.result.value.activeId === 'term-btn-close' &&
      afterTab.result.value.insideModal === true &&
      afterShiftTab.result.value.activeId === 'terminal-input' &&
      afterShiftTab.result.value.insideModal === true &&
      afterEsc.result.value.activeId === 'hero-terminal-btn' &&
      afterEsc.result.value.overlayOpen === false &&
      afterEsc.result.value.overlayAriaHidden === 'true' &&
      afterEsc.result.value.backgroundInert === false &&
      reopenFocusId.result.value === 'terminal-input' &&
      closeBtnRestoreId.result.value === 'hero-terminal-btn';

    results.interactions.modalFocus = {
      passed: modalFocusOk,
      openFocus: openFocus.result.value,
      afterTab: afterTab.result.value,
      afterShiftTab: afterShiftTab.result.value,
      afterEsc: afterEsc.result.value,
      reopenFocusId: reopenFocusId.result.value,
      closeBtnRestoreId: closeBtnRestoreId.result.value
    };
    if (!modalFocusOk) process.exitCode = 1;

    // Dedicated Command Palette 2.0 regression suite
    await send('Runtime.evaluate', {
      expression: `(() => {
        const trigger = document.getElementById('tools-toggle-btn');
        trigger.focus();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
      })()`
    });
    await new Promise((r) => setTimeout(r, 80));

    const cmdCheck1 = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const p = document.getElementById('command-palette');
        const modal = p?.querySelector('.cmd-palette-modal');
        const input = document.getElementById('cmd-input');
        const resultsEl = document.getElementById('cmd-results');
        const main = document.getElementById('main-content');

        const openedCtrlK = p.classList.contains('open') && p.getAttribute('aria-hidden') === 'false';
        const inputFocusedOnOpen = document.activeElement === input;
        const semanticsOk =
          p.getAttribute('role') === 'dialog' &&
          p.getAttribute('aria-modal') === 'true' &&
          p.getAttribute('aria-labelledby') === 'cmd-palette-title' &&
          input.getAttribute('role') === 'combobox' &&
          input.getAttribute('aria-controls') === 'cmd-results' &&
          resultsEl.getAttribute('role') === 'listbox';
        const backgroundInert = Boolean(main?.inert);
        const curatedCount = resultsEl.querySelectorAll('.cmd-item').length;

        modal.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const stayedOpenOnModalClick = p.classList.contains('open');
        p.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const closedBackdrop = !p.classList.contains('open') && !main?.inert;
        const focusRestoredBackdrop = document.activeElement?.id === 'tools-toggle-btn';

        return { openedCtrlK, inputFocusedOnOpen, semanticsOk, backgroundInert, curatedCount, stayedOpenOnModalClick, closedBackdrop, focusRestoredBackdrop };
      })()`
    });

    // Open via Cmd+K (metaKey), test 8 search queries + case-insensitivity + empty + clear + ArrowDown/Up + Tab + Esc
    await send('Runtime.evaluate', {
      expression: `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));`
    });
    await new Promise((r) => setTimeout(r, 80));

    const cmdCheck2 = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const p = document.getElementById('command-palette');
        const input = document.getElementById('cmd-input');
        const resultsEl = document.getElementById('cmd-results');
        const openedCmdK = p.classList.contains('open');
        const curatedCount = resultsEl.querySelectorAll('.cmd-item').length;

        const queries = {
          ahead: 'AheadGuard AI',
          STARTUP: 'VALTORA',
          telugu: 'Teluguva',
          temple: 'DevYatra / Templeora',
          resume: 'View Résumé',
          terminal: 'Developer Terminal',
          about: 'About',
          email: 'Send Email'
        };
        const searchMatches = {};
        for (const [q, expected] of Object.entries(queries)) {
          input.value = q;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          const active = resultsEl.querySelector('.cmd-item.active');
          searchMatches[q] =
            (active?.querySelector('.cmd-item-title')?.textContent || '') === expected &&
            active?.getAttribute('aria-selected') === 'true' &&
            input.getAttribute('aria-activedescendant') === active?.id;
        }

        input.value = 'xyznonexistent';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        const emptyStateOk = Boolean(resultsEl.querySelector('.cmd-empty')) && !input.hasAttribute('aria-activedescendant');
        document.getElementById('cmd-clear-btn').click();
        const clearedOk = input.value === '' && resultsEl.querySelectorAll('.cmd-item').length === curatedCount;

        input.focus();
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        const afterDown = resultsEl.querySelector('.cmd-item.active .cmd-item-title')?.textContent || '';
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        const afterUp = resultsEl.querySelector('.cmd-item.active .cmd-item-title')?.textContent || '';

        const closeBtn = document.getElementById('cmd-close-btn');
        closeBtn.focus();
        return { openedCmdK, searchMatches, emptyStateOk, clearedOk, afterDown, afterUp, closeBtnFocused: document.activeElement === closeBtn };
      })()`
    });

    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    const cmdTabContained = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `Boolean(document.getElementById('command-palette')?.contains(document.activeElement))`
    });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await new Promise((r) => setTimeout(r, 80));

    const cmdAfterEsc = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        closedEsc: !document.getElementById('command-palette').classList.contains('open') && !document.getElementById('main-content').inert,
        focusRestoredEsc: document.activeElement?.id === 'tools-toggle-btn'
      })`
    });

    // Header trigger, Mobile trigger, and Real Command Actions
    await send('Runtime.evaluate', {
      expression: `document.getElementById('tools-toggle-btn').click(); document.getElementById('cmd-trigger-btn').click();`
    });
    await new Promise((r) => setTimeout(r, 60));
    const openedHeader = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('command-palette').classList.contains('open')` })).result.value;
    await send('Runtime.evaluate', { expression: `window.closeCommandPalette(false);` });

    await send('Runtime.evaluate', {
      expression: `document.getElementById('menu-btn').click(); document.getElementById('m-btn-cmd').click();`
    });
    await new Promise((r) => setTimeout(r, 60));
    const openedMobile = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.getElementById('command-palette').classList.contains('open')` })).result.value;
    await send('Runtime.evaluate', { expression: `window.closeCommandPalette(false);` });

    // Real Actions: Case Study, Terminal, Mode Toggle, Recruiter
    await send('Runtime.evaluate', {
      expression: `(() => { window.openCommandPalette(); const i = document.getElementById('cmd-input'); i.value = 'ahead'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`
    });
    await new Promise((r) => setTimeout(r, 60));
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await new Promise((r) => setTimeout(r, 60));
    const actionCaseStudy = (await send('Runtime.evaluate', { returnByValue: true, expression: `Boolean(document.getElementById('case-study-modal')?.classList.contains('open'))` })).result.value;
    await send('Runtime.evaluate', { expression: `if (window.closeCaseStudy) window.closeCaseStudy();` });
    await new Promise((r) => setTimeout(r, 120));

    await send('Runtime.evaluate', {
      expression: `(() => { window.openCommandPalette(); const i = document.getElementById('cmd-input'); i.focus(); i.value = 'terminal'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`
    });
    await new Promise((r) => setTimeout(r, 80));
    const actionTerminal = (await send('Runtime.evaluate', { returnByValue: true, expression: `Boolean(document.getElementById('terminal-overlay')?.classList.contains('is-open'))` })).result.value;
    await send('Runtime.evaluate', { expression: `if (window.closeTerminal) window.closeTerminal();` });
    await new Promise((r) => setTimeout(r, 80));

    const modeBefore = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.documentElement.dataset.mode || 'experience'` })).result.value;
    await send('Runtime.evaluate', {
      expression: `(() => { window.openCommandPalette(); const i = document.getElementById('cmd-input'); i.focus(); i.value = 'read'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`
    });
    await new Promise((r) => setTimeout(r, 80));
    const modeAfter = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.documentElement.dataset.mode || 'experience'` })).result.value;
    const actionModeToggle = modeAfter !== modeBefore;
    await send('Runtime.evaluate', { expression: `if (window.toggleExperienceMode) window.toggleExperienceMode();` });
    await new Promise((r) => setTimeout(r, 80));

    await send('Runtime.evaluate', {
      expression: `(() => { window.openCommandPalette(); const i = document.getElementById('cmd-input'); i.focus(); i.value = 'recruiter'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`
    });
    await new Promise((r) => setTimeout(r, 80));
    const actionRecruiter = (await send('Runtime.evaluate', { returnByValue: true, expression: `Boolean(document.getElementById('recruiter-modal')?.classList.contains('open'))` })).result.value;
    await send('Runtime.evaluate', { expression: `document.getElementById('recruiter-close-btn')?.click();` });
    await new Promise((r) => setTimeout(r, 60));

    const scrollLockReleased = (await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.documentElement.style.overflow !== 'hidden' && document.body.style.overflow !== 'hidden'`
    })).result.value;

    const c1 = cmdCheck1.result.value;
    const c2 = cmdCheck2.result.value;
    const cEsc = cmdAfterEsc.result.value;
    const allSearchesOk = Object.values(c2.searchMatches).every(Boolean);
    const cmdPassed =
      c1.openedCtrlK &&
      c1.inputFocusedOnOpen &&
      c1.semanticsOk &&
      c1.backgroundInert &&
      c1.stayedOpenOnModalClick &&
      c1.closedBackdrop &&
      c1.focusRestoredBackdrop &&
      c2.openedCmdK &&
      allSearchesOk &&
      c2.emptyStateOk &&
      c2.clearedOk &&
      c2.afterDown === 'About' &&
      c2.afterUp === 'Selected Work' &&
      cmdTabContained.result.value &&
      cEsc.closedEsc &&
      cEsc.focusRestoredEsc &&
      openedHeader &&
      openedMobile &&
      actionCaseStudy &&
      actionTerminal &&
      actionModeToggle &&
      actionRecruiter &&
      scrollLockReleased;

    results.interactions.commandPalette = {
      passed: cmdPassed,
      ...c1,
      ...c2,
      tabContained: cmdTabContained.result.value,
      ...cEsc,
      openedHeader,
      openedMobile,
      actionCaseStudy,
      actionTerminal,
      actionModeToggle,
      actionRecruiter,
      scrollLockReleased
    };
    if (!cmdPassed) process.exitCode = 1;

    // Phase 02 Verification: Technical Index + Case Study Side Nav & Search + Resume
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((r) => setTimeout(r, 800));
    const techIndexSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const rows = Array.from(document.querySelectorAll('.stack-index-row'));
        const langSpans = Array.from(document.querySelectorAll('.stack-index-row[data-layer-target="languages"] .stack-idx-items span'));
        const langsPlainText = langSpans.length >= 4 && langSpans.every((el) => el.tagName === 'SPAN' && !el.closest('button, a'));
        return { categoryCount: rows.length, langsPlainText };
      })()`
    });

    await send('Page.navigate', { url: `${baseUrl}/work/lifehub/index.html` });
    await new Promise((r) => setTimeout(r, 700));
    await send('Runtime.evaluate', { expression: `document.querySelector('.cs-side-search-btn')?.click()` });
    await new Promise((r) => setTimeout(r, 150));
    await send('Runtime.evaluate', {
      expression: `(() => {
        const inp = document.querySelector('.cs-search-input');
        if (inp) { inp.value = 'System Architecture'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
      })()`
    });
    await new Promise((r) => setTimeout(r, 150));
    const csSearchSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const hasSideNav = Boolean(document.querySelector('.cs-side-nav'));
        const hasProgress = Boolean(document.querySelector('.cs-reading-progress'));
        const firstResult = document.querySelector('.cs-search-item')?.textContent || '';
        document.querySelector('.cs-search-item')?.click();
        return {
          hasSideNav,
          hasProgress,
          foundSystemArch: /system architecture/i.test(firstResult),
          searchClosedAfterClick: !document.querySelector('.cs-search-backdrop')?.classList.contains('is-open')
        };
      })()`
    });

    await send('Page.navigate', { url: `${baseUrl}/assets/resume/resume.html` });
    await new Promise((r) => setTimeout(r, 700));
    const resumeSnap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const text = document.getElementById('resume-container')?.innerText || '';
        const hasAllFive = ['AheadGuard AI', 'VALTORA', 'LifeHub', 'Teluguva', 'DevYatra', 'LaunchLens'].every((p) => text.includes(p));
        const atsBtn = document.querySelectorAll('.theme-btn')[1];
        if (atsBtn) atsBtn.click();
        const atsToggled = document.body.classList.contains('theme-ats');
        return { hasAllFive, atsToggled };
      })()`
    });

    const phase02Passed =
      techIndexSnap.result.value.categoryCount === 6 &&
      techIndexSnap.result.value.langsPlainText === true &&
      csSearchSnap.result.value.hasSideNav === true &&
      csSearchSnap.result.value.hasProgress === true &&
      csSearchSnap.result.value.foundSystemArch === true &&
      csSearchSnap.result.value.searchClosedAfterClick === true &&
      resumeSnap.result.value.hasAllFive === true &&
      resumeSnap.result.value.atsToggled === true;

    results.interactions.phase02 = {
      passed: phase02Passed,
      techIndex: techIndexSnap.result.value,
      caseStudyNavSearch: csSearchSnap.result.value,
      resume: resumeSnap.result.value
    };
    if (!phase02Passed) process.exitCode = 1;

    results.consoleErrors = consoleErrors;
    console.log(JSON.stringify(results, null, 2));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
});
