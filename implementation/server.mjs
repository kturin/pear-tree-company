// A tiny local server. It strips the types from .ts files on the way out, so there is no build step.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
// Looks that were not chosen. They are not part of the project, and the game does without them.
const looks = join(root, '../local/archive/looks');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ts': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ogg': 'audio/ogg' };
const wanted = Number(process.env.PORT ?? 5317);

const server = createServer(async (req, res) => {
  // “Exit” in the main menu ends the game, and this is the rest of it. Only the page of the game itself may ask for that.
  if (req.method === 'POST' && req.url === '/exit' && req.headers.origin === `http://${req.headers.host}` && /^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host)) {
    res.writeHead(204, { connection: 'close' }); res.end(() => { console.log('The game has ended.'); server.close(); server.closeAllConnections(); }); return;
  }
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const old = path.startsWith('/archive/looks/'), base = old ? looks : root;
    const file = normalize(join(base, old ? path.slice(15) : path === '/' ? 'index.html' : path));
    if (!file.startsWith(base + sep) || !(extname(file) in types)) throw new Error('not served');
    const text = !['.png', '.webp', '.ogg'].includes(extname(file)); let body = await readFile(file, text ? 'utf8' : null);
    // Long pieces of music are asked for in parts.
    const part = !text && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (part) { const from = Number(part[1]), to = Math.min(body.length - 1, part[2] ? Number(part[2]) : Infinity); if (from > to) { res.writeHead(416); return res.end(); } res.writeHead(206, { 'content-type': types[extname(file)], 'content-range': `bytes ${from}-${to}/${body.length}`, 'accept-ranges': 'bytes', 'cache-control': 'no-store' }); return res.end(body.subarray(from, to + 1)); }
    if (extname(file) === '.ts') body = stripTypeScriptTypes(body);
    res.writeHead(200, { 'content-type': text ? `${types[extname(file)]}; charset=utf-8` : types[extname(file)], 'accept-ranges': text ? 'none' : 'bytes', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
});
let port = wanted;
server.on('error', (e) => {
  // Another program may already use this port. Try the next ones instead of getting in its way.
  if (e.code === 'EADDRINUSE' && port < wanted + 20) server.listen(++port, '127.0.0.1');
  else throw e;
});
server.on('listening', () => console.log(`The Pear Tree Company: http://localhost:${port}`));
server.listen(port, '127.0.0.1');
