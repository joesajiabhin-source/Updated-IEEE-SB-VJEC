/**
 * Run `run()` once the element approaches the viewport.
 *
 * The site's sections (team, events, achievements, chapters, contact) each
 * mount a self-contained animation module on load. Fetching and executing
 * all of them during the initial page load competes with the hero for
 * bandwidth and main-thread time — especially on phones. `whenNear`
 * gate-keeps the import behind an IntersectionObserver with a generous
 * rootMargin, so modules arrive just before the section scrolls into view
 * (invisible to the user) instead of all at once.
 */
export function whenNear(
  el: Element,
  run: () => void,
  rootMargin = "700px 0px",
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    run();
    return () => {};
  }
  let done = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!done && entries.some((entry) => entry.isIntersecting)) {
        done = true;
        observer.disconnect();
        run();
      }
    },
    { rootMargin },
  );
  observer.observe(el);
  return () => {
    done = true;
    observer.disconnect();
  };
}
