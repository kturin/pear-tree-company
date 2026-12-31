// Brings pictures from Blender into the shared 256 colours, with the same dithering and shadows.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { quantise, trim } from './engine.mjs';

export function importAll(folder) {
  const index = JSON.parse(readFileSync(join(folder, 'index.json'), 'utf8')), out = {};
  for (const [name, { w, h, ss, ax, ay, floor = true }] of Object.entries(index)) {
    const src = readFileSync(join(folder, `${name}.rgba`)), data = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, solid = 0, dark = 0;
      for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
        const o = ((y * ss + j) * w * ss + x * ss + i) * 4, a = src[o + 3] / 255, l = src[o] + src[o + 1] + src[o + 2];
        // The floor only catches shadow, so it is black with some transparency.
        if (floor && l < 10) dark += a; else if (a > .5) { r += src[o]; g += src[o + 1]; b += src[o + 2]; solid++; }
      }
      const all = ss * ss;
      if (solid >= all * .34) data[y * w + x] = quantise(r / solid, g / solid, b / solid, x, y, 11);
      else if (dark / all > .2) data[y * w + x] = dark / all > .52 ? 2 : (x + y) & 1 || dark / all > .36 ? 1 : 0;
    }
    out[name] = trim({ w, h, ax, ay, data });
  }
  return out;
}
