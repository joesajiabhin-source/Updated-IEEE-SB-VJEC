"use client";

import { useEffect, useRef } from "react";
import chapters from "../../public/chapters/chapters.json";
import { whenNear } from "@/lib/when-near";

export function Chapters() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const section = host.current?.closest("section");
    const el = host.current;
    if (!section || !el) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const stop = whenNear(section, () => {
      const modulePath = "/chapters/orbit.js?v=15";
      const handsPath = "/chapters/hands.js?v=10";
      Promise.all([import(/* webpackIgnore: true */ modulePath), import(/* webpackIgnore: true */ handsPath)]).then(([{ mountChapters }, { mountChapterHands }]) => {
        if (!disposed) {
          const orbitCleanup = mountChapters(el, chapters);
          const handsCleanup = mountChapterHands(section);
          cleanup = () => { handsCleanup(); orbitCleanup(); };
        }
      });
    });
    return () => { disposed = true; stop(); cleanup?.(); };
  }, []);
  return (
    <section id="chapters" className="chapters-section" aria-labelledby="chapters-title">
      <div className="chapters-heading reveal">
        <h2 id="chapters-title">Academic Societies &amp; Chapters</h2>
        <p>Explore the diverse technical communities under our Student Branch.</p>
      </div>
      <div ref={host} className="chapter-orbit-host" />
    </section>
  );
}
