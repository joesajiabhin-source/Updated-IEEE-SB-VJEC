"use client";

import { useEffect, useRef, useState } from "react";
import events from "../../public/events/events.json";
import recent from "../../public/events/recent.json";
import { whenNear } from "@/lib/when-near";

type Focus = "a" | "b" | null;

/** Phone-sized archive: the first batch shown, the rest behind one tap. */
const MOBILE_BATCH = 6;

export function Events() {
  const section = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<Focus>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [openCards, setOpenCards] = useState<Set<string>>(new Set());
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const stop = whenNear(el, () => {
      const path = "/events/roadmap.js?v=14";
      const teamPath = "/team/team.js?v=10";
      Promise.all([import(/* webpackIgnore: true */ path), import(/* webpackIgnore: true */ teamPath)]).then(([{ mountEvents }, { mountTeam }]) => {
        if (!cancelled) {
          const cleanRoad = mountEvents(el, recent, events);
          const archive = el.querySelector(".events-archive");
          const cleanPaths = archive ? mountTeam(archive) : () => {};
          cleanup = () => { cleanPaths(); cleanRoad(); };
        }
      });
    });
    return () => { cancelled = true; stop(); cleanup?.(); };
  }, []);

  // Selecting a card expands its column while the neighbour shrinks; selecting
  // the same card again releases the layout. A desktop pointer concept — on
  // phones the tap opens the event's detail sheet instead (bound in roadmap.js).
  const pick = (col: Exclude<Focus, null>, title: string) => {
    if (typeof window !== "undefined" && window.matchMedia("(max-width:700px)").matches) return;
    if (focus === col && selected === title) { setFocus(null); setSelected(null); }
    else { setFocus(col); setSelected(title); }
  };

  const toggleDetail = (title: string) => {
    setOpenCards((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title); else next.add(title);
      return next;
    });
  };

  const columns: Array<"a" | "b"> = ["a", "b"];
  return <section id="events" className="events-section" ref={section} aria-labelledby="events-title">
    <div className="events-road-track"><div className="events-road-sticky">
      <svg className="events-curves" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true"><path d="M150 -70 C170 35 90 60 55 135 C20 210 115 230 120 165 C125 112 52 125 50 185 C47 224 15 229 -40 215"/><path d="M1040 -50 C1000 35 1120 50 1100 140 C1080 225 1003 215 1002 160 C1000 108 1070 120 1075 185 C1080 245 1110 264 1150 245 C1190 225 1215 240 1240 260"/><path d="M-60 565 C40 510 40 555 65 665 C75 715 50 770 15 850"/><path d="M1000 850 C1030 750 1055 680 1110 705 C1155 725 1190 690 1260 700"/></svg>
      <div className="events-heading reveal"><p>IEEE SB VJEC / OUR COMMUNITY</p><h2 id="events-title">Events <span>&amp; experiences.</span></h2><p>Discover the moments that bring our community together.</p><span className="events-recent-tag">Recent events</span></div>
      <div className="events-road-art" />
    </div></div>
    <div className="events-archive"><p className="events-kicker reveal">IEEE SB VJEC / EVENT ARCHIVE</p><h2 className="reveal">More moments, <span>more possibilities.</span></h2><p className="reveal">Explore workshops, talks, competitions and gatherings from our community.</p>
      <div className="events-grid" data-focus={focus ?? ""} data-expanded={expanded ? "true" : "false"}>
        {columns.map(id => <div className={`events-col${id === "a" ? " events-col-a" : " events-col-b"}`} key={id}>
          {events.filter((_, index) => index % 2 === (id === "a" ? 0 : 1)).map(event => {
            const index = events.findIndex(e => e.title === event.title);
            return (
              <article className={`events-card${index >= MOBILE_BATCH ? " events-card-extra" : ""}`} key={event.title} data-selected={selected === event.title ? "true" : "false"} style={{ order: index }} onClick={() => pick(id, event.title)}>
                {event.image && <img src={'/events/' + event.image} alt="" loading="lazy" decoding="async" />}
                <div><span>{event.date.join(' ') || 'IEEE SB VJEC'}</span><h3>{event.title}</h3><p data-open={openCards.has(event.title) ? "true" : "false"}>{event.description}</p></div>
                {event.description.length > 150 && <button type="button" className="events-more" data-open={openCards.has(event.title) ? "true" : "false"} onClick={(e) => { e.stopPropagation(); toggleDetail(event.title); }}>{openCards.has(event.title) ? "Show less" : "Read more"}</button>}
              </article>
            );
          })}
        </div>)}
      </div>
      {!expanded && events.length > MOBILE_BATCH && <button type="button" className="events-load-more" onClick={() => setExpanded(true)}>Load {events.length - MOBILE_BATCH} more events</button>}
    </div>
  </section>;
}
