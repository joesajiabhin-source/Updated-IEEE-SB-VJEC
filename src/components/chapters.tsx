"use client";

import { useEffect, useRef } from "react";
import chapters from "../../public/chapters/chapters.json";

export function Chapters() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const modulePath = "/chapters/orbit.js?v=11";
    const handsPath = "/chapters/hands.js?v=7";
    Promise.all([import(/* webpackIgnore: true */ modulePath), import(/* webpackIgnore: true */ handsPath)]).then(([{ mountChapters }, { mountChapterHands }]) => {
      if (!disposed && host.current) {
        const orbitCleanup = mountChapters(host.current, chapters);
        const handsCleanup = mountChapterHands(host.current.closest("section"));
        cleanup = () => { handsCleanup(); orbitCleanup(); };
      }
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return (
    <section id="chapters" className="chapters-section" aria-labelledby="chapters-title">
      <div className="chapters-heading">
        <h2 id="chapters-title">Academic Societies &amp; Chapters</h2>
        <p>Explore the diverse technical communities under our Student Branch.</p>
      </div>
      <div ref={host} className="chapter-orbit-host" />
    </section>
  );
}
