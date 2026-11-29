import { normalize, selectedMedia } from "./configuration.js";
import {
  SCROLL_SPAN,
  RING_TILT,
  cardAssembly,
  cardPose,
  cardScale,
  perspectiveDistance,
  project,
  ringCardFit,
  ringYaw,
  scatterLayout,
} from "./layout.js";
import { createCanvasRenderer, createWebGLRenderer, cropImage } from "./renderer.js";

import { separateCards } from "./separation.js";

const FOLLOW_MS = 110; // Time constant that eases the ring after the scroll position.
const EXPOSURE = 0.05; // Seconds of motion each smeared card shows.
const STILL_SPEED = 150; // CSS px per second below which a card stays sharp.

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function mountCratewhirl(host, initial = {}) {
  if (!host || host.nodeType !== 1) throw new TypeError("A host element is required.");
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const original = [...host.childNodes];
  const events = new AbortController();

  const root = doc.createElement("div");
  const track = doc.createElement("div");
  const stage = doc.createElement("div");
  const canvas = doc.createElement("canvas");
  const descriptions = doc.createElement("ul");
  root.className = "cratewhirl";
  root.tabIndex = 0;
  root.setAttribute("role", "region");
  root.setAttribute("aria-description", "Scroll to gather the scattered cards into a spinning ring; scroll back to scatter them. Arrow keys, Page Up, Page Down, Home and End also scroll.");
  track.className = "cratewhirl__track";
  stage.className = "cratewhirl__stage";
  canvas.className = "cratewhirl__canvas";
  canvas.setAttribute("aria-hidden", "true");
  descriptions.className = "cratewhirl__descriptions";
  stage.append(canvas);
  track.append(stage);
  root.append(track, descriptions);
  host.replaceChildren(root);

  const motionQuery = win.matchMedia("(prefers-reduced-motion: reduce)");
  let options = normalize(initial);
  let reduced = motionQuery.matches;
  let destroyed = false;
  let visible = true;
  let width = 1;
  let height = 1;
  let ratio = 1;
  let target = 0;
  let progress = 0;
  let spin = 0;
  let time = 0;
  let raf = 0;
  let last = 0;
  let frameCount = 0;
  let lastFrame = null;
  let scatter = [];
  let cards = [];
  let images = [];
  let textureKeys = [];
  let failedImages = 0;
  let loadToken = 0;
  let firstDraw = null;

  // Pointer influence, fed by the host page: a normalized cursor position
  // that gently drifts the whole orbit (yaw + tilt), and a hovered card slot
  // whose card lifts toward the viewer and brightens. All of it is smoothed in
  // tick() and ignored under reduced motion.
  const pointer = { yaw: 0, yawTarget: 0, tilt: 0, tiltTarget: 0, liftSlot: -1, lift: 0, liftTarget: 0 };

  let renderer = null;
  try {
    renderer = createWebGLRenderer(canvas);
  } catch {
    renderer = null;
  }
  if (!renderer) renderer = createCanvasRenderer(canvas);

  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    stop();
  }, { signal: events.signal });
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.restore();
    uploadTextures();
    resetMotion();
    wake();
  }, { signal: events.signal });

  function resetMotion() {
    for (const card of cards) {
      card.previous = null;
      card.blur = [0, 0];
    }
  }

  function rebuildCards() {
    scatter = scatterLayout(options.cardCount, width, height, options.scatterSpread);
    cards = scatter.map((spot, index) => ({ spot, index, turn: 0, previous: null, offset: [0, 0, 0], lastAssembly: 0, blur: [0, 0] }));
  }

  function syncDescriptions() {
    const used = selectedMedia(options).slice(0, Math.min(options.cardCount, options.mediaIds.length));
    const texts = [...new Set(used.map(item => item.alt.trim()).filter(Boolean))];
    descriptions.replaceChildren(...texts.map(text => {
      const item = doc.createElement("li");
      item.textContent = text;
      return item;
    }));
    descriptions.hidden = texts.length === 0;
  }

  function loadImage(src) {
    return new Promise(resolve => {
      const image = new win.Image();
      image.decoding = "async";
      try {
        const url = new URL(src, doc.baseURI);
        if (/^https?:$/.test(url.protocol) && url.origin !== win.location.origin) image.crossOrigin = "anonymous";
      } catch {
        // A malformed address simply fails to load below.
      }
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    });
  }

  function uploadTextures() {
    const aspect = options.cardWidth / options.cardHeight;
    const selected = selectedMedia(options);
    failedImages = 0;
    textureKeys.forEach(key => renderer.dropTexture(key));
    textureKeys = selected.map((item, index) => {
      const image = images[index];
      let source = cropImage(doc, image, aspect, item.focalX, item.focalY);
      if (!image) failedImages++;
      const key = `slot-${index}`;
      try {
        renderer.setTexture(key, source);
      } catch {
        // A cross-origin image without CORS cannot be uploaded; show the fallback pattern.
        failedImages += image ? 1 : 0;
        source = cropImage(doc, null, aspect, 50, 50);
        renderer.setTexture(key, source);
      }
      return key;
    });
  }

  let loadedSources = [];
  async function syncImages() {
    const token = ++loadToken;
    const selected = selectedMedia(options);
    const sources = selected.map(item => item.src);
    const changed = sources.some((src, index) => src !== loadedSources[index]);
    if (changed) {
      const loaded = await Promise.all(sources.map((src, index) => (src === loadedSources[index] && images[index] ? images[index] : loadImage(src))));
      if (destroyed || token !== loadToken) return;
      images = loaded;
      loadedSources = sources;
    }
    uploadTextures();
    syncDescriptions();
    draw();
    if (failedImages) throw new Error("One or more card images could not load. Replace the unavailable image.");
  }

  function measure() {
    if (destroyed) return;
    const nextWidth = Math.max(1, root.clientWidth);
    const nextHeight = Math.max(1, root.clientHeight);
    const sizeChanged = nextWidth !== width || nextHeight !== height;
    width = nextWidth;
    height = nextHeight;
    ratio = Math.min(2, win.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    stage.style.height = `${height}px`;
    track.style.height = `${Math.round(height * (1 + (reduced ? 0 : SCROLL_SPAN)))}px`;
    root.scrollTop = target * Math.max(0, root.scrollHeight - root.clientHeight);
    if (sizeChanged || scatter.length !== options.cardCount) rebuildCards();
    resetMotion();
    draw();
  }

  function draw(dt = 0) {
    if (destroyed || !renderer || renderer.lost()) return;
    const scale = cardScale(width, height);
    const distance = perspectiveDistance(width, height);
    const radius = Math.min(width, height) * options.ringSize / 100;
    const fullWidth = options.cardWidth * scale;
    const fullHeight = options.cardHeight * scale;
    // Cards keep their size while scattered and shrink only as far as a small ring needs.
    const ringFit = ringCardFit(cards.length, radius, fullWidth);
    const shownProgress = reduced ? 1 : progress;
    const smear = reduced ? 0 : options.smear / 100;
    let maxBlur = 0;
    const poses = cards.map(card => {
      const assembly = cardAssembly(shownProgress, card.spot);
      // Latch the starting half-turn while a card travels so its path never jumps.
      if (assembly <= 0 || assembly >= 1) card.turn = Math.round(ringYaw(card.index, cards.length, spin) / Math.PI);
      const pose = cardPose({ card: card.spot, index: card.index, count: cards.length, assembly, spin: spin + pointer.yaw, time, radius, scale, turn: card.turn, tilt: RING_TILT + pointer.tilt, still: reduced });
      const liftF = pointer.liftSlot === card.index ? pointer.lift : 0;
      // A hovered card steps toward the viewer and grows a touch.
      const desired = liftF > 0
        ? [pose.position[0], pose.position[1], pose.position[2] + liftF * height * 0.16]
        : pose.position;
      const fit = (1 + (ringFit - 1) * assembly) * (1 + 0.16 * liftF);
      const cardWidth = fullWidth * fit;
      const cardHeight = fullHeight * fit;
      // Contact offsets must disappear at the assigned ring slot, rather than
      // leaving a collision-resolved arrangement as the finished composition.
      const remaining = Math.min(1, (1 - assembly) / Math.max(1e-9, 1 - card.lastAssembly));
      const release = reduced ? 0 : Math.exp(-dt / 0.35) * remaining;
      card.lastAssembly = assembly;
      return { ...pose, position: desired.map((value, axis) => value + card.offset[axis] * release), desired, liftF,
        width: cardWidth, height: cardHeight, assembly, fit, card };
    });
    separateCards(poses);
    const frameCards = poses.map(pose => {
      const { card, assembly, fit, width: cardWidth, height: cardHeight } = pose;
      card.offset = pose.position.map((value, axis) => value - pose.desired[axis]);
      const normal = cross(pose.u, pose.v);
      const toViewer = [-pose.position[0], -pose.position[1], distance - pose.position[2]];
      const facing = dot(normal, toViewer) / Math.hypot(...toViewer);
      let blur = [0, 0];
      if (card.previous && dt > 0 && smear > 0) {
        const velocity = pose.position.map((value, axis) => (value - card.previous[axis]) / dt);
        const speed = Math.hypot(...velocity);
        if (speed > STILL_SPEED) {
          const length = (speed - STILL_SPEED) / speed * EXPOSURE * smear * 1.8;
          blur = [dot(velocity, pose.u) * length / cardWidth, -dot(velocity, pose.v) * length / cardHeight];
        }
      }
      card.previous = pose.position;
      card.blur = card.blur.map((value, axis) => value + (blur[axis] - value) * 0.5);
      let [blurU, blurV] = card.blur;
      const blurLength = Math.hypot(blurU, blurV);
      if (blurLength > 0.9) {
        blurU *= 0.9 / blurLength;
        blurV *= 0.9 / blurLength;
      }
      // Both faces show the image the right way round.
      if (facing < 0) blurU = -blurU;
      const split = [blurU * 0.5, blurV * 0.5];
      const smearPixels = Math.hypot(blurU * cardWidth, blurV * cardHeight);
      maxBlur = Math.max(maxBlur, smearPixels);
      const sharp = smearPixels < 0.75;
      const projected = project(pose.position, width, height, distance);
      return {
        index: card.index,
        assembly,
        texture: textureKeys[card.index % Math.max(1, textureKeys.length)],
        position: pose.position,
        u: pose.u,
        v: pose.v,
        width: cardWidth,
        height: cardHeight,
        radius: Math.min(options.corners * scale * fit, cardWidth / 2, cardHeight / 2),
        feather: 1.1 / projected.scale,
        flip: facing < 0,
        shade: Math.min(1, 0.58 + 0.42 * Math.sqrt(Math.abs(facing)) + 0.3 * pose.liftF),
        blur: sharp ? [0, 0] : [blurU, blurV],
        split: sharp ? [0, 0] : split,
        samples: sharp ? 1 : 9,
        margin: [Math.abs(blurU) + Math.abs(split[0]) + 2 / cardWidth, Math.abs(blurV) + Math.abs(split[1]) + 2 / cardHeight],
        screen: projected,
      };
    });
    frameCards.sort((a, b) => a.position[2] - b.position[2]);
    renderer.draw({ width, height, distance, cards: frameCards, project: point => project(point, width, height, distance) });
    lastFrame = { cards: frameCards, maxBlur, radius, distance, ringFit };
    frameCount++;
    if (firstDraw) {
      firstDraw();
      firstDraw = null;
    }
  }

  function tick(now) {
    raf = 0;
    if (destroyed || !visible || doc.hidden || reduced) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    progress += (target - progress) * (1 - Math.exp(-dt * 1000 / FOLLOW_MS));
    if (Math.abs(target - progress) < 0.00005) progress = target;
    // Ease the pointer influence toward its targets.
    const kYaw = Math.min(1, dt * 4.5);
    pointer.yaw += (pointer.yawTarget - pointer.yaw) * kYaw;
    pointer.tilt += (pointer.tiltTarget - pointer.tilt) * Math.min(1, dt * 4);
    pointer.lift += (pointer.liftTarget - pointer.lift) * Math.min(1, dt * 8);
    // The ring turns in proportion to how assembled it is.
    const assembled = cards.length ? cards.reduce((sum, card) => sum + cardAssembly(progress, card.spot), 0) / cards.length : 0;
    spin += options.spinSpeed * Math.PI / 180 * dt * assembled;
    draw(dt);
    raf = win.requestAnimationFrame(tick);
  }

  function stop() {
    win.cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  function wake() {
    if (reduced) {
      draw();
      return;
    }
    if (!raf && !destroyed && visible && !doc.hidden) raf = win.requestAnimationFrame(tick);
  }

  function onScroll() {
    // Reduced motion removes the scroll travel; keep the last position for when it returns.
    if (reduced) return;
    const range = Math.max(1, root.scrollHeight - root.clientHeight);
    target = Math.max(0, Math.min(1, root.scrollTop / range));
    wake();
  }

  root.addEventListener("scroll", onScroll, { passive: true, signal: events.signal });
  motionQuery.addEventListener("change", () => {
    reduced = motionQuery.matches;
    stop();
    progress = target;
    measure();
    wake();
  }, { signal: events.signal });
  doc.addEventListener("visibilitychange", () => {
    if (doc.hidden) stop();
    else wake();
  }, { signal: events.signal });
  const resize = new win.ResizeObserver(() => measure());
  resize.observe(root);
  const intersection = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
    else stop();
  });
  intersection.observe(root);

  root.setAttribute("aria-label", options.ariaLabel);
  syncDescriptions();
  measure();
  const firstFrame = new Promise(resolve => {
    firstDraw = resolve;
  });
  const ready = syncImages().then(() => firstFrame).finally(() => wake());

  return {
    ready,
    // Pointer influence (no-ops under reduced motion).
    setPointer(nx, ny) {
      if (reduced) return;
      const x = Math.min(1, Math.max(0, Number(nx) || 0.5));
      const y = Math.min(1, Math.max(0, Number(ny) || 0.5));
      pointer.yawTarget = (x - 0.5) * 0.55;
      pointer.tiltTarget = (y - 0.5) * 0.16;
    },
    setLift(slot, target = 1) {
      if (reduced) return;
      pointer.liftSlot = Number.isInteger(slot) ? slot : -1;
      pointer.liftTarget = pointer.liftSlot < 0 ? 0 : Math.min(1, Math.max(0, target));
      wake();
    },
    async update(partial = {}) {
      if (destroyed) throw new Error("Cratewhirl has been destroyed.");
      const previous = options;
      options = normalize({ ...options, ...partial });
      root.setAttribute("aria-label", options.ariaLabel);
      if (previous.cardCount !== options.cardCount || previous.scatterSpread !== options.scatterSpread) rebuildCards();
      resetMotion();
      await syncImages();
      wake();
    },
    getState() {
      const frame = lastFrame;
      return {
        options: structuredClone(options),
        status: destroyed ? "destroyed" : failedImages ? "error" : "ready",
        renderer: renderer?.kind ?? "none",
        progress,
        target,
        spin,
        assembled: frame ? frame.cards.reduce((sum, card) => sum + card.assembly, 0) / Math.max(1, frame.cards.length) : 0,
        maxSmear: frame ? frame.maxBlur : 0,
        ringRadius: frame ? frame.radius : 0,
        ringCardScale: frame ? frame.ringFit : 1,
        cards: frame ? frame.cards.map(card => ({ index: card.index, assembly: card.assembly, position: [...card.position], u: [...card.u], v: [...card.v], width: card.width, height: card.height, x: card.screen.x, y: card.screen.y, scale: card.screen.scale, flip: card.flip, smear: Math.hypot(card.blur[0] * card.width, card.blur[1] * card.height) })) : [],
        width,
        height,
        frameCount,
        running: Boolean(raf),
        reducedMotion: reduced,
        visible,
        scrollTop: root.scrollTop,
        scrollRange: root.scrollHeight - root.clientHeight,
        failedImages,
        descriptions: [...descriptions.children].map(item => item.textContent),
        destroyed,
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      events.abort();
      resize.disconnect();
      intersection.disconnect();
      renderer?.destroy();
      host.replaceChildren(...original);
    },
  };
}
