// The main menu: a painting, the name of the game, and the way in and out. The painting and the layout are by Codex.
// It has only what the game can do. Saved games, a campaign and credits get their place here when they exist.

import { drift } from './drift.ts';

/** Shows the menu until somebody wants to play. `settings` opens their window, and `leave` is what happens before the game ends. */
export function title(file: (name: string) => string, settings: () => void, leave: () => void): Promise<void> {
  const root = document.createElement('main'); root.id = 'title'; document.body.classList.add('door'); document.body.append(root);
  root.style.setProperty('--painting', `url("${file('title.webp')}")`); const canvas = document.createElement('canvas'), panel = document.createElement('section'); canvas.setAttribute('aria-hidden', 'true'); root.append(canvas, panel); void drift(canvas, { art: file('title.webp'), moves: file('title-moves.png'), sways: file('title-sways.png'), behind: file('title-behind.webp') });
  return new Promise((go) => {
    const menu = () => {
      panel.innerHTML = '<div><h1><small>The</small>Pear Tree<strong>Company</strong></h1><i aria-hidden="true"></i><nav aria-label="Main menu"></nav></div>';
      const nav = root.querySelector('nav')!, entry = (label: string, act: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = act; b.onpointerenter = () => b.focus(); nav.append(b); return b; };
      const start = entry('Start', () => { removeEventListener('keydown', keys); root.remove(); document.body.classList.remove('door'); go(); });
      entry('Settings', settings); entry('Exit', () => { leave(); void exit().then(goodbye); }); start.focus();
    };
    const keys = (e: KeyboardEvent) => {
      // The arrow keys move the sliders as long as the settings are open.
      if (document.querySelector('dialog[open]')) return;
      const l = [...root.querySelectorAll('button')], step = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!step || !l.length) return;
      e.preventDefault(); l[(l.indexOf(document.activeElement as HTMLButtonElement) + step + l.length) % l.length].focus();
    };
    /** Only for browsers that keep the page open. Without a server to end, the game is still here, and one can come back. */
    const goodbye = (ended: boolean) => {
      panel.innerHTML = `<div><h1><small>The</small>Pear Tree<strong>Company</strong></h1><i aria-hidden="true"></i><p role="status">${ended ? 'The game has ended.<br>You can close this tab.' : 'You can close this tab.'}</p><nav></nav></div>`;
      if (!ended) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Back'; b.onclick = menu; root.querySelector('nav')!.append(b); b.focus(); }
    };
    addEventListener('keydown', keys); menu();
  });
}

/** Ends the small server of the game, if there is one, and closes the page, if the browser allows it. */
async function exit(): Promise<boolean> {
  const ended = !window.PACKED && await fetch('exit', { method: 'POST' }).then((r) => r.status === 204, () => false);
  window.close(); return ended;
}
