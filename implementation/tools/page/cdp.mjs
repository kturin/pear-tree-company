// Drives a headless browser of its own, for the trials in this folder. It takes the first Chromium browser that it finds, or the one that BROWSER names. Pictures go to $SHOTS, or to a temporary folder.
import { accessSync, constants, mkdirSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { delimiter, join } from 'node:path';
export const SHOTS = process.env.SHOTS ?? join(tmpdir(), 'pear-tree-shots'); mkdirSync(join(SHOTS, 'look'), { recursive: true });
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync } from 'node:fs'; import { setTimeout as wait } from 'node:timers/promises';
export { wait };
/** The first of these commands that exists here. */
const BROWSERS = ['chromium', 'chromium-browser', 'google-chrome-stable', 'google-chrome', 'brave', 'brave-browser', 'brave-origin', 'microsoft-edge', 'vivaldi'];
const found = () => BROWSERS.find((n) => (process.env.PATH ?? '').split(delimiter).some((d) => { try { accessSync(join(d, n), constants.X_OK); return true; } catch { return false; } }));
const browser = process.env.BROWSER ?? found(); if (!browser) { console.error('No Chromium browser found. Set BROWSER to the command of one.'); process.exit(1); }
let count = 0;
export async function open(url, { w = 1440, h = 860, gl = false, port = 20000 + (process.pid % 2500) * 10 + count++ } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pear-tree-browser-'));
  const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `--window-size=${w},${h}`, '--no-first-run', ...(gl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']), '--mute-audio', '--disable-background-networking', '--disable-component-update', 'about:blank'], { stdio: 'ignore', detached: true });
  // Whatever happens to a trial, its browser goes with it.
  const end = () => { /* The command may only be a launcher, so the whole group has to go. */ try { process.kill(-proc.pid, 'SIGKILL'); } catch {} try { rmSync(dir, { recursive: true, force: true }); } catch {} }; process.on('exit', end); for (const s of ['SIGTERM', 'SIGINT']) process.once(s, () => process.exit(1));
  let list; for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some((t) => t.type === 'page')) break; } catch {} await wait(150); }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open_ = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { open_.get(d.id)?.(d); open_.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((r) => { open_.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'js'); return r.result.result.value; };
  const mouse = (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'none', ...o });
  const b = { js, errors, send,
    move: async (x, y) => { await mouse('mouseMoved', x, y); await wait(40); },
    click: async (x, y) => { await mouse('mouseMoved', x, y); await wait(30); await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 }); await wait(60); },
    key: async (k) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k; await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, text: k.length === 1 ? k : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code }); await wait(50); },
    shot: async (name, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); const f = join(SHOTS, `${name}.png`); writeFileSync(f, Buffer.from(r.result.data, 'base64')); return f; },
    close: () => { ws.close(); end(); } };
  if (url === "about:blank") return b;
  await send('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await wait(100); if (await js('document.readyState==="complete" && !!document.querySelector("canvas")').catch(() => false)) break; } for (let i = 0; i < 200 && !(await js('!!(window.yard || window.camp || document.querySelector("#title nav button"))').catch(() => false)); i++) await wait(100); await wait(500);
  b.go = async (u) => { await send('Page.navigate', { url: u }); await wait(300); for (let i = 0; i < 200 && !(await js('!!(window.yard || window.camp || document.querySelector("#title nav button"))').catch(() => false)); i++) await wait(100); await wait(200); };
  return b;
}
