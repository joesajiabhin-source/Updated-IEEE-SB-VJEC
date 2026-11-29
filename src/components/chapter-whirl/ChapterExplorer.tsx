"use client";

import { useEffect, useRef } from "react";
// Cratewhirl — tweak-it package (locally vendored; see the package's
// WEBSITE-USE.md for the bundled license terms).
import { mountCratewhirl } from "../cratewhirl/src/cratewhirl.js";
import { project } from "../cratewhirl/src/layout.js";
import "../cratewhirl/src/styles.css";
import "./chapter-whirl.css";
import { CHAPTERS } from "@/data/chapters";
import type { Chapter } from "@/data/chapters";
import { createChapterPanel } from "./panel";
import { mountConstellation, type ConstellationHandle } from "./ieeeConstellation";

const SLOT_COUNT = 9; // chapter logos per card slot cycle
const BASE_SPIN = 8; // degrees per second, the calm cruise
const EGG_SPIN = 46; // degrees per second for the victory whirl

/**
 * The chapters gallery — Cratewhirl edition. One card per IEEE SB VJEC
 * chapter, spinning in a large ring (the scatter phase is pinned off).
 * The ring answers the pointer — the whole orbit drifts a few degrees
 * toward the cursor, and the hovered card steps toward the viewer and
 * brightens. Clicking any card opens the chapter: description + committee
 * on the left, the society logo on the right. Open all nine at least
 * once and the IEEE SB logo constellation fades in overhead.
 */
