"use client";

import { useEffect, useRef } from "react";
import achievements from "../../public/achievements/achievements.json";
import { whenNear } from "@/lib/when-near";

/**
 * Milestones grouped by the year the data itself carries — each board is one
 * year of the branch's journey (2026 · 2025 · 2024), so the accordion label
 * names a meaningful category instead of a generic "page 1/3". The desktop
 * corkboard keeps its five-card art per board; the accordion beneath lists
 * every milestone of that year.
 */
const groups = Object.entries(
  achievements.reduce<
    Record<string, typeof achievements>
  >((acc, item) => {
    const bucket = String(item.year);
    (acc[bucket] ||= []).push(item);
    return acc;
  }, {}),
)
  .sort((a, b) => Number(b[0]) - Number(a[0]))
  .map(([year, items]) => ({ year, items }));

export function Achievements() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const stop = whenNear(el, () => {
      const path = "/achievements/board.js?v=11";
      const handsPath = "/achievements/hands.js?v=10";
      Promise.all([import(/* webpackIgnore: true */ path), import(/* webpackIgnore: true */ handsPath)]).then(([{ mountAchievementBoards }, { mountAchievementHands }]) => {
        if (!disposed) {
          const cleanBoards = mountAchievementBoards(el, groups);
          const stage = el.querySelector(".achievement-sticky");
          const cleanHands = stage ? mountAchievementHands(stage) : () => {};
          cleanup = () => { cleanHands(); cleanBoards(); };
        }
      });
    });
    return () => { disposed = true; stop(); cleanup?.(); };
  }, []);
  return <section id="achievements" className="achievements-section" ref={section} aria-labelledby="achievements-title">
    <div className="achievement-sticky">
    <div className="achievements-intro reveal"><p>IEEE SB VJEC / OUR JOURNEY</p><h2 id="achievements-title">Milestones <span>&amp; achievements.</span></h2><p>Celebrating the people, ideas and moments that move our community forward.</p></div>
    <div className="achievement-pages">
    {groups.map((group, page) => <div className="achievement-page" key={group.year} data-page={page}>
      <canvas className="achievement-board" width="1440" height="930" aria-hidden="true" />
      <details className="achievement-disclosure"><summary><span>{group.year}</span><span aria-hidden="true" className="disclosure-sep">&middot;</span><strong>{group.items.length === 1 ? "1 milestone" : `${group.items.length} milestones`}</strong></summary><div className="achievement-list">{group.items.map((item, index) => <details className="achievement-entry" key={`${group.year}-${index}`}><summary><span>{item.year}</span><strong>{item.title}</strong></summary><p>{item.description}</p>{item.image && <img src={item.image} alt={item.image_kind === "illustration" ? "Illustrative photograph" : "Hub Student Representative recognition"} loading="lazy" decoding="async" />}{item.image_source && <p className="achievement-image-credit">Illustrative photo by <a href={item.image_source} target="_blank" rel="noreferrer">{item.image_credit} on Unsplash</a></p>}</details>)}</div></details>
    </div>)}
    </div>
    </div>
  </section>;
}
