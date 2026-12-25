const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..', '..');
const vercel = JSON.parse(fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'site.webmanifest'), 'utf8'));
const robots = fs.readFileSync(path.join(rootDir, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');

const htmlFiles = [
  'index.html', 'privacy.html', '404.html', 'assets/resume/resume.html',
  'work/aheadguard/index.html', 'work/valtora/index.html',
  'work/lifehub/index.html', 'work/teluguva/index.html', 'work/devyatra/index.html',
  'work/launchlens/index.html'
];

// 1. Internal links & assets
const broken = [];
let checkedInternalRefs = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(rootDir, file), 'utf8');
  const dir = path.dirname(file);
  for (const m of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    const val = m[1];
    if (!val || val.startsWith('#') || val.startsWith('http') || val.startsWith('mailto:') || val.startsWith('data:') || val.startsWith('tel:')) continue;
    checkedInternalRefs++;
    const clean = val.split('#')[0].split('?')[0];
    const target = clean.startsWith('/') ? clean.slice(1) : path.normalize(path.join(dir, clean));
    const full = path.join(rootDir, target);
    const resolved = fs.existsSync(full) && fs.statSync(full).isDirectory() ? path.join(full, 'index.html') : full;
    if (!fs.existsSync(resolved)) broken.push({ file, val, resolved });
  }
}

// 2. SEO & Canonical consistency
const seoFiles = [
  'index.html', 'privacy.html',
  'work/aheadguard/index.html', 'work/valtora/index.html',
  'work/lifehub/index.html', 'work/teluguva/index.html', 'work/devyatra/index.html',
  'work/launchlens/index.html'
];
const seoFailures = [];
for (const file of seoFiles) {
  const html = fs.readFileSync(path.join(rootDir, file), 'utf8');
  if (!/<link rel="canonical" href="https:\/\/gokul-labs\.vercel\.app/.test(html)) seoFailures.push(`${file}: missing canonical`);
  if (file === 'privacy.html' && !/<link rel="canonical" href="https:\/\/gokul-labs\.vercel\.app\/privacy"/.test(html)) {
    seoFailures.push('privacy.html: canonical must be https://gokul-labs.vercel.app/privacy');
  }
  if (!/<meta property="og:image"/.test(html)) seoFailures.push(`${file}: missing og:image`);
  if (!/<meta name="twitter:card"/.test(html)) seoFailures.push(`${file}: missing twitter:card`);
  if (!/href="\/favicon\.svg"/.test(html)) seoFailures.push(`${file}: missing /favicon.svg`);
  if (!/rel="manifest" href="\/site\.webmanifest"/.test(html)) seoFailures.push(`${file}: missing /site.webmanifest`);
}

// 3. Security headers & sitemap
const headerKeys = vercel.headers[0].headers.map((h) => h.key);
const requiredHeaders = [
  'Content-Security-Policy', 'Strict-Transport-Security',
  'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy'
];
const missingHeaders = requiredHeaders.filter((k) => !headerKeys.includes(k));
const sitemapValid = sitemap.includes('https://gokul-labs.vercel.app/privacy</loc>') && !sitemap.includes('/privacy.html');
const manifestIconsOk = manifest.icons.every((i) => fs.existsSync(path.join(rootDir, i.src.replace(/^\//, ''))));
const robotsOk = robots.includes('Allow: /') && robots.includes('Disallow: /api/') && robots.includes('https://gokul-labs.vercel.app/sitemap.xml');

const result = {
  checkedInternalRefs,
  broken,
  seoFailures,
  missingHeaders,
  sitemapValid,
  manifestIconsOk,
  robotsOk
};
console.log(JSON.stringify(result, null, 2));

if (broken.length || seoFailures.length || missingHeaders.length || !sitemapValid || !manifestIconsOk || !robotsOk) {
  process.exit(1);
}
