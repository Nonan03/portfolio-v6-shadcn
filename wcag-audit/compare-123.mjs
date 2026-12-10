// Puts each before/after pair side by side in one image: wcag-audit/fixes-123/before-after-1-3.png
import { chromium } from "playwright";
import path from "path";
const dir = path.resolve("wcag-audit/fixes-123");
import fs from "fs";
const img = (f) => "data:image/png;base64," + fs.readFileSync(path.join(dir, f)).toString("base64");
const rows = [
  ["1. Focus ring (1.4.11)", "Pale grey, 2.35:1", "Dark, 3.4:1"],
  ["2. Background motion (2.2.2)", "Red = dots still changing 9–10 s after the page appears: it never stops", "No red: by then the field rests as a still map"],
  ["3. Section titles, English (1.4.5)", "A picture made of dots", "Real text drawn through dots: same look"],
  ["3. Section titles, Arabic (1.4.5)", "A picture made of dots", "Real text drawn through dots: same look"],
];
const files = [["1-before.png","1-after.png"],["2-before.png","2-after.png"],["3-before-en-light-about.png","3-after-en-light-about.png"],["3-before-ar-light-work.png","3-after-ar-light-work.png"]];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;padding:40px;width:1900px;background:#f6f6f7;font:18px/1.4 system-ui,"Segoe UI",sans-serif;color:#1d1d1f}
h1{margin:0 0 24px;font-size:32px}
.row{margin-bottom:36px}.row h2{margin:0 0 12px;font-size:22px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.cell{background:#fff;border:1px solid #e3e3e6;border-radius:12px;padding:14px;display:flex;flex-direction:column}
.tag{align-self:flex-start;padding:3px 12px;border-radius:6px;color:#fff;font-weight:700;font-size:15px;margin-bottom:10px}
.b{background:#c70036}.a{background:#0a7d3b}
.cell img{width:100%;border:1px solid #e3e3e6;border-radius:8px;flex:1;object-fit:contain;background:#fff}
.cell p{margin:8px 0 0;color:#5b5b60;font-size:16px}
</style></head><body><h1>WCAG fixes 1–3: before and after</h1>
${rows.map(([t, b, a], i) => `<div class="row"><h2>${t}</h2><div class="pair">
<div class="cell"><span class="tag b">BEFORE</span><img src="${img(files[i][0])}"><p>${b}</p></div>
<div class="cell"><span class="tag a">AFTER</span><img src="${img(files[i][1])}"><p>${a}</p></div>
</div></div>`).join("")}</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1980, height: 800 } });
await p.setContent(html, { waitUntil: "load" });
await p.screenshot({ path: path.join(dir, "before-after-1-3.png"), fullPage: true });
await b.close();
console.log("saved");
