const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { resolveChromePath } = require('../lib/resolve-chrome');

const rootDir = path.resolve(__dirname, '..', '..');
const afterDir = path.join(rootDir, 'artifacts', 'visual-parity', 'gokul-after');
const desktopDir = path.join(rootDir, 'artifacts', 'visual-parity', 'desktop');
const tabletDir = path.join(rootDir, 'artifacts', 'visual-parity', 'tablet');
const mobileDir = path.join(rootDir, 'artifacts', 'visual-parity', 'mobile');
for (const d of [afterDir, desktopDir, tabletDir, mobileDir]) fs.mkdirSync(d, { recursive: true });

const viewports = [
  { width: 1440, height: 900, mobile: false, name: '1440x900', dir: desktopDir },
  { width: 1366, height: 768, mobile: false, name: '1366x768', dir: desktopDir },
  { width: 1024, height: 768, mobile: false, name: '1024x768', dir: desktopDir },
  { width: 768, height: 1024, mobile: true, name: '768x1024', dir: tabletDir },
  { width: 390, height: 844, mobile: true, name: '390x844', dir: mobileDir },
  { width: 360, height: 800, mobile: true, name: '360x800', dir: mobileDir },
  { width: 320, height: 700, mobile: true, name: '320x700', dir: mobileDir }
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

server.listen(0, async () => {
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-resp-'));
  const chromePath = resolveChromePath();
  const chrome = spawn(chromePath, [
    ...(process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
    '--headless=new',
    '--disable-gpu',
    '--remote-debugging-port=9240',
    `--user-data-dir=${tempDir}`,
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 250));
      try {
        const res = await fetch('http://127.0.0.1:9240/json/list');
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

    const results = [];

    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.mobile ? 2 : 1,
        mobile: vp.mobile
      });
      await send('Page.navigate', { url: `${baseUrl}/` });
      await new Promise((r) => setTimeout(r, 1800));

      const metrics = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `({
          docW: document.documentElement.scrollWidth,
          winW: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth
        })`
      });
      results.push({ viewport: vp.name, ...metrics.result.value });

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(shot.data, 'base64');
      fs.writeFileSync(path.join(vp.dir, `gokul-hero-${vp.name}.png`), buf);
      fs.writeFileSync(path.join(afterDir, `gokul-hero-${vp.name}.png`), buf);
    }

    // Capture major sections on 1440x900
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((r) => setTimeout(r, 1800));
    for (const sec of ['work', 'about', 'stack', 'journey', 'contact']) {
      await send('Runtime.evaluate', { expression: `document.getElementById("${sec}").scrollIntoView()` });
      await new Promise((r) => setTimeout(r, 500));
      const ss = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(afterDir, `gokul-${sec}-1440x900.png`), Buffer.from(ss.data, 'base64'));
    }

    console.log(JSON.stringify({ viewports: results }, null, 2));
    ws.close();
    if (results.some((r) => r.overflow)) process.exitCode = 1;
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
});
