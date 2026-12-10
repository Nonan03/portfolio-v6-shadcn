import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Each section below the hero arrives slowly as it scrolls into view: its [data-reveal] pieces
 * come in one after another, top to bottom: heading first, then text, then the smaller items.
 * - The pieces start hidden only once this script runs, so a failed script never hides the page.
 * - Nothing starts until the preloader has gone, so a reload halfway down the page still shows the arrival.
 * - Reduced motion: a plain, quicker fade with no movement.
 * - Pieces are hidden with opacity only (never visibility), so the keyboard can still Tab to them;
 *   when focus lands in a section that has not arrived yet, it arrives at once (WCAG 2.1.1, 2.4.7).
 */
export function useScrollReveal() {
  useLayoutEffect(() => {
    const sections = gsap.utils.toArray("main > section:not(#index)");
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", reduced: "(prefers-reduced-motion: reduce)" },
      ({ conditions }) => {
        const groups = sections.map((s) => gsap.utils.toArray("[data-reveal]", s)).filter((g) => g.length);
        const from = conditions.motion
          ? { opacity: 0, y: 56, filter: "blur(6px)" }
          : { opacity: 0 };
        groups.forEach((g) => gsap.set(g, from));

        let mo = null;
        const tweens = new Map(); // section -> its reveal tween

        // Keyboard focus inside a section that has not arrived yet: finish its arrival now
        const onFocusIn = (e) => {
          groups.forEach((items) => {
            const section = items[0].closest("section");
            if (!section.contains(e.target)) return;
            const tween = tweens.get(section);
            if (tween) { if (tween.progress() < 1) tween.progress(1); }
            else gsap.set(items, { opacity: 1, y: 0, filter: "blur(0px)", clearProps: "transform,filter,opacity" });
          });
        };
        document.addEventListener("focusin", onFocusIn);

        const build = () => {
          groups.forEach((items) => {
            // Long lists (the tech badges) share a fixed budget so the last one is never left waiting
            const each = Math.min(0.18, 1.6 / items.length);
            const tween = gsap.to(items, {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: conditions.motion ? 1.3 : 0.6,
              ease: "power3.out",
              stagger: conditions.motion ? each : 0.05,
              clearProps: "transform,filter,opacity",
              scrollTrigger: { trigger: items[0].closest("section"), start: "top 78%", once: true },
            });
            tweens.set(items[0].closest("section"), tween);
          });
          // Layout settles once the fonts are in; recompute the trigger points then
          document.fonts.ready.then(() => ScrollTrigger.refresh());
        };

        const root = document.documentElement;
        if (!root.classList.contains("preloading")) build();
        else {
          mo = new MutationObserver(() => {
            if (!root.classList.contains("preloading")) { mo.disconnect(); mo = null; build(); }
          });
          mo.observe(root, { attributes: true, attributeFilter: ["class"] });
        }
        return () => { mo?.disconnect(); document.removeEventListener("focusin", onFocusIn); };
      }
    );

    return () => mm.revert();
  }, []);
}
