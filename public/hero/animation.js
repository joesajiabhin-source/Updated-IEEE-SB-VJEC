/* ---------------------------------------------------------------------------------------------
 * Hero: flat "VJEC" lettering + fluid mask-reveal hover — the noth.in landing effect,
 * reproduced on this site's own wordmark.
 *
 * Rest state: the four letterforms are drawn near-black onto a transparent WebGL canvas
 * (identical to the flat wordmark of the reference site).
 *
 * Hover: every pointer movement over the hero injects ink into a GPU fluid simulation
 * (stable fluids: splat → advect → pressure projection, WebGL2) — the whole canvas is
 * the fluid's domain, like the reference. The ink is a mask that opens an opaque,
 * near-black window with crisp, torn edges; inside it the VJEC letterforms appear in
 * liquid chrome (dark metal, sharp white highlights, flowing reflections) computed
 * from the same glyph texture, so the alignment the illusion depends on is exact by
 * construction. The ink is short-lived: a reveal is gone in roughly a second, so the
 * wordmark cannot be kept open. The other hero text sits ABOVE the canvas with its
 * normal colours — the window passes under it without affecting it.
 *
 * Solver numbers and conventions are the reference's, read out of its production bundle:
 *   sim 256², dye 512², velocity dissipation 0.962/frame, dye dissipation 0.988/frame,
 *   20 Jacobi iterations, curl 0, splat radius 6e-5, splat force 5900 × pointer delta
 *   (UV per frame, no clamp), advection uDt = 1 with multiplicative dissipation,
 *   pressure cleared each frame, mask = smoothstep(0.5, 0.51, dye × 3.9).
 * The fluid solver design follows Pavel Dobryakov's WebGL-Fluid-Simulation (MIT), which
 * is also what the reference site ships.
 * ------------------------------------------------------------------------------------------- */

const FLUID = {
  simResolution: 256, dyeResolution: 512,
  velocityDissipation: 0.94,   // the ink stops flowing almost immediately after the pointer does
  dyeDissipation: 0.945,       // a reveal is gone in well under a second
  pressureIterations: 20, curlStrength: 0,
  // The reference's canvas is 300vh tall. Two consequences of that are part of its
  // look and are reproduced here in pixel terms: its splat radius (6e-5 in UV², with
  // the x axis compressed by the canvas aspect) works out to a 40 × 21 px ellipse of
  // ink, and its 256²/512² textures are ~1.9× coarser vertically than horizontally
  // (so each pressure iteration spreads the flow further up/down). On this 100vh hero
  // the same UV values would give 7 px dots the solver cannot spread; these are tuned
  // down from the reference so the window stays close to the pointer's path.
  splatSigmaY: 0.017,    // ink σ along y, fraction of canvas height (15 px at 900)
  splatAspect: 0.525,    // x compression in the splat shader → ~29 px σ along x
  texelAspect: 1.875,    // texel height / width of the simulation grids
  splatRadius: 6e-5, splatForce: 3800,
};
const MASK = { revealSize: 3.9, edgeSoftness: 0.5, edgeWidth: 0.01 };
/* The letterforms inside the window: the blurred-coverage σ is small (a crisp bevel,
   not an inflated balloon), the threshold sits at the glyph edge (no dilation) and the
   slope sets the bevel strength. */
const PUFF = { sigma: 0.009, edge: 0.5, slope: 60 };
/* Material schedule. The reference cycles through a material video; per the owner's
   request this site shows chrome only (other ids: 0 foam, 2 pink glass, 3 blue foil,
   4 magenta, 5 black chrome, 6 white vinyl). */
const MATERIALS = { order: [1], hold: 2.4, fade: 0.35 };
const STEP = 1 / 60;

/* ---------- GLSL ES 3.00 ------------------------------------------------------------------ */

