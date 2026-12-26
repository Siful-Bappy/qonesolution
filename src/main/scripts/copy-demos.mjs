// Copies the demo websites (../../demos) into public/demos so the main site can link to them at /demos/<site>/.
// Each site also works on its own: upload a folder from ../../demos to a subdomain (see demos/README.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC = path.resolve(ROOT, '../../demos');
const OUT = path.join(ROOT, 'public', 'demos');

if (!fs.existsSync(SRC)) {
  console.log('[demos] ../../demos not found, skipping');
  process.exit(0);
}
fs.rmSync(OUT, { recursive: true, force: true });
const kit = path.join(SRC, '_kit');
const sites = fs.readdirSync(SRC, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(SRC, d.name, 'index.html')));
for (const d of sites) {
  const to = path.join(OUT, d.name);
  fs.cpSync(path.join(SRC, d.name), to, { recursive: true, filter: (p) => path.basename(p) !== 'kit' });
  fs.cpSync(kit, path.join(to, 'kit'), { recursive: true });
}
console.log(`[demos] copied ${sites.length} demo sites to public/demos`);
