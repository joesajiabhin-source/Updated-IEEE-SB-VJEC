/**
 * IEEE SB logo constellation — easter-egg overlay drawn on a separate canvas
 * over the Cratewhirl ring. Triggered once the visitor has opened all nine
 * chapter cards.
 *
 * The constellation traces the IEEE Master Mark: a diamond outline with the
 * IEEE wordmark inside (a vertical "I" on the left, then three horizontal
 * bars that form the three E's, joined on the left by a vertical stem).
 *
 * Animation:
 *   0.0 - 0.6 s  sky fades in (dark gradient at the top of the host)
 *   0.6 - 2.1 s  stars fade in, staggered
 *   2.1 - 5.1 s  edges draw progressively, one by one
 *   5.1 s +      gentle twinkle, persistent
 *
 * `prefers-reduced-motion` skips the build-in and jumps to the final state.
 */

// Vertex positions in normalized [0..1] coordinates within the constellation
// bounding box. x right, y down. Layout matches the IEEE kite mark.
const VERTICES: readonly (readonly [number, number])[] = [
  [0.5, 0.0],   // 0  T (top of diamond)
  [1.0, 0.5],   // 1  R (right of diamond)
  [0.5, 1.0],   // 2  B (bottom of diamond)
  [0.0, 0.5],   // 3  L (left of diamond)
  [0.15, 0.32], // 4  I_top
  [0.15, 0.68], // 5  I_bot
  [0.32, 0.32], // 6  E_top_L  (top of E stem)
  [0.85, 0.32], // 7  E_top_R  (right end of top bar)
  [0.32, 0.5],  // 8  E_mid_L  (mid of E stem)
  [0.85, 0.5],  // 9  E_mid_R  (right end of mid bar)
  [0.32, 0.68], // 10 E_bot_L  (bot of E stem)
  [0.85, 0.68], // 11 E_bot_R  (right end of bot bar)
];

// 9 line segments as pairs of vertex indices. Order matters for the draw-in:
// diamond first, then I, then E stem, then the three E bars.
const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],  // T-R
  [1, 2],  // R-B
  [2, 3],  // B-L
  [3, 0],  // L-T
  [4, 5],  // I_top - I_bot
  [6, 10], // E stem (passes through 8)
  [6, 7],  // top bar
  [8, 9],  // mid bar
  [10, 11], // bot bar
];

const SKY_FADE_S = 0.6;
const STARS_START_S = 0.6;
const STARS_DURATION_S = 1.5;
const EDGES_START_S = 2.1;
const EDGES_DURATION_S = 3.0;
const TWINKLE_S = 5.1;

const SKY_TOP = "#070b1a";
const LINE_COLOR = "rgba(186, 209, 255, 0.78)";
const LINE_GLOW = "rgba(140, 178, 255, 0.20)";
const STAR_CORE = "#ffffff";
const STAR_HALO = "rgba(170, 200, 255, 0.55)";

export interface ConstellationHandle {
  start(): void;
  stop(): void;
}

