// The main menu: in, out, and back again. It runs a server of its own, because Exit ends the server.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { open, wait, SHOTS } from './cdp.mjs';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); };
const game = spawn(process.execPath, [new URL('../../server.mjs', import.meta.url).pathname], { env: { ...process.env, PORT: 5380 }, stdio: ['ignore', 'pipe', 'ignore'] }); let over = false; game.on('exit', () => { over = true; });
const home = await new Promise((r) => { game.stdout.on('data', (d) => { const m = /http:\S+/.exec(String(d)); if (m) r(m[0]); }); });
const b = await open(home, { w: 1440, h: 900, gl: true }), until = async (s) => { for (let i = 0; i < 150; i++) { if (await b.js(`!!(${s})`).catch(() => false)) return true; await wait(100); } return false; };
const on = () => b.js('document.activeElement.textContent'), names = () => b.js(`[...document.querySelectorAll('#title button')].map((e) => e.textContent).join()`);
ok('the game begins at the menu', await until(`document.querySelector('#title nav button')`) && await names() === 'Start,Settings,Exit', await names());
ok('its name is in the tab', await b.js('document.title') === 'The Pear Tree Company'); ok('Start is chosen', await on() === 'Start');
await b.key('ArrowDown'); ok('arrow down', await on() === 'Settings'); await b.key('ArrowDown'); await b.key('ArrowDown'); ok('and round', await on() === 'Start');
ok('the painting moves', await until(`document.querySelector('#title canvas').hidden === false`)); const one = await b.shot('title-move-1'); await wait(1500); const two = await b.shot('title-move-2'); ok('and does not stand still', !readFileSync(one).equals(readFileSync(two)));
ok('nothing behind the menu can be reached', await b.js(`getComputedStyle(document.querySelector('#end')).visibility`) === 'hidden');
for (const [w, h] of [[1440, 900], [1920, 1080], [1280, 720], [2560, 1080], [1024, 768]]) {
  await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await wait(350);
  ok(`${w} by ${h}: everything is inside`, await b.js(`[...document.querySelectorAll('#title section, #title h1, #title button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.scrollWidth <= e.clientWidth + 1; })`)); await b.shot(`title-${w}`);
  // Where the painting is cut depends on the window. The man with the pole has to keep his head.
  ok(`${w} by ${h}: nobody loses their head`, await b.js(`(() => { const k = Math.max(innerWidth / 1672, innerHeight / 941), x = (innerWidth - 1672 * k) * .7 + 422 * k, y = (innerHeight - 941 * k) * .5 + 366 * k, r = document.querySelector('#title section').getBoundingClientRect(); return x > r.right || y > r.bottom; })()`));
}
await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
// The settings are the same ones as in a mission, and they are kept.
const set = (id) => b.js(`document.querySelector('#${id}')?.value`), stored = () => b.js(`localStorage.getItem('pear-tree-settings')`).then((t) => JSON.parse(t ?? '{}'));
await b.key('ArrowDown'); await b.js(`document.activeElement.click()`); await wait(300); ok('the settings open', await b.js(`document.querySelector('#box').open && getComputedStyle(document.querySelector('#box')).visibility === 'visible'`)); await b.shot('title-settings');
ok('the lists can be read', await b.js(`(() => { const c = getComputedStyle(document.querySelector('#set-talk')), l = (t) => { const [r, g, b] = t.match(/[\\d.]+/g).map(Number); return r * .3 + g * .59 + b * .11; }; return Math.abs(l(c.color) - l(c.backgroundColor)) > 100; })()`));
const before = Number(await set('set-music')); await b.js(`document.querySelector('#set-music').focus()`); for (let i = 0; i < 3; i++) await b.key('ArrowDown'); ok('arrow keys move the slider, not the menu', Number(await set('set-music')) < before && await b.js(`document.activeElement.id`) === 'set-music', `${before} to ${await set('set-music')}`);
await b.js(`(() => { const s = document.querySelector('#set-talk'); s.value = 'few'; s.onchange(); })()`); const saved = await stored(); ok('they are kept', saved.talk === 'few' && Math.round(saved.music * 100) === Number(await set('set-music')), JSON.stringify(saved));
await b.js(`document.querySelector('#box [data-n]').click()`); await wait(200); ok('closed, and back at Settings', !await b.js(`document.querySelector('#box').open`) && await on() === 'Settings', await on());
await b.js(`document.querySelector('#title button').click()`); ok('Start leads to the camp', await until('window.camp?.state') && !await b.js(`!!document.querySelector('#title')`)); await wait(400); await b.shot('title-camp');
ok('loading the page again stays there', /map=camp/.test(await b.js('location.search')));
ok('the camp has a way back', await b.js(`document.querySelector('#menu').textContent`) === 'Main menu'); await b.js(`document.querySelector('#menu').click()`); ok('to the menu', await until(`document.querySelector('#title nav button')`));
const other = await fetch(`${home}/exit`, { method: 'POST', headers: { origin: 'http://example.org' } }); ok('no other page can end the game', other.status !== 204 && !over);
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await b.js(`location.reload()`).catch(() => {}); await wait(500); await until(`document.querySelector('#title nav button')`); await wait(700); ok('it moves whatever the system says', await until(`document.querySelector('#title canvas').hidden === false`));
await b.js(`[...document.querySelectorAll('#title button')][1].click()`); await wait(200); await b.js(`(() => { const s = document.querySelector('#set-motion'); s.value = 'off'; s.onchange(); })()`); ok('until the player switches it off', await until(`document.querySelector('#title canvas').hidden`)); await b.js(`document.querySelector('#box [data-n]').click()`);
ok('no errors', !b.errors.length, b.errors.join());
await b.js(`[...document.querySelectorAll('#title button')].at(-1).click()`).catch(() => {}); await wait(900); ok('Exit ends the server', over);
const left = await b.js(`document.querySelector('#title p')?.innerText.replace(/\\n/g, ' ')`).catch(() => 'closed'); ok('and the page says so, or closes', /You can close this tab|closed/.test(left ?? 'closed'), left); if (left && left !== 'closed') await b.shot('title-end');
if (!over) game.kill(); console.log(SHOTS); console.log(bad ? `${bad} BAD` : 'all fine'); b.close(); process.exit(0);
