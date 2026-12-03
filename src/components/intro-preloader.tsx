"use client";

import { useEffect, useState } from "react";

/**
 * Intro preloader — a short VJEC-identity curtain while the hero's fluid
 * canvas and entrance settle. The official IEEE SB VJEC emblem settles in
 * first, then the wordmark strokes draw themselves (the same letterforms
 * the hero renders), the caption fades up and the bar fills. Pure CSS
 * drives the exit timing, so even a no-JS visit never gets stuck behind it;
 * JS only removes the node after the fade.
 */
export function IntroPreloader() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const remove = () => setGone(true);
    const timer = setTimeout(remove, 3150); // CSS exit finishes by ~3.05s
    return () => { clearTimeout(timer); };
  }, []);

  if (gone) return null;

  const letters = [
    // V
    "M80 160 Q75 160 76 169 L160 395 Q163 403 171 403 H224 Q231 403 234 395 L330 170 Q334 160 322 160 H264 Q256 160 251 170 L210 279 L161 171 Q156 160 148 160Z",
    // J
    "M360 172 Q360 161 371 161 H433 Q443 161 443 171 V335 Q443 411 372 411 Q276 411 274 347 Q274 310 299 306 Q314 305 337 324 Q360 330 360 302Z",
    // E (metrics-corrected to match the V's cap line and baseline)
    "M461 166.7 Q461 160 470 160 H638 Q645 160 645 167.7 V214.5 H535 V257.6 H636 V316.9 H535 V353.3 H640 Q645 353.3 645 359.9 V396.3 Q645 403 638 403 H469 Q461 403 461 395.3Z",
    // C (metrics-corrected: cap/baseline aligned to V/E with a 5px optical
    // overshoot, and the bottom terminal cut on the same diagonal as the top)
    "M897 219 L827 250 Q813 216 790 216 Q741 216 741 276 Q741 337 790 337 Q815 337 831 311 L897 339 Q858 408 790 408 Q657 408 657 276 Q657 155 790 155 Q861 155 897 219Z",
  ];

  return (
    <div className="intro-preloader" aria-hidden="true">
      {/* The official branch emblem: the blue "i", the curved e's and the
          vertical VJEC — the same mark the About emblem renders as liquid. */}
      <img className="intro-emblem" src="/ieee-sb-vjec-logo.webp" alt="" />
      <svg className="intro-mark" viewBox="30 120 930 310" role="img">
        {letters.map((d, i) => (
          <path key={i} className="intro-letter" d={d} pathLength={1} style={{ animationDelay: `${0.62 + 0.08 * i}s` }} />
        ))}
      </svg>
      <p className="intro-caption">IEEE Student Branch<span />VJEC</p>
      <span className="intro-bar" />
    </div>
  );
}
