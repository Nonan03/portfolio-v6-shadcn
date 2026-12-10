// Checks that the section titles are real text (WCAG 1.4.5). Usage: node wcag-audit/verify-145.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] || "http://localhost:5174";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto(`${base}/?lang=en`); await p.waitForTimeout(4500);
const words = await p.$$eval(".dot-word", (l) => l.map((e) => e.textContent));
const svgs = await p.$$eval("h2 svg", (l) => l.length);
const h1 = await p.$eval("#about-title .dot-text", (e) => e.getBoundingClientRect().height);
await p.evaluate(() => (document.documentElement.style.fontSize = "200%")); await p.waitForTimeout(300);
const h2 = await p.$eval("#about-title .dot-text", (e) => e.getBoundingClientRect().height);
await p.evaluate(() => (document.documentElement.style.fontSize = ""));
// Hover a project card: the Work title should spell it
await p.evaluate(() => document.getElementById("work").scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(1200);
const card = await p.$("#work [data-slot=card]"); await card.hover(); await p.waitForTimeout(800);
const hoverWord = await p.$eval("#work-title .dot-word", (e) => e.textContent);
const name = await p.$eval("#work-title", (e) => e.innerText.trim());
await p.emulateMedia({ forcedColors: "active" }); await p.waitForTimeout(300);
const forced = await p.$eval("#about-title .dot-word", (e) => getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage);
console.log({ words, svgsInHeadings: svgs, heightNormal: Math.round(h1), heightAt200pctText: Math.round(h2), hoverWord, forcedColorsMask: forced });
await b.close();
