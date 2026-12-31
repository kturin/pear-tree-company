// How the interface looks: a surface, a frame, a set of icons and a set of portraits. Any of them goes with any other.
// The pictures were made by Codex and Hermes. tools/looks.py packs them, style.css says where they go.
export type LookId = 'ferry' | 'ledger' | 'foundry' | 'captain' | 'herald' | 'broadsheet' | 'plain';
export type Look = { name: string; faces: 'paint' | 'etch' | 'tapestry' | 'banner' | ''; icons: 'paint' | 'ink' | 'relief' | 'gold' | ''; /** Dark letters on light paper. */ paper?: boolean; panel: string; button: string; well: string; edge: string; slot: string };
export const LOOKS: Record<LookId, Look> = {
  ferry: { name: 'Ferry house', faces: 'paint', icons: 'paint', panel: 'tile-walnut', button: 'tile-morocco', well: 'tile-walnut', edge: 'ferry', slot: 'ferry' },
  ledger: { name: 'Toll book', faces: 'etch', icons: 'ink', paper: true, panel: 'tile-indigo', button: 'tile-laid', well: 'tile-laid', edge: 'ledger', slot: 'ledger' },
  foundry: { name: 'Foundry', faces: 'paint', icons: 'relief', panel: 'tile-steel', button: 'tile-copper', well: 'tile-steel', edge: 'foundry', slot: 'foundry' },
  captain: { name: 'Captain\'s desk', faces: 'paint', icons: 'paint', paper: true, panel: 'tile-morocco', button: 'tile-rag', well: 'tile-rag', edge: 'ferry', slot: 'ferry' },
  herald: { name: 'Herald', faces: 'paint', icons: 'gold', panel: 'tile-indigo', button: 'tile-indigo', well: 'tile-indigo', edge: 'ledger', slot: 'banner' },
  broadsheet: { name: 'Broadsheet', faces: 'etch', icons: 'paint', paper: true, panel: 'tile-walnut', button: 'tile-laid', well: 'tile-laid', edge: 'ferry', slot: 'ledger' },
  plain: { name: 'Plain wood', faces: '', icons: '', panel: 'panel', button: 'slab', well: 'well', edge: '', slot: '' },
};
/** What the chosen look is made of. It lies with the other pictures. The other looks are only kept for comparison, in local/archive/looks, and the game does without them. */
const CHOSEN = ['look-faces-paint', 'look-icons-paint', 'look-tile-morocco', 'look-tile-rag', 'look-ferry-edge', 'look-ferry-well', 'look-ferry-slot-idle', 'look-ferry-slot-pressed', 'look-ledger-button-idle', 'look-ledger-button-pressed', 'look-ledger-portrait'];
const base = (file: string) => file.replace(/\.\w+$/, '');
/** Where a picture lies. */
export const home = (file: string) => (/^look-|^faces$|^(panel|slab|well)$/.test(base(file)) && !CHOSEN.includes(base(file)) ? `archive/looks/${file}` : `assets/${file}`);
/** Whether the other looks are there. A fresh copy of the project does not have them. */
export const others = window.PACKED ? false : await fetch(home('look-faces-etch.json')).then((r) => r.ok, () => false);
/** The looks that can be chosen here. */
export const offered = (): LookId[] => (others ? (Object.keys(LOOKS) as LookId[]) : ['captain']);
/** Every sheet that these looks need. */
export const SHEETS = ['look-faces-paint', 'look-icons-paint', ...(others ? ['look-faces-etch', 'look-icons-ink', 'look-icons-relief', 'look-icons-gold'] : [])];
/** The sheet and the name of a picture in this look. */
export const inLook = (l: Look, name: string): string[] => (name.startsWith('face-') ? (l.faces ? [`look-faces-${l.faces}|${name}`, `look-faces-paint|${name}`] : []) : name.startsWith('icon-') && l.icons ? [`look-icons-${l.icons}|${name}`] : []).concat(name);
/** Tells the style sheet about it. */
export function dress(l: Look, id: LookId, url: (name: string) => string) {
  const s = document.documentElement.style, set = (k: string, name: string) => s.setProperty(`--${k}`, name ? `url("${url(`${name}.png`)}")` : 'none'), t = (n: string) => (n.startsWith('tile') ? `look-${n}` : n);
  set('wood', t(l.panel)); set('slab', t(l.button)); set('well', t(l.well));
  set('edge', l.edge && `look-${l.edge}-edge`); set('sunk', l.edge && `look-${l.edge}-well`); set('knob', l.edge && `look-${l.paper ? 'ledger' : l.edge}-button-idle`); set('knob-in', l.edge && `look-${l.paper ? 'ledger' : l.edge}-button-pressed`); set('plate', l.edge && `look-${l.paper ? 'ledger' : l.edge}-portrait`);
  set('slot', l.slot && `look-${l.slot}-slot-idle`); set('slot-in', l.slot && (l.slot === 'banner' ? 'look-banner-slot-idle' : `look-${l.slot}-slot-pressed`));
  const c = document.documentElement.classList; for (const k of [...c]) if (/^(look-|dressed|paper)/.test(k)) c.remove(k); c.add(`look-${id}`); if (l.edge) c.add('dressed'); if (l.paper) c.add('paper');
}
