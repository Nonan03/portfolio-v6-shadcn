// Checks the "needs you" WCAG criteria in a real browser. Usage: node wcag-audit/verify-manual.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] || "http://localhost:5174";
const b = await chromium.launch();
const out = {};
for (const lang of ["en", "ar"]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(`${base}/?lang=${lang}`); await p.waitForTimeout(5000);
  const r = {};
  r.title = await p.title();
  r.headings = await p.$$eval("h1,h2,h3,h4", (hs) => hs.map((h) => `${h.tagName} ${h.textContent.trim().replace(/\s+/g, " ")}`));
  r.lists = await p.$$eval("ul,ol,dl", (l) => l.map((x) => `${x.tagName}(${x.children.length})`));
  r.landmarks = await p.$$eval("header,nav,main,footer,section[aria-labelledby]", (l) => l.map((x) => x.tagName + (x.id ? "#" + x.id : "")));
  r.links = await p.$$eval("a[href]", (as) => as.map((a) => `${(a.getAttribute("aria-label") || a.innerText).trim().replace(/\s+/g, " ")} -> ${a.getAttribute("href")}`));
  r.langParts = await p.$$eval("[lang]:not(html)", (l) => l.map((x) => `${x.getAttribute("lang")}: ${x.textContent.trim().slice(0, 30)}`));
  // Focus order
  const order = [];
  for (let i = 0; i < 25; i++) {
    await p.keyboard.press("Tab");
    const f = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const rc = e.getBoundingClientRect(); return { name: (e.getAttribute("aria-label") || e.innerText || e.getAttribute("title") || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40), y: Math.round(rc.top + scrollY), x: Math.round(rc.left), tag: e.tagName }; });
    if (!f) break;
    if (order.length && order[0].name === f.name && order[0].y === f.y) break;
    order.push(f);
  }
  r.focusOrder = order.map((o) => `${o.name} [${o.tag} y=${o.y} x=${o.x}]`);
  // Active nav item: more than colour?
  await p.evaluate(() => document.getElementById("work").scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(800);
  r.activeNav = await p.$$eval("[aria-current]", (l) => l.map((a) => { const s = getComputedStyle(a); return `${a.innerText.trim()} aria-current=${a.getAttribute("aria-current")} bg=${s.backgroundColor} weight=${s.fontWeight}`; }));
  out[lang] = r;
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
