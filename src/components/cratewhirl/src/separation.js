// Separate the actual card planes, not their screen-space rectangles. Cards may
// overlap in projection, but each has its own depth. The same poses feed both
// renderers. Thin boxes leave a small clearance between sheets of paper.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function box(card) {
  const axes = [card.u, card.v, cross(card.u, card.v)];
  const half = [card.width / 2, card.height / 2, 2];
  const extent = [0, 1, 2].map(i => axes.reduce((sum, axis, j) => sum + Math.abs(axis[i]) * half[j], 0));
  return { card, axes, half, extent };
}

// All z offsets at which moving box a would intersect stationary box b. This
// is the continuous separating-axis test, not repeated nudges that may fail to
// converge in a dense group. No interval means their projections cannot meet.
function blockedDepth(a, b) {
  const delta = a.card.position.map((value, i) => value - b.card.position[i]);
  if ([0, 1].some(i => Math.abs(delta[i]) >= a.extent[i] + b.extent[i])) return null;
  let low = -Infinity, high = Infinity;
  const axes = [...a.axes, ...b.axes];
  for (const u of a.axes) for (const v of b.axes) axes.push(cross(u, v));
  for (const n of axes) {
    if (Math.hypot(...n) < 1e-7) continue;
    const reach = a.axes.reduce((sum, u, i) => sum + Math.abs(dot(u, n)) * a.half[i], 0)
      + b.axes.reduce((sum, u, i) => sum + Math.abs(dot(u, n)) * b.half[i], 0);
    const along = dot(delta, n);
    if (Math.abs(n[2]) < 1e-8) {
      if (Math.abs(along) >= reach) return null;
      continue;
    }
    const start = (-reach - along) / n[2], end = (reach - along) / n[2];
    low = Math.max(low, Math.min(start, end));
    high = Math.min(high, Math.max(start, end));
    if (low >= high) return null;
  }
  return { low, high };
}

// Prefer small spatial corrections before the exact depth fallback. Retained,
// gently released offsets in the runtime prevent contacts choosing a new side
// every frame. This keeps ordinary arrivals smooth rather than pushing cards
// a long distance backward when their edges meet at a steep angle.
function contact(a, b) {
  const delta = b.card.position.map((v, i) => v - a.card.position[i]);
  if (delta.some((v, i) => Math.abs(v) >= a.extent[i] + b.extent[i])) return null;
  let distance = Infinity, normal;
  const axes = [...a.axes, ...b.axes];
  for (const u of a.axes) for (const v of b.axes) axes.push(cross(u, v));
  for (const axis of axes) {
    const length = Math.hypot(...axis);
    if (length < 1e-7) continue;
    const n = axis.map(v => v / length);
    const reach = a.axes.reduce((sum, u, i) => sum + Math.abs(dot(u, n)) * a.half[i], 0)
      + b.axes.reduce((sum, u, i) => sum + Math.abs(dot(u, n)) * b.half[i], 0);
    const along = dot(delta, n), overlap = reach - Math.abs(along);
    if (overlap <= 0) return null;
    if (overlap < distance) { distance = overlap; normal = n.map(v => v * (along < 0 ? -1 : 1)); }
  }
  return { distance, normal };
}

export function separateCards(cards) {
  // Keep the front sheet in place; move an intersecting sheet only as far back
  // as necessary. Never push a card towards/through the camera. Processing the
  // forbidden intervals in order guarantees separation in one bounded pass.
  const boxes = cards.map(box);
  for (let pass = 0; pass < 64; pass++) {
    let moved = false;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      if (cards[i].assembly === 1 && cards[j].assembly === 1) continue;
      const hit = contact(boxes[i], boxes[j]);
      if (!hit) continue;
      moved = true;
      const a = cards[i].assembly === 1 ? 0 : 1.05 - cards[i].assembly;
      const b = cards[j].assembly === 1 ? 0 : 1.05 - cards[j].assembly;
      for (let axis = 0; axis < 3; axis++) {
        cards[i].position[axis] -= hit.normal[axis] * (hit.distance + 0.15) * a / (a + b);
        cards[j].position[axis] += hit.normal[axis] * (hit.distance + 0.15) * b / (a + b);
      }
    }
    if (!moved) break;
  }
  // Docked cards own their evenly spaced slots. Incoming cards yield to them.
  boxes.sort((a, b) => Number(b.card.assembly === 1) - Number(a.card.assembly === 1)
    || b.card.position[2] - a.card.position[2]);
  for (let i = 1; i < boxes.length; i++) {
    if (boxes[i].card.assembly === 1) continue;
    const intervals = [];
    for (let j = 0; j < i; j++) {
      const blocked = blockedDepth(boxes[i], boxes[j]);
      if (blocked) intervals.push(blocked);
    }
    intervals.sort((a, b) => b.high - a.high);
    let offset = 0;
    for (const { low, high } of intervals) if (low <= offset && high >= offset) offset = low - 0.15;
    boxes[i].card.position[2] += offset;
  }
  return cards;
}
