"use client";

import { useEffect, useRef } from "react";
import members from "../../public/team/team.json";
import { whenNear } from "@/lib/when-near";

export function Team() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const stop = whenNear(el, () => {
      const path = "/team/team.js?v=10";
      import(/* webpackIgnore: true */ path).then(({ mountTeam }) => {
        if (!disposed) cleanup = mountTeam(el);
      });
    });
    return () => { disposed = true; stop(); cleanup?.(); };
  }, []);
  return (
    <section id="team" className="team-section" ref={section} aria-labelledby="team-title">
      <div className="team-intro reveal"><p className="team-kicker">IEEE SB VJEC / THE PEOPLE</p><h2 id="team-title">Meet the people<br /><span>behind the ideas.</span></h2><p>Our executive committee and subcommittee bring our student community to life.</p></div>
      {["Executive committee", "Subcommittee"].map(group => (
        <div className="team-group" key={group}>
          <div className="team-group-heading"><h3>{group}</h3><span>{String(members.filter(member => member.group === group).length).padStart(2, "0")} members</span></div>
          <div className="team-portrait-grid">
            {[0, 1, 2, 3].map(column => <div className="team-column" key={column}>
            {members.filter(member => member.group === group).map((member, index) => ({ member, index })).filter(item => item.index % 4 === column).map(({member, index}) => (
              <article className="team-portrait" key={member.name} style={{order:index}}>
                {member.image ? <img src={member.image} alt={member.name} loading="lazy" decoding="async" /> : <div className="team-photo-placeholder" aria-hidden="true">{member.name.slice(0, 1)}</div>}
                <div className="team-label"><h4>{member.name}</h4><p>{member.role}</p></div>
                {member.profile && <a className="team-profile-link" href={member.profile} aria-label={`View ${member.name}’s coordinator profile`} />}
              </article>
            ))}</div>)}
          </div>
        </div>
      ))}
    </section>
  );
}
