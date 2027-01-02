"use client";
import Lenis from "lenis";
import { useEffect } from "react";

/** Eased wheel scrolling and anchor jumps. Touch keeps its native momentum, and reduced motion turns it all off. */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.085,
      autoRaf: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.tagName === "DIALOG",
    });
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!a || a.target || a.hasAttribute("download") || a.pathname !== location.pathname || a.host !== location.host) return;
      const to = a.hash && document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!to) return;
      e.preventDefault();
      history.pushState(history.state, "", a.hash);
      lenis.scrollTo(to, {
        duration: 1.5,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        force: true,
        onComplete: () => {
          if (!to.hasAttribute("tabindex")) to.setAttribute("tabindex", "-1");
          to.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);
  return null;
}