export default function ChapterExplorer() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const gallery = mountCratewhirl(host, {
      cardCount: 9, // one card per chapter — no duplicates
      cardWidth: 182,
      cardHeight: 182, // big square cards so the logos read clearly
      corners: 0, // sharp corners — the poster frame is square on this site
      ringSize: 48, // as wide as the ring gets — the section centerpiece
      scatterSpread: 92,
      spinSpeed: BASE_SPIN,
      smear: 0, // motion blur + RGB split off — no glitching while hovering
      ariaLabel: "IEEE SB VJEC chapters",
      imageUrls: CHAPTERS.map((chapter) => chapter.logo),
      imageAlt: CHAPTERS.map((chapter) => chapter.name),
    });

    // ---- Opened-chapter overlay -------------------------------------------
    const opened = new Set<string>();
    const root = host.querySelector<HTMLElement>(".cratewhirl");
    const canvas = host.querySelector<HTMLCanvasElement>(".cratewhirl__canvas");
    const controls = new AbortController();
    const signal = { signal: controls.signal };

    // Pin the ring to its assembled state — only the spinning disk is shown,
    // no scatter phase. The component drives `target` from `root.scrollTop`,
    // so we scroll to the bottom once after mount and re-pin on any scroll
    // attempt so the ring can never disassemble.
    function pinRing() {
      if (root) root.scrollTop = root.scrollHeight - root.clientHeight;
    }
    pinRing();
    root?.addEventListener(
      "scroll",
      () => pinRing(),
      { signal: controls.signal, passive: true }
    );
    // Also re-pin after resize / image load, which trigger measure().
    requestAnimationFrame(pinRing);
    setTimeout(pinRing, 120);
    setTimeout(pinRing, 400);

    // Constellation overlay canvas — sits above the Cratewhirl canvas,
    // pointer-events:none so it never blocks card clicks. Hidden until the
    // visitor opens all 9 chapters. Added AFTER mountCratewhirl because the
    // mount call does host.replaceChildren(root), wiping any prior children.
    const eggCanvas = document.createElement("canvas");
    eggCanvas.className = "chapter-whirl__constellation";
    eggCanvas.setAttribute("aria-hidden", "true");
    host.append(eggCanvas);
    const constellation = mountConstellation(eggCanvas);

    let overlay: HTMLElement | null = null;
    let closingTimeout: ReturnType<typeof setTimeout> | null = null;
    // The chapter slot of the currently open overlay, so the close animation
    // can fly the card back to wherever that ring card is NOW (the ring keeps
    // spinning while the panel is open).
    let openSlot: number | null = null;
    // When true, the constellation should fire as soon as the visitor closes
    // the 9th-chapter overlay — so the draw-in is a reveal, not hidden behind
    // the panel they're reading.
    let eggPending = false;

    // Write the fly origin CSS vars (in % of the host / px) onto a view
    // element from a canvas-local card centre + on-screen card width.
    // The host-% pair drives the desktop fly keyframes; the viewport-px pair
    // is the transform-origin for the mobile full-screen sheet zoom.
    const setOriginVars = (el: HTMLElement, cx: number, cy: number, cw: number) => {
      if (!canvas) return;
      const box = canvas.getBoundingClientRect();
      const hostBox = host.getBoundingClientRect();
      const ox = ((box.left - hostBox.left) + cx) / hostBox.width * 100;
      const oy = ((box.top - hostBox.top) + cy) / hostBox.height * 100;
      const size = Math.max(40, Math.min(cw, 200));
      el.style.setProperty("--origin-x", `${ox}%`);
      el.style.setProperty("--origin-y", `${oy}%`);
      el.style.setProperty("--origin-size", `${size}px`);
      el.style.setProperty("--origin-px", `${box.left + cx}px`);
      el.style.setProperty("--origin-py", `${box.top + cy}px`);
    };

    // Current on-screen centre + projected edge width of the ring card for a
    // chapter slot, from the live gallery state. Used at CLOSE time so the
    // card flies back to where the ring card actually is now, not where it
    // was when clicked.
    function cardScreenOrigin(slot: number): { cx: number; cy: number; cw: number } | null {
      const state = gallery.getState();
      if (!state.cards.length) return null;
      const card = state.cards.find((c: { index: number }) => c.index % SLOT_COUNT === slot);
      if (!card) return null;
      const distance = Math.max(state.width, state.height) * 1.3;
      const corners = [0, 1, 2, 3].map((corner) => {
        const su = (corner === 0 || corner === 3 ? -0.5 : 0.5) * card.width;
        const sv = (corner === 0 || corner === 1 ? 0.5 : -0.5) * card.height;
        const world = [
          card.position[0] + card.u[0] * su + card.v[0] * sv,
          card.position[1] + card.u[1] * su + card.v[1] * sv,
          card.position[2] + card.u[2] * su + card.v[2] * sv,
        ];
        const p = project(world, state.width, state.height, distance);
        return { x: p.x, y: p.y };
      });
      const cx = (corners[0].x + corners[1].x + corners[2].x + corners[3].x) / 4;
      const cy = (corners[0].y + corners[1].y + corners[2].y + corners[3].y) / 4;
      const cw = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
      return { cx, cy, cw };
    }

    function closeOverlay() {
      if (!overlay) return;
      const el = overlay;
      const slot = openSlot;
      overlay = null;
      openSlot = null;
      // The ring has kept spinning while the panel was open — refresh the
      // fly-back target to the card's CURRENT screen position so the card
      // merges back into the ring instead of floating over a stale spot.
      if (slot !== null) {
        const origin = cardScreenOrigin(slot);
        if (origin) setOriginVars(el, origin.cx, origin.cy, origin.cw);
      }
      // Play the close choreography: logo slides out, the card flips back
      // and flies home to the ring, fading out as it lands (so the removal
      // is never seen).
      el.classList.remove("is-open");
      el.classList.add("is-closing");
      if (closingTimeout) clearTimeout(closingTimeout);
      closingTimeout = setTimeout(() => {
        el.remove();
        closingTimeout = null;
        if (eggPending) {
          eggPending = false;
          constellation.start();
        }
      }, 900);
    }

    function celebrate() {
      // Easter egg: the ring does a victory whirl, then settles back. The
      // IEEE SB logo constellation is queued to fade in overhead once the
      // visitor closes the 9th-chapter panel — so they see the draw-in.
      gallery.update({ spinSpeed: EGG_SPIN }).catch(() => {});
      eggPending = true;
      const chip = document.createElement("div");
      chip.className = "chapter-whirl__egg";
      chip.textContent = "All 9 chapters explored — IEEE SB VJEC";
      root?.append(chip);
      window.setTimeout(() => {
        chip.classList.add("is-out");
        window.setTimeout(() => chip.remove(), 600);
      }, 5200);
      window.setTimeout(() => {
        gallery.update({ spinSpeed: BASE_SPIN }).catch(() => {});
      }, 2600);
    }

    const openChapter = (chapter: Chapter, origin?: { cx: number; cy: number; cw: number }) => {
      closeOverlay();
      openSlot = CHAPTERS.indexOf(chapter);
      overlay = document.createElement("div");
      overlay.className = "chapter-whirl__view";
      // Pass the clicked card's canvas-local centre to CSS as the fly origin
      // (in % of the host) so the card appears to fly out from the ring.
      if (origin) {
        setOriginVars(overlay, origin.cx, origin.cy, origin.cw);
      } else {
        overlay.style.setProperty("--origin-x", "50%");
        overlay.style.setProperty("--origin-y", "50%");
        overlay.style.setProperty("--origin-size", "120px");
        overlay.style.setProperty("--origin-px", "50vw");
        overlay.style.setProperty("--origin-py", "50vh");
      }
      // The structure: a flying card with two faces (front = logo image
      // matching the ring card, back = detail panel). The card flies in,
      // flips mid-flight, then the logo slides to its final right-side spot.
      overlay.innerHTML = `
        <button type="button" class="chapter-whirl__back">← Back to the cards</button>
        <div class="chapter-whirl__card3d">
          <div class="chapter-whirl__card-face chapter-whirl__card-front">
            <img alt="${chapter.name} logo" src="${chapter.logo}" />
          </div>
          <div class="chapter-whirl__card-face chapter-whirl__card-back"></div>
        </div>
        <figure class="chapter-whirl__logo">
          <img alt="${chapter.name} logo" src="${chapter.logo}" />
        </figure>`;
      // The detail panel goes into the back face.
      const backFace = overlay.querySelector<HTMLElement>(".chapter-whirl__card-back");
      backFace?.append(createChapterPanel(chapter));
      overlay
        .querySelector<HTMLButtonElement>(".chapter-whirl__back")
        ?.addEventListener("click", closeOverlay, signal);
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeOverlay();
      });
      host.append(overlay);
      // Two rAFs so the initial (pre-animation) state paints before the
      // open class kicks off the keyframe animation.
      requestAnimationFrame(() => requestAnimationFrame(() => overlay?.classList.add("is-open")));

      if (!opened.has(chapter.id)) {
        opened.add(chapter.id);
        if (opened.size === SLOT_COUNT) celebrate();
      }
    };

    // ---- Card hit-testing --------------------------------------------------
    // Cards are drawn far to near, so the last card in the state list is the
    // topmost one under the pointer. Returns the slot index and the card's
    // screen-space centre (canvas-local px) so the zoom animation can
    // originate from the card the visitor clicked.
    function cardAt(px: number, py: number): { slot: number; cx: number; cy: number; cw: number } | null {
      const state = gallery.getState();
      if (!canvas || !state.cards.length) return null;
      const distance = Math.max(state.width, state.height) * 1.3;
      for (let i = state.cards.length - 1; i >= 0; i--) {
        const card = state.cards[i];
        if (card.assembly < 0.06 && card.smear > 4) continue; // flying fast
        const { position, u, v, width, height } = card;
        const corners = [0, 1, 2, 3].map((corner) => {
          const su = (corner === 0 || corner === 3 ? -0.5 : 0.5) * width;
          const sv = (corner === 0 || corner === 1 ? 0.5 : -0.5) * height;
          const world = [
            position[0] + u[0] * su + v[0] * sv,
            position[1] + u[1] * su + v[1] * sv,
            position[2] + u[2] * su + v[2] * sv,
          ];
          const p = project(world, state.width, state.height, distance);
          return { x: p.x, y: p.y };
        });
        if (pointInQuad(px, py, corners)) {
          const cx = (corners[0].x + corners[1].x + corners[2].x + corners[3].x) / 4;
          const cy = (corners[0].y + corners[1].y + corners[2].y + corners[3].y) / 4;
          // On-screen edge length (top edge), so the flying card matches the
          // ring card's projected size exactly.
          const cw = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
          return { slot: card.index % SLOT_COUNT, cx, cy, cw };
        }
      }
      return null;
    }

    function pointInQuad(px: number, py: number, quad: { x: number; y: number }[]) {
      let inside = false;
      for (let i = 0, j = quad.length - 1; i < quad.length; j = i++) {
        const a = quad[i];
        const b = quad[j];
        if (
          a.y > py !== b.y > py &&
          px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x
        ) {
          inside = !inside;
        }
      }
      return inside;
    }

    host.addEventListener(
      "click",
      (event) => {
        const box = canvas?.getBoundingClientRect();
        if (!box || overlay) return;
        const px = event.clientX - box.left;
        const py = event.clientY - box.top;
        if (px < 0 || py < 0 || px > box.width || py > box.height) return;
        const hit = cardAt(px, py);
        if (hit) {
          event.preventDefault();
          openChapter(CHAPTERS[hit.slot], { cx: hit.cx, cy: hit.cy, cw: hit.cw });
        }
      },
      signal
    );

    host.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && overlay) {
          event.preventDefault();
          closeOverlay();
        }
      },
      signal
    );

    // ---- Pointer influence -------------------------------------------------
    // Desktop with a fine pointer only: the orbit drifts toward the cursor
    // and the hovered card lifts toward the viewer. Touch visitors keep the
    // calm idle spin (cards open on tap as before).
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let pointerRaf = 0;
      const onPointerMove = (event: PointerEvent) => {
        if (pointerRaf) return;
        pointerRaf = requestAnimationFrame(() => {
          pointerRaf = 0;
          const box = host.getBoundingClientRect();
          if (box.width && box.height) {
            gallery.setPointer(
              (event.clientX - box.left) / box.width,
              (event.clientY - box.top) / box.height
            );
          }
          // Lift the hovered card — unless a panel is open over the ring.
          const cbox = canvas?.getBoundingClientRect();
          if (cbox && !overlay) {
            const px = event.clientX - cbox.left;
            const py = event.clientY - cbox.top;
            const hit =
              px >= 0 && py >= 0 && px <= cbox.width && py <= cbox.height
                ? cardAt(px, py)
                : null;
            gallery.setLift(hit ? hit.slot : -1, hit ? 1 : 0);
          } else {
            gallery.setLift(-1, 0);
          }
        });
      };
      const onPointerLeave = () => {
        gallery.setLift(-1, 0);
        gallery.setPointer(0.5, 0.5);
      };
      host.addEventListener("pointermove", onPointerMove, { ...signal, passive: true });
      host.addEventListener("pointerleave", onPointerLeave, { ...signal, passive: true });
      host.addEventListener("pointercancel", onPointerLeave, { ...signal, passive: true });
    }

    return () => {
      controls.abort();
      if (closingTimeout) clearTimeout(closingTimeout);
      overlay?.remove();
      overlay = null;
      constellation.stop();
      eggCanvas.remove();
      gallery.destroy();
    };
  }, []);

  return (
    <section className="relative flex min-h-0 flex-1 flex-col px-0 pb-0 sm:px-0">
      {/* The region scrolls internally to gather the ring; its height is set
          by .chapter-whirl-host CSS (responsive, definite, not percentage). */}
      <div
        ref={hostRef}
        className="chapter-whirl-host w-full overflow-hidden"
      />
    </section>
  );
}
