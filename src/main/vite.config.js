import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Dev only: serve the demo websites straight from ../../demos (kit/ comes from demos/_kit), so they always
// show the latest files and never depend on the public/demos copy. Production serves dist/demos with express.static.
const DEMOS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../demos');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const demoIndex = {
  name: 'demo-sites',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const m = req.url && req.url.match(/^\/demos\/([\w-]+)(\/[^?#]*)?/);
      if (!m) return next();
      if (!m[2]) { res.statusCode = 301; res.setHeader('Location', `/demos/${m[1]}/`); return res.end(); }
      let rel = decodeURIComponent(m[2]);
      if (rel.endsWith('/')) rel += 'index.html';
      const site = path.join(DEMOS, m[1]);
      const file = rel.startsWith('/kit/') ? path.join(DEMOS, '_kit', rel.slice(5)) : path.join(site, rel);
      if (!file.startsWith(DEMOS + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; res.setHeader('Content-Type', 'text/plain'); return res.end('Demo file not found'); }
      res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-cache');
      fs.createReadStream(file).pipe(res);
    });
  },
};

const API = `http://localhost:${process.env.PORT || 4000}`;

export default defineConfig({
  plugins: [demoIndex, react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { '/api': API, '/uploads': API },
  },
});
