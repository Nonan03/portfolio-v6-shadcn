// One annotated picture per "needs you" row (1-16) of WCAG_AUDIT.md, plus all-16.png.
// Usage: node wcag-audit/shoot-needs-you.mjs [baseUrl]   (test the built site: vite build && vite preview)
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const base = process.argv[2] || "http://localhost:4173";
const out = "wcag-audit/needs-you";
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const png = (buf) => "data:image/png;base64," + buf.toString("base64");

// Shows every piece the scroll animations would still be hiding, so full-page shots are complete
const SHOW_ALL = `[data-reveal],.reveal{opacity:1!important;transform:none!important;filter:none!important;animation:none!important}
.dot-word{clip-path:none!important;animation:none!important}
*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}`;

async function open(lang = "en", { theme = "light", width = 1280, height = 800, showAll = true, wait = 5000 } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await ctx.addInitScript((th) => localStorage.setItem("theme", th), theme);
  const p = await ctx.newPage();
  await p.goto(`${base}/?lang=${lang}`);
  await p.waitForTimeout(wait);
  if (showAll) { await p.addStyleTag({ content: SHOW_ALL }); await p.waitForTimeout(600); }
  p.ctx = ctx;
  return p;
}

// Draws outlined boxes over every element matching `selector`, each labelled by a JS expression on `el` and `i`
async function markExpr(p, selector, expr, opts = {}) {
  await p.evaluate(({ selector, expr, opts }) => {
    const f = new Function("el", "i", "return " + expr);
    const layer = document.getElementById("wcag-marks") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "wcag-marks" });
    layer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none";
    [...document.querySelectorAll(selector)].forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 2 || r.height <= 2) return; // skip sr-only text
      const fixed = !!el.closest("header");
      const box = document.createElement("div");
      const c = opts.color || "#d1005b";
      box.style.cssText = `position:${fixed ? "fixed" : "absolute"};z-index:2147483647;left:${r.left + (fixed ? 0 : scrollX) - 3}px;top:${r.top + (fixed ? 0 : scrollY) - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:3px ${opts.dashed ? "dashed" : "solid"} ${c};border-radius:6px;box-sizing:border-box;pointer-events:none`;
      const tag = document.createElement("div");
      tag.textContent = f(el, i);
      tag.dir = "auto";
      const place = opts.inside ? "top:4px;left:4px" : (opts.below ? `top:100%;margin-top:${4 + (opts.stagger ? (i === 0 ? 2 : i % 2) * 22 : 0)}px` : "bottom:100%;margin-bottom:4px") + ";" + (opts.end ? "right:-3px" : "left:-3px");
      tag.style.cssText = `position:absolute;${place};background:${c};color:#fff;font:700 13px/1.3 system-ui,"Segoe UI",sans-serif;padding:3px 8px;border-radius:5px;white-space:nowrap`;
      if (f(el, i)) box.appendChild(tag);
      (fixed ? document.body : layer).appendChild(box);
    });
  }, { selector, expr, opts });
}

