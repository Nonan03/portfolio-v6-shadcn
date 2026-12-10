import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLang } from "../i18n.jsx";

/*
 * Full-screen preloader: the "NE." mark assembles from flying dots, then the screen fades away.
 * - Letters are sampled from Ubuntu Bold on a hidden canvas; the period uses --dot-a (crimson), letters --dot-b.
 * - It stays until the fonts are in (with a minimum so the assembly can finish, and a 2.5 s cap so it never holds LCP back long).
 * - While it shows, <html> has the "preloading" class, which holds the hero's entrance animations.
 */

const STEP = 7;         // sampling grid in canvas pixels
const ASSEMBLE = 1100;  // ms for the dots to fly in
const MIN_SHOW = 1500;  // ms: never leave before the mark has settled
const MAX_SHOW = 2500;  // ms: never block the page longer than this (it holds back LCP)
const FADE = 550;       // ms for the overlay to fade out

function sample(text, font) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 20;
  c.width = w;
  c.height = 260;
  ctx.font = font;
  ctx.fillStyle = "#fff";
  ctx.fillText(text, 10, 210);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const pts = [];
  for (let y = 0; y < c.height; y += STEP)
    for (let x = 0; x < c.width; x += STEP)
      if (data[(y * c.width + x) * 4 + 3] > 140) pts.push([x, y]);
  return { pts, width: w };
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);

export default function Preloader() {
  const canvasRef = useRef(null);
  const { t } = useLang();
  const [phase, setPhase] = useState("show"); // show → leaving → gone

  // Hold the page's own entrance until the preloader leaves.
  // A layout effect, and the preloader renders before the page, so the class is on <html>
  // before the hero and the section reveals check for it.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("preloading");
    return () => root.classList.remove("preloading");
  }, []);

  useEffect(() => {
    if (phase === "leaving") {
      document.documentElement.classList.remove("preloading");
      const t = setTimeout(() => setPhase("gone"), FADE);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const started = performance.now();
    let raf = null, cancelled = false;

    // Wait for the fonts only, not the whole page "load" event: the hero text is the LCP element on a phone,
    // and it cannot paint until this overlay leaves. The fonts are what the hero needs to look right.
    const ready = withTimeout(document.fonts.ready, MAX_SHOW);
    ready.then(() => {
      const wait = Math.max(0, (reducedMotion ? 300 : MIN_SHOW) - (performance.now() - started));
      setTimeout(() => { if (!cancelled) setPhase("leaving"); }, wait);
    });

    // Sample once Ubuntu Bold is in, or the letters come out in a fallback font
    withTimeout(document.fonts.load("700 220px Ubuntu").catch(() => {}), 1200).then(() => {
      if (cancelled) return;
      const font = "700 220px Ubuntu, sans-serif";
      const letters = sample("NE", font);
      const period = sample(".", font);
      const rand = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

      const dots = [];
      for (const [x, y] of letters.pts) dots.push({ x, y, accent: false });
      for (const [x, y] of period.pts) dots.push({ x: x + letters.width - 26, y, accent: true });

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const d of dots) {
        minX = Math.min(minX, d.x); maxX = Math.max(maxX, d.x);
        minY = Math.min(minY, d.y); maxY = Math.max(maxY, d.y);
      }
      const pad = STEP * 2;
      const bw = maxX - minX + pad * 2, bh = maxY - minY + pad * 2;

      // Size the canvas to the mark; CSS sets its on-screen width
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = bw * dpr;
      canvas.height = bh * dpr;
      canvas.style.aspectRatio = `${bw} / ${bh}`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (const d of dots) {
        d.hx = d.x - minX + pad;
        d.hy = d.y - minY + pad;
        // Start scattered around the mark, beyond its edges
        const a = rand() * Math.PI * 2, r = bw * (0.45 + rand() * 0.6);
        d.fx = bw / 2 + Math.cos(a) * r;
        d.fy = bh / 2 + Math.sin(a) * r;
        d.delay = rand() * 0.3;
        d.phase = rand() * 6.28;
      }

      const s = getComputedStyle(document.documentElement);
      const colA = (s.getPropertyValue("--dot-a") || "#c70036").trim();
      const colB = (s.getPropertyValue("--dot-b") || "#19191a").trim();
      const radius = STEP * 0.36;
      const ease = (p) => 1 - Math.pow(1 - p, 3);
      const t0 = performance.now();

      const draw = (now) => {
        raf = null;
        const t = reducedMotion ? Infinity : now - t0;
        ctx.clearRect(0, 0, bw, bh);
        for (const d of dots) {
          const p = ease(Math.max(0, Math.min(1, (t / ASSEMBLE - d.delay) / (1 - 0.3))));
          const x = d.fx + (d.hx - d.fx) * p;
          const y = d.fy + (d.hy - d.fy) * p;
          // A soft twinkle once the mark has formed
          const glow = p < 1 || reducedMotion ? 1 : 0.8 + 0.2 * Math.sin(now * 0.004 + d.phase);
          ctx.globalAlpha = Math.min(1, p * 1.4) * glow;
          ctx.fillStyle = d.accent ? colA : colB;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!reducedMotion && !cancelled) raf = requestAnimationFrame(draw);
      };
      draw(performance.now());
    });

    return () => { cancelled = true; if (raf !== null) cancelAnimationFrame(raf); };
  }, []);

  if (phase === "gone") return null;
  return (
    <div className={`preloader${phase === "leaving" ? " is-leaving" : ""}`} role="status" aria-label={t.loading}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
