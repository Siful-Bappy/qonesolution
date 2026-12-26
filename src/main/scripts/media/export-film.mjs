// Renders the About film to an MP4 with its soundtrack.
//
//   npm run dev                                   (in another terminal)
//   conda run -n venv_qonesolution node scripts/media/export-film.mjs [out.mp4] [fps] [width] [height]
//
// It opens /dev/film in Chrome, moves the film to every frame with window.__film.seek(),
// takes a screenshot of each frame and pipes them into ffmpeg; then adds public/film/story-audio.m4a.
// Needs Google Chrome (or set CHROME=/path/to/chrome) and ffmpeg on the computer.
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [,, outArg, fps = '30', W = '1920', H = '1080'] = process.argv;
const out = path.resolve(outArg || path.join(root, '../../media/q1-solution-story.mp4'));
const audio = path.join(root, 'public/film/story-audio.m4a');
const url = process.env.FILM_URL || 'http://localhost:5173/dev/film';
const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
if (!chrome) { console.error('Chrome was not found. Set CHROME=/path/to/chrome'); process.exit(1); }

const run = (args) => new Promise((res, rej) => { const p = spawn('ffmpeg', args, { stdio: 'inherit' }); p.on('close', (c) => (c ? rej(new Error(`ffmpeg exited with ${c}`)) : res())); });

const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: +W, height: +H });
await p.goto(url, { waitUntil: 'networkidle2' });
await p.waitForFunction(() => window.__film, { timeout: 20000 });
const total = await p.evaluate(() => window.__film.total);
// Warm up: visit every second once so images, videos and fonts are loaded.
for (let s = 0; s < total; s += 1) await p.evaluate((x) => window.__film.seek(x), s);
await new Promise((r) => setTimeout(r, 1500));

const silent = out.replace(/\.mp4$/i, '') + '.video-only.mp4';
const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.round(total * +fps);
const t0 = Date.now();
for (let f = 0; f < n; f++) {
  await p.evaluate((x) => window.__film.seek(x), f / +fps);
  const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 300 === 0) console.log(`frame ${f}/${n} · ${Math.round((Date.now() - t0) / 1000)}s`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await b.close();

if (existsSync(audio)) {
  await run(['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  rmSync(silent);
} else {
  console.log('No soundtrack found (run scripts/media/build-film-audio.py first); the video has no sound.');
  await run(['-y', '-loglevel', 'error', '-i', silent, '-c', 'copy', out]);
  rmSync(silent);
}
console.log('done', out, `${Math.round((Date.now() - t0) / 1000)}s`);
