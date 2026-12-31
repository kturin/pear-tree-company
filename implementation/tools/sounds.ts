// Writes every sound to a file, and measures it: node tools/sounds.ts [folder]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, RATE, SOUNDS } from '../src/sound/synth.ts';
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
let bad = 0, total = 0; const t0 = performance.now();
for (const [name, s] of Object.entries(SOUNDS)) for (let v = 0; v < (s.versions ?? 1); v++) {
  const t = performance.now(), w = build(name, v), ms = performance.now() - t; let peak = 0, sum = 0, dc = 0, cross = 0, broken = 0; w.forEach((x, i) => { if (!Number.isFinite(x)) broken++; peak = Math.max(peak, Math.abs(x)); sum += x * x; dc += x; if (i && x > 0 !== w[i - 1] > 0) cross++; });
  const len = w.length / RATE, rms = Math.sqrt(sum / w.length), pitch = cross / 2 / len, end = Math.max(...[...w.slice(-20)].map(Math.abs)), jump = Math.abs(w[0] - w.at(-1)!); total += len;
  const wrong = [broken && 'not a number', peak > 1 && 'too loud', rms < .004 && 'silent', Math.abs(dc / w.length) > .05 && 'off centre', !s.loop && end > .03 && 'ends with a click', s.loop && jump > .15 && 'seam'].filter(Boolean); if (wrong.length) bad++;
  if (v === 0 || wrong.length) console.log(`${name.padEnd(11)} ${len.toFixed(2)} s  peak ${peak.toFixed(2)}  loudness ${(20 * Math.log10(rms)).toFixed(0)} dB  around ${Math.round(pitch)} Hz  ${ms.toFixed(0)} ms ${wrong.join(', ')}`);
  if (out) { const b = Buffer.alloc(44 + w.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + w.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(w.length * 2, 40); w.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2)); writeFileSync(join(out, `${name}${v || ''}.wav`), b); }
}
console.log(`${Object.keys(SOUNDS).length} sounds, ${total.toFixed(0)} s, made in ${((performance.now() - t0) / 1000).toFixed(1)} s, ${bad} with problems`);
