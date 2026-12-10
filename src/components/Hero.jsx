import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { EMAIL } from "../data.js";
import { onBeforeLangChange, useLang } from "../i18n.jsx";
import { Button } from "@/components/ui/button";

// shadcn Button rendered as a link, with the v5 magnetic pull
function MagneticButton({ href, children }) {
  const ref = useRef(null);

  const onPointerMove = (e) => {
    const btn = ref.current;
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
  };

  return (
    <Button
      ref={ref}
      nativeButton={false}
      render={href.startsWith("http") ? <a href={href} target="_blank" rel="noopener" /> : <a href={href} />}
      onPointerMove={onPointerMove}
      onPointerLeave={() => { ref.current.style.transform = ""; }}
      className="h-auto max-w-full whitespace-normal text-center max-sm:px-5 gap-3 rounded-full px-7 py-4 text-[1.05rem] transition-[transform,background-color] duration-200 hover:bg-primary/85 [&_svg]:transition-transform hover:[&_svg]:translate-x-1 rtl:hover:[&_svg]:-translate-x-1"
    >
      {children}
    </Button>
  );
}

// One inline-block per piece, so GSAP can move each on its own: English splits into letters,
// Arabic uses its given pieces (i18n.jsx), which carry tatweel so the joins survive the split
const pieces = (parts) => parts.map((ch, i) => <span key={i} className="name-char">{ch}</span>);

/*
 * The name is set like a type specimen, piece by piece (the "claude-letters" motion):
 * 1. Each piece flips up from below, small and blurred, and lands with a little overshoot, in reading order.
 * 2. A small hop runs along the name.
 * Arabic pieces arrive already joined (their tatweel touches), so there is no gap to close.
 * On a language switch the old name flips away upward first (onBeforeLangChange), then the new one plays.
 * Starts once the preloader has gone. Reduced motion: a plain fade.
 * Everything runs in a gsap.context, so leaving or re-rendering reverts it cleanly.
 */
function useNameReveal(heroRef, lang) {
  useLayoutEffect(() => {
    const hero = heroRef.current;
    const chars = gsap.utils.toArray(".name .name-char", hero);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ar = lang === "ar";
    let mo = null;

    const ctx = gsap.context(() => {
      gsap.set(chars, reduce ? { autoAlpha: 0 } : { autoAlpha: 0, y: 120, rotationX: -90, scale: 0.6, filter: "blur(12px)" });
    }, hero);

    const play = () => ctx.add(() => {
      const tl = gsap.timeline();
      if (reduce) {
        tl.to(chars, { autoAlpha: 1, duration: 0.3, stagger: 0.06 });
      } else {
        const each = ar ? 0.16 : 0.1;
        tl.to(chars, { autoAlpha: 1, y: 0, rotationX: 0, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "back.out(1.7)", stagger: each });
        tl.to(chars, { y: -14, duration: 0.3, stagger: 0.06, yoyo: true, repeat: 1, ease: "power2.out" }, "+=0.15");
      }
      tl.set(chars, { clearProps: "all" });
    });

    // Wait for the preloader, which removes "preloading" from <html>
    const root = document.documentElement;
    if (!root.classList.contains("preloading")) play();
    else {
      mo = new MutationObserver(() => {
        if (!root.classList.contains("preloading")) { mo.disconnect(); mo = null; play(); }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    }

    // Before the language changes: flip the name away, if the hero is on screen
    const off = onBeforeLangChange(() => {
      if (hero.getBoundingClientRect().bottom < 0) return;
      return gsap.to(chars, {
        autoAlpha: 0, y: -80, rotationX: 90, filter: "blur(10px)",
        duration: reduce ? 0.15 : 0.45, ease: "power2.in", stagger: reduce ? 0 : 0.04,
        overwrite: "auto", // takes over from an entrance that is still playing
      }).then(() => {});
    });

    return () => { off(); mo?.disconnect(); ctx.revert(); };
  }, [heroRef, lang]);
}

export default function Hero() {
  const heroRef = useRef(null);
  const { lang, t } = useLang();
  useNameReveal(heroRef, lang);
  const subject = encodeURIComponent(t.emailSubject);
  return (
    <section className="hero section relative isolate" id="index" ref={heroRef}>
      <div className="hero-text">
        <p className="reveal mb-5 font-mono text-[0.78rem] tracking-[0.06em] text-brand uppercase sm:text-[0.85rem] sm:tracking-[0.08em]">
          {t.role} · <span className="whitespace-nowrap">{t.place}</span>
        </p>

        <h1 className="name">
          <span className="sr-only">{t.fullName}</span>
          <span className="name-line" aria-hidden="true">{pieces(t.firstParts || [...t.first])}</span><br />
          <span className="name-line" aria-hidden="true">{pieces(t.lastParts || [...t.last])}</span>
        </h1>

        <p className="reveal mt-7 text-[clamp(1.15rem,2vw,1.5rem)] text-balance text-muted-foreground">
          {t.pitchA}<span className="font-medium text-foreground">{t.pitchStrong}</span>{t.pitchB}
        </p>

        <p className="reveal mt-4 max-w-xl text-[1.05rem] leading-relaxed text-muted-foreground">
          {t.intro}
        </p>

        <div className="reveal mt-10 flex flex-wrap items-center gap-3">
          <MagneticButton href={`mailto:${EMAIL}?subject=${subject}`}>
            <span>{t.emailCta}</span>
            <ArrowRight className="size-[18px] rtl:-scale-x-100" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