// Lays several pictures side by side (or stacked) under a title, and saves one PNG
async function compose(file, title, note, panels, { cols = panels.length, width = 1800 } = {}) {
  const p = await b.newPage({ viewport: { width, height: 800 } });
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:32px;width:${width - 64}px;background:#f6f6f7;font:17px/1.45 system-ui,"Segoe UI",sans-serif;color:#1d1d1f}
  h1{margin:0 0 6px;font-size:26px}.note{margin:0 0 20px;color:#4b4b50;max-width:1500px}
  .grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:20px;align-items:start}
  .cell{background:#fff;border:1px solid #e3e3e6;border-radius:12px;padding:12px}
  .cap{font-weight:700;margin:0 0 8px}.cell img{width:100%;display:block;border:1px solid #e3e3e6;border-radius:8px}
  pre{margin:0;white-space:pre-wrap;font:14px/1.5 Consolas,monospace;background:#1d1d1f;color:#f3f3f3;padding:16px;border-radius:8px}
  .ok{display:inline-block;background:#0a7d3b;color:#fff;font:700 13px system-ui;padding:2px 10px;border-radius:6px;margin-left:8px;vertical-align:middle}
  </style></head><body><h1>${title}<span class="ok">Draft: pass</span></h1><p class="note">${note}</p><div class="grid">
  ${panels.map((x) => `<div class="cell"><p class="cap">${x.cap}</p>${x.img ? `<img src="${x.img}">` : `<pre>${x.code}</pre>`}</div>`).join("")}
  </div></body></html>`;
  await p.setContent(html, { waitUntil: "load" });
  await p.screenshot({ path: path.join(out, file), fullPage: true });
  await p.close();
  console.log("saved", file);
}

const full = async (p) => png(await p.screenshot({ fullPage: true }));

// 1. 2.3.1 Three Flashes: a filmstrip of the opening animations
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => localStorage.setItem("theme", "dark"));
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto(`${base}/?lang=en`);
  const frames = [];
  for (const at of [300, 900, 1600, 2400, 3300, 4300, 5200, 6500]) {
    await p.waitForTimeout(Math.max(0, at - (Date.now() - t0)));
    frames.push({ cap: `${(at / 1000).toFixed(1)} s`, img: png(await p.screenshot({ scale: "css" })) });
  }
  await ctx.close();
  await compose("01-flashes.png", "Row 1 · 2.3.1 Three Flashes", "Frames from the page opening: preloader dots gather into \"NE.\", the name flips in, the dot field twinkles. Each change is slow and happens once; the fastest pulse is about once every 1.6 s (the limit is 3 per second). <b>Check:</b> watch it live and confirm nothing flickers.", frames, { cols: 4 });
}

// 2. 2.2.2 Pause, Stop, Hide: which pixels change, early vs after 8 s
{
  const p = await open("en", { theme: "dark", showAll: false, wait: 0 });
  await p.waitForFunction(() => !document.documentElement.classList.contains("preloading"), null, { timeout: 15000 });
  const diff = async () => {
    const g = () => p.evaluate(() => document.getElementById("field").toDataURL());
    const a = await g(); await p.waitForTimeout(1000); const z = await g();
    const shot = (await p.screenshot()).toString("base64");
    return p.evaluate(async ([a, z, shot]) => {
      const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const [ia, iz, is] = await Promise.all([load(a), load(z), load("data:image/png;base64," + shot)]);
      const w = ia.width, h = ia.height, c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, w, h).data;
      x.clearRect(0, 0, w, h); x.drawImage(iz, 0, 0); const dz = x.getImageData(0, 0, w, h).data;
      x.clearRect(0, 0, w, h); x.drawImage(is, 0, 0, w, h); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, 0, w, h);
      const img = x.getImageData(0, 0, w, h); let n = 0;
      for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - dz[i]) + Math.abs(da[i + 1] - dz[i + 1]) + Math.abs(da[i + 2] - dz[i + 2]) + Math.abs(da[i + 3] - dz[i + 3]) > 8) { n++; img.data.set([255, 40, 60, 255], i); }
      x.putImageData(img, 0, 0); return { n, url: c.toDataURL() };
    }, [a, z, shot]);
  };
  await p.waitForTimeout(500); const early = await diff();
  await p.waitForTimeout(6500); const late = await diff();
  await p.ctx.close();
  await compose("02-pause-stop-hide.png", "Row 2 · 2.2.2 Pause, Stop, Hide", "Two frames 1 second apart; every pixel that changed is painted red. The background moves at first, then rests by itself within 5 seconds, so no pause button is needed. <b>Check:</b> open the page and watch the dots settle.", [
    { cap: `0.5–1.5 s after the page appears: ${early.n.toLocaleString()} pixels changed (moving)`, img: early.url },
    { cap: `8–9 s after: ${late.n.toLocaleString()} pixels changed (still)`, img: late.url },
  ]);
}

// 3. 1.4.5 Images of Text: titles are real text, and grow with text size
{
  const p = await open("en");
  const clip = async () => {
    await p.evaluate(() => { const t = document.getElementById("about-title"); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }); });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const e = document.querySelector("#about-title"); const b = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, b.y - 30), width: 700, height: b.height + 60 }; });
    return png(await p.screenshot({ clip: r }));
  };
  await p.addStyleTag({ content: "header{display:none!important}" });
  const normal = await clip();
  await p.evaluate(() => { const s = getSelection(); const r = document.createRange(); r.selectNodeContents(document.querySelector("#about-title .dot-word")); s.removeAllRanges(); s.addRange(r); });
  const selected = await clip();
  await p.evaluate(() => getSelection().removeAllRanges());
  await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  const big = await clip();
  await p.ctx.close();
  const pa = await open("ar");
  await pa.addStyleTag({ content: "header{display:none!important}" });
  await pa.evaluate(() => document.getElementById("work").scrollIntoView({ block: "center", behavior: "instant" }));
  await pa.waitForTimeout(400);
  const ar = png(await pa.screenshot({ clip: await pa.evaluate(() => { const b = document.querySelector("#work-title").getBoundingClientRect(); return { x: 1280 - 700, y: Math.max(0, b.y - 30), width: 700, height: b.height + 60 }; }) }));
  await pa.ctx.close();
  await compose("03-images-of-text.png", "Row 3 · 1.4.5 Images of Text", "The section titles are real letters shown through a dot pattern, not pictures. Proof: the word can be selected like any text, and it doubles in size when the text size is doubled. <b>Check:</b> confirm the titles look right.", [
    { cap: "Normal size", img: normal },
    { cap: "Selected with the mouse, like any text", img: selected },
    { cap: "Text size 200%: the title grows with it", img: big },
    { cap: "Arabic works too", img: ar },
  ], { cols: 2 });
}

// 4. 1.4.11 Non-text Contrast: the keyboard focus ring, light and dark
{
  const panels = [];
  for (const theme of ["light", "dark"]) {
    const p = await open("en", { theme, showAll: false });
    for (let i = 0; i < 20; i++) { await p.keyboard.press("Tab"); if (await p.evaluate(() => document.activeElement?.getAttribute("href")?.startsWith("mailto"))) break; }
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return { x: b.x - 40, y: b.y - 40, width: b.width + 80, height: b.height + 80 }; });
    panels.push({ cap: theme === "light" ? "Light mode: dark ring, about 3.4:1 on white (needs 3:1)" : "Dark mode: ring 4.97:1", img: png(await p.screenshot({ clip: r })) });
    await p.ctx.close();
  }
  await compose("04-focus-ring.png", "Row 4 · 1.4.11 Non-text Contrast", "The ring that appears around a button when you reach it with the Tab key. <b>Check:</b> press Tab on the site and confirm you can always see where you are.", panels);
}

// 5. 1.3.1 Info and Relationships: headings and lists
{
  const p = await open("en");
  await markExpr(p, "h1,h2,h3", "el.tagName + ' · ' + ((el.querySelector('.sr-only')||el).textContent.trim())", { color: "#d1005b" });
  await markExpr(p, "main ul, main dl", "el.tagName.toLowerCase() + ' list · ' + el.children.length + ' items'", { color: "#1f6feb", dashed: true, below: true, end: true });
  const img = await full(p); await p.ctx.close();
  await compose("05-structure.png", "Row 5 · 1.3.1 Info and Relationships", "Pink: real headings (h1, h2, h3) with what screen readers hear. Blue dashed: real lists. Everything that looks like a heading or a list is one in the code. <b>Check:</b> nothing that looks like a heading or list is missing a box.", [{ cap: "English page, light", img }], { width: 1500 });
}

// 6. 1.3.2 Meaningful Sequence: the reading order of the page parts
{
  const panels = [];
  for (const lang of ["en", "ar"]) {
    const p = await open(lang);
    await markExpr(p, "main > section, footer", "(i+2) + ' · ' + ({index:'hero',about:'about',work:'work',contact:'contact'}[el.id] || 'footer')", { color: "#d1005b", dashed: true, inside: true });
    await markExpr(p, ".bar, header nav", "i === 0 ? '1 · header' : ''", { color: "#d1005b", below: true });
    panels.push({ cap: lang === "en" ? "English" : "Arabic (right to left)", img: await full(p) });
    await p.ctx.close();
  }
  await compose("06-reading-order.png", "Row 6 · 1.3.2 Meaningful Sequence", "The numbers are the order of the parts in the code, which is the order a screen reader reads them. It matches the order on screen: header, hero, about, work, contact, footer. <b>Check:</b> the order makes sense.", panels);
}

// 7. 1.3.3 Sensory Characteristics: all page text
{
  const panels = [];
  for (const lang of ["en", "ar"]) { const p = await open(lang); panels.push({ cap: lang === "en" ? "English: all text" : "Arabic: all text", img: await full(p) }); await p.ctx.close(); }
  await compose("07-sensory.png", "Row 7 · 1.3.3 Sensory Characteristics", "All the text on both pages. No sentence tells the visitor to use shape, colour or position (like \"click the red button\" or \"see the box on the right\"). <b>Check:</b> read it and confirm.", panels);
}

// 8. 1.4.1 Use of Color: how the current section is marked
{
  const p = await open("en", { showAll: false });
  await p.evaluate(() => document.getElementById("work").scrollIntoView({ behavior: "instant" }));
  await p.waitForTimeout(1200);
  await markExpr(p, "[aria-current]", "'current section: pill shape + aria-current'", { color: "#d1005b", below: true });
  const desk = png(await p.screenshot({ clip: { x: 340, y: 0, width: 600, height: 120 } }));
  await p.ctx.close();
  const m = await open("en", { width: 390, height: 844, showAll: false });
  await m.evaluate(() => document.getElementById("work").scrollIntoView({ behavior: "instant" }));
  await m.waitForTimeout(1200);
  await m.getByRole("button", { name: "Open menu" }).click();
  await m.waitForTimeout(800);
  const phone = png(await m.screenshot());
  await m.ctx.close();
  const t = await open("en");
  await t.evaluate(() => document.getElementById("work").scrollIntoView({ block: "start", behavior: "instant" }));
  await t.waitForTimeout(500);
  const tabs = png(await t.screenshot({ clip: await t.evaluate(() => { const b = document.querySelector("[role=tablist]").getBoundingClientRect(); return { x: b.x - 20, y: b.y - 20, width: b.width + 40, height: b.height + 40 }; }) }));
  await t.ctx.close();
  await compose("08-use-of-color.png", "Row 8 · 1.4.1 Use of Color", "The current section is shown by a shape, not only by colour: a grey pill on desktop and a red dot on phones. The chosen filter tab has a raised white background. <b>Check:</b> you can tell which item is active even in black and white.", [
    { cap: "Desktop menu while reading \"Work\"", img: desk }, { cap: "Phone menu: dot next to \"Work\"", img: phone }, { cap: "Filter tabs: \"All\" is raised", img: tabs },
  ], { cols: 3 });
}

// 9. 2.4.2 Page Titled: what the browser tab shows
{
  const panels = [];
  for (const lang of ["en", "ar"]) {
    const p = await open(lang, { showAll: false });
    const title = await p.title();
    const shot = png(await p.screenshot());
    await p.ctx.close();
    const t = await b.newPage({ viewport: { width: 1280, height: 860 } });
    await t.setContent(`<div style="font:14px system-ui,'Segoe UI';background:#dee1e6;padding:8px 8px 0"><div style="display:inline-block;background:#fff;padding:9px 16px;border-radius:8px 8px 0 0;min-width:340px" dir="auto">🌐 ${title}</div></div><img src="${shot}" style="display:block;width:1280px">`);
    panels.push({ cap: `${lang === "en" ? "English" : "Arabic"} title: "${title}"`, img: png(await t.screenshot({ fullPage: true })) });
    await t.close();
  }
  await compose("09-page-title.png", "Row 9 · 2.4.2 Page Titled", "The text in the browser tab (also read first by screen readers and shown in search results). The tab bar is drawn to show it; the title text is the page's real title. <b>Check:</b> it tells people whose site this is.", panels);
}

// 10. 2.4.3 Focus Order: numbered Tab stops
{
  const panels = [];
  for (const lang of ["en", "ar"]) {
    const p = await open(lang);
    const stops = [];
    for (let i = 0; i < 20; i++) {
      await p.keyboard.press("Tab");
      const s = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); const fixed = !!e.closest("header"); return { x: r.left + (fixed ? 0 : scrollX), y: r.top + (fixed ? 0 : scrollY), w: r.width, h: r.height, fixed, key: e.outerHTML.slice(0, 80) }; });
      if (!s || (stops.length && stops[0].key === s.key)) break;
      stops.push(s);
    }
    await p.keyboard.press("Escape");
    await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
    await p.waitForTimeout(400);
    await p.evaluate((stops) => {
      stops.forEach((s, i) => {
        const d = document.createElement("div");
        d.style.cssText = `position:${s.fixed ? "fixed" : "absolute"};left:${s.x - 3}px;top:${s.y - 3}px;width:${s.w + 6}px;height:${s.h + 6}px;border:3px solid #d1005b;border-radius:6px;z-index:2147483647;pointer-events:none`;
        const n = document.createElement("div");
        n.textContent = i + 1;
        n.style.cssText = "position:absolute;top:-14px;left:-14px;width:26px;height:26px;border-radius:50%;background:#d1005b;color:#fff;font:700 14px/26px system-ui;text-align:center";
        d.appendChild(n); document.body.appendChild(d);
      });
    }, stops);
    panels.push({ cap: `${lang === "en" ? "English" : "Arabic (right to left)"}: ${stops.length} stops`, img: await full(p) });
    await p.ctx.close();
  }
  await compose("10-focus-order.png", "Row 10 · 2.4.3 Focus Order", "The numbers show where focus goes each time you press Tab. Stop 1 is the skip link (top corner, shown only on Tab). The order follows reading order, and in Arabic it runs right to left. <b>Check:</b> press Tab through the page and confirm it never jumps around.", panels);
}

