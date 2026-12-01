const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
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
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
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
        const crystalOk = Boolean(document.getElementById('webgl-canvas')) && Boolean(window.gokulArtifactInstallation);
        const captionRemoved = !document.querySelector('.artifact-caption') && !document.body.innerText.includes('FIG. 01 / INTELLIGENCE, IN FORM');
        const previewsOk = ['aheadguard-preview-frame', 'valtora-preview-frame', 'lifehub-preview-frame', 'teluguva-preview-frame', 'devyatra-preview-frame']
          .every(c => Boolean(document.querySelector('.' + c)));
        return { opened, closed, crystalOk, captionRemoved, previewsOk };
      })()`
    });
    results.interactions.toolsAndCrystal = toolsOk.result.value;

    // Carousel & Crystal Core 4-mode interaction assertions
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

    // Pointer drag-to-orbit should rotate without navigating away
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

    // Crystal Core 4 modes
    const crystalModes = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const modes = ['harmonic', 'core', 'neural', 'orbit'];
        return modes.map(m => {
          const btn = document.querySelector('.mode-chip[data-spatial-mode="' + m + '"]');
          btn.click();
          return {
            mode: m,
            activeClass: btn.classList.contains('active'),
            apiMode: window.gokulArtifactInstallation ? window.gokulArtifactInstallation.getMode() : null
          };
        });
      })()`
    });

    // Reduced motion check
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await new Promise((r) => setTimeout(r, 200));
    const reducedMotionOk = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => ({
        cardsVisible: document.querySelectorAll('#hero-orbital-ring .orbital-card').length === 5,
        controlsVisible: Boolean(document.getElementById('carousel-next-btn'))
      }))()`
    });
    await send('Emulation.setEmulatedMedia', { features: [] });

    results.interactions.carouselAndCrystal = {
      initial: carouselInitial.result.value,
      afterNext: afterNext.result.value,
      afterPrev: afterPrev.result.value,
      afterDot4: afterDot4.result.value,
      afterKey: afterKey.result.value,
      afterDrag: afterDrag.result.value,
      crystalModes: crystalModes.result.value,
      reducedMotionOk: reducedMotionOk.result.value
    };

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

    results.consoleErrors = consoleErrors;
    console.log(JSON.stringify(results, null, 2));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
});
