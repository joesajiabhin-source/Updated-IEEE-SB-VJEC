/* ---------------------------------------------------------------------------------------------
 * Hero: "VJEC" lettering + fluid ink reveal — the noth.in landing hover effect, reproduced
 * on this site's own wordmark and artwork.
 *
 * Rest state: the four letterforms drawn near-black onto a transparent WebGL canvas,
 * pixel-identical to the flat wordmark the page has always shown (same path, same
 * transform, same responsive bands as the entrance layer that precedes it).
 *
 * Hover: every pointer movement over the hero injects ink into a GPU fluid simulation
 * (stable fluids: splat → advect → pressure projection, WebGL2) — the whole poster is
 * the fluid's domain, like the reference. The ink is a mask that opens a dark window
 * with soft edges; inside it the letterforms are filled with animated artwork scenes
 * (five self-contained SVG illustrations: an embedded illustrated base plus SMIL
 * foreground motion — bulb glow, gears, drone, rocket…), crossfading from one to
 * the next continuously so the switch is never visible as a cut. A light hairline
 * keeps the letterforms legible over the artwork. The ink is short-lived: a reveal fades in
 * about one second, so the wordmark cannot be held open. Other hero text sits above
 * the canvas with its normal colours — the window passes under it untouched.
 *
 * Solver numbers follow the reference's production bundle: sim 256²,
 * dye 512², velocity dissipation 0.96/frame, dye dissipation tuned up to 0.95/frame
 * so a reveal closes about twice as fast, 20 Jacobi
 * iterations, splat radius/force per the pixel-space port below, advection uDt = 1,
 * mask = smoothstep(0.5, 0.5 + edge, dye × 3.9) with a softened edge for a liquid
 * rather than torn look. The fluid solver design follows Pavel Dobryakov's
 * WebGL-Fluid-Simulation (MIT), which is also what the reference site ships.
 *
 * Performance: the simulation and render loop only run while ink is alive (1.5 s
 * after the last pointer activity); the idle loop costs one empty rAF callback. The
 * canvas is DPR-capped at 2, suspends off-screen and in hidden tabs, and collapses to
 * one static frame under prefers-reduced-motion. Without WebGL2 the canvas falls
 * back to the plain 2D lettering.
 * ------------------------------------------------------------------------------------------- */

const FLUID = {
  simResolution: 256, dyeResolution: 512,
  velocityDissipation: 0.96,   // ink keeps a little momentum after the pointer stops
  dyeDissipation: 0.95,         // a reveal lingers ~1 s, then melts away fast
  pressureIterations: 20,
  curlStrength: 6,              // gentle vortices — the liquid feel
  splatSigmaY: 0.017,           // ink σ along y, fraction of canvas height
  splatAspect: 0.525,           // x compression in the splat shader
  texelAspect: 1.875,           // texel height / width of the simulation grids
  splatForce: 3800,
};
const MASK = { revealSize: 3.9, edgeSoftness: 0.5, edgeWidth: 0.045 };
/* Artwork schedule: identical rhythm to the previous glass-lens reveal — each scene
   holds 2 s, then dissolves into the next over 4 s (quintic), so the cycle is one
   continuous crossfade and never shows a seam. ss = SVG raster supersample (raster
   pixels per viewBox unit); maxW = cap on the composite canvas width in device px —
   the artwork only ever shows through letterform windows, so this bounds the
   per-frame texture upload while staying sharp. dest is the wordmark's ink box
   (measured from the letterforms at mount — see the wordBox scan in mountHero),
   so the stretched scene and the VJEC text are exactly one size. v busts the SVG
   fetch cache when the scenes change. */
const ART = { cycle: 6, hold: 2, dest: [79, 162, 858.75, 283.75], ss: 2, maxW: 1600, v: 10 };
const STEP = 1 / 60;
const CALM = 1.5;               // s of inactivity after which the sim sleeps (ink is dead by then)
/* Adaptive quality: full reference settings on any real GPU; software renderers and
   very weak devices step down instead of chugging. Levels = pressure iterations /
   sim steps per frame cap / frames between steps. Recovery is slow, degradation fast. */
const QUALITY = [
  { pressure: 8, maxSteps: 1, stride: 2, art: 4 },
  { pressure: 12, maxSteps: 1, stride: 1, art: 2 },
  { pressure: 20, maxSteps: 2, stride: 1, art: 1 },
];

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

