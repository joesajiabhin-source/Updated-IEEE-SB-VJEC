import { normalize } from './configuration.js';

/* ---------------------------------------------------------------------------------------------
 * Hero: elastic "VJEC" lettering + liquid-metal hover reveal.
 *
 * The letters are still drawn with the elastic spring deformation (sampled-path
 * outline + semi-implicit spring, see vendor-elastic). The former blue/violet and
 * black-chrome ribbon has been removed.
 *
 * Hover: moving the pointer across the letters injects ink into a GPU fluid
 * simulation (stable fluids: splat → advect → pressure projection, WebGL2). The ink
 * is a soft mask that opens a window in the canvas; inside the window the very same
 * (deformed) glyphs appear as procedural liquid metal — a rounded height field is
 * derived from the glyph coverage (bevel normals), perturbed by animated noise and lit
 * by a procedural studio environment. The window background is near-black, like the
 * effect on noth.in that this is modelled on.
 * -------------------------------------------------------------------------------------------- */

const METAL = { tint: [1, 1, 1], flow: 0.6, bevel: 1, iridescence: 0, speed: 1 };
const FLUID = {
  simResolution: 144, dyeResolution: 512,
  velocityDissipation: 0.6, dyeDissipation: 1.2, pressureIterations: 20, curlStrength: 0,
  splatForce: 0.55, splatRadius: 0.055, maxDelta: 0.08,
};
const MASK = { revealSize: 3.9, edgeSoftness: 0.5, edgeWidth: 0.02 };
const STEP = 1 / 60;

/* ---------- GLSL ES 3.00 ------------------------------------------------------------------ */

const VERT = `#version 300 es
out vec2 vUv;
void main(){
  vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2));
  vUv = p;
  gl_Position = vec4(p*2.0-1.0, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
`;

const ADVECTION = HEAD + `
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
vec4 bilerp(sampler2D sam, vec2 uv, vec2 tsize){
  vec2 st = uv / tsize - 0.5;
  vec2 iuv = floor(st);
  vec2 fuv = fract(st);
  vec4 a = texture(sam, (iuv + vec2(0.5, 0.5)) * tsize);
  vec4 b = texture(sam, (iuv + vec2(1.5, 0.5)) * tsize);
  vec4 c = texture(sam, (iuv + vec2(0.5, 1.5)) * tsize);
  vec4 d = texture(sam, (iuv + vec2(1.5, 1.5)) * tsize);
  return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}
void main(){
  vec2 coord = vUv - uDt * bilerp(uVelocity, vUv, uTexelSize).xy * uTexelSize;
  fragColor = uDissipation * bilerp(uSource, coord, uTexelSize);
}`;

const SPLAT = HEAD + `
uniform sampler2D uTarget;
uniform float uAspectRatio;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
void main(){
  vec2 p = vUv - uPoint;
  p.x *= uAspectRatio;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`;