// 11. 2.4.4 Link Purpose: every link and what it says
{
  const p = await open("en");
  await markExpr(p, "header a[href]", "'→ ' + (el.getAttribute('aria-label') || el.innerText.trim().replace(/\s+/g,' '))", { color: "#1f6feb", below: true, stagger: true });
  await markExpr(p, "main a[href]", "'→ ' + (el.getAttribute('aria-label') || el.innerText.trim().replace(/\\s+/g,' '))", { color: "#1f6feb", below: true });
  const img = await full(p); await p.ctx.close();
  await compose("11-link-purpose.png", "Row 11 · 2.4.4 Link Purpose", "Every link, with the words a screen reader announces. Each one says where it goes; there is no \"click here\" or \"more\". (The skip link appears on the first Tab, see row 12.) <b>Check:</b> each label makes sense on its own.", [{ cap: "English page: all links", img }], { width: 1500 });
}

// 12. 2.4.5 Multiple Ways: menu + skip link
{
  const p = await open("en", { showAll: false });
  await p.keyboard.press("Tab"); await p.waitForTimeout(400);
  await markExpr(p, ".skip", "'Skip to content (first Tab)'", { color: "#d1005b", below: true });
  await markExpr(p, "header nav a", "'→ #' + el.getAttribute('href').slice(1)", { color: "#1f6feb", below: true, stagger: true });
  const img = png(await p.screenshot({ clip: { x: 0, y: 0, width: 900, height: 140 } }));
  await p.ctx.close();
  const m = await open("en", { width: 390, height: 844, showAll: false });
  await m.getByRole("button", { name: "Open menu" }).click(); await m.waitForTimeout(800);
  const phone = png(await m.screenshot());
  await m.ctx.close();
  await compose("12-multiple-ways.png", "Row 12 · 2.4.5 Multiple Ways", "It's a one-page site, so this rule only asks that every section can be reached. The menu links to Index, About, Work and Contact; the skip link jumps past the menu; the language button opens the other version. <b>Check:</b> confirm.", [
    { cap: "Desktop: skip link (after one Tab) and menu", img }, { cap: "Phone: the same sections in the menu", img: phone },
  ], { cols: 2, width: 1500 });
}

