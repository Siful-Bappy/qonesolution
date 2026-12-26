import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev only: serve public/demos/<site>/ as that folder's index.html (production uses express.static).
const demoIndex = {
  name: 'demo-index',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const m = req.url && req.url.match(/^\/demos\/([\w-]+)(\/?)(\?.*)?$/);
      if (m && !m[2]) { res.statusCode = 301; res.setHeader('Location', `/demos/${m[1]}/`); return res.end(); }
      if (m) req.url = `/demos/${m[1]}/index.html`;
      next();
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