/* Final pass: dye → window mask; inside the window the artwork composite (dark
   interior + artwork filling the letterforms + hairline letter edges) shows through.
   uSafe confines the liquid window to a safe animation area hugging the wordmark
   (ink box ± margins): ink may drift anywhere on the canvas, but a window can only
   ever open inside the safe rectangle, so no dark artwork can appear over the
   branding above or the statistics below — on any viewport. */
const DISPLAY = HEAD + `
uniform sampler2D uBase;      // letterforms (near-black, straight alpha)
uniform sampler2D uArtA;       // artwork composite A (full canvas)
uniform sampler2D uArtB;       // artwork composite B (crossfade partner)
uniform sampler2D uDye;
uniform float uArtMix;
uniform float uRevealSize;
uniform float uEdgeSoftness;
uniform float uEdgeWidth;
uniform vec4 uSafe;            // x0,y0(bottom) → x1,y1(top) window rect, canvas uv
uniform vec2 uSafePad;         // soft falloff of the safe edges, uv units
void main(){
  vec4 base = texture(uBase, vUv);
  float dye = texture(uDye, vUv).r;
  float mask = clamp(smoothstep(uEdgeSoftness, uEdgeSoftness + uEdgeWidth, dye * uRevealSize), 0.0, 1.0);
  vec2 pad = max(uSafePad, vec2(1e-4));
  float safe = smoothstep(uSafe.x - pad.x, uSafe.x + pad.x, vUv.x)
             * (1.0 - smoothstep(uSafe.z - pad.x, uSafe.z + pad.x, vUv.x))
             * smoothstep(uSafe.y - pad.y, uSafe.y + pad.y, vUv.y)
             * (1.0 - smoothstep(uSafe.w - pad.y, uSafe.w + pad.y, vUv.y));
  mask *= clamp(safe, 0.0, 1.0);
  if (mask < 0.002) { fragColor = base; return; }
  vec3 art = mix(texture(uArtA, vUv).rgb, texture(uArtB, vUv).rgb, uArtMix);
  fragColor = mix(base, vec4(art, 1.0), mask);
}`;

/* ---------- helpers ----------------------------------------------------------------------- */

function grid(res, w, h, aspect) {
  const tx = w / res, ty = tx * aspect;
  return { width: res, height: Math.max(8, Math.round(h / ty)) };
}