const VERT = `#version 300 es
out vec2 vUv;
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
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
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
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

/* Separable Gaussian of the letter coverage → the inflation height field. */
const BLUR = HEAD + `
uniform sampler2D uSrc;
uniform vec2 uDir;   // tap spacing in UV
void main(){
  float a = 0.0;
  float w = 0.0;
  for (int k = -4; k <= 4; k++) {
    float wk = exp(-float(k * k) / 8.0);
    a += texture(uSrc, vUv + uDir * float(k)).a * wk;
    w += wk;
  }
  fragColor = vec4(0.0, 0.0, 0.0, a / w);
}`;

/* Final pass: dye → window mask; inside the window, black backdrop + the letterforms
   inflated and lit as the current material of the cycling schedule. */
const DISPLAY = HEAD + `
uniform sampler2D uBase;      // letterforms (straight alpha = coverage)
uniform sampler2D uPuff;      // blurred coverage (half resolution)
uniform sampler2D uDye;
uniform vec2  uPuffTexel;     // 1 / puff resolution
uniform vec2  uPuffPx;        // puff texel size in base-texture pixels
uniform float uAspect;
uniform float uRevealSize;
uniform float uEdgeSoftness;
uniform float uEdgeWidth;
uniform float uEdge;          // silhouette threshold on the blurred coverage
uniform float uSlope;         // normal steepness (the inflation look)
uniform int   uMatA;
uniform int   uMatB;
uniform float uMatMix;
uniform float uTime;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return 0.60 * noise(p) + 0.30 * noise(p * 2.1 + 7.3) + 0.10 * noise(p * 4.3 + 1.9); }

// Procedural studio environment: dark floor, bright sky, sharp horizon bands, one key light.
vec3 envStudio(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.03, 0.03, 0.04), vec3(0.92, 0.94, 0.98), smoothstep(-0.55, 0.55, y));
  c += vec3(1.0) * (smoothstep(0.02, 0.07, y) - smoothstep(0.14, 0.22, y)) * 0.85;
  c += vec3(0.9) * (smoothstep(-0.42, -0.36, y) - smoothstep(-0.28, -0.18, y)) * 0.45;
  c += vec3(1.0, 0.98, 0.94) * pow(max(dot(d, normalize(vec3(-0.6, 0.5, 0.6))), 0.0), 24.0) * 0.9;
  c += vec3(0.35, 0.40, 0.50) * smoothstep(0.2, 1.0, d.x) * 0.25;
  return c;
}
// Liquid chrome — the shading of the earlier prototype: bevel normals perturbed by a
// slowly flowing noise field, reflecting a studio environment with a hard horizon.
// Dark tint, bright white speculars — reads as black mercury on the letterforms.
vec3 liquidChrome(vec2 g, vec2 q, vec3 V){
  vec3 L = vec3(-0.4504, 0.6006, 0.6606);
  vec2 tq = vec2(uTime * 0.18, -uTime * 0.12);
  float f0 = fbm(q + tq);
  float fx = fbm(q + vec2(0.02, 0.0) + tq);
  float fy = fbm(q + vec2(0.0, 0.02) + tq);
  vec3 N = normalize(vec3(-g + vec2(f0 - fx, f0 - fy) / 0.02 * 0.06, 1.0));
  vec3 R = reflect(-V, N);
  float ca = cos(uTime * 0.15), sa = sin(uTime * 0.15);
  R.xy = mat2(ca, -sa, sa, ca) * R.xy;   // slow drift of the environment → shimmer
  vec3 env = envStudio(R);
  float fres = pow(1.0 - max(N.z, 0.0), 3.0);
  float spec = pow(max(dot(R, L), 0.0), 90.0);
  float diff = max(dot(N, L), 0.0);
  vec3 tint = vec3(0.43, 0.43, 0.45);
  vec3 metal = tint * (env * (0.78 + 0.55 * fres) + 0.06 * diff) + vec3(spec) * 1.4;
  metal += tint * 0.05 * fbm(q * 1.5 + tq);
  return metal;
}
vec3 holo(vec3 d, float t){
  return 0.5 + 0.5 * cos(6.28318 * (d.x * 1.3 + d.y * 1.7 + d.z * 0.8 + vec3(0.0, 0.33, 0.67)) + t * 0.6);
}

