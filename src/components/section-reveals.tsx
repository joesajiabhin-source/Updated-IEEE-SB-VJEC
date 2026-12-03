"use client";

import { useEffect } from "react";

/**
 * The shared section-reveal rhythm (see the `.reveal` rules in globals.css).
 *
 * One observer watches every `.reveal` element on the page — including the ones the
 * lazily-mounted section modules inject later (contact, team paths) — and adds
 * `.is-in` the first time the block scrolls into view. Content that appears before
 * hydration or before the observer exists simply stays visible: the initial CSS
 * state is applied only once this component has booted (it adds the `js-reveals`
 * class to <html>, and the hidden state is gated on it), so there is never a flash
 * of hidden content on slow connections or with JavaScript disabled.
 */
export function SectionReveals() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  entry.target.classList.add("is-in");
                  io?.unobserve(entry.target);
                }
              }
            },
            { threshold: 0.05, rootMargin: "0px 0px -5% 0px" },
          );

    const scan = () => {
      document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          // Same fold rule for late-mounted sections: below the fold hides
          // until scrolled to; on-screen content appears without blinking.
          if (el.getBoundingClientRect().top > window.innerHeight - 8) el.classList.add("reveal-below");
          else el.classList.add("is-in");
          io?.observe(el);
        }
      });
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Reduced motion: reveal everything immediately, no observer needed.
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
      return;
    }

    // Scroll-flash fix: the hidden pre-reveal state used to land on EVERY
    // .reveal the moment this component booted — including blocks the reader
    // was already looking at, which blinked visible→hidden→visible when
    // scrolling right after load. The hidden state is now gated to blocks
    // safely below the fold; anything already on screen never hides.
    document.documentElement.classList.add("js-reveals");
    document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top > window.innerHeight - 8) el.classList.add("reveal-below");
      else el.classList.add("is-in");
    });
    scan();

    let queued = false;
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    };
    const mo = new MutationObserver(queue);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
      document.documentElement.classList.remove("js-reveals");
    };
  }, []);

  return null;
}
