const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { resolveChromePath } = require('../lib/resolve-chrome');

const rootDir = path.resolve(__dirname, '..', '..');

const routes = [
  '/',
  '/work/aheadguard/index.html',
  '/work/valtora/index.html',
  '/work/lifehub/index.html',
  '/work/teluguva/index.html',
  '/work/devyatra/index.html',
  '/work/launchlens/index.html',
  '/privacy.html'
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

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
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
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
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
  return { ws, send };
}

const AUDIT_EXPRESSION = `(() => {
  function parseRgba(str) {
    if (!str || str === 'transparent') return [0, 0, 0, 0];
    const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
    if (!m) return [0, 0, 0, 0];
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }
  function blend(fg, bg) {
    const a = fg[3];
    return [
      Math.round(fg[0] * a + bg[0] * (1 - a)),
      Math.round(fg[1] * a + bg[1] * (1 - a)),
      Math.round(fg[2] * a + bg[2] * (1 - a)),
      1
    ];
  }
  function effectiveBg(el) {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      chain.unshift(getComputedStyle(cur).backgroundColor);
      cur = cur.parentElement;
    }
    let acc = [243, 243, 241, 1]; // fallback paper
    for (const bgStr of chain) {
      const parsed = parseRgba(bgStr);
      if (parsed[3] > 0) acc = parsed[3] >= 0.999 ? parsed : blend(parsed, acc);
    }
    return acc;
  }
  function luminance([r, g, b]) {
    const [rs, gs, bs] = [r, g, b].map(c => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }
  function contrastRatio(fg, bg) {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function selectorFor(el) {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className.trim()
      ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.')
      : '';
    return el.tagName.toLowerCase() + id + cls;
  }

  const all = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,a,button,span,li,label,input,td,th,div'));
  let inspected = 0;
  let passed = 0;
  const failures = [];
  const seen = new Set();

  for (const el of all) {
    // Only check leaf-ish elements with direct non-empty text
    const directText = Array.from(el.childNodes)
      .filter(n => n.nodeType === 3)
      .map(n => n.textContent.trim())
      .join(' ')
      .trim();
    if (!directText) continue;

    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;

    const fgRaw = parseRgba(st.webkitTextFillColor || st.color);
    const bg = effectiveBg(el);
    const fg = fgRaw[3] < 0.999 ? blend(fgRaw, bg) : fgRaw;
    const ratio = contrastRatio(fg, bg);

    const fontSize = parseFloat(st.fontSize) || 16;
    const weight = parseInt(st.fontWeight, 10) || 400;
    const isLarge = fontSize >= 24 || (fontSize >= 18.66 && weight >= 700);
    const threshold = isLarge ? 3.0 : 4.5;

    inspected++;
    if (ratio >= threshold) {
      passed++;
    } else {
      const key = selectorFor(el) + '|' + directText.slice(0, 30);
      if (!seen.has(key)) {
        seen.add(key);
        failures.push({
          selector: selectorFor(el),
          text: directText.slice(0, 50),
          fg: 'rgb(' + fg.slice(0, 3).join(',') + ')',
          bg: 'rgb(' + bg.slice(0, 3).join(',') + ')',
          ratio: Number(ratio.toFixed(2)),
          required: threshold
        });
      }
    }
  }
  return { inspected, passed, failedCount: failures.length, failures };
})()`;

server.listen(0, async () => {
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-wcag-'));
  const chromePath = resolveChromePath();
  const chrome = spawn(chromePath, [
    ...(process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
    '--headless=new',
    '--disable-gpu',
    '--remote-debugging-port=9239',
    `--user-data-dir=${tempDir}`,
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 250));
      try {
        const res = await fetch('http://127.0.0.1:9239/json/list');
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page');
        if (page) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
    }
    if (!wsUrl) throw new Error('Chrome CDP failed to start');

    const { ws, send } = await cdpSession(wsUrl);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const report = { routes: {}, totalFailures: 0 };

    for (const r of routes) {
      await send('Page.navigate', { url: `${baseUrl}${r}` });
      await new Promise((res) => setTimeout(res, 1500));
      const res = await send('Runtime.evaluate', { returnByValue: true, expression: AUDIT_EXPRESSION });
      report.routes[r] = res.result.value;
      report.totalFailures += res.result.value.failedCount;
    }

    // Also open Terminal on homepage and audit it
    await send('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((res) => setTimeout(res, 1500));
    await send('Runtime.evaluate', { expression: 'window.openTerminal()' });
    await new Promise((res) => setTimeout(res, 300));
    const termRes = await send('Runtime.evaluate', { returnByValue: true, expression: AUDIT_EXPRESSION });
    report.routes['terminal-open'] = termRes.result.value;
    report.totalFailures += termRes.result.value.failedCount;
    await send('Runtime.evaluate', { expression: 'if (window.closeTerminal) window.closeTerminal()' });
    await new Promise((res) => setTimeout(res, 150));

    // Audit Command Palette 2.0 in default open state & filtered/selected state
    await send('Runtime.evaluate', { expression: 'window.openCommandPalette()' });
    await new Promise((res) => setTimeout(res, 250));
    const cmdDefaultRes = await send('Runtime.evaluate', { returnByValue: true, expression: AUDIT_EXPRESSION });
    report.routes['command-palette-default'] = cmdDefaultRes.result.value;
    report.totalFailures += cmdDefaultRes.result.value.failedCount;

    await send('Runtime.evaluate', {
      expression: `(() => { const i = document.getElementById('cmd-input'); i.value = 'ahead'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`
    });
    await new Promise((res) => setTimeout(res, 150));
    const cmdFilteredRes = await send('Runtime.evaluate', { returnByValue: true, expression: AUDIT_EXPRESSION });
    report.routes['command-palette-filtered'] = cmdFilteredRes.result.value;
    report.totalFailures += cmdFilteredRes.result.value.failedCount;
    await send('Runtime.evaluate', { expression: 'if (window.closeCommandPalette) window.closeCommandPalette(false)' });

    console.log(JSON.stringify(report, null, 2));
    ws.close();
    if (report.totalFailures > 0) process.exitCode = 1;
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
});
