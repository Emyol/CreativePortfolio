import type Lenis from "lenis";
import { ScrollTrigger } from "./gsap";

// Set by SmoothScroll while smooth scrolling runs; null when it is off (phones, reduced motion,
// /tracklist, the editor), and every caller then falls back to native scrolling.
let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null): void {
  lenis = l;
}

export function getLenis(): Lenis | null {
  return lenis;
}

function focusTarget(el: HTMLElement) {
  // Tracks hand focus to their heading; anything else (e.g. #main, which contains
  // every track) takes focus itself.
  const heading = el.hasAttribute("data-track") ? el.querySelector<HTMLElement>("[data-track-heading]") : null;
  const target = heading ?? el;
  // tabindex -1 lets a heading or section take focus from script without joining the Tab order.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  // The jump itself is done by scrollToId (possibly to a hold's end, not the element), so
  // focusing must not scroll the page a second time.
  target.focus({ preventScroll: true });
}

/** One path for every in-page jump: tape keys, dock, shortcuts, skip link, deep links. */
export function scrollToId(id: string, { push = true, immediate = false } = {}): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  // Skip the push when the hash already matches, so repeated presses don't pile up Back entries.
  if (push && location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  // A track that holds is landed on at the end of its hold, so it arrives settled.
  const hold = ScrollTrigger.getById(`hold-${id}`);
  if (lenis) {
    // One Lenis instance outlives client-side navigation; re-measure so its scroll limit
    // matches the page we're on now, not the one we came from.
    lenis.resize();
    // Focus waits for the smooth scroll to finish, so it lands on the settled section.
    lenis.scrollTo(hold ? hold.end : el, { immediate, onComplete: () => focusTarget(el) });
  } else {
    // Native path: "auto" defers to the page's CSS scroll-behavior, and focus can move at once.
    if (hold) window.scrollTo({ top: hold.end, behavior: immediate ? "instant" : "auto" });
    else el.scrollIntoView({ block: "start", behavior: immediate ? "instant" : "auto" });
    focusTarget(el);
  }
  return true;
}