export function mountHero(c, mountEntrance) {
  let raf = 0, disposed = false, visible = true, last = 0, clock0 = 0, clock = 0, acc = 0;
  let entering = Boolean(mountEntrance), disposeEntrance = null, entranceLayer = null;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  /* Live ink box in design-grid units — refreshed by the probe scan below and
     consumed by the band placement and the safe animation area. Declared
     before the scan so it is always initialised. */
  let inkDesign = { x0: 139, x1: 1354.7, y0: 341.1, y1: 720.5 };

  /* The wordmark: the exact path and video-anchored transform the previous hover
     reveal used, so the rest state and the entrance hand-off stay pixel-identical. */
  const videoScaleX = 1000 / 960, videoScaleY = 284 / 271, videoY = 162 - 141 * videoScaleY;
  const word = new Path2D();
  word.addPath(new Path2D('M80 160 Q75 160 76 169 L160 395 Q163 403 171 403 H224 Q231 403 234 395 L330 170 Q334 160 322 160 H264 Q256 160 251 170 L210 279 L161 171 Q156 160 148 160Z M360 172 Q360 161 371 161 H433 Q443 161 443 171 V335 Q443 411 372 411 Q276 411 274 347 Q274 310 299 306 Q314 305 337 324 Q360 330 360 302Z M461 166.7 Q461 160 470 160 H638 Q645 160 645 167.7 V214.5 H535 V257.6 H636 V316.9 H535 V353.3 H640 Q645 353.3 645 359.9 V396.3 Q645 403 638 403 H469 Q461 403 461 395.3Z M897 219 L827 250 Q813 216 790 216 Q741 216 741 276 Q741 337 790 337 Q815 337 831 311 L897 339 Q858 408 790 408 Q657 408 657 276 Q657 155 790 155 Q861 155 897 219Z'), new DOMMatrix([videoScaleX, 0, 0, videoScaleY, 0, videoY]));
  /* Keyboard sweep anchors: one per letter, in word coordinates. */
  const CENTRES = [[213, 303], [418, 303], [576, 303], [797, 303]];

  /* The artwork target: the wordmark's own ink bounds, measured once from the path
     (2× supersampled fill + alpha scan). ART.dest therefore always equals the
     letters' live extent — left edge of V to right edge of C, top of J/C to bottom
     of C — so the stretched scene and the VJEC text are exactly the same size at
     every responsive band and DPR, without a hand-tuned rectangle. */
  {
    const S = 2, probe = document.createElement('canvas');
    probe.width = 980 * S; probe.height = 470 * S;
    const g = probe.getContext('2d', { willReadFrequently: true });
    g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = '#000'; g.fill(word);
    const px = g.getImageData(0, 0, probe.width, probe.height).data;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let y = 0; y < probe.height; y++) {
      const row = y * probe.width * 4;
      for (let x = 0; x < probe.width; x++) {
        if (px[row + x * 4 + 3] > 64) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 > x0) ART.dest = [x0 / S, y0 / S, (x1 - x0 + 1) / S, (y1 - y0 + 1) / S];
    /* Same measurement carried into design-grid units — the band and the safe
       animation area are derived from the live ink box, never stale constants. */
    if (x1 > x0) {
      const d = ART.dest;
      inkDesign = { x0: 28 + 1.42 * d[0], x1: 28 + 1.42 * (d[0] + d[2]), y0: 90 + 1.42 * d[1], y1: 90 + 1.42 * (d[1] + d[3]) };
    }
  }

  /* Animated artwork: five self-contained SVG scenes (illustrated base embedded as a
     PNG plus SMIL foreground loops). Blink's rules, verified empirically: SMIL in an
     <img> only runs while the element is in the document AND effectively on-screen —
     detached or display:none images freeze, and images parked far off-screen are
     eventually frozen by the animated-image pause heuristic. So the images live in a
     2×2 px holder pinned inside the viewport (behind everything, ~1% opacity, clipped),
     and the holder is display:none whenever the scenes are not needed — hero scrolled
     away, WebGL unavailable, prefers-reduced-motion, or the sim asleep with no ink —
     which pauses their timelines for free. Every live frame the current raster is
     snapshotted into the composite and re-uploaded as a texture. Each blob URL carries
     an injected width/height (viewBox × ss) so the raster is sharp at composite scale. */
  const artHolder = document.createElement('div');
  artHolder.setAttribute('aria-hidden', 'true');
  artHolder.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:0.01;pointer-events:none;z-index:-1';
  document.body.appendChild(artHolder);
  const artworks = [];
  const artUrls = [];
  let artworksReady = false;
  let artRunning = false;
  const syncArtMotion = run => {
    if (run === artRunning) return;
    artRunning = run;
    artHolder.style.display = run ? '' : 'none';
    if (run) for (const a of artworks) if (!a.image.isConnected) artHolder.appendChild(a.image);
  };
  Promise.all([1, 2, 3, 4, 5].map(async i => {
    try {
      const svg = await (await fetch(`/hero/artworks/theme-${i}.svg?v=${ART.v}`)).text();
      const vb = (svg.match(/viewBox="([\d.\-\s]+)"/) || [])[1]?.trim().split(/\s+/).map(Number);
      if (!vb || vb.length !== 4 || !vb[2] || !vb[3]) return;
      const sized = svg.replace('<svg ', `<svg width="${vb[2] * ART.ss}" height="${vb[3] * ART.ss}" `);
      const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
      artUrls.push(url);
      const image = new Image();
      image.decoding = 'sync';
      await new Promise(resolve => { image.onload = image.onerror = () => resolve(); image.src = url; });
      if (!image.naturalWidth) return;
      artworks.push({ image, vb, order: i - 1 });
    } catch (e) { /* a missing scene degrades to dark interior + hairline only */ }
  })).then(() => {
    if (disposed) return;
    artworks.sort((a, b) => a.order - b.order);
    for (const a of artworks) artHolder.appendChild(a.image);
    artworksReady = true;
    artRunning = null;            // force the next syncArtMotion to re-apply
    dirty = true; wake();
  });

  let W = 0, H = 0, D = 1;
  const off = document.createElement('canvas');
  const octx = off.getContext('2d');
  const artA = document.createElement('canvas');
  const artB = document.createElement('canvas');
  let ctx = null;                 // 2D fallback on the visible canvas when WebGL2 is unavailable
  let gl = null, floatOK = false, ready = false;
  let prog = {}, uni = {}, targets = [];
  let baseTex = null, artTexA = null, artTexB = null;
  let velocity, pressure, dye, curlT, divT;
  let simTexel = [1, 1], dyeTexel = [1, 1], forceScale = [FLUID.splatForce, FLUID.splatForce];
  const pointer = { x: .5, y: .5, px: .5, py: .5, moved: false };
  let stroke = null, selected = -1;
  let artTime = 0, artShown = -1;
  let lastActive = -9, dirty = true, simSteps = 0;
  /* Upper bound on the strongest ink still alive: +1 per dye splat (they stack, up
     to 4.5), × dyeDissipation per sim step. Keeps the sim awake (and the decay
     running) on slow renderers where the CALM timer would otherwise freeze a
     half-open window on screen. */
  let inkAlive = 0;
  const INK_DEAD = 0.08;         // below mask threshold (dye×3.9 > 0.5), with margin
  let qualityLevel = 2, qualityAt = 0, frameAvg = 16.7, stridePhase = 0;
  /* Artwork composite resolution: artA/artB are the canvas pair the animated scenes
     are snapshotted into; artScale caps their width (see ART.maxW). artTexW/H track
     the last uploaded size so steady frames can use texSubImage2D. */
  let artScale = 1, artTexW = 0, artTexH = 0;


  /* ---------- responsive band: one camera window, always aspect-true ----------
   * The design grid is 1600×900 and the wordmark lives inside it. On wide
   * viewports the band is the whole poster (whose aspect already matches the
   * grid) — the mapping the site has always used. On narrow/portrait viewports
   * the band keeps the grid's own 1600/900 aspect, so the VJEC letterforms are
   * drawn at ONE uniform scale — identical letter proportions to desktop,
   * never stretched — while keeping the same ink width (85% of the poster).
   * The band is then placed from the measured ink box itself, not the grid:
   * horizontally the INK is centred on the poster (the grid is off-centre —
   * the desktop composition carries a right-hand stats column; a phone does
   * not), and vertically the ink centre is seated on the 0.464 line so the
   * lettering sits optically balanced between the branding above and the
   * statistics below. The entrance layer receives this exact band too, so the
   * animated letters, the resting canvas and every artwork scene share one
   * geometry: the theme hand-off never pops or stretches. */
  const DESIGN = { w: 1600, h: 900 };
  const INK_LINE = 0.464;                                  // ink-centre target line, fraction of poster height
  const SAFE = { mx: 96, my: 86 };                          // safe-area margins around the ink box, design units
  let band = { x: 0, y: 0, w: 1, h: 1 };
  function computeBand() {
    const aspect = W / H;
    if (aspect >= DESIGN.w / DESIGN.h) { band = { x: 0, y: 0, w: 1, h: 1 }; return; }
    const w = 1.12, h = (w * W * (DESIGN.h / DESIGN.w)) / H;
    const inkCx = (inkDesign.x0 + inkDesign.x1) / 2 / DESIGN.w;
    const inkCy = (inkDesign.y0 + inkDesign.y1) / 2 / DESIGN.h;
    band = { x: 0.5 - w * inkCx, y: INK_LINE - h * inkCy, w, h };
  }
  /* The safe animation area (canvas uv, y bottom-up) — the ink box expanded by
     the SAFE margins, mapped through the live band. Ink windows open only in
     here, so the fluid reveal can never darken the branding or the stats. */
  function safeUv() {
    const x0 = band.x + band.w * (inkDesign.x0 - SAFE.mx) / DESIGN.w;
    const x1 = band.x + band.w * (inkDesign.x1 + SAFE.mx) / DESIGN.w;
    const y0 = band.y + band.h * (inkDesign.y0 - SAFE.my) / DESIGN.h;
    const y1 = band.y + band.h * (inkDesign.y1 + SAFE.my) / DESIGN.h;
    return [Math.max(0.001, x0), Math.max(0.001, 1 - y1), Math.min(0.999, x1), Math.min(0.999, 1 - y0)];
  }
  const inSafe = (x, y) => {
    const s = safeUv();
    return x > s[0] - 0.02 && x < s[2] + 0.02 && y > s[1] - 0.02 && y < s[3] + 0.02;
  };

  /* Design grid (1600 × 900) → canvas pixels, through the active band. On desktop the
     band is the whole poster, which reduces to the transform the page has always used. */
  function letterTransform(g) {
    const bw = W * band.w, bh = H * band.h;
    g.setTransform(
      D * bw * 1.42 / 1600, 0, 0, D * bh * 1.42 / 900,
      D * (W * band.x + bw * 28 / 1600), D * (H * band.y + bh * 90 / 900),
    );
  }
  const gridToUv = (gx, gy) => [
    (W * band.x + W * band.w * (28 + gx * 1.42) / 1600) / W,
    1 - (H * band.y + H * band.h * (90 + gy * 1.42) / 900) / H,
  ];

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
    prog.disp = program(DISPLAY);
    const mkTex = () => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    baseTex = mkTex(); artTexA = mkTex(); artTexB = mkTex();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    ready = true;
  }
  function allocTargets() {
    if (!ready) return;
    for (const t of targets) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    targets = [];
    const sim = grid(FLUID.simResolution, c.width, c.height, FLUID.texelAspect);
    const dyg = grid(FLUID.dyeResolution, c.width, c.height, FLUID.texelAspect);
    velocity = doubleFBO(sim.width, sim.height, floatOK); pressure = doubleFBO(sim.width, sim.height, floatOK);
    dye = doubleFBO(dyg.width, dyg.height, floatOK);
    curlT = makeTarget(sim.width, sim.height, floatOK); divT = makeTarget(sim.width, sim.height, floatOK);
    simTexel = [1 / sim.width, 1 / sim.height]; dyeTexel = [1 / dyg.width, 1 / dyg.height];
    FLUID.splatRadius = FLUID.splatSigmaY * FLUID.splatSigmaY;   // σ_y² in UV² (y units)
    // Velocity in texels/frame must stay isotropic in PIXELS; the y force is scaled by
    // the grid's anisotropy (tall canvas in the reference cancels its tall texels).
    forceScale = [FLUID.splatForce, FLUID.splatForce * sim.height / sim.width];
    acc = 0; pointer.moved = false; dirty = true;
  }
  function clearTargets() {
    inkAlive = 0;
    if (!ready) return;
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    for (const t of targets) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function splat(target, x, y, r, g, b) {
    if (target === dye) inkAlive = Math.min(4.5, inkAlive + 1);  // dye splats stack — the bound tracks the strongest possible ink
    const p = prog.splat; gl.useProgram(p);
    bindTex(p, 'uTarget', 0, target.read.tex);
    gl.uniform1f(U(p, 'uAspectRatio'), FLUID.splatAspect); gl.uniform2f(U(p, 'uPoint'), x, y);
    gl.uniform3f(U(p, 'uColor'), r, g, b); gl.uniform1f(U(p, 'uRadius'), FLUID.splatRadius);
    pass(p, target.write); target.swap();
  }
  /* One simulation frame, in the reference's exact order and conventions. */
  function stepFluid() {
    simSteps++;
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
    inkAlive *= FLUID.dyeDissipation;   // decay the ink-alive bound with the dye itself
    p = prog.div; gl.useProgram(p); bindTex(p, 'uVelocity', 0, velocity.read.tex); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, divT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pressure.read.fb); gl.viewport(0, 0, pressure.read.w, pressure.read.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    p = prog.press; gl.useProgram(p); gl.uniform2fv(U(p, 'uTexelSize'), simTexel); bindTex(p, 'uDivergence', 1, divT.tex);
    const iterations = QUALITY[qualityLevel].pressure;
    for (let i = 0; i < iterations; i++) { bindTex(p, 'uPressure', 0, pressure.read.tex); pass(p, pressure.write); pressure.swap(); }
    p = prog.grad; gl.useProgram(p); bindTex(p, 'uPressure', 0, pressure.read.tex); bindTex(p, 'uVelocity', 1, velocity.read.tex);
    gl.uniform2fv(U(p, 'uTexelSize'), simTexel); pass(p, velocity.write); velocity.swap();
  }

  /* ---------- lettering & artwork composites ---------- */
  const darkMode = () => document.documentElement.classList.contains('dark');
  function drawLetters() {
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, off.width, off.height);
    octx.fillStyle = darkMode() ? '#f3f3f6' : '#050505';
    octx.save(); letterTransform(octx); octx.fill(word); octx.restore();
    if (ready) {
      gl.bindTexture(gl.TEXTURE_2D, baseTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, off);
    }
  }
  function uploadArt() {
    gl.bindTexture(gl.TEXTURE_2D, artTexA);
    if (artTexW !== artA.width || artTexH !== artA.height) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, artA);
      gl.bindTexture(gl.TEXTURE_2D, artTexB);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, artB);
      artTexW = artA.width; artTexH = artA.height;
    } else {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, artA);
      gl.bindTexture(gl.TEXTURE_2D, artTexB);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, artB);
    }
  }
  function paintArt(target, artwork) {
    const a = target.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, target.width, target.height);
    // The window interior: the inverse of the rest-state lettering, like the
    // reference's backdrop (dark in light mode, light in dark mode).
    a.fillStyle = darkMode() ? '#f4f4f7' : '#060608';
    a.fillRect(0, 0, target.width, target.height);
    // Stretch the scene to exactly the wordmark's own measured ink box with a
    // uniform scale (cover): every theme shares one geometry, so the crossfade
    // between scenes never rescales the artwork inside the letters.
    if (artwork) {
      const [dx, dy, dw, dh] = ART.dest;
      const vw = artwork.vb[2] * ART.ss, vh = artwork.vb[3] * ART.ss;
      const s = Math.max(dw / vw, dh / vh);          // uniform cover scale
      const sw = dw / s, sh = dh / s;                 // source window, same aspect as the ink box
      const sx = artwork.vb[0] * ART.ss + (vw - sw) / 2;
      const sy = artwork.vb[1] * ART.ss + (vh - sh) / 2;
      a.save(); letterTransform(a); a.scale(artScale, artScale);
      a.drawImage(artwork.image, sx, sy, sw, sh, dx, dy, dw, dh);
      a.restore();
    }
    // Hairline letterforms keep VJEC legible over the artwork.
    a.save(); letterTransform(a); a.scale(artScale, artScale);
    a.strokeStyle = darkMode() ? 'rgba(16,16,26,0.6)' : 'rgba(252,252,255,0.55)';
    a.lineWidth = Math.max(0.8, 2.4 * 1600 / (W * band.w * 1.42));
    a.stroke(word);
    a.restore();
  }
  const artIndex = () => artworks.length ? Math.floor(artTime / ART.cycle) % artworks.length : 0;
  function refreshArt() {
    if (!ready || !artworksReady) return;
    const idx = artIndex();
    paintArt(artA, artworks[idx]);
    paintArt(artB, artworks[(idx + 1) % artworks.length]);
    uploadArt();
    artShown = idx;
  }
  const artBlend = () => {
    const local = (artTime / ART.cycle % 1) * ART.cycle;
    const p = Math.max(0, Math.min(1, (local - ART.hold) / (ART.cycle - ART.hold)));
    return p * p * p * (p * (p * 6 - 15) + 10);
  };

  function render() {
    const p = prog.disp; gl.useProgram(p);
    bindTex(p, 'uBase', 0, baseTex); bindTex(p, 'uArtA', 1, artTexA); bindTex(p, 'uArtB', 2, artTexB);
    bindTex(p, 'uDye', 3, dye.read.tex);
    const s = safeUv();
    gl.uniform4fv(U(p, 'uSafe'), s);
    gl.uniform2f(U(p, 'uSafePad'), 0.05, 0.03);
    gl.uniform1f(U(p, 'uArtMix'), artBlend());
    gl.uniform1f(U(p, 'uRevealSize'), MASK.revealSize);
    gl.uniform1f(U(p, 'uEdgeSoftness'), MASK.edgeSoftness); gl.uniform1f(U(p, 'uEdgeWidth'), MASK.edgeWidth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height);
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw2D() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(off, 0, 0);
  }

  /* ---------- input ---------- */
  const canSplat = () => ready && floatOK && artworksReady && !entering && !media.matches;
  const onMove = e => {
    if (!canSplat()) return;
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
    stroke = null;
    pointer.x = (e.clientX - r.left) / r.width;
    pointer.y = 1 - (e.clientY - r.top) / r.height;
    /* Ink is injected only inside the safe animation area — a finger swiping
       over the branding, the stats or the campus drawing never stirs the sim,
       so scrolling stays perfectly clean outside the wordmark row. */
    if (!inSafe(pointer.x, pointer.y)) { pointer.moved = false; return; }
    pointer.moved = true;
    lastActive = clock;
  };
  const onDown = e => {
    if (!canSplat()) return;
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (!inSafe(x, y)) return;                 // taps outside the safe area never ink
    pointer.x = x; pointer.y = y; pointer.px = x; pointer.py = y;
    splat(dye, x, y, 1, 1, 1);          // a tap leaves a small ink dot
    lastActive = clock; dirty = true;
  };
  const onLeave = () => { stroke = null; };
  const onKey = e => {
    if (!canSplat()) return;
    if (['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      selected = (selected + (e.key === 'ArrowLeft' ? -1 : 1) + 4) % 4;
      const [x0, y0] = gridToUv(CENTRES[selected][0] - 62, CENTRES[selected][1]);
      const [x1, y1] = gridToUv(CENTRES[selected][0] + 62, CENTRES[selected][1]);
      stroke = { x0, y0, x1, y1, t: 0, dur: 0.3 };
      pointer.x = x0; pointer.y = y0; pointer.px = x0; pointer.py = y0;
      lastActive = clock;
    } else if (e.key === 'Escape') { selected = -1; stroke = null; }
  };
  const onBlur = () => { selected = -1; stroke = null; };

  /* ---------- sizing & loop ---------- */
  function resize() {
    W = c.clientWidth; H = c.clientHeight; D = Math.min(devicePixelRatio || 1, 2);
    computeBand();
    entranceLayer?.syncBand();
    const w = Math.round(W * D), h = Math.round(H * D);
    c.width = off.width = w;
    c.height = off.height = h;
    /* The composites cover the same uv space as the canvas but may be narrower — the
       artwork is only ever sampled through letterform windows (see ART.maxW). */
    artScale = Math.min(1, ART.maxW / w);
    artA.width = artB.width = Math.max(1, Math.round(w * artScale));
    artA.height = artB.height = Math.max(1, Math.round(h * artScale));
    artTexW = 0;                 // force a full (re)allocation on the next upload
    if (ready) allocTargets();
    if (!entering) {
      drawLetters();
      refreshArt();
      if (ready) { clearTargets(); render(); dirty = false; }
      else if (ctx) draw2D();
    }
  }
  function stepStroke(dt) {
    if (!stroke) return;
    stroke.t += dt;
    const k = Math.min(1, stroke.t / stroke.dur);
    pointer.x = stroke.x0 + (stroke.x1 - stroke.x0) * k;
    pointer.y = stroke.y0 + (stroke.y1 - stroke.y0) * k;
    pointer.moved = true;
    lastActive = clock;
    if (k >= 1) stroke = null;
  }
  const activeProbe = () => (clock - lastActive) < CALM;
  function frame(ms) {
    if (disposed) return;
    if (entering) { last = 0; raf = 0; return; }     // the entrance layer owns the hero
    raf = requestAnimationFrame(frame);
    /* Scenes animate only while their frames can be seen — hero on screen, WebGL
       live, motion allowed, and a window (or melting ink) present. Everything else
       pauses their SMIL timelines for free via the holder's display toggle. */
    syncArtMotion(visible && !media.matches && ready && floatOK && artworksReady
      && (activeProbe() || inkAlive > INK_DEAD));
    if (!visible) { last = 0; return; }
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : STEP); last = ms;
    if (!clock0) clock0 = ms;
    clock = (ms - clock0) * 0.001;
    if (stroke) stepStroke(dt);
    /* Awake while recent pointer activity OR ink still above the visible threshold —
       the second term is what guarantees the unreveal always finishes melting. */
    const active = activeProbe() || inkAlive > INK_DEAD;
    frameAvg += (dt * 1000 - frameAvg) * 0.08;
    if (clock - qualityAt > 1.2) {
      if (frameAvg > 34 && qualityLevel > 0) { qualityLevel--; qualityAt = clock; }
      else if (frameAvg < 17 && qualityLevel < 2) { qualityLevel++; qualityAt = clock; }
    }
    if (active) artTime += dt;              // artwork cycle advances only while a window can exist
    if (ready) {
      if (artworksReady) {
        /* While a window can exist, the scene keeps moving: re-snapshot the composite
           each frame (paced by the quality level's art stride) and re-upload. Idle
           frames only repaint when the cycle index changes. */
        const live = active || inkAlive > INK_DEAD;
        const qArt = QUALITY[qualityLevel].art;
        if ((live && (qArt === 1 || stridePhase % qArt === 0)) || artIndex() !== artShown) refreshArt();
      }
      if (floatOK && active) {
        const q = QUALITY[qualityLevel];
        stridePhase++;
        if (q.stride === 1 || stridePhase % q.stride === 0) {
          acc += dt;
          let n = 0;
          while (acc >= STEP && n < q.maxSteps) { stepFluid(); acc -= STEP; n++; }
          if (n === q.maxSteps) acc = 0;
        }
        dirty = true;
      }
      if (dirty || active) { render(); if (!active) dirty = false; }
    } else if (ctx) {
      draw2D();
    }
    if (media.matches) { cancelAnimationFrame(raf); raf = 0; }
  }
  function wake() { if (!disposed && !raf && !entering) raf = requestAnimationFrame(frame); }
  const motionChange = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (media.matches) { selected = -1; stroke = null; if (ready) clearTargets(); }
    syncArtMotion(false);         // the frame loop re-enables it if motion is allowed again
    last = 0; clock0 = 0; clock = 0; artTime = 0; artShown = -1;
    if (ready) { drawLetters(); refreshArt(); if (media.matches) render(); }
    else if (ctx) draw2D();
    wake();
  };
  media.addEventListener('change', motionChange);
  const onVisChange = () => {
    if (document.hidden || disposed || raf) return;
    last = 0; wake();
  };
  document.addEventListener('visibilitychange', onVisChange);

  const io = new IntersectionObserver(entries => {
    visible = (entries[0]?.isIntersecting ?? true) || document.hidden;
    if (visible && !raf) { last = 0; wake(); }
  }, { threshold: 0 });
  io.observe(c);

  /* Dark-mode toggle re-inks the lettering (near-black ↔ near-white) and the
     artwork composites to keep the wordmark legible in both themes. */
  const themeObserver = new MutationObserver(() => {
    if (disposed || entering || !ready) return;
    drawLetters(); refreshArt(); render(); dirty = false;
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  initGL();
  new ResizeObserver(resize).observe(c);
  resize();
  if (mountEntrance) {
    disposeEntrance = mountEntrance(c, () => {
      entering = false;
      drawLetters(); refreshArt();
      if (ready) { clearTargets(); render(); dirty = false; }
      else if (ctx) draw2D();
      wake();
    }, () => band);
    entranceLayer = disposeEntrance?.layer;
  } else {
    entering = false;
  }
  if (!entering) raf = requestAnimationFrame(frame);

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerleave', onLeave, { passive: true });
  c.addEventListener('keydown', onKey);
  c.addEventListener('blur', onBlur);

  /* ?debug — inspection hooks for automated verification (dev only). */
  if (typeof location !== 'undefined' && location.search.includes('debug')) {
    c.__fluid = {
      splat(x, y, dx = 0.006, dy = 0) {
        pointer.x = x; pointer.y = y; pointer.px = x - dx; pointer.py = y - dy;
        pointer.moved = true; lastActive = clock; dirty = true; wake();
      },
      clear() { if (ready) clearTargets(); },
      stats() {
        const readDye = () => {
          if (!dye?.read || !floatOK) return null;
          gl.bindFramebuffer(gl.FRAMEBUFFER, dye.read.fb);
          const buf = new Float32Array(dye.read.w * dye.read.h * 4);
          gl.readPixels(0, 0, dye.read.w, dye.read.h, gl.RGBA, gl.FLOAT, buf);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          let max = 0; for (let i = 0; i < buf.length; i += 4) if (buf[i] > max) max = buf[i];
          return { max: +max.toFixed(3), size: [dye.read.w, dye.read.h] };
        };
        return {
          ready, floatOK, artworksReady, entering, visible, reduced: media.matches,
          rafActive: !!raf, simSteps, quality: qualityLevel, frameAvg: +frameAvg.toFixed(1),
          active: clock - lastActive < CALM, artRunning,
          canvas: [c.width, c.height], art: [artA.width, artA.height], dye: readDye(),
          band: { ...band }, safe: safeUv().map(v => +v.toFixed(4)),
          inkDesign: { ...inkDesign },
        };
      },
    };
    if (location.search.includes('sweep')) {
      const q = new URLSearchParams(location.search);
      setTimeout(() => {
        const r = c.getBoundingClientRect();
        const steps = +(q.get('steps') || 30), span = +(q.get('span') || 0.84);
        const x0 = +(q.get('x0') || 0.08), yFrac = +(q.get('y') || 0.66), amp = +(q.get('amp') || 0.08);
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
    themeObserver.disconnect();
    artHolder.remove();         // detach the scenes so their SMIL timelines stop
    for (const u of artUrls) URL.revokeObjectURL(u);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerleave', onLeave);
    c.removeEventListener('keydown', onKey);
    c.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisChange);
    media.removeEventListener('change', motionChange);
    io.disconnect();
    disposeEntrance?.();
    if (ready) for (const t of targets) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    targets = [];
    for (const t of [baseTex, artTexA, artTexB]) if (t) gl.deleteTexture(t);
    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
