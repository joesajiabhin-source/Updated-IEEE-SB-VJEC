"use client";

import { useEffect, useRef } from "react";

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // Glass lens reveals the supplied illustrations with continuous colour dissolves.
    const modulePath = "/hero/hover-reveal.js?v=artworks-2";
    const entrancePath = "/hero/entrance.js?v=4";
    Promise.all([import(/* webpackIgnore: true */ modulePath), import(/* webpackIgnore: true */ entrancePath)]).then(([{ mountHero }, { mountEntrance }]) => {
      if (!cancelled && canvas.current) dispose = mountHero(canvas.current, mountEntrance);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section id="home" className="reference-hero" aria-labelledby="hero-title">
      <div className="hero-poster">
        <p className="branch-caption">IEEE Student Branch<br/>at Vimal Jyothi Engineering College.<span/></p>
        <h1 id="hero-title" className="hero-title"><img src="/hero/vjec-logo.png" alt="IEEE"/><span className="title-divider"/><span>IEEE SB</span><span className="sr-only"> VJEC</span></h1>
        <canvas ref={canvas} className="hover-reveal-canvas" tabIndex={0} role="img" aria-label="VJEC. Hover or touch the letters to reveal illustrations blending through a glass lens. Press Enter and use arrow keys to explore; Escape closes the lens." />
        <aside className="reference-stats" aria-label="Student branch in numbers">
          {[['338', 'Members'], ['9', 'Societies'], ['50', 'Events']].map(([number,label]) => <div className="reference-stat" key={label}><strong>{number}<span>+</span></strong><p>{label}</p></div>)}
        </aside>
        <div className="hero-motto"><span/>Technology <b>/</b> Innovation <b>/</b> Community</div>
        <img className="campus-sketch" src="/art/campus.png" alt="Blue architectural illustration of Vimal Jyothi Engineering College"/>
      </div>
    </section>
  );
}
