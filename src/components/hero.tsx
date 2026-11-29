"use client";

import { useEffect, useRef } from "react";

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // Local module: flat VJEC lettering + the noth.in-style fluid mask reveal
    // (black window, cycling materials) — see public/hero/animation.js.
    const modulePath = "/hero/animation.js?v=nothin-mask-6";
    import(/* webpackIgnore: true */ modulePath).then(({ mountHero }) => {
      if (!cancelled && canvas.current) dispose = mountHero(canvas.current);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section id="home" className="reference-hero" aria-labelledby="hero-title">
      <div className="hero-poster">
        <p className="branch-caption">IEEE Student Branch<br/>at Vimal Jyothi Engineering College.<span/></p>
        <h1 id="hero-title" className="hero-title"><img src="/hero/vjec-logo.png" alt="IEEE"/><span className="hero-title-text"><span className="title-divider"/><span>IEEE SB</span><span className="sr-only"> VJEC</span></span></h1>
        <canvas ref={canvas} className="hero-canvas" tabIndex={0} role="img" aria-label="VJEC. Move your pointer across the hero to sweep a fluid window over the letters, revealing them in liquid chrome; it closes again within a second. Use arrow keys to sweep a letter and Escape to release." />
        <aside className="reference-stats" aria-label="Student branch in numbers">
          {[['338', 'Members'], ['9', 'Societies'], ['50', 'Events']].map(([number,label]) => <div className="reference-stat" key={label}><strong>{number}<span>+</span></strong><p>{label}</p></div>)}
        </aside>
        <div className="hero-motto"><span/>Technology <b>/</b> Innovation <b>/</b> Community</div>
      </div>
    </section>
  );
}
