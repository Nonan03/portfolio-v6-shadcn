// Screenshots for WCAG fixes 1-3. Usage: node wcag-audit/shoot-123.mjs <before|after> [baseUrl]
import { chromium } from "playwright";
import fs from "fs";

const tag = process.argv[2] || "before";
const base = process.argv[3] || "http://localhost:5174";
const out = "wcag-audit/fixes-123";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: "light" });
await ctx.addInitScript(() => { try { localStorage.setItem("theme", "light"); } catch {} });
const page = await ctx.newPage();
await page.goto(`${base}/?lang=en`, { waitUntil: "networkidle" });
await page.waitForTimeout(5000); // preloader + name animation

// 2. Hero (the pause button was removed, kept for reference)
await page.screenshot({ path: `${out}/2-${tag}.png` });

// 1. Keyboard focus ring on the email button, light mode
for (let i = 0; i < 20; i++) {
  await page.keyboard.press("Tab");
  if (await page.evaluate(() => document.activeElement?.getAttribute("href")?.startsWith("mailto"))) break;
}
await page.waitForTimeout(400);
const box = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
const pad = 40;
await page.screenshot({ path: `${out}/1-${tag}.png`, clip: { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2 } });

// (fix 3 was dropped) Section heading "About"
await page.mouse.click(5, 5).catch(() => {});
await page.evaluate(() => document.getElementById("about").scrollIntoView({ block: "start", behavior: "instant" }));
await page.waitForTimeout(1500);
const h = await page.evaluate(() => { const r = document.getElementById("about-title").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
await page.screenshot({ path: `${out}/3-${tag}.png`, clip: { x: Math.max(0, h.x - 30), y: Math.max(0, h.y - 30), width: Math.min(700, h.width + 60), height: h.height + 60 } });

await browser.close();
console.log("saved", tag);
