import { home, others, SHEETS } from './looks.ts';
// Loads the sprite sheets. Shadows are split off, so that they can be laid on the ground first.
export type Sprite = { body: HTMLCanvasElement; shade: HTMLCanvasElement; x: number; y: number; w: number; h: number; ax: number; ay: number };
export type Assets = { sprites: Map<string, Sprite>; ground: HTMLImageElement; at: { left: number; top: number; w: number; h: number } };

declare global { interface Window { PACKED?: Record<string, string> } }
/** In the single-file version everything is already inside the page. */
const url = (name: string) => window.PACKED?.[name] ?? home(name);
const picture = (name: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`Missing picture ${name}`)); i.src = url(name); });
const data = async <T>(name: string): Promise<T> => (await fetch(url(name))).json() as Promise<T>;

function split(img: HTMLImageElement): [HTMLCanvasElement, HTMLCanvasElement] {
  const make = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; return c; };
  const body = make(), shade = make(), g = body.getContext('2d', { willReadFrequently: true })!, s = shade.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const a = g.getImageData(0, 0, img.width, img.height), b = s.createImageData(img.width, img.height);
  for (let i = 3; i < a.data.length; i += 4) if (a.data[i] && a.data[i] < 250) { b.data[i] = a.data[i]; a.data[i] = 0; }
  g.putImageData(a, 0, 0); s.putImageData(b, 0, 0);
  return [body, shade];
}
/** Flat pictures without shadows. Their names carry the name of the sheet: every look has its own bow. */
async function flat(sheet: string, sprites: Map<string, Sprite>) {
  const [img, index] = await Promise.all([picture(`${sheet}.png`), data<Record<string, [number, number, number, number, number, number]>>(`${sheet}.json`)]), body = document.createElement('canvas'); body.width = img.width; body.height = img.height; body.getContext('2d')!.drawImage(img, 0, 0);
  for (const [k, [x, y, w, h, ax, ay]] of Object.entries(index)) sprites.set(`${sheet}|${k}`, { body, shade: body, x, y, w, h, ax, ay });
}
export async function load(ground_: string, progress: (n: number) => void): Promise<Assets> {
  const sprites = new Map<string, Sprite>();
  let n = 0;
  const one = async (sheet: string) => {
    const [img, index] = await Promise.all([picture(`${sheet}.png`), data<Record<string, [number, number, number, number, number, number]>>(`${sheet}.json`)]);
    const [body, shade] = split(img);
    for (const [k, [x, y, w, h, ax, ay]] of Object.entries(index)) sprites.set(k, { body, shade, x, y, w, h, ax, ay });
    progress(++n / 15);
  };
  const [ground, at] = await Promise.all([picture(`${ground_}.png`), data<Assets['at']>(`${ground_}.json`), one('objects'), one('plants'), one('people'), one('people-b'), one('crowd'), one('company-bela'), one('company-nela'), one('company-orel'), one('company-iva'), one('company-marin'), one('ui'), one('machines'), ...(others ? [one('faces')] : []), ...SHEETS.map((s) => flat(s, sprites))]);
  progress(1);
  return { sprites, ground, at };
}
