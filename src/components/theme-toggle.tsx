"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Side-mounted dark-mode toggle. The theme class on <html> is applied before
 * first paint by the inline boot script in the root layout (no flash); this
 * button flips it, persists the choice, and mirrors it into localStorage.
 *
 * The pressed state is derived from the live DOM class via
 * useSyncExternalStore (server snapshot: light). Deriving it this way keeps
 * the server HTML and the hydrated client in agreement even when the
 * visitor's stored theme is dark — reading the class during render would
 * disagree with the server markup and trip a hydration mismatch.
 */
export function ThemeToggle() {
  const subscribe = useCallback((onChange: () => void) => {
    const mo = new MutationObserver(onChange);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("vjec-theme", next ? "dark" : "light"); } catch {}
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      {/* Sun / moon — CSS-driven, no icon dependency */}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="theme-toggle-mask">
          <rect x="0" y="0" width="24" height="24" fill="#fff" />
          <circle className="theme-toggle-cut" cx="30" cy="6" r="9" fill="#000" />
        </mask>
        <circle className="theme-toggle-orb" cx="12" cy="12" r="5.5" mask="url(#theme-toggle-mask)" />
        <g className="theme-toggle-rays" strokeWidth={1.9} strokeLinecap="round">
          <path d="M12 2.5V4.4" /><path d="M12 19.6V21.5" /><path d="M2.5 12H4.4" /><path d="M19.6 12H21.5" />
          <path d="M4.9 4.9L6.3 6.3" /><path d="M17.7 17.7L19.1 19.1" /><path d="M4.9 19.1L6.3 17.7" /><path d="M17.7 6.3L19.1 4.9" />
        </g>
      </svg>
    </button>
  );
}