// Inflated dome profile from the blurred coverage: parabolic (finite slope at the
// shoulder, flat crown) so the finite-difference normals stay smooth.
float dome(float b){
  float t = clamp((b - uEdge) / (1.0 - uEdge), 0.0, 1.0);
  float u = 1.0 - t;
  return 1.0 - u * u;
}

vec3 material(int id, vec2 g, vec3 V, float h, vec2 q){
  vec3 N = normalize(vec3(-g, 1.0));
  vec3 L = vec3(-0.4504, 0.6006, 0.6606);
  vec3 R = reflect(-V, N);
  float ndl = max(dot(N, L), 0.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float spec = pow(max(dot(R, L), 0.0), 90.0);

  if (id == 0) {                                   // white foam — matte, puffy, soft grey shading
    float wrap = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
    float ao = mix(0.70, 1.0, smoothstep(0.0, 0.5, h));
    vec3 c = mix(vec3(0.80, 0.78, 0.80), vec3(1.0), wrap) * ao;
    c += vec3(0.10) * pow(max(dot(R, L), 0.0), 20.0);
    c *= 0.95 + 0.09 * fbm(q * 40.0 + 3.1);
    return c;
  }
  if (id == 1) return liquidChrome(g, q, V);   // liquid chrome (the prototype's shading)
  if (id == 2) {                                   // pink glass — light crown, saturated rim
    vec3 body = mix(vec3(1.0, 0.80, 0.90), vec3(0.94, 0.28, 0.58), pow(1.0 - h, 1.1));
    vec3 c = body * (0.70 + 0.40 * ndl);
    c += envStudio(R) * 0.40 * vec3(1.0, 0.86, 0.96);
    c += vec3(1.0) * (pow(max(dot(R, L), 0.0), 60.0) * 0.95 + fres * 0.40);
    return c;
  }
  if (id == 3) {                                   // blue foil — gently crinkled metal, iridescent
    vec2 cr = (vec2(fbm(q * 3.5 + uTime * 0.25), fbm(q * 3.5 + 11.7 - uTime * 0.21)) - 0.5) * 0.35;
    vec3 n2 = normalize(N + vec3(cr, 0.0));
    vec3 r2 = reflect(-V, n2);
    vec3 tint = mix(vec3(0.16, 0.28, 1.0), vec3(0.45, 0.78, 1.0), clamp(r2.y * 0.5 + 0.5, 0.0, 1.0));
    tint = mix(tint, vec3(0.70, 0.35, 1.0), holo(r2, uTime) * 0.30);
    return tint * envStudio(r2) * 1.15 + vec3(pow(max(dot(r2, L), 0.0), 160.0)) * 1.4;
  }
  if (id == 4) {                                   // magenta glossy
    vec3 body = vec3(0.86, 0.04, 0.46);
    vec3 c = body * (0.30 + 0.80 * ndl) + body * 0.20 * (1.0 - h);
    c += vec3(1.0, 0.85, 0.95) * pow(max(dot(R, L), 0.0), 48.0) * 0.9;
    c += vec3(0.95, 0.30, 0.62) * fres * 0.55;
    c += envStudio(R) * 0.15;
    return c;
  }
  if (id == 5) return envStudio(R) * (0.12 + 0.90 * fres) + vec3(spec) * 1.3;   // black chrome
  return vec3(0.88, 0.89, 0.92) * (0.30 + 0.70 * ndl)                            // white vinyl
       + vec3(pow(max(dot(R, L), 0.0), 36.0)) * 0.85 + envStudio(R) * 0.12;
}

void main(){
  vec4 base = texture(uBase, vUv);
  float dye = texture(uDye, vUv).r;
  float mask = clamp(smoothstep(uEdgeSoftness, uEdgeSoftness + uEdgeWidth, dye * uRevealSize), 0.0, 1.0);
  if (mask < 0.002) { fragColor = base; return; }

  // Liquid wobble of the letterforms inside the window (a few px, keeps alignment).
  vec2 fq = vec2(vUv.x * uAspect, vUv.y) * 7.0;
  vec2 wob = (vec2(noise(fq + uTime * 0.25), noise(fq + 5.2 - uTime * 0.21)) - 0.5) * 0.006;
  vec2 uv = vUv + wob;

  // Bevel normals from the blurred coverage.
  vec2 px = uPuffTexel;
  float hx1 = dome(texture(uPuff, uv + vec2(px.x, 0.0)).a);
  float hx0 = dome(texture(uPuff, uv - vec2(px.x, 0.0)).a);
  float hy1 = dome(texture(uPuff, uv + vec2(0.0, px.y)).a);
  float hy0 = dome(texture(uPuff, uv - vec2(0.0, px.y)).a);
  vec2 g = vec2(hx1 - hx0, hy1 - hy0) / (2.0 * uPuffPx) * uSlope;
  vec3 V = vec3(0.0, 0.0, 1.0);
  float h = dome(texture(uPuff, uv).a);

  vec3 col = mix(material(uMatA, g, V, h, fq), material(uMatB, g, V, h, fq), uMatMix);
  float ink = smoothstep(0.35, 0.65, texture(uBase, uv).a);   // crisp letterform edge
  vec3 window = mix(vec3(0.02, 0.02, 0.021), col, ink);
  fragColor = mix(base, vec4(window, 1.0), mask);
}`;

/* ---------- helpers ----------------------------------------------------------------------- */

function grid(res, w, h, aspect) {
  const tx = w / res, ty = tx * aspect;
  return { width: res, height: Math.max(8, Math.round(h / ty)) };
}

export function mountHero(c) {
  let raf = 0, disposed = false, visible = true, last = 0, startTime = 0, clock = 0, acc = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const GLYPHS = [
    'M70 165 H150 L202 338 L255 165 H335 L245 425 H160 Z',
    'M385 165 H462 V337 C462 404 427 432 365 432 C305 432 278 396 278 339 L350 326 C350 354 355 365 369 365 C380 365 385 350 385 330 Z',
    'M485 165 H660 V221 H563 V265 H646 V320 H563 V368 H669 V425 H485 Z',
    'M908 240 L837 260 C825 223 807 220 790 220 C750 220 736 252 736 295 C736 340 753 371 790 371 C814 371 829 355 840 326 L910 347 C890 405 846 433 790 433 C708 433 662 375 662 295 C662 210 714 157 792 157 C850 157 890 191 908 240 Z'
  ];
  const CENTRES = [[202, 295], [370, 295], [577, 295], [790, 295]];
  const glyphs = GLYPHS.map(d => new Path2D(d));

  let W = 0, H = 0, D = 1;
  const off = document.createElement('canvas');
  const octx = off.getContext('2d');
  let ctx = null;                 // 2D fallback on the visible canvas when WebGL2 is unavailable
  let gl = null, floatOK = false, ready = false;
  let prog = {}, uni = {}, targets = [], baseTex = null;
  let velocity, pressure, dye, curlT, divT, puffA, puffB;
  let simTexel = [1, 1], dyeTexel = [1, 1], forceScale = [5900, 5900];
  const pointer = { x: .5, y: .5, px: .5, py: .5, moved: false };
  let stroke = null;              // keyboard sweep across one letter
  let selected = -1;
  let debugMat = null;            // ?debug: pin the material for inspection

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
    prog.div = program(DIVERGENCE); prog.press = program(PRESSURE); prog.grad = program(GRADIENT);
    prog.blur = program(BLUR); prog.disp = program(DISPLAY);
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
    const sim = grid(FLUID.simResolution, c.width, c.height, FLUID.texelAspect);
    const dy = grid(FLUID.dyeResolution, c.width, c.height, FLUID.texelAspect);
    // Full resolution: the inflation field feeds finite-difference normals, and a
    // half-resolution field shows as texel-aligned banding on the reflections.
    const pw = c.width, ph = c.height;
    velocity = doubleFBO(sim.width, sim.height, floatOK); pressure = doubleFBO(sim.width, sim.height, floatOK);
    dye = doubleFBO(dy.width, dy.height, floatOK);
    curlT = makeTarget(sim.width, sim.height, floatOK); divT = makeTarget(sim.width, sim.height, floatOK);
    puffA = makeTarget(pw, ph, false); puffB = makeTarget(pw, ph, false);
    simTexel = [1 / sim.width, 1 / sim.height]; dyeTexel = [1 / dy.width, 1 / dy.height];
    FLUID.splatRadius = FLUID.splatSigmaY * FLUID.splatSigmaY;   // σ_y² in UV² (y units)
    // Velocity in texels/frame must be isotropic in PIXELS (the reference's is: 23 px per
    // px of mouse motion on both axes). Its tall canvas cancels its tall texels; here the
    // y force is scaled by the grid's anisotropy instead.
    forceScale = [FLUID.splatForce, FLUID.splatForce * sim.height / sim.width];
    acc = 0; pointer.moved = false;
  }
  function clearTargets() {
    if (!ready) return;
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    for (const t of targets) {
      if (t === puffA || t === puffB) continue;   // the inflation field is static, not fluid
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function splat(target, x, y, r, g, b) {
    const p = prog.splat; gl.useProgram(p);
    bindTex(p, 'uTarget', 0, target.read.tex);
    gl.uniform1f(U(p, 'uAspectRatio'), FLUID.splatAspect); gl.uniform2f(U(p, 'uPoint'), x, y);
    gl.uniform3f(U(p, 'uColor'), r, g, b); gl.uniform1f(U(p, 'uRadius'), FLUID.splatRadius);
    pass(p, target.write); target.swap();
  }
  /* One simulation frame, in the reference's exact order and conventions. */
  function stepFluid() {
    if (pointer.moved) {
      const dx = pointer.x - pointer.px, dy = pointer.y - pointer.py;
      if (dx * dx + dy * dy > 0) {
        splat(velocity, pointer.x, pointer.y, dx * forceScale[0], dy * forceScale[1], 0);
        splat(dye, pointer.x, pointer.y, 1, 1, 1);
      }
      pointer.px = pointer.x; pointer.py = pointer.y; pointer.moved = false;
    }
    gl.disable(gl.BLEND);
    let p = prog.curl; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, curlT);
    p = prog.vort; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uCurl', 1, curlT.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); gl.uniform1f(U(p, 'uCurlStrength'), FLUID.curlStrength); gl.uniform1f(U(p, 'uDt'), 0.016); pass(p, velocity.write); velocity.swap();
    p = prog.adv; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uSource', 1, velocity.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); gl.uniform1f(U(p, 'uDt'), 1); gl.uniform1f(U(p, 'uDissipation'), FLUID.velocityDissipation); pass(p, velocity.write); velocity.swap();
    bindTex(p, 'uVelocity', 0, velocity.read.tex); bindTex(p, 'uSource', 1, dye.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), dyeTexel); gl.uniform1f(U(p, 'uDissipation'), FLUID.dyeDissipation); pass(p, dye.write); dye.swap();
    p = prog.div; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, divT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pressure.read.fb); gl.viewport(0, 0, pressure.read.w, pressure.read.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    p = prog.press; gl.useProgram(p); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); bindTex(p, 'uDivergence', 1, divT.tex);
    for (let i = 0; i < FLUID.pressureIterations; i++) { bindTex(p, 'uPressure', 0, pressure.read.tex); pass(p, pressure.write); pressure.swap(); }
    p = prog.grad; gl.useProgram(p); bindTex(p, 'uPressure', 0, pressure.read.tex); bindTex(p, 'uVelocity', 1, velocity.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, velocity.write); velocity.swap();
  }
  function uploadBase() {
    gl.bindTexture(gl.TEXTURE_2D, baseTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, off);
  }
  function buildPuff() {
    if (!ready || !puffA) return;
    // Sigma in base pixels — proportional to the lettering's own height (band), so the
    // inflation reads the same on the phone layout as on desktop.
    // Three iterations at a smaller tap spacing: the same total σ, but the periodic
    // "comb" a single wide-step 9-tap kernel leaves in the field (visible as fine
    // striations in the normals) is convolved away.
    const S = Math.max(2, c.height * PUFF.sigma * band.h);
    const passes = 3, d = S / (2 * Math.sqrt(passes));
    gl.disable(gl.BLEND);
    let p = prog.blur; gl.useProgram(p);
    let src = baseTex;
    for (let i = 0; i < passes; i++) {
      bindTex(p, 'uSrc', 0, src); gl.uniform2f(U(p, 'uDir'), d / c.width, 0); pass(p, puffA);
      bindTex(p, 'uSrc', 0, puffA.tex); gl.uniform2f(U(p, 'uDir'), 0, d / c.height); pass(p, puffB);
      src = puffB.tex;
    }
  }
  function materialClock() {
    const order = MATERIALS.order, n = order.length, hold = MATERIALS.hold, fade = MATERIALS.fade;
    const tm = ((clock + 0.6) % (hold * n) + hold * n) % (hold * n);
    const i = Math.floor(tm / hold);
    const local = tm - i * hold;
    let a = order[i], b = order[(i + 1) % n], mix = local > hold - fade ? (local - (hold - fade)) / fade : 0;
    if (debugMat != null) { a = b = debugMat; mix = 0; }
    return [a, b, mix];
  }
  function render() {
    const p = prog.disp; gl.useProgram(p);
    bindTex(p, 'uBase', 0, baseTex); bindTex(p, 'uPuff', 1, puffB.tex); bindTex(p, 'uDye', 2, dye.read.tex);
    gl.uniform2f(U(p, 'uPuffTexel'), 1 / puffB.w, 1 / puffB.h);
    gl.uniform2f(U(p, 'uPuffPx'), c.width / puffB.w, c.height / puffB.h);
    gl.uniform1f(U(p, 'uAspect'), c.width / c.height);
    gl.uniform1f(U(p, 'uRevealSize'), MASK.revealSize); gl.uniform1f(U(p, 'uEdgeSoftness'), MASK.edgeSoftness); gl.uniform1f(U(p, 'uEdgeWidth'), MASK.edgeWidth);
    gl.uniform1f(U(p, 'uEdge'), PUFF.edge); gl.uniform1f(U(p, 'uSlope'), PUFF.slope);
    const [ma, mb, mm] = materialClock();
    gl.uniform1i(U(p, 'uMatA'), ma); gl.uniform1i(U(p, 'uMatB'), mb); gl.uniform1f(U(p, 'uMatMix'), mm);
    gl.uniform1f(U(p, 'uTime'), clock);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height);
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- lettering ---------- */
  // Where the lettering sits inside the canvas, as a fraction of it. Desktop: the whole
  // poster. Phone / tablet: the same band the canvas used to occupy before it grew to
  // the full poster (so the window is never clipped), so the letters land exactly where
  // the layout has always put them.
  const BANDS = [
    { mq: '(max-width:700px)', x: -0.06, y: 0.28, w: 1.12, h: 0.46 },
    { mq: '(min-width:701px) and (max-width:900px)', x: -0.06, y: 0.25, w: 1.12, h: 0.51 },
  ];
  let band = { x: 0, y: 0, w: 1, h: 1 };
  const gridToUv = (gx, gy) => [band.x + (34 + gx * 1.45) / 1600 * band.w, 1 - (band.y + (88 + gy * 1.47) / 900 * band.h)];
  const pickBand = () => { band = BANDS.find(b => matchMedia(b.mq).matches) ?? { x: 0, y: 0, w: 1, h: 1 }; };
  function letterTransform(g) {
    const bw = W * band.w, bh = H * band.h;
    g.translate(W * band.x + bw * 34 / 1600, H * band.y + bh * 88 / 900);
    g.scale(bw * 1.45 / 1600, bh * 1.47 / 900);
  }
  function drawLetters() {
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, off.width, off.height); octx.setTransform(D, 0, 0, D, 0, 0);
    octx.fillStyle = '#050505';
    for (const glyph of glyphs) { octx.save(); letterTransform(octx); octx.fill(glyph); octx.restore(); }
    if (ready) uploadBase();
  }
  function draw2D() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(off, 0, 0);
  }

  /* ---------- input ---------- */
  const toUv = gridToUv;
  const onMove = e => {
    if (media.matches || !ready || !floatOK) return;
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
    stroke = null;
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    pointer.x = x; pointer.y = y;
    pointer.moved = true;
  };
  const onDown = e => {
    if (media.matches || !ready || !floatOK) return;
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    pointer.x = x; pointer.y = y; pointer.px = x; pointer.py = y;
    splat(dye, x, y, 1, 1, 1);   // a tap leaves a small dot (touch feedback)
  };
  const onLeave = () => { stroke = null; };
  const onKey = e => {
    if (media.matches || !ready || !floatOK) return;
    if (['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      selected = (selected + (e.key === 'ArrowLeft' ? -1 : 1) + 4) % 4;
      const [x0, y0] = toUv(CENTRES[selected][0] - 66, CENTRES[selected][1]);
      const [x1, y1] = toUv(CENTRES[selected][0] + 66, CENTRES[selected][1]);
      stroke = { x0, y0, x1, y1, t: 0, dur: 0.28 };
      pointer.x = x0; pointer.y = y0; pointer.px = x0; pointer.py = y0;
    } else if (e.key === 'Escape') { selected = -1; stroke = null; }
  };
  const onBlur = () => { selected = -1; stroke = null; };

  /* ---------- sizing & loop ---------- */
  function resize() {
    pickBand();
    W = c.clientWidth; H = c.clientHeight; D = Math.min(devicePixelRatio || 1, 2);
    c.width = off.width = Math.round(W * D); c.height = off.height = Math.round(H * D);
    if (ready) allocTargets();
    drawLetters();
    if (ready) { buildPuff(); clearTargets(); render(); }
    else if (ctx) draw2D();
    if (last && media.matches) frame(performance.now());
  }
  function stepStroke(dt) {
    if (!stroke) return;
    stroke.t += dt;
    const k = Math.min(1, stroke.t / stroke.dur);
    pointer.x = stroke.x0 + (stroke.x1 - stroke.x0) * k;
    pointer.y = stroke.y0 + (stroke.y1 - stroke.y0) * k;
    pointer.moved = true;
    if (k >= 1) stroke = null;
  }
  function frame(ms) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!visible) { last = 0; return; }
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : STEP); last = ms;
    if (!startTime) startTime = ms;
    clock = (ms - startTime) * 0.001;
    if (!media.matches) stepStroke(dt);
    if (ready) {
      if (!media.matches && floatOK) { acc += dt; let n = 0; while (acc >= STEP && n < 2) { stepFluid(); acc -= STEP; n++; } if (n === 2) acc = 0; }
      render();
    } else if (ctx) draw2D();
    if (media.matches) { cancelAnimationFrame(raf); raf = 0; }
  }
  const motionChange = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (media.matches) { selected = -1; stroke = null; if (ready) clearTargets(); }
    last = 0; startTime = 0; clock = 0;
    raf = requestAnimationFrame(frame);
  };
  media.addEventListener('change', motionChange);
  const onVisChange = () => {
    // Browsers pause requestAnimationFrame in hidden tabs themselves, so nothing needs
    // stopping; just make sure the loop is (re)started once the page is visible again.
    if (document.hidden || disposed || raf) return;
    last = 0; raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', onVisChange);

  const io = new IntersectionObserver(entries => {
    // Some embedded views report isIntersecting=false while still drawing frames (and
    // report document.hidden); don't let that starve the loop.
    visible = (entries[0]?.isIntersecting ?? true) || document.hidden;
    if (visible && !raf && !disposed) { last = 0; raf = requestAnimationFrame(frame); }
  }, { threshold: 0 });
  io.observe(c);

  initGL();
  new ResizeObserver(resize).observe(c);
  resize();
  raf = requestAnimationFrame(frame);

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerleave', onLeave, { passive: true });
  c.addEventListener('keydown', onKey);
  c.addEventListener('blur', onBlur);

  if (typeof location !== 'undefined' && location.search.includes('debug')) {
    c.__hero = {
      material(i) { debugMat = i; },
      clearMaterial() { debugMat = null; },
      splat(x, y, dx = 0.006, dy = 0) { pointer.x = x; pointer.y = y; pointer.px = x - dx; pointer.py = y - dy; pointer.moved = true; },
      clear() { if (ready) clearTargets(); },
      // Read back the simulation state (dev diagnostics only).
      stats() {
        const readA = (t) => {
          if (!t) return null;
          gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
          const buf = new Uint8Array(t.w * t.h * 4);
          gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          let max = 0, sum = 0; for (let i = 3; i < buf.length; i += 4) { if (buf[i] > max) max = buf[i]; sum += buf[i]; }
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          return { max, mean: +(sum / (t.w * t.h)).toFixed(1), size: [t.w, t.h] };
        };
        const read = (t) => {
          if (!t) return null;
          gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
          const buf = new Float32Array(t.w * t.h * 4);
          gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.FLOAT, buf);
          let max = 0, sum = 0, maxV = 0;
          for (let i = 0; i < buf.length; i += 4) { const v = Math.abs(buf[i]); if (v > max) max = v; sum += v; const vv = Math.hypot(buf[i], buf[i + 1]); if (vv > maxV) maxV = vv; }
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          return { max: +max.toFixed(4), mean: +(sum / (t.w * t.h)).toFixed(4), maxVel: +maxV.toFixed(2), size: [t.w, t.h] };
        };
        return { ready, floatOK, rafActive: !!raf, visible, hidden: document.hidden, reduced: media.matches,
          pointer: { ...pointer }, canvas: [c.width, c.height], radius: FLUID.splatRadius, puff: readA(puffB), dye: read(dye?.read), velocity: read(velocity?.read) };
      },
    };
    // ?debug&sweep=1 — scripted pointer sweep for automated captures (dev only).
    if (location.search.includes('sweep')) {
      const q = new URLSearchParams(location.search);
      setTimeout(() => {
        const r = c.getBoundingClientRect();
        const steps = +(q.get('steps') || 30), span = +(q.get('span') || 0.84);
        const x0 = +(q.get('x0') || 0.08), yFrac = +(q.get('y') || 0.5), amp = +(q.get('amp') || 0.08);
        let i = 0;
        const tick = () => {
          if (i > steps) return;
          const k = i / steps;
          const x = r.left + r.width * (x0 + span * k);
          const y = r.top + r.height * (yFrac + amp * Math.sin(k * Math.PI * 2));
          window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse', bubbles: true }));
          i++; setTimeout(tick, 16);
        };
        tick();
      }, +(q.get('delay') || 600));
    }
  }

  return () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerleave', onLeave);
    c.removeEventListener('keydown', onKey);
    c.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisChange);
    io.disconnect();
    if (ready) for (const t of targets) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    targets = [];
    if (baseTex) gl.deleteTexture(baseTex);
    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