// 13. 2.4.6 Headings and Labels: what screen readers hear for each heading
{
  const panels = [];
  for (const lang of ["en", "ar"]) {
    const p = await open(lang);
    const names = await p.locator("main").ariaSnapshot();
    await markExpr(p, "h1,h2,h3", "'heading: \"' + ((el.querySelector('.sr-only')||el).textContent.trim()) + '\"'", { color: "#d1005b" });
    panels.push({ cap: lang === "en" ? "English" : "Arabic", img: await full(p) });
    panels.push({ cap: `${lang === "en" ? "English" : "Arabic"}: headings as a screen reader lists them`, code: names.split("\n").filter((l) => /heading/.test(l)).join("\n") });
    await p.ctx.close();
  }
  await compose("13-headings.png", "Row 13 · 2.4.6 Headings and Labels", "Each heading names its section. The dot titles are read as plain words (\"About\", \"Work\", \"Contact\"); the dot pattern is hidden from screen readers. <b>Check:</b> each heading describes what follows it.", panels, { cols: 2 });
}

// 14. 2.5.2 Pointer Cancellation: the code evidence
{
  const app = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
  const at = app.findIndex((l) => l.includes('addEventListener("pointerdown"'));
  const snippet = app.slice(Math.max(0, at - 6), at + 3).join("\n");
  const grep = [];
  for (const dir of ["src", "src/components"]) for (const f of fs.readdirSync(dir)) {
    const fp = path.join(dir, f); if (!fs.statSync(fp).isFile()) continue;
    fs.readFileSync(fp, "utf8").split(/\r?\n/).forEach((l, i) => { if (/pointerdown|mousedown|touchstart|onPointerDown|onMouseDown/i.test(l)) grep.push(`${fp.replace(/\\/g, "/")}:${i + 1}  ${l.trim()}`); });
  }
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  await compose("14-pointer-cancellation.png", "Row 14 · 2.5.2 Pointer Cancellation", "Buttons and links must act when you release the click, so you can slide off to cancel. A search of the site's code for press-down handlers finds only one, and it does nothing visible: it just switches off \"keyboard mode\". Everything else uses a normal click. <b>Check:</b> press a button, drag off it, release: nothing happens.", [
    { cap: "Every press-down handler in the site's code", code: esc(grep.join("\n") || "(none)") },
    { cap: "src/App.jsx: what it does", code: esc(snippet) },
  ], { cols: 1, width: 1400 });
}

