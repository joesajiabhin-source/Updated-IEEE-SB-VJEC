"use client";

import { useEffect, useRef } from "react";
import achievements from "../../public/achievements/achievements.json";

export function Achievements() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const path = "/achievements/board.js?v=8";
    const handsPath = "/achievements/hands.js?v=8";
    Promise.all([import(/* webpackIgnore: true */ path), import(/* webpackIgnore: true */ handsPath)]).then(([{ mountAchievementBoards }, { mountAchievementHands }]) => {
      if (!disposed && section.current) {
        const cleanBoards = mountAchievementBoards(section.current, achievements);
        const stage = section.current.querySelector(".achievement-sticky");
        const cleanHands = stage ? mountAchievementHands(stage) : () => {};
        cleanup = () => { cleanHands(); cleanBoards(); };
      }
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <section id="achievements" className="achievements-section" ref={section} aria-labelledby="achievements-title">
    <div className="achievement-sticky">
    <div className="achievements-intro"><p>IEEE SB VJEC / OUR JOURNEY</p><h2 id="achievements-title">Milestones <span>&amp; achievements.</span></h2><p>Celebrating the people, ideas and moments that move our community forward.</p></div>
    <div className="achievement-pages">
    {[0, 1, 2].map(page => <div className="achievement-page" key={page} data-page={page}>
      <canvas className="achievement-board" width="1440" height="930" aria-hidden="true" />
      <details className="achievement-disclosure"><summary>View achievements <span>{page + 1} / 3</span></summary><div className="achievement-list">{achievements.slice(page * 5, page * 5 + 5).map((item, index) => <details className="achievement-entry" key={`${page}-${index}`}><summary><span>{item.year}</span><strong>{item.title}</strong></summary><p>{item.description}</p>{item.image && <img src={item.image} alt={item.image_kind === "illustration" ? "Illustrative photograph" : "Hub Student Representative recognition"} loading="lazy" />}{item.image_source && <p className="achievement-image-credit">Illustrative photo by <a href={item.image_source} target="_blank" rel="noreferrer">{item.image_credit} on Unsplash</a></p>}</details>)}</div></details>
    </div>)}
    </div>
    </div>
  </section>;
}
