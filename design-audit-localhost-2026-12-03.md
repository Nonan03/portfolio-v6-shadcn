# Design review: v6 portfolio (http://localhost:5174/), 2026-12-03

Evidence: local renders in Microsoft Edge via Playwright at 375×812, 768×1024 and 1440×900; English and Arabic; dark and light; reduced motion; after waiting for the preloader and scrolling so every section reveal fired. In-page probes for fonts, colors, headings, touch targets, overflow and console errors. No automated design lint ran. Mode: **Experience** (personal portfolio).

## First impression

The site communicates **a competent, specific engineer who builds sites for local companies**. I notice the crimson outlined surname doing the heavy lifting against a near-black ground, with the dot field quietly echoing the dot-matrix section labels. The first three things my eye goes to are: **the name**, **the crimson CTA**, **the dot field on the right**, which is the intended order. One word: **assured**.

Page areas: floating nav (wayfinding), hero (who, what, one action), About (credentials), Work (proof with live links), Contact (one action), footer strip (time and languages). All nameable in two seconds.

Trunk test: PASS for a one-page site (name and mark, active section highlighted in nav, sections listed, one obvious action per section; search not applicable).

## Inferred design system

- Fonts: Ubuntu (UI and display), Fira Code (labels, tags, dates), IBM Plex Sans Arabic (Arabic). Three families: at the limit, all with a job.
- Colors: 11 unique values in dark mode, one accent (crimson `--brand`), warm neutrals. Coherent.
- Headings: h1 96px/700; h2s are the dot-matrix boards (visually ~26px, real text screen-reader only); one h3 at 14px. No skipped levels.
- No horizontal overflow at any width; no console errors in any of the 10 renders.

## Findings

| ID | Impact | Category | Finding | Status |
|---|---|---|---|---|
| FINDING-101 | High | Typography | On the Arabic page, everything set in the mono face (role line under the nav, "منشور"/"مشروع" card labels, footer) fell back to a system monospace with broken-looking joins. Cause: the Arabic font override lived inside `@layer components`, and the unlayered theme tokens beat any layered rule. | **Fixed, verified** (moved the `html[lang="ar"]` token block out of the layer; `src/index.css`) |
| FINDING-102 | High | Content | In Arabic, "C#" rendered as "#C" in the intro, the desktop app card and the tech badges (bidi reorders the trailing `#`). | **Fixed, verified** (left-to-right mark after `C#` in `src/i18n.jsx` and `src/data.js`; `dir="ltr"` on tech badges in `About.jsx` and `Work.jsx`) |
| FINDING-007 | Medium | Color | Light theme body and nav text is maroon (`--muted-foreground: oklch(0.29 0.096 35.6)`) next to near-neutral headings. Contrast is fine; the hue clash remains. | Deferred: your theme choice (carried from last review) |
| FINDING-103 | Polish | Interaction | Work filter tabs are 29px tall on desktop (they are 44px on touch screens, so this is pointer-only). | Deferred |
| FINDING-010 | Polish | Content | Application cards show "—" where the date goes. Add a year or drop the slot. | Deferred: needs your dates |
| FINDING-104 | Polish | AI slop | The tracked uppercase mono line above the name is the "tiny tracked mono label" template tell. It carries real information (role, city), so it earns its place, but it is the most generic element on the page. | Deferred |
| FINDING-105 | Polish | Content | On the Arabic page the dot-matrix section labels still spell ABOUT / WORK / CONTACT. | Deferred: needs Arabic dot glyphs or a different label |
| FINDING-106 | Polish | Motion | Every section uses the same fade, rise and unblur entrance. | Deferred: requested by you |

## Goodwill

```
Goodwill: 70 ████████████████████░░░░░░░░░░
  Load:     70 → 60  (-10 preloader holds the page ~1.5s, deliberate)
  Hero:     60 → 70  (+10 top task obvious: one email CTA)
  Work:     70 → 75  (+5 live links straight to the client sites)
  Contact:  75 → 80  (+5 WhatsApp with a prefilled message)
  FINAL: 80/100 (healthy)
```

## Scores

| | Baseline (today, before fixes) | Final |
|---|---|---|
| Design score | A- | **A** |
| AI slop score | A- | **A-** |

Against the 2026-12-02 baseline (`design-baseline-2026-12-02.json`): design B+ → A, AI slop B → A-. Resolved since then: 005 on touch screens, 006, 008, 009, 011. Still open: 007, 010.

## Quick wins

1. FINDING-010: put real years on the two application cards.
2. FINDING-007: if the maroon wasn't intentional, set light `--muted-foreground` to a neutral such as `oklch(0.45 0.01 286)`.
3. FINDING-103: `min-h-11` on the filter tabs at all widths.

## Summary

Findings: 8. Fixes applied: 2 (verified 2, best-effort 0, reverted 0). Deferred: 6. No git repo, so no commits; originals backed up before editing.

> Design review found 8 issues, fixed 2. Design score A- → A, AI slop score A- → A-.
