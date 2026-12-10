import { useEffect, useMemo, useRef, useState } from "react";

// 5×7 dot-matrix letters ("#" = lit). Only the letters the site spells.
const GLYPHS = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
};

const ROWS = 7;
const AR_ROWS = 15; // Arabic needs more rows than the 5×7 Latin glyphs to stay legible
const PITCH = 4;
export const BOARD_COLS = 41; // fits "CONTACT" and "DESKTOP"

const isArabic = (word) => /[؀-ۿ]/.test(word);
const AR_FONT = "700 {px}px 'IBM Plex Sans Arabic', sans-serif";

// Arabic has no hand-drawn glyphs: draw the word on a hidden canvas and light each cell the ink covers.
// Returns columns in left-to-right order, like bitmap().
function rasterize(word, rows) {
  const cell = 8; // canvas pixels per dot
  // One fixed band around the baseline for every word, so all words share a scale:
  // TOP of the em above the baseline (alef, lam, hamza) and BOTTOM below it (yeh, meem tails)
  const TOP = 0.78, BOTTOM = 0.36;
  const size = Math.round((rows * cell) / (TOP + BOTTOM));
  const font = AR_FONT.replace("{px}", size);
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.font = font;
  const m = ctx.measureText(word);
  const ncols = Math.max(1, Math.ceil((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / cell) + 1);
  c.width = ncols * cell;
  c.height = rows * cell;
  ctx.font = font;
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff";
  ctx.fillText(word, c.width - cell / 2, Math.round(TOP * size));
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const cols = [];
  for (let col = 0; col < ncols; col++) {
    const lit = [];
    for (let r = 0; r < rows; r++) {
      let ink = 0;
      for (let y = r * cell; y < (r + 1) * cell; y++)
        for (let x = col * cell; x < (col + 1) * cell; x++)
          if (data[(y * c.width + x) * 4 + 3] > 128) ink++;
      lit.push(ink / (cell * cell) > 0.25);
    }
    cols.push(lit);
  }
  // Trim empty columns at the left edge
  while (cols.length > 1 && !cols[0].some(Boolean)) cols.shift();
  return cols;
}

// Word → array of columns, each an array of 7 booleans
function bitmap(word) {
  const cols = [];
  [...word.toUpperCase()].forEach((ch, i) => {
    const g = GLYPHS[ch] || GLYPHS[" "];
    if (i > 0) cols.push(Array(ROWS).fill(false));
    for (let c = 0; c < g[0].length; c++) cols.push(g.map((row) => row[c] === "#"));
  });
  return cols;
}

/**
 * A small LED-style board that spells a word, lighting column by column
 * the first time it scrolls into view and again whenever the word changes.
 * Decorative: the real heading text sits next to it for screen readers.
 */
// `ar`: draw in the taller Arabic style (Latin words too, so the board keeps one size on the Arabic page)
export default function DotBoard({ word, ar: arStyle, cols: minCols = BOARD_COLS }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const ar = arStyle ?? isArabic(word);
  const rows = ar ? AR_ROWS : ROWS;
  // Arabic is drawn from the font, so redraw once it has loaded
  const [fontReady, setFontReady] = useState(() => !ar || document.fonts?.check(AR_FONT.replace("{px}", 40)));
  useEffect(() => {
    if (!ar || fontReady) return;
    let live = true;
    document.fonts.load(AR_FONT.replace("{px}", 40), word).catch(() => {}).then(() => { if (live) setFontReady(true); });
    return () => { live = false; };
  }, [ar, fontReady, word]);

  // Arabic sits at the right end of the board, Latin at the left
  const { map, cols } = useMemo(() => {
    const m = ar ? rasterize(word, rows) : bitmap(word);
    const total = Math.max(minCols, m.length);
    const pad = Array.from({ length: total - m.length }, () => Array(rows).fill(false));
    return { map: ar ? [...pad, ...m] : m, cols: total };
  }, [word, ar, rows, minCols, fontReady]);
  const [reveal, setReveal] = useState(cols); // lit by default: the word is readable even if the animation never runs

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setReveal(cols); return; }
    setReveal(0);
    let n = 0;
    const id = setInterval(() => { n += 1; setReveal(n); if (n >= cols) clearInterval(id); }, 14);
    return () => clearInterval(id);
  }, [word, seen, cols]);

  // Columns light in reading order: left to right for Latin, right to left for Arabic
  const dots = [];
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const shown = ar ? cols - 1 - c < reveal : c < reveal;
      dots.push(<circle key={`${c}-${r}`} cx={c * PITCH + 2} cy={r * PITCH + 2} r={1.45} className={shown && map[c]?.[r] ? "on" : undefined} />);
    }

  return (
    <svg ref={ref} className={ar ? "board board-ar" : "board"} preserveAspectRatio={ar ? "xMaxYMid meet" : "xMinYMid meet"} viewBox={`0 0 ${cols * PITCH} ${rows * PITCH}`} aria-hidden="true" focusable="false">
      {dots}
    </svg>
  );
}
