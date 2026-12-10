// Screenshots of the three section titles. Usage: node wcag-audit/shoot-titles.mjs <tag> [baseUrl]
import { chromium } from "playwright";
import fs from "fs";
const tag = process.argv[2] || "after"; const base = process.argv[3] || "http://localhost:5174";
const out = "wcag-audit/fixes-123"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const lang of ["en", "ar"]) for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((th) => localStorage.setItem("theme", th), theme);
  const p = await ctx.newPage(); await p.goto(`${base}/?lang=${lang}`); await p.waitForTimeout(4500);
  for (const id of ["about", "work", "contact"]) {
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "start", behavior: "instant" }), id);
    await p.waitForTimeout(2800);
    const h = await p.evaluate((id) => { const r = document.getElementById(id + "-title").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, id);
    await p.screenshot({ path: `${out}/3-${tag}-${lang}-${theme}-${id}.png`, clip: lang === "ar" ? { x: 1280 - 460, y: Math.max(0, h.y - 24), width: 460, height: h.height + 48 } : { x: 0, y: Math.max(0, h.y - 24), width: 460, height: h.height + 48 } });
  }
  await ctx.close();
}
await b.close(); console.log("saved");
