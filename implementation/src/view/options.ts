// The settings: ears and patience. The main menu and the menu of a mission show the same window, and everything takes effect at once.
import { type LookId, LOOKS, offered } from './looks.ts';
import { keep, settings } from './settings.ts';
import type { Sound } from './sound.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** `ask` shows a window and waits until it is closed. `look` and `quiet` are for whoever has something on the screen that has to change. */
export async function options(ask: (html: string, buttons: string[]) => Promise<number>, sound: Sound, look: () => void, quiet: () => void = () => {}) {
  const slide = (id: string, label: string, v: number) => `<label>${label}<input type="range" id="${id}" min="0" max="100" value="${Math.round(v * 100)}"></label>`, pick = (v: string, t: string) => `<option value="${v}"${settings.talk === v ? ' selected' : ''}>${t}</option>`;
  const done = ask(`<h2>Settings</h2><div class="options">${slide('set-sound', 'Sound effects', settings.sound)}${slide('set-music', 'Music', settings.music)}${slide('set-air', 'Ambience', settings.ambience)}<label>Comments<select id="set-talk">${pick('all', 'All')}${pick('few', 'Important only')}${pick('off', 'Off')}</select></label><label>Animated menu<select id="set-motion"><option value="on"${settings.motion ? ' selected' : ''}>On</option><option value="off"${settings.motion ? '' : ' selected'}>Off</option></select></label>${offered().length > 1 ? `<label>Look<select id="set-look">${Object.entries(LOOKS).map(([k, l]) => `<option value="${k}"${settings.look === k ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label>` : ''}</div>`, ['Close']);
  const slider = (id: string, set: (v: number) => void) => { const s = document.getElementById(id) as HTMLInputElement; s.oninput = () => { set(Number(s.value) / 100); sound.volume(); keep(); }; return s; };
  slider('set-sound', (v) => { settings.sound = v; }).onchange = () => sound.play('honk');
  slider('set-music', (v) => { settings.music = v; }); slider('set-air', (v) => { settings.ambience = v; });
  const talk = document.getElementById('set-talk') as HTMLSelectElement; talk.onchange = () => { settings.talk = talk.value as typeof settings.talk; keep(); if (settings.talk === 'off') quiet(); };
  const motion = document.getElementById('set-motion') as HTMLSelectElement; motion.onchange = () => { settings.motion = motion.value === 'on'; keep(); };
  const looks = document.getElementById('set-look') as HTMLSelectElement | null; if (looks) looks.onchange = () => { settings.look = looks.value as LookId; keep(); look(); };
  await done;
}
