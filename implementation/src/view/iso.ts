import type { Pos, World } from '../rules/types.ts';
import { levelAt } from '../rules/world.ts';

/** The camera of the sprites: a tile is 64 by 32 pixels, a level 39 high. */
export const TW = 64, TH = 32, LEVEL = 39;
export type Point = { x: number; y: number };

export const project = (x: number, y: number, h = 0): Point => ({ x: ((x - y) * TW) / 2, y: ((x + y) * TH) / 2 - h * LEVEL });
export function unproject(p: Point, h = 0): Pos {
  const y = p.y + h * LEVEL;
  return { x: Math.round(p.x / TW + y / TH), y: Math.round(y / TH - p.x / TW) };
}
/**
 * The tile that is drawn at a point. `tall` tells how high something solid stands on a tile, in levels.
 * The search goes from high to low, which is from the front to the back.
 */
export function tileUnder(w: World, p: Point, tall: (t: Pos) => number): Pos | null {
  for (let h = 2; h > -.01; h -= .05) {
    const t = unproject(p, h);
    if (t.x >= 0 && t.y >= 0 && t.x < w.width && t.y < w.height && Math.max(levelAt(w, t), tall(t)) >= h - .001) return t;
  }
  return null;
}
