import { useEffect, useRef, useState } from "react";

/**
 * A section title that looks like an LED dot board but is real text (WCAG 1.4.5):
 * the word is set in a bold font and shown through a grid of round holes (CSS mask, index.css .dot-text).
 * It grows with text zoom, can be selected and translated, and works for Arabic as well as Latin.
 * The word lights up column by column the first time it scrolls into view and whenever it changes.
 * Visual only: the heading's real name is the sr-only text next to it, because the Work board
 * spells the hovered project, not the section name.
 */
export default function DotText({ word }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="dot-text" aria-hidden="true">
      {/* key: a new word replays the light-up */}
      <span key={word} className={seen ? "dot-word lit" : "dot-word"}>{word}</span>
    </span>
  );
}
