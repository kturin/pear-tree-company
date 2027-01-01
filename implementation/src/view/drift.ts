// The painting behind the main menu, with a little life in it: the crate hovers, the boat rocks, the river runs, and the wind is in the cloak and the leaves.
// What is seen is always the painting itself, bent by a few pixels. Where something has moved away, assets/title-behind.webp says what is behind it.
// title-moves.png and title-sways.png say what is where. tools/title.py makes all of them.

import { settings } from './settings.ts';

const BEND = `precision highp float; varying vec2 uv; uniform sampler2D art, moves, sways, behind; uniform float t;
const vec2 size = vec2(1672., 941.);
vec3 at(vec2 p) { return texture2D(art, p / size).rgb; }
void main() {
  vec2 p = uv * size;
  // The river. Waves become longer and slower towards the shore on this side.
  float far = max(p.y - 380., 8.), near = clamp((p.y - 405.) / 536., 0., 1.), l = log(far);
  float one = sin(34. * l + p.x * .011 - t * 1.15), two = sin(57. * l - p.x * .019 + t * .9 + 2. * sin(p.x * .006 + t * .3));
  float water = texture2D(moves, uv).r; vec2 d = water * vec2((.7 + 3.4 * near) * (.6 * one + .4 * two), (.3 + 1.3 * near) * two);
  // How high the crate is, and its shadow, which follows a little.
  float high = sin(t * .85); vec2 s = (p - vec2(1018., 616.)) / vec2(175., 48.);
  d.x += water * 3.5 * high * exp(-dot(s, s) * dot(s, s));
  vec3 col = at(p - d);
  // The sun on the water.
  float light = smoothstep(.5, .95, dot(col, vec3(.3, .59, .11))), spark = sin(p.x * .083 + 3. * one + t * .8) * sin(71. * l + 2. * two - t * 1.4);
  float glint = 1. + water * light * .3 * spark; col *= glint;
  // What moves is taken away from where it was painted, and put where it is now.
  vec2 c = p - vec2(1011., 407.); float turn = .016 * sin(t * .61);
  vec2 crate = vec2(2.2 * sin(t * .43), -8. * high) + turn * vec2(-c.y, c.x);
  // The stern lies behind the tree, so the bow moves most.
  vec2 boat = vec2(0., 4.2 * sin(t * .7 + 1.) * smoothstep(300., 835., p.x) + 1.1 * sin(t * .47) * smoothstep(285., 420., p.x));
  // The cloak hangs from her shoulder, and the wind runs down to the hem.
  float down = length(p - vec2(1400., 330.)), loose = smoothstep(110., 480., down);
  vec2 cloak = loose * vec2(5.5 * sin(t * 1.25 - down * .015) + 1.5 * sin(t * 2.3 - down * .03), 3.5 * sin(t * 1.05 - down * .018 + 1.));
  float hang = smoothstep(590., 720., p.x) * (.15 + p.y / 210.);
  vec2 leaves = hang * vec2(4. * sin(t * .95 + p.x * .009) + 1.4 * sin(t * 2.2 + p.x * .023), 2. * sin(t * 1.35 + p.x * .013));
  vec4 empty = texture2D(behind, uv); col = mix(col, empty.rgb, empty.a);
  col = mix(col, at(p - boat), texture2D(moves, (p - boat) / size).b);
  col = mix(col, at(p - crate), texture2D(moves, (p - crate) / size).g);
  col = mix(col, at(p - cloak), texture2D(sways, (p - cloak) / size).r);
  col = mix(col, at(p - leaves), texture2D(sways, (p - leaves) / size).g);
  gl_FragColor = vec4(col, 1.);
}`;
const FLAT = 'attribute vec2 at; varying vec2 uv; void main() { uv = vec2(at.x, 1. - at.y); gl_Position = vec4(at * 2. - 1., 0., 1.); }';

const picture = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });

/** Brings the painting on this canvas to life. Where that is not possible, or not wanted, the canvas is hidden, and the still painting behind it is seen. */
export async function drift(canvas: HTMLCanvasElement, pictures: Record<'art' | 'moves' | 'sways' | 'behind', string>) {
  canvas.hidden = true;
  try {
    const pics = await Promise.all(Object.values(pictures).map(picture)); canvas.width = pics[0].naturalWidth; canvas.height = pics[0].naturalHeight;
    const g = canvas.getContext('webgl', { alpha: false, antialias: false }); if (!g) return;
    const program = g.createProgram()!; for (const [kind, text] of [[g.VERTEX_SHADER, FLAT], [g.FRAGMENT_SHADER, BEND]] as const) { const s = g.createShader(kind)!; g.shaderSource(s, text); g.compileShader(s); g.attachShader(program, s); }
    g.linkProgram(program); if (!g.getProgramParameter(program, g.LINK_STATUS)) return; g.useProgram(program);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const at = g.getAttribLocation(program, 'at'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    pics.forEach((p, i) => {
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      g.uniform1i(g.getUniformLocation(program, Object.keys(pictures)[i]), i);
    });
    const clock = g.getUniformLocation(program, 't'), begun = performance.now(); let last = -1e9; g.viewport(0, 0, canvas.width, canvas.height);
    canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
    const draw = (now: number) => {
      if (!canvas.isConnected) { g.getExtension('WEBGL_lose_context')?.loseContext(); return; }
      if (!settings.motion) { canvas.hidden = true; setTimeout(() => requestAnimationFrame(draw), 200); return; } requestAnimationFrame(draw);
      // Thirty pictures in a second are plenty for something this slow. Everything begins at rest.
      if (now - last < 30 || g.isContextLost()) return; last = now; g.uniform1f(clock, Math.max(0, now - begun) / 1000); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); canvas.hidden = false;
    };
    requestAnimationFrame(draw);
  } catch { /* Then it is a painting like any other. */ }
}
