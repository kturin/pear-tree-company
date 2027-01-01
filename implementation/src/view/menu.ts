// The list that opens with the right button: everything the chosen person could do with whatever is there.
// What is possible comes with its price. What is not comes with the reason, all orders with the same reason in one line.
export type Entry = { label: string; icon: string; group: string; price: string; no: string | null; act: () => void };
export type Subject = { name: string; entries: () => Entry[]; /** Where it is, to mark it on the ground. */ mark: () => void };

const big = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The same reason in different words is one reason. */
function why(no: string): string {
  if (/^has to stand up/.test(no)) return 'Has to stand up first';
  if (/reach|too far|too close|more than \d+ tiles/.test(no)) return /too close/.test(no) ? 'Too close for' : 'Too far for';
  if (/^has no (bandages|rope)/.test(no)) return `Needs ${/rope/.test(no) ? 'a rope' : 'bandages'} for`;
  if (/stamina|concentration/.test(no)) return /stamina/.test(no) ? 'Not enough stamina for' : 'Not enough concentration for';
  return big(no);
}
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export class Menu {
  private root: HTMLElement;
  private paint: (c: HTMLCanvasElement, name: string, w: number, h: number) => void;
  private closed: () => void;
  constructor(root: HTMLElement, paint: (c: HTMLCanvasElement, name: string, w: number, h: number) => void, closed: () => void) {
    this.root = root; this.paint = paint; this.closed = closed; root.hidden = true;
    root.addEventListener('contextmenu', (e) => { e.preventDefault(); this.close(); });
    addEventListener('pointerdown', (e) => { this.spent = false; if (this.open && !root.contains(e.target as Node)) { this.spent = true; this.close(); } }, true);
  }
  /** The last press of a button has closed the list, and means nothing else. */
  spent = false;
  get open() { return !this.root.hidden; }
  close() { if (!this.open) return; this.root.hidden = true; this.root.innerHTML = ''; this.closed(); }
  /** Several things can be in one place. Each of them has its own list. */
  show(x: number, y: number, subjects: Subject[], first = 0) {
    const { root } = this, one = subjects[first], l = one.entries(), yes = l.filter((e) => e.no === null), nots = new Map<string, string[]>();
    for (const e of l) if (e.no !== null) nots.set(why(e.no), [...(nots.get(why(e.no)) ?? []), low(e.label).replace('…', '')]);
    root.innerHTML = ''; root.hidden = false; one.mark();
    const head = document.createElement('header');
    subjects.forEach((s, i) => { const b = document.createElement(subjects.length > 1 ? 'button' : 'b'); b.textContent = s.name; if (b instanceof HTMLButtonElement) { b.type = 'button'; b.setAttribute('aria-pressed', String(i === first)); b.onclick = () => this.show(x, y, subjects, i); } head.append(b); });
    const list = document.createElement('div'); list.className = `list${yes.length > 11 ? ' two' : ''}`; list.setAttribute('role', 'menu');
    // Down the first column, then down the second.
    list.style.gridTemplateRows = `repeat(${yes.length > 11 ? Math.ceil(yes.length / 2) : yes.length}, auto)`;
    for (const e of yes) {
      const b = document.createElement('button'), i = document.createElement('canvas'), t = document.createElement('span'), p = document.createElement('small'); b.type = 'button'; b.className = e.group; b.setAttribute('role', 'menuitem');
      this.paint(i, `icon-${e.icon}`, 40, 40); t.textContent = e.label; p.innerHTML = e.price; b.append(i, t, p); b.onclick = () => { this.close(); e.act(); }; list.append(b);
    }
    // What the two numbers are, right above them and in the same order.
    const legend = document.createElement('p'); legend.className = 'key'; legend.innerHTML = '<b class="st">stamina</b><b class="co">concentration</b>';
    root.append(head); if (yes.some((e) => /class="(st|co)">\d/.test(e.price))) root.append(legend); root.append(list);
    if (yes.some((e) => /class="he"/.test(e.price))) { const p = document.createElement('p'); p.className = 'over'; p.textContent = 'Health is paid where a kinetic has too little stamina left.'; root.append(p); }
    if (nots.size) { const f = document.createElement('footer'); for (const [r, names] of nots) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = / for$/.test(r) ? `${r} ` : `${r}: `; p.append(b, names.join(', ')); f.append(p); } root.append(f); }
    const w = root.offsetWidth, h = root.offsetHeight, floor = innerHeight - 168;
    root.style.left = `${Math.max(6, x + 6 + w > innerWidth - 6 ? x - w - 6 : x + 6)}px`; root.style.top = `${Math.max(6, Math.min(floor - h, y - 14))}px`;
  }
}
