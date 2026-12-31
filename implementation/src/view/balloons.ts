// Speech balloons, drawn with a pen as in a comic: round for talking, spiky for shouting, dashed for muttering, and with notes for singing.
import type { Said, Style } from '../talk/talk.ts';

type Point = { x: number; y: number };
type Balloon = { who: string; box: HTMLElement; text: HTMLElement; art: SVGSVGElement; w: number; h: number; style: Style; until: number; seed: number };
const NS = 'http://www.w3.org/2000/svg', EDGE = 26;
/** A little unsteadiness, always the same for the same balloon. */
const wobble = (n: number, seed: number) => { const s = Math.sin(n * 91.7 + seed * 13.3) * 43758.5; return s - Math.floor(s) - .5; };

/** The outline of a balloon with its tail. `tip` is where the tail points, seen from the upper left corner of the balloon. */
export function outline(w: number, h: number, tip: Point, style: Style, seed: number): string {
  const base = Math.max(18, Math.min(w - 18, tip.x)), f = (n: number) => n.toFixed(1);
  if (style === 'shout') {
    // Spikes all around, the longest one is the tail.
    const cx = w / 2, cy = h / 2, n = Math.max(14, Math.round((w + h) / 15)), to = Math.atan2(tip.y - cy, tip.x - cx), p: string[] = [];
    for (let i = 0; i < n * 2; i++) {
      const a = to + (i / (n * 2)) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), out = i % 2 === 0, k = 1 / Math.max(Math.abs(c) / (w / 2), Math.abs(s) / (h / 2)), round = 1 / Math.hypot(c / (w / 2 * 1.16), s / (h / 2 * 1.3)), r = Math.min(k * 1.1, round) + (out ? 9 + wobble(i, seed) * 7 : 0);
      p.push(i ? `L${f(cx + c * r)} ${f(cy + s * r)}` : `M${f(tip.x)} ${f(tip.y)}`);
    }
    return `${p.join(' ')} Z`;
  }
  const r = Math.min(16, h / 2), j = (i: number) => wobble(i, seed) * 2.4, lean = Math.max(-10, Math.min(10, (tip.x - base) * .4));
  return `M${r} ${f(j(1))} Q${f(w / 2)} ${f(-2.5 + j(2))} ${w - r} ${f(j(3))} Q${f(w + j(4))} 0 ${w} ${r} Q${f(w + 2.5 + j(5))} ${f(h / 2)} ${w} ${h - r} Q${w} ${f(h + j(6))} ${w - r} ${h}`
    + ` L${f(base + 9)} ${h} Q${f(base + 6 + lean)} ${f((h + tip.y) / 2)} ${f(tip.x)} ${f(tip.y)} Q${f(base - 2 + lean * .5)} ${f((h + tip.y) / 2 - 2)} ${f(base - 6)} ${h}`
    + ` L${r} ${h} Q${f(j(7))} ${h} 0 ${h - r} Q${f(-2.5 + j(8))} ${f(h / 2)} 0 ${r} Q0 ${f(j(9))} ${r} ${f(j(1))} Z`;
}

export class Balloons {
  private live: Balloon[] = [];
  private queue: { said: Said; at: number }[] = [];
  private root: HTMLElement;
  /** Where somebody's head is on the screen, or nothing if they cannot be seen. */
  private head: (id: string) => Point | null;
  private spoken: (s: Said) => void;
  private mouse = { x: -99, y: -99 };
  constructor(root: HTMLElement, head: (id: string) => Point | null, spoken: (s: Said) => void) {
    this.root = root; this.head = head; this.spoken = spoken;
    addEventListener('pointermove', (e) => { this.mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    const loop = (t: number) => { this.step(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  /** A conversation. Whatever was still waiting to be said is no longer interesting. */
  say(list: Said[]) {
    const now = performance.now(); this.queue = []; let at = now;
    for (const s of list) { this.queue.push({ said: s, at }); at += 750 + s.text.length * 42; }
  }
  clear() { this.queue = []; for (const b of this.live) b.box.remove(); this.live = []; }
  private open(s: Said, now: number) {
    this.live = this.live.filter((b) => { if (b.who === s.who) b.box.remove(); return b.who !== s.who; });
    const box = document.createElement('div'), text = document.createElement('p'), art = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'); box.className = `balloon ${s.style}`; text.textContent = s.style === 'sing' ? s.text.replace(/^♪\s*/, '♪ ') : s.text; art.append(path); box.append(art, text); this.root.append(box);
    // As narrow as the words allow.
    const r = document.createRange(); r.selectNodeContents(text); const wide = [...r.getClientRects()].reduce((m, q) => [Math.min(m[0], q.left), Math.max(m[1], q.right)], [1e9, -1e9]), pad = parseFloat(getComputedStyle(text).paddingLeft); text.style.width = `${Math.ceil((wide[1] - wide[0]) / (box.getBoundingClientRect().width / box.offsetWidth || 1)) + pad * 2 + 2}px`;
    const w = Math.max(44, text.offsetWidth), h = text.offsetHeight; this.live.push({ who: s.who, box, text, art, w, h, style: s.style, until: now + 1500 + s.text.length * 62, seed: s.text.length + s.who.length * 3 }); this.spoken(s);
  }
  private step(now: number) {
    while (this.queue.length && this.queue[0].at <= now) this.open(this.queue.shift()!.said, now);
    this.live = this.live.filter((b) => { if (now > b.until) { b.box.remove(); return false; } return true; });
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    // The small note about what happened keeps its place.
    const note = document.getElementById('quip'); if (this.live.length && note && !note.hidden) { const r = note.getBoundingClientRect(); taken.push({ x: r.x, y: r.y, w: r.width, h: r.height }); }
    // The newest one gets the best place, right above the head. Older ones move up.
    for (const b of [...this.live].reverse()) {
      const at = this.head(b.who); b.box.hidden = !at; if (!at) continue;
      let x = Math.max(12, Math.min(innerWidth - b.w - 12, at.x - b.w * .42)), y = at.y - b.h - 24;
      for (let n = 0; n < 6; n++) { const hit = taken.find((t) => x < t.x + t.w + 8 && x + b.w + 8 > t.x && y < t.y + t.h + 14 && y + b.h + 14 > t.y); if (!hit) break; y = hit.y - b.h - 16; }
      y = Math.max(58, y); x = Math.round(x); y = Math.round(y); taken.push({ x, y, w: b.w, h: b.h });
      b.box.style.transform = `translate(${x}px,${y}px)`;
      const tip = { x: Math.round(at.x - x), y: Math.round(Math.max(b.h + 8, at.y - y - 2)) }, high = tip.y + EDGE * 2, wide = b.w + EDGE * 2;
      b.art.setAttribute('width', String(wide)); b.art.setAttribute('height', String(high)); b.art.setAttribute('viewBox', `${-EDGE} ${-EDGE} ${wide} ${high}`);
      b.art.firstElementChild!.setAttribute('d', outline(b.w, b.h, { x: Math.max(-EDGE + 4, Math.min(b.w + EDGE - 4, tip.x)), y: tip.y }, b.style, b.seed));
      const under = this.mouse.x > x - 6 && this.mouse.x < x + b.w + 6 && this.mouse.y > y - 6 && this.mouse.y < y + b.h + 6;
      b.box.style.opacity = String(Math.min(under ? .25 : 1, (b.until - now) / 220));
    }
  }
}
