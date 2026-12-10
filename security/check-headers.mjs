// Tests the built site with the security headers from vercel.json applied, and reports anything they block.
// It also checks that the inline script's hash in the CSP still matches index.html (it changes whenever that script is edited).
// Usage: npx vite build && npx vite preview --port 4173   then   node security/check-headers.mjs
import { chromium } from "playwright";
import fs from "fs";
import crypto from "crypto";

const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
const extra = Object.fromEntries(cfg.headers[0].headers.map((h) => [h.key.toLowerCase(), h.value]));
const problems = [];

// Browsers hash inline scripts after turning CRLF into LF, so do the same
const html = fs.readFileSync("dist/index.html", "utf8");
for (const [, body] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
  const hash = "sha256-" + crypto.createHash("sha256").update(body.replace(/\r\n?/g, "\n"), "utf8").digest("base64");
  if (!extra["content-security-policy"].includes(hash)) problems.push(`Inline script hash missing from the CSP: '${hash}'`);
}

delete extra["strict-transport-security"]; // localhost is http
extra["content-security-policy"] = extra["content-security-policy"].replace("; upgrade-insecure-requests", "");
const b = await chromium.launch();
let fontsOk = false;
for (const [lang, w] of [["en", 1280], ["ar", 1280], ["en", 390]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
  await ctx.route("http://localhost:4173/**", async (route) => {
    const r = await route.fetch();
    route.fulfill({ response: r, headers: { ...r.headers(), ...extra } });
  });
  await ctx.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => console.error(`CSP blocked ${e.violatedDirective}: ${e.blockedURI}`)));
  const p = await ctx.newPage();
  p.on("console", (m) => { if (m.type() === "error") problems.push(`${lang}/${w}px: ${m.text()}`); });
  p.on("pageerror", (e) => problems.push(`${lang}/${w}px: JS error ${e.message}`));
  await p.goto(`http://localhost:4173/?lang=${lang}`);
  await p.waitForTimeout(5000);
  fontsOk = await p.evaluate(() => document.fonts.check("700 16px Ubuntu"));
  if (await p.evaluate(() => document.documentElement.lang) !== lang) problems.push(`${lang}: the inline theme/language script did not run`);
  if (w > 600) {
    const before = await p.evaluate(() => document.documentElement.dataset.theme);
    await p.getByRole("button", { name: /dark mode|light mode|الوضع/ }).click();
    await p.waitForTimeout(2500); // the theme changes after its wipe animation
    if (before === (await p.evaluate(() => document.documentElement.dataset.theme))) problems.push(`${lang}: theme did not switch`);
    for (let y = 0; y < 3500; y += 500) { await p.mouse.wheel(0, 500); await p.waitForTimeout(250); }
    await p.locator("#work [data-slot=card]").first().hover();
    await p.waitForTimeout(500);
    await p.getByRole("button", { name: lang === "en" ? /العربية/ : /English/ }).click();
    await p.waitForTimeout(1500);
    if ((await p.evaluate(() => document.documentElement.lang)) === lang) problems.push(`${lang}: language did not switch`);
  } else {
    await p.getByRole("button", { name: "Open menu" }).click();
    await p.waitForTimeout(600);
    await p.keyboard.press("Escape");
  }
  await ctx.close();
}
await b.close();
if (!fontsOk) problems.push("Google Fonts did not load");
console.log(problems.length ? "PROBLEMS:\n" + problems.join("\n") : "OK: no CSP violations, no console errors, fonts load, theme and language switch, inline script runs.");
process.exitCode = problems.length ? 1 : 0;
