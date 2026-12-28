// Renders the product screens in screens/*.html to public/screens/<name>.jpg (1440×900).
//
//   conda run -n venv_qonesolution node scripts/media/render-screens.mjs [name ...]
//
// The screens are plain HTML pages with realistic data, used as the pictures of the
// app/ERP/AI projects in the portfolio, on the About page and in the About film.
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = path.join(root, 'screens');
const out = path.join(root, 'public/screens');
mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const names = readdirSync(src).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((n) => !only.length || only.includes(n));
const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const b = await puppeteer.launch({ executablePath: chrome, args: ['--allow-file-access-from-files'] });
// Warm-up: the very first screenshot of a fresh browser sometimes comes out tiled, so take one and throw it away.
{ const w = await b.newPage(); await w.setViewport({ width: 1440, height: 900 }); await w.setContent('<p>warm-up</p>'); await w.screenshot({ type: 'jpeg', captureBeyondViewport: false }); await w.close(); }
for (const n of names) {
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(pathToFileURL(path.join(src, `${n}.html`)).href, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 300));
  await p.screenshot({ path: path.join(out, `${n}.jpg`), type: 'jpeg', quality: 86, captureBeyondViewport: false });
  console.log(`${n}.jpg${errors.length ? `  errors: ${errors.join('; ')}` : ''}`);
  await p.close();
}
await b.close();
