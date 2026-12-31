// Lets somebody play who has no eyes on the screen: a hidden browser that takes orders over HTTP and answers with a picture.
// nice node tools/page/player.mjs 5401 "map=weigh" folder
// curl "localhost:5401/click?x=500&y=400"   also: right, move, drag (x,y,x2,y2), key?k=e, wait?ms=2000, see, stop
import { createServer } from 'node:http';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { open, SHOTS, wait } from './cdp.mjs';
const [port, query, folder] = process.argv.slice(2), W = 1440, H = 900; mkdirSync(folder, { recursive: true });
const b = await open(`http://localhost:5317/?${query}`, { w: W, h: H }); await wait(1500); let n = 0;
const text = (s) => b.js(`(()=>{const e=document.querySelector('${s}');return e&&!e.hidden&&getComputedStyle(e).display!=='none'?e.innerText.replace(/\\n+/g,'\\n').trim():''})()`);
async function see() {
  for (let i = 0; i < 160 && await b.js('!!window.yard&&yard.busy&&!document.querySelector("dialog[open]")'); i++) await wait(250);
  await wait(350); const name = `s${String(++n).padStart(3, '0')}`; await b.shot(`look/${folder.split('/').at(-1)}-${name}`); const f = join(folder, `${name}.png`); renameSync(join(SHOTS, 'look', `${folder.split('/').at(-1)}-${name}.png`), f);
  const log = (await text('#log')).split('\n').slice(-14).join('\n');
  return `picture: ${f} (${W}x${H}, coordinates are those of the picture)\nTOP: ${await text('#turn')}\nNEWS: ${await text('#news')}\nDIALOG: ${await text('dialog[open]')}\nPANEL: ${await text('#lesson')}\nLIST: ${await text('#orders-here')}\nTOOLTIP: ${await text('#tip')}\nNOTE: ${await text('#quip')}\nSTATUS: ${await text('#status')}\nLOG:\n${log}${b.errors.length ? `\nERRORS: ${b.errors.splice(0).join(' ')}` : ''}\n`;
}
const mouse = (type, x, y, o = {}) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'none', ...o });
const srv = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), g = (k) => Number(u.searchParams.get(k)), x = g('x'), y = g('y'); let out;
  try {
    switch (u.pathname) {
      case '/click': await b.click(x, y); break;
      case '/right': await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, { button: 'right', clickCount: 1 }); await mouse('mouseReleased', x, y, { button: 'right', clickCount: 1 }); break;
      case '/move': await b.move(x, y); break;
      case '/key': { const k = u.searchParams.get('k'), named = { space: ' ', esc: 'Escape', enter: 'Enter', tab: 'Tab', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }[k.toLowerCase()]; const key = named ?? k; if (key.startsWith('Arrow')) { const c = { type: 'keyDown', key, code: key }; await b.send('Input.dispatchKeyEvent', c); await wait(500); await b.send('Input.dispatchKeyEvent', { ...c, type: 'keyUp' }); } else if (key === 'Enter') { const c = { type: 'keyDown', key, code: key, windowsVirtualKeyCode: 13, text: '\r' }; await b.send('Input.dispatchKeyEvent', c); await b.send('Input.dispatchKeyEvent', { ...c, type: 'keyUp', text: undefined }); } else await b.key(key); break; }
      case '/wait': await wait(Math.min(10000, g('ms') || 1000)); break;
      case '/stop': res.end('stopped'); b.close(); setTimeout(() => process.exit(), 300); return;
    }
    out = await see();
  } catch (e) { out = `error: ${e.message}\n`; }
  res.end(out);
});
srv.listen(Number(port), '127.0.0.1', () => console.log('ready'));
setTimeout(() => { b.close(); process.exit(); }, 45 * 60000);