// 15. 3.1.2 Language of Parts: the language buttons
{
  const panels = [];
  for (const lang of ["en", "ar"]) {
    const p = await open(lang, { showAll: false });
    await markExpr(p, "header [lang]", "'lang=\"' + el.getAttribute('lang') + '\": ' + el.textContent.trim()", { color: "#d1005b", below: true });
    panels.push({ cap: lang === "en" ? "English page: the Arabic button is marked Arabic" : "Arabic page: the English button is marked English", img: png(await p.screenshot({ clip: { x: 300, y: 0, width: 820, height: 130 } })) });
    await p.ctx.close();
  }
  await compose("15-language-of-parts.png", "Row 15 · 3.1.2 Language of Parts", "Words in the other language are marked, so a screen reader switches voice. (Its hidden label, \"التبديل إلى العربية\" / \"Switch to English\", is marked too.) Tech names like \"C#\" and \"SQL Server\" are proper names and need no mark. <b>Check:</b> confirm.", panels);
}

// 16. 3.2.4 Consistent Identification: same control, same name
{
  const p = await open("en");
  await markExpr(p, "header a[href='#contact'], header button[aria-label*='mode']", "'\"' + (el.getAttribute('aria-label') || el.innerText.trim()) + '\"'", { color: "#1f6feb", below: true });
  await markExpr(p, "main a[href^='https://wa.me'], main a[href^='mailto']", "'\"' + (el.getAttribute('aria-label') || el.innerText.trim()) + '\"'", { color: "#1f6feb", below: true });
  const desk = await full(p); await p.ctx.close();
  const m = await open("en", { width: 390, height: 844, showAll: false });
  await m.getByRole("button", { name: "Open menu" }).click(); await m.waitForTimeout(800);
  const phone = png(await m.screenshot());
  await m.ctx.close();
  await compose("16-consistent-names.png", "Row 16 · 3.2.4 Consistent Identification", "Controls that do the same thing keep the same name everywhere: \"Contact\" in the desktop menu and the phone menu, one name each for email and WhatsApp, one for the theme switch. <b>Check:</b> confirm nothing has two different names.", [
    { cap: "Desktop page: names of the repeated controls", img: desk }, { cap: "Phone menu: same names", img: phone },
  ], { cols: 2 });
}

// All 16 in one long picture
{
  const files = fs.readdirSync(out).filter((f) => /^\d\d-.*\.png$/.test(f)).sort();
  const p = await b.newPage({ viewport: { width: 1400, height: 800 } });
  await p.setContent(`<body style="margin:0;padding:24px;background:#e9e9ec;font:700 30px system-ui"><h1 style="margin:0 0 16px">WCAG AA audit · rows 1–16 to confirm</h1>${files.map((f) => `<img style="display:block;width:1352px;margin-bottom:24px;border-radius:10px" src="${png(fs.readFileSync(path.join(out, f)))}">`).join("")}</body>`, { waitUntil: "load" });
  await p.screenshot({ path: path.join(out, "all-16.png"), fullPage: true });
  await p.close();
  console.log("saved all-16.png");
}
await b.close();