const CURL = HEAD + `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main(){
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

const VORTICITY = HEAD + `
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
void main(){
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  float len = length(force) + 0.0001;
  force = force / len * uCurlStrength * C;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const DIVERGENCE = HEAD + `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main(){
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const PRESSURE = HEAD + `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
void main(){
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - C) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = HEAD + `
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main(){
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(R - L, T - B) * 0.5;
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

/* Final pass: dye → window mask; inside the window the glyphs become liquid metal. */
const DISPLAY = HEAD + `
uniform sampler2D uBase;      // letters (straight alpha = coverage)
uniform sampler2D uDye;
uniform vec2  uTexel;         // 1 / letters texture resolution
uniform float uAspect;
uniform float uRevealSize;
uniform float uEdgeSoftness;
uniform float uEdgeWidth;
uniform float uTime;
uniform float uFlow;
uniform float uBevel;
uniform float uIridescence;
uniform vec3  uTint;

float glyph(vec2 uv){ return texture(uBase, uv).a; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return 0.60 * noise(p) + 0.30 * noise(p * 2.1 + 7.3) + 0.10 * noise(p * 4.3 + 1.9); }

// Rounded height field of the glyph coverage: a blurred mask is a dome, its gradient is the bevel.
float height(vec2 uv, float r){
  float h = glyph(uv) * 0.34;
  h += 0.165 * (glyph(uv + vec2(r, 0.0)) + glyph(uv - vec2(r, 0.0)) + glyph(uv + vec2(0.0, r)) + glyph(uv - vec2(0.0, r)));
  h += 0.055 * (glyph(uv + vec2(r, r) * 0.7) + glyph(uv + vec2(-r, r) * 0.7) + glyph(uv + vec2(r, -r) * 0.7) + glyph(uv + vec2(-r, -r) * 0.7));
  return h;
}

// Procedural studio environment: dark floor, bright sky, sharp horizon light bands, a key light.
vec3 envStudio(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.035, 0.035, 0.045), vec3(0.92, 0.94, 0.98), smoothstep(-0.55, 0.55, y));
  c += vec3(1.0) * (smoothstep(0.02, 0.07, y) - smoothstep(0.14, 0.22, y)) * 0.85;
  c += vec3(0.9) * (smoothstep(-0.42, -0.36, y) - smoothstep(-0.28, -0.18, y)) * 0.45;
  c += vec3(1.0, 0.98, 0.94) * pow(max(dot(d, normalize(vec3(-0.6, 0.5, 0.6))), 0.0), 24.0) * 0.9;
  c += vec3(0.35, 0.40, 0.50) * smoothstep(0.2, 1.0, d.x) * 0.25;
  return c;
}
vec3 holoTint(vec3 d, float t){
  return 0.5 + 0.5 * cos(6.28318 * (d.x * 1.3 + d.y * 1.7 + d.z * 0.8 + vec3(0.0, 0.33, 0.67)) + t * 0.6);
}

