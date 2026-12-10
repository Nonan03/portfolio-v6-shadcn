import { useEffect, useRef } from "react";

const GAP = 26;

function hexToRgb(hex) {
  const h = hex.trim().replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

// Small seeded random so the lights land in the same places on every visit
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

/*
 * "Night in Benghazi": a stylised map, not a surveyed one.
 * The sea is the empty left side (where the hero text sits), the land runs east.
 * North of the city the shore bends north-east, south of it south-south-west.
 * City lights gather on the shore, a lit road follows the coast, a lagoon sits just inland.
 * Light mode is the same map by day: ink land, crimson city.
 */
export default function DotField({ theme }) {
  const canvasRef = useRef(null);
  const api = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -9999, y: -9999 };
    let W = 0, H = 0, dots = [], colA = [0, 0, 0], colB = [0, 0, 0], strength = 1;
    let scrollFade = 1;
    let rafId = null;
    let resizeTimer;
    // WCAG 2.2.2: the field plays by itself for 5 s once the page is shown, then rests as a still lit map.
    // Moving the pointer wakes it for a moment (motion the visitor starts is allowed).
    // "time" is the field's own clock: it only runs while the field plays, so a wake carries on smoothly.
    const AUTOPLAY_MS = 5000, WAKE_MS = 900;
    let time = 0, prev = null, playUntil = 0;

    const setDotColor = (d) => {
      const c = d.light ? (d.warm ? colB : colA) : colB;
      d.rgb = c.join(",");
    };

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      colA = hexToRgb(s.getPropertyValue("--dot-a") || "#c70036");
      colB = hexToRgb(s.getPropertyValue("--dot-b") || "#19191a");
      strength = parseFloat(s.getPropertyValue("--dot-strength")) || 1;
      dots.forEach(setDotColor);
    };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const rand = mulberry32(2026);

      // Small screens: the text covers the whole width, so keep a quiet, even field
      if (W < 900) {
        for (let y = GAP / 2; y < H; y += GAP)
          for (let x = GAP / 2; x < W; x += GAP) dots.push({ x, y, f: 0.35, light: false, phase: rand() * 6.28 });
        dots.forEach(setDotColor);
        return;
      }

      // Keep the shore clear of the hero text column
      const pad = Math.min(96, Math.max(24, W * 0.06));
      const base = Math.max(W * 0.6, pad + 760);
      const cityT = 0.52;
      const coastX = (y) => {
        const t = y / H;
        const harbour = W * 0.022 * Math.exp(-(((t - cityT + 0.03) / 0.035) ** 2)); // small bay by the city
        return base + W * 0.12 * (0.5 - t) + Math.sin(t * 11) * W * 0.006 + harbour;
      };
      const cityX = coastX(cityT * H) + 40, cityY = cityT * H;
      const lagoon = { x: cityX + 70, y: cityY + 60, r: 34 };

      for (let y = GAP / 2; y < H; y += GAP) {
        for (let x = GAP / 2; x < W; x += GAP) {
          const shore = x - coastX(y);
          if (shore < 0) continue; // sea
          if (Math.hypot(x - lagoon.x, y - lagoon.y) < lagoon.r) continue;
          const f = smooth(shore / 40);
          const city = Math.exp(-(((x - cityX) / 140) ** 2) - (((y - cityY) / 190) ** 2));
          const road = shore < 30 ? 0.2 : 0;
          const r = rand();
          const light = r < Math.min(0.95, city * 1.15) || r < road || r < 0.02;
          dots.push({ x, y, f, light, warm: rand() < 0.45, bright: light ? 0.45 + city * 0.55 : 0, phase: rand() * 6.28, speed: 0.6 + rand() * 0.9 });
        }
      }
      dots.forEach(setDotColor);
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      if (scrollFade <= 0) return;
      for (const d of dots) {
        const wave = (Math.sin(d.x * 0.011 + t * 0.0009) + Math.cos(d.y * 0.013 - t * 0.0007)) * 0.25 + 0.5;
        const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
        let m = Math.max(0, 1 - dist / 170);
        m *= m;
        let r, a;
        if (d.light) {
          const twinkle = 0.75 + 0.25 * Math.sin(t * 0.0015 * d.speed + d.phase);
          r = 1.1 + d.bright * 0.9 + m * 1.6;
          a = (d.bright * twinkle + m * 0.4) * d.f * strength * scrollFade;
        } else {
          r = 0.8 + wave * 0.8 + m * 2.2;
          a = (0.07 + wave * 0.16 + m * 0.6) * d.f * strength * scrollFade;
        }
        ctx.fillStyle = `rgba(${d.rgb},${Math.min(1, a).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y - m * 6, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now) => {
      time += prev === null ? 0 : Math.min(50, now - prev);
      prev = now;
      draw(time);
      if (now < playUntil) rafId = requestAnimationFrame(loop);
      else { rafId = null; prev = null; } // rest on this frame
    };
    const start = () => { if (!reducedMotion && rafId === null && performance.now() < playUntil) rafId = requestAnimationFrame(loop); };
    const stop = () => { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } prev = null; };
    const play = (ms) => { playUntil = Math.max(playUntil, performance.now() + ms); start(); };
    // Resting (or reduced motion): redraw the still frame after a scroll, resize or theme change
    const redraw = () => { if (rafId === null) draw(time); };

    const onVisibility = () => (document.hidden ? stop() : start());
    // In Arabic the canvas is mirrored (index.css), so mirror the pointer too
    const onPointerMove = (e) => {
      mouse.x = document.documentElement.dir === "rtl" ? W - e.clientX : e.clientX;
      mouse.y = e.clientY;
      if (!reducedMotion) play(WAKE_MS);
    };
    const onPointerLeave = () => { mouse.x = mouse.y = -9999; if (!reducedMotion) play(WAKE_MS); };
    // The field belongs to the hero: it fades out as you scroll past it
    const onScroll = () => {
      scrollFade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.8));
      redraw();
    };
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { build(); onScroll(); }, 120);
    };

    readColors();
    build();
    onScroll();
    draw(0);
    // The 5 s start when the page is actually shown, i.e. when the preloader has gone
    const root = document.documentElement;
    let mo = null;
    if (!root.classList.contains("preloading")) play(AUTOPLAY_MS);
    else {
      mo = new MutationObserver(() => {
        if (!root.classList.contains("preloading")) { mo.disconnect(); mo = null; play(AUTOPLAY_MS); }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    }

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    api.current = { refresh: () => { readColors(); redraw(); } };

    return () => {
      stop();
      mo?.disconnect();
      clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      api.current = null;
    };
  }, []);

  useEffect(() => { api.current?.refresh(); }, [theme]);

  return <canvas id="field" ref={canvasRef} aria-hidden="true" />;
}
