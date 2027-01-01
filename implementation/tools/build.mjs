// Packs the game into one HTML file that opens without a server: dist/pear-tree-company.html
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const order = [], code = new Map(), open = new Set();
async function visit(file) {
  if (code.has(file)) return;
  if (open.has(file)) throw new Error(`Circular import: ${relative(root, file)}`);
  open.add(file);
  const js = stripTypeScriptTypes(await readFile(file, 'utf8'));
  for (const m of js.matchAll(/(?:from|import)\s*'(\.[^']+)'/g)) await visit(resolve(dirname(file), m[1]));
  code.set(file, js); order.push(file);
}
await visit(join(root, 'src/view/main.ts'));
// Each module becomes a blob, and later ones import the earlier ones by their blob address.
const modules = order.map((file) => ({
  id: relative(root, file),
  js: code.get(file).replace(/((?:from|import)\s*)'(\.[^']+)'/g, (_, a, p) => `${a}'@@${relative(root, resolve(dirname(file), p))}@@'`),
}));
// Pictures travel inside the page as well.
const packed = {};
for (const f of (await readdir(join(root, 'assets'))).filter((n) => /\.(png|webp|json)$/.test(n))) packed[f] = `data:${f.endsWith('.png') ? 'image/png' : f.endsWith('.webp') ? 'image/webp' : 'application/json'};base64,${(await readFile(join(root, 'assets', f))).toString('base64')}`;
const loader = `window.PACKED=${JSON.stringify(packed)};const M=${JSON.stringify(modules).replace(/</g, '\\u003c')},U={};
for(const m of M)U[m.id]=URL.createObjectURL(new Blob([m.js.replace(/@@(.+?)@@/g,(_,i)=>U[i])],{type:'text/javascript'}));
import(U['src/view/main.ts']);`;
const css = await readFile(join(root, 'style.css'), 'utf8');
const html = (await readFile(join(root, 'index.html'), 'utf8'))
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="src/view/main.ts"></script>', () => `<script type="module">${loader}</script>`);
await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/pear-tree-company.html'), html);
// Half an hour of music would make the file twice as large. It lies beside it, and the game runs without it.
await cp(join(root, 'assets/music'), join(root, 'dist/assets/music'), { recursive: true }).catch((e) => { if (e.code !== 'ENOENT') throw e; console.log('no music in assets, so none in dist'); });
console.log(`dist/pear-tree-company.html, ${Math.round(html.length / 1024)} KB, ${modules.length} modules`);
