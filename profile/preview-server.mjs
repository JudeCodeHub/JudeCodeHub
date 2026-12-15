#!/usr/bin/env node
// Local-only preview: serves the repo root as static files and generates a
// preview.html that shows every card in both light and dark, at GitHub's
// README content width (just under 1280px wide originals).
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readdirSync } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const CARDS_DIR = path.join(__dirname, 'cards');

function section(title, names, bust) {
  const rows = names.map((n) => `
    <div class="row">
      <div class="col"><div class="label">light — ${n}</div><img src="/profile/cards/${n}-light.svg?v=${bust}" alt="${n} light"></div>
      <div class="col dark-bg"><div class="label">dark — ${n}</div><img src="/profile/cards/${n}-dark.svg?v=${bust}" alt="${n} dark"></div>
    </div>`).join('\n');
  return `<h2>${title}</h2>${rows}`;
}

async function buildPreviewHtml() {
  const files = readdirSync(CARDS_DIR).filter((f) => f.endsWith('-light.svg')).map((f) => f.replace('-light.svg', ''));
  const order = ['header', 'about', 'stack', 'stats', 'languages', 'streak', 'projects-heading'];
  const projectNames = files.filter((f) => f.startsWith('project-')).sort();
  const linkNames = files.filter((f) => f.startsWith('link-')).sort();
  const known = new Set([...order, 'footer', ...projectNames, ...linkNames]);
  const rest = files.filter((f) => !known.has(f));
  const bust = Date.now();

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<meta http-equiv="Expires" content="0">
<title>Profile card preview</title>
<style>
  body{background:#0d1117;color:#e6edf3;font-family:system-ui,sans-serif;margin:0;padding:24px}
  h1{font-size:20px} h2{font-size:15px;margin-top:40px;color:#8b949e;text-transform:uppercase;letter-spacing:1px}
  .row{display:flex;gap:24px;margin-bottom:24px;max-width:1300px}
  .col{flex:1;min-width:0}
  .col.dark-bg{background:#0d1117}
  .col:not(.dark-bg){background:#fbf3ec}
  .col{padding:12px;border-radius:12px}
  .label{font-size:11px;color:#8b949e;margin-bottom:8px}
  img{width:100%;height:auto;display:block;border-radius:8px}
  .readme-note{color:#8b949e;font-size:13px;margin-bottom:24px}
</style>
</head>
<body>
<h1>Profile card preview (full width ≈ GitHub README content width, 1280px source)</h1>
<p class="readme-note">Built at ${new Date(bust).toISOString()}. Every SVG below is loaded exactly as README.md will load it, with a cache-busting query string so this build is always what you see. Left column = light background, right column = dark background.</p>
${section('Header', ['header'], bust)}
${section('About', ['about'], bust)}
${section('Stack', ['stack'], bust)}
${section('Stats + Languages', ['stats', 'languages'], bust)}
${section('Projects', ['projects-heading', ...projectNames], bust)}
${section('Links', linkNames, bust)}
${section('Footer', ['footer'], bust)}
${rest.length ? section('Other', rest, bust) : ''}
</body>
</html>`;
  await writeFile(path.join(__dirname, 'preview.html'), html, 'utf8');
}

const MIME = { '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };

async function readmePreviewHtml() {
  const body = await readFile(path.join(ROOT, 'README.md'), 'utf8');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
<title>README.md preview (as GitHub would render it)</title>
<style>
  body{background:#ffffff;margin:0;padding:32px 16px;display:flex;justify-content:center}
  .container{max-width:1012px;width:100%}
</style>
</head>
<body><div class="container">${body}</div></body>
</html>`;
}

async function serve(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/profile/preview.html';
  if (urlPath === '/readme') {
    const html = await readmePreviewHtml();
    res.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
    res.end(html);
    return;
  }
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  try {
    const data = await readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

await buildPreviewHtml();
const port = process.env.PORT || 4173;
createServer((req, res) => { serve(req, res); }).listen(port, () => {
  console.log(`Preview ready: http://localhost:${port}/`);
});