export function mountConstellation(canvas: HTMLCanvasElement): ConstellationHandle {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { start() {}, stop() {} };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0;
  let startTs: number | null = null;
  let stopped = false;

  // Twinkle seeds per star — deterministic so the loop is stable.
  const twinkleSeeds = VERTICES.map((_, i) => (i * 0.137 + 0.31) % 1);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h, dpr };
  }

  // Compute the constellation's pixel bbox. It sits in the upper-middle of
  // the host: horizontally centered, vertically biased toward the top so it
  // reads as a sky without crowding the spinning ring of cards.
  function bbox(w: number, h: number, dpr: number) {
    // Size by height so the diamond always fits inside the canvas vertically.
    const ch = Math.min(h * 0.55, 360 * dpr);
    const cw = ch; // the diamond is square in normalized coords
    const cx = w * 0.5;
    const cy = Math.max(ch / 2 + 20, h * 0.32);
    return {
      x: cx - cw / 2,
      y: cy - ch / 2,
      w: cw,
      h: ch,
    };
  }

  function toPx(norm: readonly [number, number], box: { x: number; y: number; w: number; h: number }): [number, number] {
    return [box.x + norm[0] * box.w, box.y + norm[1] * box.h];
  }

  function drawSky(t01: number, w: number, h: number, dpr: number) {
    if (t01 <= 0) return;
    const g = ctx!.createLinearGradient(0, 0, 0, h * 0.6);
    g.addColorStop(0, `rgba(7, 11, 26, ${0.9 * t01})`);
    g.addColorStop(0.55, `rgba(7, 11, 26, ${0.55 * t01})`);
    g.addColorStop(1, "rgba(7, 11, 26, 0)");
    ctx!.fillStyle = g;
    ctx!.fillRect(0, 0, w, h * 0.6);
  }

  function drawStar(x: number, y: number, dpr: number, alpha: number, twinkle: number) {
    if (alpha <= 0) return;
    const r = (1.8 + 0.7 * twinkle) * dpr;
    // soft halo
    const halo = ctx!.createRadialGradient(x, y, 0, x, y, r * 4);
    halo.addColorStop(0, `rgba(170, 200, 255, ${0.55 * alpha})`);
    halo.addColorStop(1, "rgba(170, 200, 255, 0)");
    ctx!.fillStyle = halo;
    ctx!.beginPath();
    ctx!.arc(x, y, r * 4, 0, Math.PI * 2);
    ctx!.fill();
    // bright core
    ctx!.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx!.beginPath();
    ctx!.arc(x, y, r, 0, Math.PI * 2);
    ctx!.fill();
  }

  function drawEdge(a: [number, number], b: [number, number], dpr: number, progress: number) {
    if (progress <= 0) return;
    const x1 = a[0];
    const y1 = a[1];
    const x2 = a[0] + (b[0] - a[0]) * progress;
    const y2 = a[1] + (b[1] - a[1]) * progress;
    // soft glow underlay
    ctx!.lineWidth = 3 * dpr;
    ctx!.strokeStyle = LINE_GLOW;
    ctx!.beginPath();
    ctx!.moveTo(x1, y1);
    ctx!.lineTo(x2, y2);
    ctx!.stroke();
    // crisp line
    ctx!.lineWidth = 1.1 * dpr;
    ctx!.strokeStyle = LINE_COLOR;
    ctx!.beginPath();
    ctx!.moveTo(x1, y1);
    ctx!.lineTo(x2, y2);
    ctx!.stroke();
  }

  function frame(now: number) {
    if (stopped) return;
    if (startTs === null) startTs = now;
    const elapsed = reduced ? TWINKLE_S + 1 : (now - startTs) / 1000;

    const { w, h, dpr } = resize();
    ctx!.clearRect(0, 0, w, h);

    // Sky
    const skyT = Math.min(1, elapsed / SKY_FADE_S);
    drawSky(skyT, w, h, dpr);

    const box = bbox(w, h, dpr);

    // Stars
    const starsT = Math.min(1, Math.max(0, (elapsed - STARS_START_S) / STARS_DURATION_S));
    const starsEase = 1 - Math.pow(1 - starsT, 3);
    const nowS = now / 1000;
    for (let i = 0; i < VERTICES.length; i++) {
      // Stagger fade-in across stars.
      const stagger = (i / VERTICES.length) * 0.7;
      const localT = Math.min(1, Math.max(0, starsEase * (1 + stagger) - stagger));
      if (localT <= 0) continue;
      const [nx, ny] = VERTICES[i];
      const [px, py] = toPx([nx, ny], box);
      const tw = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(nowS * 1.8 + twinkleSeeds[i] * Math.PI * 2);
      drawStar(px, py, dpr, localT, tw);
    }

    // Edges
    const edgesT = Math.min(1, Math.max(0, (elapsed - EDGES_START_S) / EDGES_DURATION_S));
    const edgesEase = 1 - Math.pow(1 - edgesT, 2);
    const perEdge = 1 / EDGES.length;
    for (let i = 0; i < EDGES.length; i++) {
      const localT = Math.min(1, Math.max(0, edgesEase * (1 + perEdge) - i * perEdge));
      if (localT <= 0) continue;
      const [a, b] = EDGES[i];
      const pa = toPx(VERTICES[a], box);
      const pb = toPx(VERTICES[b], box);
      drawEdge(pa, pb, dpr, localT);
    }

    raf = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (raf) return;
      stopped = false;
      startTs = null;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);
    },
  };
}
