const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { resolveChromePath } = require('../lib/resolve-chrome');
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
  '/work/devyatra/index.html'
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
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let msgId = 1;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(data.params.exceptionDetails.text || 'Exception thrown');
    }
    if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
      consoleErrors.push(data.params.args.map((a) => a.value || a.description).join(' '));
    }
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = msgId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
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
        s3: document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active')
      })`
    });
    await waitForEval(`document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active')`);
    const s3Snap = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        s1: document.querySelector('[data-intro-scene="1"]')?.classList.contains('is-active'),
        s2: document.querySelector('[data-intro-scene="2"]')?.classList.contains('is-active'),
        s3: document.querySelector('[data-intro-scene="3"]')?.classList.contains('is-active')
      })`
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
      s3Snap.result.value.s1 === false && s3Snap.result.value.s2 === false && s3Snap.result.value.s3 === true &&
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
          && !window.gokulArtifactInstallation
          && !window.THREE;
        const captionRemoved = !document.querySelector('.artifact-caption') && !document.body.innerText.includes('FIG. 01 / INTELLIGENCE, IN FORM');
        const previewsOk = ['aheadguard-preview-frame', 'valtora-preview-frame', 'lifehub-preview-frame', 'teluguva-preview-frame', 'devyatra-preview-frame']
          .every(c => Boolean(document.querySelector('.' + c)));
        return { opened, closed, crystalRemoved, captionRemoved, previewsOk };
      })()`
    });
    results.interactions.toolsAndCrystalRemoval = toolsOk.result.value;

    // Carousel interaction assertions
    const carouselInitial = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const cards = Array.from(document.querySelectorAll('#hero-orbital-ring .orbital-card'));
        const titles = cards.map(c => c.dataset.projectTitle);
        const label = document.getElementById('carousel-active-label')?.textContent || '';
        return { count: cards.length, titles, label };
      })()`
    });

    await send('Runtime.evaluate', { expression: `document.getElementById('carousel-next-btn').click();` });
    await new Promise((r) => setTimeout(r, 350));
    const afterNext = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('carousel-active-label')?.textContent || ''`
    });

    await send('Runtime.evaluate', { expression: `document.getElementById('carousel-prev-btn').click();` });
    await new Promise((r) => setTimeout(r, 350));
    const afterPrev = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('carousel-active-label')?.textContent || ''`
    });

    await send('Runtime.evaluate', { expression: `document.querySelectorAll('#carousel-dots .carousel-dot')[3].click();` });
    await new Promise((r) => setTimeout(r, 350));
    const afterDot4 = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('carousel-active-label')?.textContent || ''`
    });

    await send('Runtime.evaluate', {
      expression: `document.querySelector('.avi-hero-stage').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));`
    });
    await new Promise((r) => setTimeout(r, 350));
    const afterKey = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('carousel-active-label')?.textContent || ''`
    });

    await send('Runtime.evaluate', {
      expression: `(() => {
        const ring = document.getElementById('hero-orbital-ring');
        ring.dispatchEvent(new PointerEvent('pointerdown', { clientX: 500, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: 240, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointerup', { clientX: 240, bubbles: true }));
      })()`
    });
    await new Promise((r) => setTimeout(r, 350));
    const afterDrag = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ url: location.pathname, label: document.getElementById('carousel-active-label')?.textContent || '' })`
    });

    // Verify hand gesture recognition has been completely removed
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

    // Reduced motion check
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await new Promise((r) => setTimeout(r, 200));
    const reducedMotionOk = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => ({
        cardsVisible: document.querySelectorAll('#hero-orbital-ring .orbital-card').length === 5,
        controlsVisible: Boolean(document.getElementById('carousel-next-btn')),
        autoplayDisabledInReducedMotion: !window.gokulHeroCarousel.getState().canAutoplay
      }))()`
    });
    await send('Emulation.setEmulatedMedia', { features: [] });

    // Autoplay lifecycle verification (initial state, pause/resume, hover, focus, 5-project loop, mobile scroll)
    const autoplayStateInitial = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        window.gokulHeroCarousel.goTo(0);
        window.gokulHeroCarousel.resume();
        const st = window.gokulHeroCarousel.getState();
        return {
          startsAtAheadGuard: st.activeTitle === 'AheadGuard AI',
          autoplayActive: st.isAutoplayActive && !st.userPaused
        };
      })()`
    });

    const autoplayControlsCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btn = document.getElementById('carousel-autoplay-btn');
        const stage = document.querySelector('.avi-hero-stage');
        btn.click();
        const pausedState = window.gokulHeroCarousel.getState();
        const pausedAria = btn.getAttribute('aria-pressed');
        btn.click();
        const resumedState = window.gokulHeroCarousel.getState();

        stage.dispatchEvent(new Event('pointerenter'));
        const hoverPaused = !window.gokulHeroCarousel.getState().canAutoplay;
        stage.dispatchEvent(new Event('pointerleave'));
        const hoverResumed = window.gokulHeroCarousel.getState().canAutoplay;

        stage.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        const focusPaused = !window.gokulHeroCarousel.getState().canAutoplay;
        stage.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
        const focusResumed = window.gokulHeroCarousel.getState().canAutoplay;

        // Verify 5-project sequence + wrap-around to AheadGuard AI
        const sequence = [];
        window.gokulHeroCarousel.goTo(0);
        for (let i = 0; i < 6; i++) {
          sequence.push(window.gokulHeroCarousel.getState().activeTitle);
          window.gokulHeroCarousel.next();
        }

        return {
          pausedWorked: pausedState.userPaused && !pausedState.isAutoplayActive && pausedAria === 'true',
          resumedWorked: !resumedState.userPaused && resumedState.isAutoplayActive,
          hoverPaused,
          hoverResumed,
          focusPaused,
          focusResumed,
          sequence
        };
      })()`
    });

    // Mobile horizontal scroll movement check at 390x844
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await new Promise((r) => setTimeout(r, 250));
    const mobileScrollCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const ring = document.getElementById('hero-orbital-ring');
        window.gokulHeroCarousel.goTo(0);
        const beforeLeft = ring.scrollLeft;
        window.gokulHeroCarousel.next();
        return { beforeLeft, targetTitle: window.gokulHeroCarousel.getState().activeTitle };
      })()`
    });
    await new Promise((r) => setTimeout(r, 450));
    const mobileAfterLeft = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.getElementById('hero-orbital-ring').scrollLeft`
    });
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    results.interactions.carousel = {
      initial: carouselInitial.result.value,
      afterNext: afterNext.result.value,
      afterPrev: afterPrev.result.value,
      afterDot4: afterDot4.result.value,
      afterKey: afterKey.result.value,
      afterDrag: afterDrag.result.value,
      reducedMotionOk: reducedMotionOk.result.value,
      autoplayInitial: autoplayStateInitial.result.value,
      autoplayControls: autoplayControlsCheck.result.value,
      mobileScrollAutoplay: {
        ...mobileScrollCheck.result.value,
        afterLeft: mobileAfterLeft.result.value,
        movedHorizontally: mobileAfterLeft.result.value > mobileScrollCheck.result.value.beforeLeft
      }
    };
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

    results.consoleErrors = consoleErrors;
    console.log(JSON.stringify(results, null, 2));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
});
