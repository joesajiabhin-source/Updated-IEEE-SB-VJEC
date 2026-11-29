// Pure card choreography for Cratewhirl. World units are CSS pixels with the
// origin at the centre of the component: x to the right, y up, z towards the
// viewer. Nothing here touches the DOM, so the same poses drive both renderers.

export const SCROLL_SPAN = 1.8; // Scroll travel, in component heights.
export const ASSEMBLED_AT = 0.82; // Share of the scroll travel that completes the ring.
export const RING_TILT = 0.42; // Radians the ring leans back so its top is visible.
export const CARD_LEAN = 1.02; // Radians each card turns from the ring tangent towards its radius.
const RING_CROWDING = 1.2; // Most a card's footprint along the ring may exceed its share of the circumference.
const DELAY_SPREAD = 0.38; // Share of the assembly that later cards wait before moving.
const SWIRL = 1.25; // Radians of extra sweep while a card travels inward.

// Small, fast, seeded generator so every page load scatters the same way.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function smootherstep(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// The reference size that card pixel dimensions are authored at.
export function cardScale(width, height) {
  return Math.min(1.25, Math.max(0.5, Math.min(width, height) / 720));
}

export function perspectiveDistance(width, height) {
  return Math.max(width, height) * 1.3;
}

// Scattered resting places: a jittered grid over the spread area, so cards
// cover the component without piling up. Each card keeps its own drift phase,
// tilt and start delay. Spots are handed out by angle around the centre, so
// cards travel inward along a coherent swirl rather than crossing at random.
export function scatterLayout(count, width, height, spread) {
  const random = seededRandom(0x5eed + count * 7919);
  const areaWidth = width * spread / 100;
  const areaHeight = height * spread / 100;
  const columns = Math.max(1, Math.round(Math.sqrt(count * areaWidth / Math.max(1, areaHeight))));
  const rows = Math.ceil(count / columns);
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) cells.push([column, row]);
  }
  // Drop surplus cells at random so the last row is not visibly emptier.
  while (cells.length > count) cells.splice(Math.floor(random() * cells.length), 1);
  const depth = Math.min(width, height);
  const spots = cells.map(([column, row]) => {
    const x = ((column + 0.5 + (random() - 0.5) * 0.7) / columns - 0.5) * areaWidth;
    const y = (0.5 - (row + 0.5 + (random() - 0.5) * 0.7) / rows) * areaHeight;
    return { x, y, z: (random() - 0.62) * depth * 0.42, angle: Math.atan2(x, y) };
  });
  spots.sort((a, b) => a.angle - b.angle);
  const offset = Math.floor(random() * count);
  return Array.from({ length: count }, (_, index) => {
    const spot = spots[(index + offset) % count];
    return {
      x: spot.x,
      y: spot.y,
      z: spot.z,
      roll: (random() - 0.5) * 0.56,
      phase: random() * Math.PI * 2,
      delay: random() * DELAY_SPREAD,
    };
  });
}

// Scale that keeps ring cards from crowding: a small ring, many cards or wide
// cards would otherwise bury each other into slivers. 1 when the cards fit.
export function ringCardFit(count, radius, cardWidth) {
  const share = (Math.PI * 2 * radius) / Math.max(1, count);
  const footprint = cardWidth * Math.cos(CARD_LEAN);
  return Math.min(1, (RING_CROWDING * share) / Math.max(1, footprint));
}

// Assembly of one card for the overall progress (0 scattered, 1 ring).
export function cardAssembly(progress, card) {
  const overall = Math.min(1, Math.max(0, progress / ASSEMBLED_AT));
  return smootherstep((overall - card.delay) / (1 - DELAY_SPREAD));
}

export function ringYaw(index, count, spin) {
  return (index / count) * Math.PI * 2 + spin - CARD_LEAN;
}

function rotate(vector, roll, yaw, pitch) {
  let [x, y, z] = vector;
  // Roll about z, then yaw about y, then pitch about x.
  [x, y] = [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll)];
  [x, z] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
  [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
  return [x, y, z];
}

// Pose of one card. `turn` is the half-turn the card starts from (any whole
// number: a card plane looks the same after half a turn, and both faces show
// the image the right way round). The runtime latches it while a card travels.
// `tilt` lets the caller lean the whole ring (pointer parallax).
export function cardPose({ card, index, count, assembly, spin, time, radius, scale, turn = 0, tilt = RING_TILT, still = false }) {
  const e = assembly;
  const drift = still ? 0 : (1 - e) * 11 * scale;
  const scatter = [
    card.x + Math.sin(time * 0.37 + card.phase) * drift,
    card.y + Math.cos(time * 0.29 + card.phase * 1.7) * drift,
    card.z + Math.sin(time * 0.21 + card.phase * 2.3) * drift * 0.6,
  ];
  const theta = (index / count) * Math.PI * 2 + spin;
  const ring = rotate([radius * Math.sin(theta), 0, radius * Math.cos(theta)], 0, 0, tilt);
  const mixed = scatter.map((value, axis) => value + (ring[axis] - value) * e);
  // Sweep around the vertical axis on the way in; zero at both ends.
  const sweep = SWIRL * e * (1 - e) * 2;
  const position = [
    mixed[0] * Math.cos(sweep) + mixed[2] * Math.sin(sweep),
    mixed[1] + Math.sin(Math.PI * e) * radius * 0.12,
    -mixed[0] * Math.sin(sweep) + mixed[2] * Math.cos(sweep),
  ];
  const wobble = still ? 0 : Math.sin(time * 0.5 + card.phase) * 0.05;
  const roll = (card.roll + wobble) * (1 - e) * (turn % 2 ? -1 : 1);
  const yaw = turn * Math.PI + (ringYaw(index, count, spin) - turn * Math.PI) * e;
  const pitch = tilt * e;
  return {
    position,
    u: rotate([1, 0, 0], roll, yaw, pitch),
    v: rotate([0, 1, 0], roll, yaw, pitch),
  };
}

// Projects a world point to component CSS pixels.
export function project(point, width, height, distance) {
  const scale = distance / Math.max(1, distance - point[2]);
  return { x: width / 2 + point[0] * scale, y: height / 2 - point[1] * scale, scale };
}