void main(){
  vec4 base = texture(uBase, vUv);
  float dye = texture(uDye, vUv).r;
  float mask = clamp(smoothstep(uEdgeSoftness, uEdgeSoftness + uEdgeWidth, dye * uRevealSize), 0.0, 1.0);
  if (mask < 0.002) { fragColor = base; return; }

  // Liquid wobble of the glyph silhouette inside the window (small, keeps alignment).
  vec2 fq = vec2(vUv.x * uAspect, vUv.y) * 7.0;
  vec2 wob = (vec2(noise(fq + uTime * 0.25), noise(fq + 5.2 - uTime * 0.21)) - 0.5) * 0.006 * uFlow;
  vec2 uv = vUv + wob;

  // Bevel normals from the rounded height field.
  float r = 0.008 * clamp(uBevel, 0.6, 1.6);
  float e = max(2.0 * uTexel.y, 1e-5);
  float hc = height(uv, r);
  float hx = height(uv + vec2(e, 0.0), r);
  float hy = height(uv + vec2(0.0, e), r);
  vec2 g = vec2(hc - hx, hc - hy) / e * 0.05 * uBevel;

  // Liquid surface: animated noise gradient perturbs the normal (flowing highlights).
  vec2 tq = vec2(uTime * 0.18, -uTime * 0.12);
  float f0 = fbm(fq + tq);
  float fx = fbm(fq + vec2(0.02, 0.0) + tq);
  float fy = fbm(fq + vec2(0.0, 0.02) + tq);
  g += vec2(f0 - fx, f0 - fy) / 0.02 * uFlow * 0.08;

  vec3 N = normalize(vec3(g, 1.0));
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), N);
  float ca = cos(uTime * 0.15), sa = sin(uTime * 0.15);
  R.xy = mat2(ca, -sa, sa, ca) * R.xy;   // slow drift of the environment → shimmer

  vec3 env = envStudio(R);
  float fres = pow(1.0 - max(N.z, 0.0), 3.0);
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float spec = pow(max(dot(R, L), 0.0), 90.0);
  float diff = max(dot(N, L), 0.0);
  vec3 tint = mix(uTint, holoTint(R, uTime), uIridescence);
  vec3 metal = tint * (env * (0.78 + 0.55 * fres) + 0.06 * diff) + vec3(spec) * 1.4;
  metal += tint * 0.05 * fbm(fq * 1.5 + tq) * uFlow;

  float ink = smoothstep(0.35, 0.65, glyph(uv));            // glyph coverage inside the window
  // The reveal is confined to the letterforms: nothing is ever drawn outside
  // the glyphs, so the fluid reads purely as chrome sweeping across VJEC.
  float window = mask * smoothstep(0.30, 0.55, glyph(vUv));
  float rim = window * (1.0 - window) * 4.0;                // subtle edge shading on the glyph
  vec3 reveal = metal * (1.0 - 0.45 * rim);
  fragColor = mix(base, vec4(reveal, 1.0), window);
}`;

/* ---------- helpers ----------------------------------------------------------------------- */

function getResolution(base, width, height) {
  let aspect = width / height;
  if (aspect < 1) aspect = 1 / aspect;
  const min = Math.round(base), max = Math.round(base * aspect);
  return width > height ? { width: max, height: min } : { width: min, height: max };
}

export function mountHero(c) {
  let frameId = 0, disposed = false;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const options = normalize({ text: 'VJEC', stretch: 1, bounce: .65, stagger: 100 });
  let W, H, D, mx = .5, my = .5, tx = .5, ty = .5, a = 0, target = 0, clock = 0, acc = 0, last = 0, startTime = 0;
  const glyphs = [
    'M70 165 H150 L202 338 L255 165 H335 L245 425 H160 Z',
    'M385 165 H462 V337 C462 404 427 432 365 432 C305 432 278 396 278 339 L350 326 C350 354 355 365 369 365 C380 365 385 350 385 330 Z',
    'M485 165 H660 V221 H563 V265 H646 V320 H563 V368 H669 V425 H485 Z',
    'M908 240 L837 260 C825 223 807 220 790 220 C750 220 736 252 736 295 C736 340 753 371 790 371 C814 371 829 355 840 326 L910 347 C890 405 846 433 790 433 C708 433 662 375 662 295 C662 210 714 157 792 157 C850 157 890 191 908 240 Z'
  ].map(s => new Path2D(s));
  // Filled outlines retain the supplied HTML's heavy letterforms. The elastic package's
  // sampled-path deformation and semi-implicit spring are applied only to these four glyphs.
  const outlines = [
    'M70 165 H150 L202 338 L255 165 H335 L245 425 H160 Z',
    'M385 165 H462 V337 C462 404 427 432 365 432 C305 432 278 396 278 339 L350 326 C350 354 355 365 369 365 C380 365 385 350 385 330 Z',
    'M485 165 H660 V221 H563 V265 H646 V320 H563 V368 H669 V425 H485 Z',
    'M908 240 L837 260 C825 223 807 220 790 220 C750 220 736 252 736 295 C736 340 753 371 790 371 C814 371 829 355 840 326 L910 347 C890 405 846 433 790 433 C708 433 662 375 662 295 C662 210 714 157 792 157 C850 157 890 191 908 240 Z'
  ];
  const letters = outlines.map((d, i) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    return { points: Array.from({ length: 401 }, (_, n) => path.getPointAtLength(length * n / 400)),
      x: [202, 370, 577, 790][i], width: [265, 185, 184, 248][i], pull: 0, velocity: 0 };
  });
  let activeLetter = -1, selected = -1, lettersDirty = true;

  // The letters are rendered to this offscreen 2D canvas every time they move and
  // uploaded as the base texture of the display pass (so the metal copy is always aligned).
  const off = document.createElement('canvas');
  const octx = off.getContext('2d');
  const hit = document.createElement('canvas').getContext('2d');
  let ctx = null;   // 2D fallback on the visible canvas when WebGL2 is unavailable
  let gl = null, floatOK = false, ready = false;
  let prog = {}, uni = {}, targets = [], baseTex = null, velocity, pressure, dye, curlT, divT;
  let simTexel = [1, 1], dyeTexel = [1, 1];
  const pointer = { x: .5, y: .5, px: .5, py: .5, moved: false };
  let forceScale = 6000;   // velocity splat scale; recomputed so the ink tracks the cursor speed

  /* ---------- WebGL2 ---------- */
  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(fs) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
    return p;
  }
  const U = (p, name) => (name in p ? p[name] : (p[name] = gl.getUniformLocation(p, name)));
  function makeTarget(w, h, float) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, float ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const t = { tex, fb, w, h }; targets.push(t); return t;
  }
  function doubleFBO(w, h, float) {
    const self = { read: makeTarget(w, h, float), write: makeTarget(w, h, float) };
    self.swap = () => { const t = self.read; self.read = self.write; self.write = t; };
    return self;
  }
  function bindTex(p, name, unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U(p, name), unit);
  }
  function pass(p, target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : c.width, target ? target.h : c.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function initGL() {
    gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) { gl = null; ctx = c.getContext('2d'); return; }
    floatOK = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    prog.adv = program(ADVECTION); prog.splat = program(SPLAT); prog.curl = program(CURL); prog.vort = program(VORTICITY);
    prog.div = program(DIVERGENCE); prog.press = program(PRESSURE); prog.grad = program(GRADIENT); prog.disp = program(DISPLAY);
    baseTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, baseTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    ready = true;
  }
  function allocTargets() {
    if (!ready) return;
    for (const t of targets) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    targets = [];
    const sim = getResolution(FLUID.simResolution, c.width, c.height), dy = getResolution(FLUID.dyeResolution, c.width, c.height);
    velocity = doubleFBO(sim.width, sim.height, floatOK); pressure = doubleFBO(sim.width, sim.height, floatOK);
    dye = doubleFBO(dy.width, dy.height, floatOK); curlT = makeTarget(sim.width, sim.height, floatOK); divT = makeTarget(sim.width, sim.height, floatOK);
    simTexel = [1 / sim.width, 1 / sim.height]; dyeTexel = [1 / dy.width, 1 / dy.height];
    forceScale = sim.width / STEP * FLUID.splatForce;
    acc = 0; pointer.moved = false;
  }
  function clearTargets() {
    if (!ready) return;
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    for (const t of targets) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function splat(target, x, y, r, g, b) {
    const p = prog.splat; gl.useProgram(p);
    bindTex(p, 'uTarget', 0, target.read.tex);
    gl.uniform1f(U(p, 'uAspectRatio'), c.width / c.height); gl.uniform2f(U(p, 'uPoint'), x, y);
    gl.uniform3f(U(p, 'uColor'), r, g, b); gl.uniform1f(U(p, 'uRadius'), FLUID.splatRadius * FLUID.splatRadius * 2);
    pass(p, target.write); target.swap();
  }
  function stepFluid() {
    if (!floatOK) return;
    if (pointer.moved) {
      let dx = pointer.x - pointer.px, dy = pointer.y - pointer.py;
      const len = Math.hypot(dx, dy);
      if (len > FLUID.maxDelta) { dx *= FLUID.maxDelta / len; dy *= FLUID.maxDelta / len; }
      if (len > 0) {
        splat(velocity, pointer.x, pointer.y, dx * forceScale, dy * forceScale, 0);
        splat(dye, pointer.x, pointer.y, 1, 1, 1);
      }
      pointer.px = pointer.x; pointer.py = pointer.y; pointer.moved = false;
    }
    gl.disable(gl.BLEND);
    let p = prog.curl; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, curlT);
    p = prog.vort; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uCurl', 1, curlT.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); gl.uniform1f(U(p, 'uCurlStrength'), FLUID.curlStrength); gl.uniform1f(U(p, 'uDt'), STEP); pass(p, velocity.write); velocity.swap();
    p = prog.adv; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uSource', 0, velocity.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); gl.uniform1f(U(p, 'uDt'), STEP); gl.uniform1f(U(p, 'uDissipation'), 1 / (1 + FLUID.velocityDissipation * STEP)); pass(p, velocity.write); velocity.swap();
    gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uSource', 1, dye.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), dyeTexel); gl.uniform1f(U(p, 'uDissipation'), 1 / (1 + FLUID.dyeDissipation * STEP)); pass(p, dye.write); dye.swap();
    p = prog.div; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, divT);
    p = prog.press; gl.useProgram(p); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); bindTex(p, 'uDivergence', 1, divT.tex);
    for (let i = 0; i < FLUID.pressureIterations; i++) { bindTex(p, 'uPressure', 0, pressure.read.tex); pass(p, pressure.write); pressure.swap(); }
    p = prog.grad; gl.useProgram(p); bindTex(p, 'uPressure', 0, pressure.read.tex); bindTex(p, 'uVelocity', 1, velocity.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, velocity.write); velocity.swap();
  }
  function uploadLetters() {
    gl.bindTexture(gl.TEXTURE_2D, baseTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, off);
    lettersDirty = false;
  }
  function render(target) {
    if (lettersDirty) uploadLetters();
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null); gl.clear(gl.COLOR_BUFFER_BIT);
    const p = prog.disp; gl.useProgram(p);
    bindTex(p, 'uBase', 0, baseTex); bindTex(p, 'uDye', 1, dye.read.tex);
    gl.uniform2f(U(p, 'uTexel'), 1 / off.width, 1 / off.height); gl.uniform1f(U(p, 'uAspect'), c.width / c.height);
    gl.uniform1f(U(p, 'uRevealSize'), MASK.revealSize); gl.uniform1f(U(p, 'uEdgeSoftness'), MASK.edgeSoftness); gl.uniform1f(U(p, 'uEdgeWidth'), MASK.edgeWidth);
    gl.uniform1f(U(p, 'uTime'), clock * METAL.speed); gl.uniform1f(U(p, 'uFlow'), METAL.flow); gl.uniform1f(U(p, 'uBevel'), METAL.bevel); gl.uniform1f(U(p, 'uIridescence'), METAL.iridescence);
    gl.uniform3fv(U(p, 'uTint'), METAL.tint);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, target ? target.w : c.width, target ? target.h : c.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- letters (unchanged elastic physics) ---------- */
  function letterTransform(g) { g.translate(W * 34 / 1600, H * 88 / 900); g.scale(W * 1.45 / 1600, H * 1.47 / 900); }
  function shape(letter) {
    octx.save(); letterTransform(octx); octx.fillStyle = '#050505';
    octx.beginPath();
    letter.points.forEach((point, i) => {
      const t = Math.max(0, (point.y - 157) / 276);
      const waist = Math.sin(Math.PI * t) * Math.max(0, letter.pull) * .2;
      const x = letter.x + (point.x - letter.x) * (1 - waist);
      const y = point.y + letter.pull * 27 * Math.pow(t, 1.65);
      if (i) octx.lineTo(x, y); else octx.moveTo(x, y);
    });
    octx.closePath(); octx.fill(); octx.restore();
  }
  function overGlyph(px, py) {
    // px, py in CSS pixels of the canvas; a margin keeps the trigger area generous.
    hit.save(); letterTransform(hit);
    const m = 18; let inside = false;
    for (const g of glyphs) {
      if (hit.isPointInPath(g, px, py) || hit.isPointInPath(g, px + m, py) || hit.isPointInPath(g, px - m, py) || hit.isPointInPath(g, px, py + m) || hit.isPointInPath(g, px, py - m)) { inside = true; break; }
    }
    hit.restore(); return inside;
  }
  function splatAtGrid(gx, gy) {
    // Grid (1600×900) → canvas UV, with a small artificial delta so the ink is pushed.
    const x = (34 + gx * 1.45) / 1600, y = 1 - (88 + gy * 1.47) / 900;
    pointer.x = x; pointer.y = y; pointer.px = x - 0.012; pointer.py = y; pointer.moved = true;
  }
  function spring(dt) {
    const damping = 25 - options.bounce * 15; let moved = false;
    for (const letter of letters) {
      const influence = activeLetter < 0 ? 0 : Math.max(0, 1 - Math.abs(activeLetter - letter.x) / (letter.width * .8));
      const goal = media.matches ? 0 : influence * options.stretch;
      const steps = Math.ceil(dt / .008); const before = letter.pull;
      for (let i = 0; i < steps; i++) {
        const step = dt / steps;
        letter.velocity += ((goal - letter.pull) * 190 - letter.velocity * damping) * step;
        letter.pull += letter.velocity * step;
      }
      if (Math.abs(letter.pull - before) > 1e-5 || Math.abs(letter.velocity) > 2e-3) moved = true;
    }
    return moved;
  }
  function drawLetters(force) {
    if (!force && !lettersDirty && !springMoved) return;
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, off.width, off.height); octx.setTransform(D, 0, 0, D, 0, 0);
    letters.forEach(shape);
    lettersDirty = true;
  }
  let springMoved = false;

  /* ---------- input ---------- */
  c.onpointermove = e => {
    if (media.matches) return;
    const r = c.getBoundingClientRect();
    const sx = (e.clientX - r.left) / W, sy = (e.clientY - r.top) / H;
    tx = sx; ty = sy; target = 1; activeLetter = (tx * 1600 - 34) / 1.45;
    // Screen y runs top→bottom, but the fluid/dye textures are y-up (GL space).
    // Flip the vertical axis so the ink lands where the pointer really is and
    // flows in the same direction the pointer moves.
    if (ready && overGlyph(sx * W, sy * H)) { pointer.x = sx; pointer.y = 1 - sy; pointer.moved = true; }
  };
  c.onpointerleave = () => { target = 0; activeLetter = -1; };
  c.onkeydown = e => {
    if (media.matches) return;
    if (['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      selected = (selected + (e.key === 'ArrowLeft' ? -1 : 1) + 4) % 4;
      activeLetter = letters[selected].x;
      if (ready) splatAtGrid(letters[selected].x, 300);
    } else if (e.key === 'Escape') activeLetter = -1;
  };
  c.onkeyup = () => activeLetter = -1;
  c.onblur = () => { activeLetter = -1; target = 0; };

  /* ---------- sizing & loop ---------- */
  function resize() {
    W = c.clientWidth; H = c.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5);
    c.width = off.width = Math.round(W * D); c.height = off.height = Math.round(H * D);
    if (ready) allocTargets();
    lettersDirty = true; drawLetters(true);
    if (ready) { clearTargets(); render(); }
    else if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(off, 0, 0); }
    if (last && media.matches) frame(performance.now());
  }
  const observer = new ResizeObserver(resize);
  function frame(ms) {
    if (disposed) return;
    const dt = Math.min(.04, last ? (ms - last) / 1000 : .016); last = ms; if (!startTime) startTime = ms;
    clock = media.matches ? 0 : (ms - startTime) * .001;
    springMoved = spring(dt);
    mx += (tx - mx) * .065; my += (ty - my) * .065; a += (target - a) * .035;
    drawLetters(false);
    if (ready) {
      if (!media.matches && floatOK) { acc += dt; let n = 0; while (acc >= STEP && n < 2) { stepFluid(); acc -= STEP; n++; } }
      render();
    } else if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(off, 0, 0);
    }
    if (!media.matches) frameId = requestAnimationFrame(frame);
  }
  const motionChange = () => {
    cancelAnimationFrame(frameId);
    if (media.matches) { activeLetter = -1; target = 0; a = 0; for (const letter of letters) { letter.pull = 0; letter.velocity = 0; } clearTargets(); lettersDirty = true; }
    frameId = requestAnimationFrame(frame);
  };
  media.addEventListener('change', motionChange);

  initGL();
  observer.observe(c);
  resize();
  frameId = requestAnimationFrame(frame);

}
