"use client";

import { useEffect, useRef } from "react";

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // Fluid ink reveals the animated artwork scenes: pointer movement injects dye into a
    // GPU fluid simulation that carves a liquid window through the letterforms.
    const modulePath = "/hero/fluid-reveal.js?v=13";
    const entrancePath = "/hero/entrance.js?v=7";
    Promise.all([import(/* webpackIgnore: true */ modulePath), import(/* webpackIgnore: true */ entrancePath)]).then(([{ mountHero }, { mountEntrance }]) => {
      if (!cancelled && canvas.current) dispose = mountHero(canvas.current, mountEntrance);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section id="home" className="reference-hero" aria-labelledby="hero-title">
      <div className="hero-poster">
        <p className="branch-caption">IEEE Student Branch<br/>at Vimal Jyothi Engineering College.<span/></p>
        <h1 id="hero-title" className="hero-title"><img src="/hero/vjec-logo.webp" alt="IEEE"/><span className="title-divider"/><span>IEEE SB</span><span className="sr-only"> VJEC</span></h1>
        <canvas ref={canvas} className="hover-reveal-canvas" tabIndex={0} role="img" aria-label="VJEC. Move your pointer across the letters to trail liquid ink that reveals animated scenes through the wordmark. Press Enter and use arrow keys to sweep; Escape closes." />
        <aside className="reference-stats" aria-label="Student branch in numbers">
          {[['338', 'Members'], ['9', 'Societies'], ['50', 'Events']].map(([number,label]) => <div className="reference-stat" key={label}><strong>{number}<span>+</span></strong><p>{label}</p></div>)}
        </aside>
        <div className="hero-motto"><span/>Technology <b>/</b> Innovation <b>/</b> Community</div>
        <img className="campus-sketch" src="/art/campus.webp" alt="Blue architectural illustration of Vimal Jyothi Engineering College"/>
      </div>
    </section>
  );
}
