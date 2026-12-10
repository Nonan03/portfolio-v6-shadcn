// WCAG 2.2.2 proof: is the dot field still moving 8 s after the page appears?
// Takes two frames 1 s apart and marks every changed pixel in red. Usage: node wcag-audit/shoot-motion.mjs <before|after> [baseUrl]
import { chromium } from "playwright";
const tag = process.argv[2] || "after"; const base = process.argv[3] || "http://localhost:5174";
const out = "wcag-audit/fixes-123";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => localStorage.setItem("theme", "dark"));
const p = await ctx.newPage();
await p.goto(`${base}/?lang=en`);
await p.waitForFunction(() => !document.documentElement.classList.contains("preloading"), null, { timeout: 15000 });
const t0 = Date.now();
await p.waitForTimeout(8000);
const grab = () => p.evaluate(() => { const c = document.getElementById("field"); return c.toDataURL(); });
const a = await grab(); await p.waitForTimeout(1000); const z = await grab();
const shot = await p.screenshot({ type: "png" });
const changed = await p.evaluate(async ([a, z, shot]) => {
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const [ia, iz, is] = await Promise.all([load(a), load(z), load("data:image/png;base64," + shot)]);
  const w = ia.width, h = ia.height;
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, w, h).data;
  x.clearRect(0, 0, w, h); x.drawImage(iz, 0, 0); const dz = x.getImageData(0, 0, w, h).data;
  // Page screenshot, darkened, with changed pixels in bright red
  x.clearRect(0, 0, w, h); x.drawImage(is, 0, 0, w, h); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, 0, w, h);
  const img = x.getImageData(0, 0, w, h); let n = 0;
  for (let i = 0; i < da.length; i += 4) {
    if (Math.abs(da[i] - dz[i]) + Math.abs(da[i + 1] - dz[i + 1]) + Math.abs(da[i + 2] - dz[i + 2]) + Math.abs(da[i + 3] - dz[i + 3]) > 8) {
      n++; img.data[i] = 255; img.data[i + 1] = 40; img.data[i + 2] = 60; img.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  window.__diff = c.toDataURL();
  return n;
}, [a, z, shot.toString("base64")]);
const data = await p.evaluate(() => window.__diff);
(await import("fs")).writeFileSync(`${out}/2-${tag}.png`, Buffer.from(data.split(",")[1], "base64"));
console.log(`${tag}: ${changed} pixels changed between ${Math.round((Date.now() - t0) / 1000) - 1}s and ${Math.round((Date.now() - t0) / 1000)}s after the page appeared`);
await b.close();
