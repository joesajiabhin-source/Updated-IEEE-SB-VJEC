"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function Navbar() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{
    setMinimized?: (v: boolean) => void;
    getMinimized?: () => boolean;
    toggle?: () => void;
  }>({});
  /* Shared by navigation and the scroll-state watcher: while a programmatic
     navigation is gliding the page, the direction watcher must not read that
     motion as a flick and unfurl or fold the island mid-flight — the island
     churning open/closed while the page travelled was half of the "winds
     before it goes" feel. `programmaticUntil` is a timestamp until which the
     watcher holds its trend decisions. */
  const nav = useRef({ programmaticUntil: 0 });
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    /* The glide in one sentence: animate the page toward the section with our
       own easing, and re-measure the destination whenever anything reshapes
       the page mid-flight, so the motion converges on the section's true
       resting place instead of overshooting it and winding back. (The browser's
       own smooth scroll cannot retarget: the target is frozen at click time,
       but lazy section modules mount and images settle as the page travels,
       moving the destination — the old code glided past the section, then
       corrected upward, which read as "winds upward then goes to the page",
       and its 900ms retry loop made the page stall and lurch repeatedly.) */
    let stopGlide: (() => void) | undefined;
    const glideTo = (section: HTMLElement) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const measure = () => {
        const y = section.getBoundingClientRect().top + window.scrollY - margin;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        return Math.max(0, Math.min(y, max));
      };
      stopGlide?.(); // a new destination mid-flight replaces the older glide
      /* The stylesheet keeps `scroll-behavior: smooth` for hash jumps, but a
         glide drives the page itself frame by frame — every `scrollTo` must
         land immediately, not spawn the browser's own smooth animation (the
         page would trail the commands and fight itself). The inline override
         makes every scroll during the glide instant, and is restored on exit. */
      const html = document.documentElement;
      const prevBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      const restoreBehavior = () => { html.style.scrollBehavior = prevBehavior; };
      if (reduced) {
        window.scrollTo(0, measure());
        restoreBehavior();
        nav.current.programmaticUntil = performance.now() + 350;
        return;
      }
      let raf = 0, finished = false, aborted = false;
      const startY = window.scrollY;
      let target = measure();
      const dist = Math.abs(target - startY);
      if (dist < 8) { window.scrollTo(0, target); restoreBehavior(); return; }
      let duration = Math.max(240, Math.min(650, 150 + dist * 0.18));
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      let dirty = false;
      const mark = () => { dirty = true; };
      const mo = new MutationObserver(mark);
      mo.observe(document.body, { childList: true, subtree: true });
      const ro = new ResizeObserver(mark);
      ro.observe(document.body);
      const abort = () => { aborted = true; finished = true; cleanup(); };
      const cleanup = () => {
        window.removeEventListener("touchstart", abort, true);
        window.removeEventListener("wheel", abort, true);
        window.removeEventListener("keydown", abort, true);
        mo.disconnect(); ro.disconnect();
        if (raf) cancelAnimationFrame(raf);
        restoreBehavior();
        stopGlide = undefined;
      };
      const done = () => {
        if (finished) return;
        finished = true;
        /* Land exactly (the behavior override is still active), then tidy up.
           A late check continues with one short glide if content settling after
           the landing (late mounts, images) drifted the heading. */
        target = measure();
        if (Math.abs(target - window.scrollY) > 6) window.scrollTo(0, target);
        cleanup();
        nav.current.programmaticUntil = Math.max(nav.current.programmaticUntil, performance.now() + 320);
        window.setTimeout(() => {
          if (cancelled || aborted) return;
          const late = measure();
          if (Math.abs(late - window.scrollY) > 6) glideTo(section);
        }, 480);
      };
      const step = (now: number) => {
        if (finished) return;
        const dt = lastStep ? Math.min(48, now - lastStep) : 16;
        lastStep = now;
        if (dirty) {
          const fresh = measure();
          /* Blend toward a fresh measurement instead of snapping: mid-flight
             measurements can catch the layout mid-mutation (a module mounting,
             a reveal in flight), and a one-frame retarget would visibly twitch
             the page. Keep tracking while the destination still differs. */
          target += (fresh - target) * 0.45;
          dirty = Math.abs(fresh - target) > 12;
        }
        t = Math.min(1, t + dt / duration);
        window.scrollTo(0, startY + (target - startY) * ease(t));
        if (t < 1) { raf = requestAnimationFrame(step); return; }
        /* The timeline is complete but the destination may still be drifting
         (late mounts, images settling): ease out the remainder — up to three
         short extensions — instead of snapping to a moving target. */
        const fresh = measure();
        if (Math.abs(fresh - target) > 8 && extend++ < 3) {
          duration += 180; t = 0.86; dirty = true;
          nav.current.programmaticUntil = performance.now() + 400;
          raf = requestAnimationFrame(step);
          return;
        }
        done();
      };
      let t = 0, lastStep = 0, extend = 0;
      window.addEventListener("touchstart", abort, { passive: true, capture: true });
      window.addEventListener("wheel", abort, { passive: true, capture: true });
      window.addEventListener("keydown", abort, true);
      stopGlide = abort;
      nav.current.programmaticUntil = performance.now() + duration + 400;
      raf = requestAnimationFrame(step);
    };
    /* Every label — About included — is a section of the single continuous home
       page. Scroll when the section is present, otherwise navigate to it
       (/#section) and let the browser jump. */
    const onNavigate = (label: string) => {
      const id = label.toLowerCase();
      const section = document.getElementById(id);
      if (section) {
        if (label === "Home") {
          nav.current.programmaticUntil = performance.now() + 400;
          section.scrollIntoView({ behavior: "instant" });
          return;
        }
        glideTo(section);
      } else {
        router.push(label === "Home" ? "/" : `/#${id}`);
      }
    };
    const modulePath = "/hero/glass-navigation.js?v=18";
    import(/* webpackIgnore: true */ modulePath).then(({ mountLiquidNavigation }) => {
      if (cancelled || !host.current) return;
      dispose = mountLiquidNavigation(host.current, onNavigate, api.current);
    });
    return () => { cancelled = true; stopGlide?.(); dispose?.(); };
  }, [router]);

  useEffect(() => {
    const header = host.current?.closest("header");
    if (!header) return;
    let frame = 0;
    let lastY = window.scrollY;
    /* Scroll-direction trend with hysteresis: tiny up/down wobbles and iOS
       rubber-banding never accumulate enough to flip the island, so the rail
       never flickers or re-expands from minor movements. */
    let trend = 0;
    let lastToggle = 0;
    const reasons = new Set<string>();
    const compact = () => document.documentElement.classList.contains("nav-compact");
    const hidden = () => reasons.size > 0;
    const apply = () => {
      const on = hidden() && compact();
      header.classList.toggle("nav-scroll-hidden", on);
      if (on) api.current.setMinimized?.(true); // it returns as a capsule
    };
    const minimize = (v: boolean) => api.current.setMinimized?.(v);
    /* The island must never park over a section heading — minimized it reaches
       ~72px down, and if a heading still passes beneath it the whole island
       tucks away until the coast is clear. This used to re-query and
       re-measure every heading on every scroll frame (a forced layout per
       heading, per frame — a large slice of the scroll cost). Instead a band
       IntersectionObserver watches the strip the island occupies: whenever any
       heading crosses into it the observer fires once, so the scroll handler
       below only ever does arithmetic. It also keeps working for headings
       inside sticky or shifted containers, which cached offsets cannot. */
    const overlapping = new Set<Element>();
    const syncOverlap = () => {
      if (overlapping.size > 0) {
        if (api.current.getMinimized?.()) { reasons.add("overlap"); apply(); }
        else minimize(true); // fold first; the reason lands once folded
      } else if (reasons.has("overlap")) { reasons.delete("overlap"); apply(); }
    };
    const headingSelector = "#about-title, #vision-title, #mission-title, #chapters-title, #team-title, #achievements-title, #events-title, #contact-title";
    let band: IntersectionObserver | null = null;
    let bandFrame = 0;
    const rebuildBand = () => {
      bandFrame = 0;
      band?.disconnect();
      overlapping.clear();
      const navBottom = header.getBoundingClientRect().bottom + 10;
      /* Root shrunk to the strip between 20px below the viewport top and the
         island's lower edge: intersection ⇔ the heading is under the island. */
      band = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) overlapping.add(e.target);
          else overlapping.delete(e.target);
        }
        syncOverlap();
      }, { rootMargin: `-20px 0px -${Math.max(0, window.innerHeight - navBottom)}px 0px` });
      document.querySelectorAll(headingSelector).forEach((h) => band!.observe(h));
    };
    const scheduleBand = () => { if (!bandFrame) bandFrame = requestAnimationFrame(rebuildBand); };
    /* The band's geometry follows the header box (viewport height, compact vs
       desktop rail height) — a ResizeObserver on the header itself catches
       both without polling. */
    const headerObserver = new ResizeObserver(scheduleBand);
    headerObserver.observe(header);
    window.addEventListener("resize", scheduleBand, { passive: true });
    scheduleBand();
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - lastY;
        lastY = y;
        if (!compact()) { reasons.clear(); header.classList.remove("nav-scroll-hidden"); trend = 0; return; }
        if (Math.abs(delta) >= 1.5) trend += delta;
        trend *= 0.94;
        if (overlapping.size > 0) {
          // A heading is passing under the island: folded, tucked, or folding
          // right now — the reason is re-asserted so it can never be missed.
          if (api.current.getMinimized?.() && !reasons.has("overlap")) { reasons.add("overlap"); apply(); }
          trend = 0;
          return;
        }
        if (reasons.has("overlap")) { reasons.delete("overlap"); apply(); }
        // Hidden for a modal or the keyboard: the sheet or the OS owns the screen.
        if (hidden()) { trend = 0; return; }
        // Reading at the very top: the full rail is the resting state.
        if (y < 120) { minimize(false); trend = 0; return; }
        /* Programmatic navigation in flight: hold the current state so the
           island never churns open/closed while the page glides to a section. */
        if (performance.now() < nav.current.programmaticUntil) { trend = 0; return; }
        const now = performance.now();
        if (now - lastToggle < 350) return;
        if (trend > 24) { minimize(true); lastToggle = now; trend = 0; }
        else if (trend < -24) { minimize(false); lastToggle = now; trend = 0; }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    /* Modals (society / event / achievement dialogs) lock the body with these
       classes — hide the island while any is open so it never floats over the
       sheet, and return it collapsed afterwards. */
    const modalClasses = ["chapter-modal-open", "event-detail-open", "achievement-detail-open"];
    const modalOpen = () => modalClasses.some((c) => document.body.classList.contains(c));
    const onBodyClass = () => {
      if (modalOpen()) reasons.add("modal"); else reasons.delete("modal");
      apply();
    };
    onBodyClass();
    const bodyObserver = new MutationObserver(onBodyClass);
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    /* Mobile keyboards: a focused field (Android resizes the layout) or a
       visualViewport gap (iOS Safari) hides the island until the field blurs. */
    const editing = () => {
      const el = document.activeElement;
      return el instanceof HTMLElement && (
        el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable
      );
    };
    const onKeyboard = () => {
      if (editing()) reasons.add("keyboard");
      else if (!(window.visualViewport && window.innerHeight - window.visualViewport.height > 120)) reasons.delete("keyboard");
      apply();
    };
    document.addEventListener("focusin", onKeyboard);
    document.addEventListener("focusout", onKeyboard);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", onKeyboard);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(bandFrame);
      band?.disconnect();
      headerObserver.disconnect();
      window.removeEventListener("resize", scheduleBand);
      bodyObserver.disconnect();
      document.removeEventListener("focusin", onKeyboard);
      document.removeEventListener("focusout", onKeyboard);
      vv?.removeEventListener("resize", onKeyboard);
    };
  }, []);

  return (
    <header className="liquid-nav-header">
      <nav aria-label="Primary">
        <div ref={host} className="liquid-nav-host">
          <div className="liquid-nav-loading" aria-label="Loading navigation">
            Home <span>About</span><span>Chapters</span><span>Team</span><span>Achievements</span><span>Events</span><span>Contact</span>
          </div>
        </div>
      </nav>
    </header>
  );
}
