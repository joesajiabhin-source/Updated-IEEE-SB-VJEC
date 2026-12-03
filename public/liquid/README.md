# IEEE SB VJEC — Liquid Logo, full mark (portable package)

The interactive **liquid emblem** engine, now carrying the branch's **full
mark**: the blue **"i"**, the **curved e's** inside the IEEE diamond, and the
vertical **"VJEC"** wordmark — the same artwork as the transparent SVG
(`ieee-sb-vjec-logo-transparent.svg`), rendered as a body of glossy
IEEE-blue glass beads. The cursor carves through it, taps splash, scrolling
jiggles, and — on phones — tilting the device pools toward the low side.
Beads spring home through a slow internal flow while the whole emblem
breathes. Everything decays back to rest.

Dependency-free, ready for any website.

## What's inside

| File | What it is |
| --- | --- |
| `index.html` | Standalone demo — open it (even straight from disk) to see it run. |
| `liquid-logo.js` | The engine, plain JavaScript. No dependencies, no build step. |
| `react/LiquidLogo.tsx` | The same engine as a React/Next.js component (TS). |
| `assets/ieee-sb-vjec-logo.png` | The full branch mark PNG (1284 x 1284, transparent) — the "i" + curved e's + vertical VJEC, rasterized from the no-background SVG. |

## 1. Any website (plain HTML / WordPress / PHP / anything)

Copy `liquid-logo.js` and `assets/ieee-sb-vjec-logo.png` to your site, then:

```html
<div id="mark" style="width:460px;height:460px"></div>

<script src="/your/path/liquid-logo.js"></script>
<script>
  LiquidLogo.mount(document.getElementById("mark"), {
    src: "/your/path/assets/ieee-sb-vjec-logo.png",
    label: "IEEE Student Branch VJEC logo"
  });
</script>
```

Notes:

- **Size the element, not the logo.** The emblem always fits the element's
  inner square (`min(width, height) x 0.84`) and centers itself. Use any
  width/height; density auto-adjusts (1,400-10,200 beads).
- `mount()` returns `{ destroy() }` — call it when the host element leaves the
  page (SPA route changes) to remove all listeners and free the GL context.
- Mount as many instances as you want; CSS is injected once, scoped to
  `.liquid-logo*` class names.
- If the host element is removed without `destroy()`, the engine notices
  (0-size box) and idles — no rAF while invisible.

## 2. React / Next.js

Copy `react/LiquidLogo.tsx` into your project (works with the App Router as-is,
thanks to its `"use client"` directive — harmless in plain React/Vite/CRA):

```tsx
import { LiquidLogo } from "@/components/LiquidLogo";

<LiquidLogo
  src="/ieee-sb-vjec-logo.png"              // the full mark PNG (copy it to /public)
  className="h-[260px] w-[260px]"           // size via the wrapper
  label="IEEE Student Branch VJEC logo"
/>
```

The component needs **no CSS file and no libraries** — it is entirely
self-contained (canvas + WebGL + the two inline shaders).

## 3. Using a different mark

The engine is mark-agnostic: it samples the **alpha channel** of whatever
transparent PNG you pass. Any shape works — crests, mascots, wordmarks. Best
results with a roughly square-ish, transparent-background PNG of solid ink
(anti-aliased edges are handled proportionally). This package ships with the
full branch mark; the diamond-only mark works exactly the same way.

## 4. Recolouring

The entire palette lives in two constants in the fragment shader
(in `liquid-logo.js` / `react/LiquidLogo.tsx`, search for `Glass body`):

```glsl
vec3 deep = vec3(0.024, 0.155, 0.42);  // underside  (dark navy-blue)
vec3 lite = vec3(0.30,  0.57,  0.87);  // lit crown   (light sky-blue)
```

Each is RGB 0-1. The shipped pair is tuned to the mark's own IEEE blue
(`#104CA0`) as glass — deep navy underside, lit sky-blue crown.

## Behaviour details (all included, nothing to configure)

- **Entrance** — beads pour in from a scattered halo into the mark.
- **Hover** — resting pointer gently parts the beads; moving pointer carves
  through with drag; press/tap splashes.
- **Scroll** — a gentle inertial jiggle through the body.
- **Phone tilt** — beads pool toward the physically low side (relative to
  your grip, re-levelling slowly). iOS asks sensor permission on first tap
  (only on iOS); desktops simply have no sensor events, so nothing happens.
- **`prefers-reduced-motion`** — one calm static frame, no motion.
- **No WebGL / no JS** — falls back to the plain PNG automatically.
- **Tab hidden / element scrolled out / WebGL context lost** — the loop
  suspends and resumes on its own. Zero work while idle.
- **Retina** — renders at devicePixelRatio (capped at 2).

## Where does it come from?

The engine is the same one that powers the IEEE SB VJEC site's hero liquid
emblem, packaged dependency-free. This copy carries the full branch mark
(i + curved e's + vertical VJEC) rasterized from the transparent SVG version.

## Quick sanity check

Open `index.html` in a browser. You should see the full mark — i, diamond
e's and vertical VJEC — assemble from scattered beads in ~1 second, then sit
glistening. Move your cursor through it — it parts like liquid and flows back.
