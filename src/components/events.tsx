"use client";
import { useEffect, useRef } from "react";
import events from "../../public/events/events.json";
import recent from "../../public/events/recent.json";

export function Events() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const path = "/events/roadmap.js?v=7";
    const teamPath = "/team/team.js?v=7";
    Promise.all([import(/* webpackIgnore: true */ path), import(/* webpackIgnore: true */ teamPath)]).then(([{ mountEvents }, { mountTeam }]) => {
      if (!cancelled && section.current) {
        const cleanRoad = mountEvents(section.current, recent);
        const archive = section.current.querySelector(".events-archive");
        const cleanPaths = archive ? mountTeam(archive) : () => {};
        cleanup = () => { cleanPaths(); cleanRoad(); };
      }
    });
    return () => { cancelled = true; cleanup?.(); };
  }, []);
  return <section id="events" className="events-section" ref={section} aria-labelledby="events-title">
    <div className="events-road-track"><div className="events-road-sticky">
      <svg className="events-curves" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true"><path d="M150 -70 C170 35 90 60 55 135 C20 210 115 230 120 165 C125 112 52 125 50 185 C47 224 15 229 -40 215"/><path d="M1040 -50 C1000 35 1120 50 1100 140 C1080 225 1003 215 1002 160 C1000 108 1070 120 1075 185 C1080 245 1110 264 1150 245 C1190 225 1215 240 1240 260"/><path d="M-60 565 C40 510 40 555 65 665 C75 715 50 770 15 850"/><path d="M1000 850 C1030 750 1055 680 1110 705 C1155 725 1190 690 1260 700"/></svg>
      <div className="events-heading"><p>IEEE SB VJEC / OUR COMMUNITY</p><h2 id="events-title">Events <span>&amp; experiences.</span></h2><p>Discover the moments that bring our community together.</p><span className="events-recent-tag">Recent events</span></div>
      <div className="events-road-art" />
    </div></div>
    <div className="events-archive"><p className="events-kicker">IEEE SB VJEC / EVENT ARCHIVE</p><h2>More moments, <span>more possibilities.</span></h2><p>Explore workshops, talks, competitions and gatherings from our community.</p><div className="events-grid">{events.map(event => <article className="events-card" key={event.title}>{event.image && <img src={'/events/'+event.image} alt="" loading="lazy" />}<div><span>{event.date.join(' ') || 'IEEE SB VJEC'}</span><h3>{event.title}</h3><p>{event.description}</p></div></article>)}</div></div>
  </section>;
}
