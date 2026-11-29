// Cratewhirl configuration: defaults, normalization and editor descriptors.
// One portable contract serves the live preview, saved settings and every delivery.

function freeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const media = freeze([
  { id: "crate-red-orbit", label: "Cookie sleeve", alt: "Golden chocolate-chip cookie in a ribbed burgundy sleeve on cream", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-blue-bars", label: "Cookie stack", alt: "Stacked chocolate-chip cookies and a leaning cookie on a burgundy backdrop", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-split-sun", label: "Cookie gift box", alt: "Cookies in an ivory gift box beside a burgundy branded lid", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-halftone-knot", label: "Cookie bite", alt: "Bitten chocolate-chip cookie with a burgundy and cream decorative centre", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-chrome-band", label: "Cookie mascot", alt: "A grinning cookie character in burgundy trainers waves on cream", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-paper-fan-cut", label: "Coffee and cookie", alt: "Burgundy coffee cup with cream lid beside a chocolate-chip cookie", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-offset-target", label: "Bakery bag", alt: "Cream bakery bag and burgundy cookie sleeve on a burgundy backdrop", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  { id: "crate-arc-stack", label: "Cookie spread", alt: "Overhead cookies and a cream sleeve arranged on burgundy", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
  // VJEC customization: a ninth slot so each of the nine IEEE SB VJEC chapter
  // logos gets its own card; every slot's image is overridden at mount time.
  { id: "crate-ninth-slot", label: "Ninth slot", alt: "Ninth card image", src: ""  /* demo media not shipped with the export; the site always passes its own imageUrls */ },
]);

export const SLOT_COUNT = 9;
const slots = media.slice(0, SLOT_COUNT);

// The canonical image value, the same in every image contract: a JPEG, PNG or
// WebP data URL, a project path kept as written, or an http(s) URL without
// credentials. Anything else normalizes to "", which shows the slot"s default image.
export function safeImage(value) {
  if (typeof value !== "string" || value.length > 2_000_000) return "";
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return value;
  if (value.length > 2048 || /[\s<>\\\u0000-\u001f\u007f]/.test(value) || value.startsWith("//")) return "";
  if (/^(?:\.\.?\/|\/)/.test(value)) return value;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password && url.href.length <= 2048 ? url.href : "";
  } catch { return ""; }
}

// [key, label, min, max, step, unit, default]
export const ranges = freeze([
  ["cardCount", "Card count", 3, 64, 1, "", 44],
  ["cardWidth", "Card width", 40, 160, 1, "px", 78],
  ["cardHeight", "Card height", 40, 220, 1, "px", 104],
  ["corners", "Corners", 0, 24, 1, "px", 3],
  ["ringSize", "Ring size", 20, 48, 1, "%", 38],
  ["scatterSpread", "Scatter spread", 30, 100, 1, "%", 92],
  ["spinSpeed", "Spin speed", 0, 60, 1, "°/s", 16],
  ["smear", "Blur & RGB split", 0, 100, 1, "%", 80],
]);

export const defaults = freeze({
  ...Object.fromEntries(ranges.map(([key, , , , , , value]) => [key, value])),
  mediaIds: slots.map(item => item.id),
  imageUrls: slots.map(() => ""),
  imageAlt: slots.map(item => item.alt),
  focalX: slots.map(() => 50),
  focalY: slots.map(() => 50),
  ariaLabel: "Card ring",
});

function clampNumber(value, fallback, min, max, step) {
  const parsed = typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
  const finite = Number.isFinite(parsed) ? parsed : fallback;
  const clamped = Math.min(max, Math.max(min, finite));
  return Number((Math.round(clamped / step) * step).toFixed(3));
}

export function normalize(input = {}) {
  const source = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const result = {};
  for (const [key, , min, max, step, , fallback] of ranges) {
    result[key] = clampNumber(source[key], fallback, min, max, step);
  }
  // Corners never exceed half of the shorter card edge.
  result.corners = Math.min(result.corners, Math.floor(Math.min(result.cardWidth, result.cardHeight) / 2));
  result.mediaIds = slots.map((item, index) => {
    const requested = source.mediaIds?.[index];
    return media.some(entry => entry.id === requested) ? requested : item.id;
  });
  result.imageUrls = slots.map((_, index) => safeImage(source.imageUrls?.[index]));
  result.imageAlt = slots.map((_, index) => {
    const alt = source.imageAlt?.[index];
    if (typeof alt === "string") return alt.slice(0, 300);
    return media.find(entry => entry.id === result.mediaIds[index]).alt;
  });
  result.focalX = slots.map((_, index) => clampNumber(source.focalX?.[index], 50, 0, 100, 1));
  result.focalY = slots.map((_, index) => clampNumber(source.focalY?.[index], 50, 0, 100, 1));
  result.ariaLabel = typeof source.ariaLabel === "string" && source.ariaLabel.trim() ? source.ariaLabel.slice(0, 240) : defaults.ariaLabel;
  return result;
}

// The image set the cards cycle through, in slot order.
export function selectedMedia(options) {
  return options.mediaIds.map((id, index) => ({
    src: options.imageUrls[index] || media.find(entry => entry.id === id).src,
    alt: options.imageAlt[index],
    focalX: options.focalX[index],
    focalY: options.focalY[index],
  }));
}

const fields = Object.fromEntries(ranges.map(([key, label, min, max, step, unit]) => [
  key,
  { key, label, type: "range", min, max, step, unit, numberInput: true },
]));

const imageFields = slots.flatMap((_, index) => [
  {
    key: `mediaIds.${index}`,
    label: `Image ${index + 1}`,
    type: "image",
    // The runtime uploads this image to WebGL, so an image on another origin must allow CORS.
    crossOrigin: "anonymous",
    imageUrlKey: `imageUrls.${index}`,
    altKey: `imageAlt.${index}`,
    focalXKey: `focalX.${index}`,
    focalYKey: `focalY.${index}`,
    options: media.map(item => ({ value: item.id, label: item.label, src: item.src, alt: item.alt })),
  },
  { key: `focalX.${index}`, label: `Image ${index + 1} crop X`, type: "range", min: 0, max: 100, step: 1, unit: "%" },
  { key: `focalY.${index}`, label: `Image ${index + 1} crop Y`, type: "range", min: 0, max: 100, step: 1, unit: "%" },
]);

const layout = field => ({ ...field, editorCategory: "layout" });

export const configurationContract = freeze({
  schemaVersion: 1,
  templateId: "cratewhirl",
  title: "Cratewhirl",
  defaults,
  normalize,
  toRuntimeOptions: normalize,
  presets: [],
  actions: [],
  presetPreservedFields: slots.flatMap((_, index) => ["mediaIds", "imageUrls", "imageAlt", "focalX", "focalY"].map(key => `${key}.${index}`)),
  groups: [
    { id: "images", title: "Images", level: "simple", fields: imageFields },
    {
      id: "cards",
      title: "Cards and ring",
      level: "simple",
      fields: [
        layout({ ...fields.cardCount, hint: "Cards cycle through the nine images." }),
        layout(fields.cardWidth),
        layout(fields.cardHeight),
        layout(fields.corners),
        layout({ ...fields.ringSize, hint: "Ring radius as a share of the shorter side of the asset." }),
        layout({ ...fields.scatterSpread, hint: "How far the scattered cards reach across the asset before you scroll." }),
      ],
    },
    {
      id: "motion",
      title: "Motion",
      level: "simple",
      fields: [
        fields.spinSpeed,
        { ...fields.smear, hint: "Motion blur and colour split while cards move fast. 0 turns both off." },
      ],
    },
  ],
});
