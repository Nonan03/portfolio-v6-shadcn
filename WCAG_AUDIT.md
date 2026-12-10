# WCAG 2.2 AA audit: portfolio v6-shadcn (full re-test)

**55 criteria: 34 pass, 0 fail, 0 needs you, 21 n/a. Result: meets WCAG 2.2 Level AA** (rows 1–16 confirmed by the owner on 2026-12-05 from the pictures in `wcag-audit/needs-you/`)

**Date:** 2026-12-05 · **Site:** built (`vite build` + `vite preview`), http://localhost:4173 · **Pages:** `/?lang=en` (LTR) and `/?lang=ar` (RTL) · `WCAG_WAIT=5000`

**Key:** 👀 Needs you = the rule needs a human decision; my draft verdict and evidence are given, so you only confirm and tick ☐ · ✅ Pass = measured by the script and screenshots · ➖ N/A = the site has nothing this rule covers · ❌ Fail = none

**Who decides:** *agent* = measured automatically · *judge* = I check every candidate and write a draft, a person confirms · *you* = a person must watch or listen

Evidence: `wcag-audit/results.json`, `wcag-audit/shots/`. Fixes made today, with before/after pictures: `wcag-audit/fixes-123.html` (focus ring, background motion, section titles) and `wcag-audit/fixes.html` (earlier fixes).

| # | ✔ | Verdict | Criterion | Who | Evidence (plain words) | What to do |
|---|---|---|---|---|---|---|
| 1 | ☑ | ✅ Pass | 2.3.1 Three Flashes | you | Confirmed by the owner. The fastest pulse (preloader glow) is about once every 1.6 s, and the dot twinkle is slower. The theme wipe and the name flip happen once each. | Nothing (picture: `wcag-audit/needs-you/01-*.png`) |
| 2 | ☑ | ✅ Pass | 2.2.2 Pause, Stop, Hide | judge | Fixed today; confirmed by the owner. The dot field plays 5 s after the preloader, then rests: 0 pixels changed 8–9 s in (it was 5,245 before). It wakes only while the mouse moves. | Nothing (picture: `wcag-audit/needs-you/02-*.png`) |
| 3 | ☑ | ✅ Pass | 1.4.5 Images of Text | judge | Fixed today; confirmed by the owner. The section titles are now real text shown through a dot mask; there are no images in the headings. They grow at 200% text size (`lang-*-zoom200.png`). The "NE." mark is a logo. | Nothing (picture: `wcag-audit/needs-you/03-*.png`) |
| 4 | ☑ | ✅ Pass | 1.4.11 Non-text Contrast | judge | Fixed today; confirmed by the owner. The light focus ring is now ink at 50% (about 3.4:1 on white) plus a solid ink border; see `lang-en-tab-009.png`. The dark ring is 4.97:1. | Nothing (picture: `wcag-audit/needs-you/04-*.png`) |
| 5 | ☑ | ✅ Pass | 1.3.1 Info and Relationships | judge | Confirmed by the owner. Headings go h1 → h2 About / Work / Contact → h3 "What I work with". Facts are a `dl`; badges and cards are `ul`. axe finds no list or label issues. | Nothing (picture: `wcag-audit/needs-you/05-*.png`) |
| 6 | ☑ | ✅ Pass | 1.3.2 Meaningful Sequence | judge | Confirmed by the owner. The code order (header, hero, about, work, contact, footer) matches the screenshots in EN and AR. | Nothing (picture: `wcag-audit/needs-you/06-*.png`) |
| 7 | ☑ | ✅ Pass | 1.3.3 Sensory Characteristics | judge | Confirmed by the owner. No text in either language refers to shape, colour or position. | Nothing (picture: `wcag-audit/needs-you/07-*.png`) |
| 8 | ☑ | ✅ Pass | 1.4.1 Use of Color | judge | Confirmed by the owner. The active menu item has a sliding pill (a dot on phones) plus `aria-current`; the active filter tab has a raised background. There are no links inside sentences. | Nothing (picture: `wcag-audit/needs-you/08-*.png`) |
| 9 | ☑ | ✅ Pass | 2.4.2 Page Titled | judge | Confirmed by the owner. EN: "Nour Elfitouri — Freelance Software Engineer"; AR: "نور الفيتوري — مواقع وبرامج للشركات". | Nothing (picture: `wcag-audit/needs-you/09-*.png`) |
| 10 | ☑ | ✅ Pass | 2.4.3 Focus Order | judge | Confirmed by the owner. 14 Tab stops in reading order (skip, logo, 4 menu links, language, theme, email, filter, tab panel, 2 Visit links, WhatsApp), mirrored correctly in AR (`lang-*-tab-*.png`). | Nothing (picture: `wcag-audit/needs-you/10-*.png`) |
| 11 | ☑ | ✅ Pass | 2.4.4 Link Purpose | judge | Confirmed by the owner. All 10 links say where they go ("Contact me via email", "Visit ieco.com.ly", "Message me on WhatsApp", and the Arabic equivalents). | Nothing (picture: `wcag-audit/needs-you/11-*.png`) |
| 12 | ☑ | ✅ Pass | 2.4.5 Multiple Ways | judge | Confirmed by the owner. It's a one-page site: the menu and the skip link reach every section, and the language toggle links the two versions. | Nothing (picture: `wcag-audit/needs-you/12-*.png`) |
| 13 | ☑ | ✅ Pass | 2.4.6 Headings and Labels | judge | Confirmed by the owner. Screen readers hear the headings as "About", "Work", "Contact" and "What I work with" (the dot letters are hidden from them), in both languages. | Nothing (picture: `wcag-audit/needs-you/13-*.png`) |
| 14 | ☑ | ✅ Pass | 2.5.2 Pointer Cancellation | judge | Confirmed by the owner. Nothing acts on press-down. The only `pointerdown` listener turns off keyboard mode; links and buttons act on click. | Nothing (picture: `wcag-audit/needs-you/14-*.png`) |
| 15 | ☑ | ✅ Pass | 3.1.2 Language of Parts | judge | Confirmed by the owner. The "ع" button has `lang="ar"` on the EN page, and "EN" has `lang="en"` on the AR page. Tech names on the AR page are proper names. | Nothing (picture: `wcag-audit/needs-you/15-*.png`) |
| 16 | ☑ | ✅ Pass | 3.2.4 Consistent Identification | judge | Confirmed by the owner. The same controls keep the same names throughout each language. | Nothing (picture: `wcag-audit/needs-you/16-*.png`) |
| 17 | ☑ | ✅ Pass | 1.3.4 Orientation | agent | `orientation.sideways` false, no "rotate" message; `lang-*-landscape.png` look complete. | Nothing |
| 18 | ☑ | ✅ Pass | 1.4.3 Contrast (Minimum) | agent | axe flagged 1 badge ("Windows Forms") while it was still fading in: 4.17:1 in EN and 2.71:1 in AR, a different value each time. Re-checked after the fade: 0 contrast violations on both pages. Dot titles: brand red is 6.1:1 on white and 6.7:1 in dark. | Nothing |
| 19 | ☑ | ✅ Pass | 1.4.4 Resize Text | agent | `zoom.sideways` false at 200% on both pages; `lang-*-zoom200.png` show no clipping. | Nothing |
| 20 | ☑ | ✅ Pass | 1.4.10 Reflow | agent | Both pages are exactly 320 px wide at 320 px (`reflow.sideways` false); `lang-*-320.png`. | Nothing |
| 21 | ☑ | ✅ Pass | 1.4.12 Text Spacing | agent | `spacing.clipped` is empty on both pages; `lang-*-spacing.png`. | Nothing |
| 22 | ☑ | ✅ Pass | 1.4.13 Content on Hover or Focus | agent | `hover` lists only the native `title` on the theme toggle, which the browser controls. No custom tooltips. | Nothing |
| 23 | ☑ | ✅ Pass | 2.1.1 Keyboard | agent | `keyboard.unreachable` is empty: all 14 stops can be reached on both pages. | Nothing |
| 24 | ☑ | ✅ Pass | 2.1.2 No Keyboard Trap | agent | `keyboard.trap` is null. The mobile menu closes on Escape. | Nothing |
| 25 | ☑ | ✅ Pass | 2.4.1 Bypass Blocks | agent | `skipLink` true (the first Tab shows "Skip to content" / "تخطَّ إلى المحتوى"); `hasMain` true. | Nothing |
| 26 | ☑ | ✅ Pass | 2.4.7 Focus Visible | agent | `keyboard.invisible` is empty on both pages. | Nothing |
| 27 | ☑ | ✅ Pass | 2.4.11 Focus Not Obscured | agent | `keyboard.obscured` is empty on both pages. | Nothing |
| 28 | ☑ | ✅ Pass | 2.5.3 Label in Name | agent | `labelInName` is empty on both pages. | Nothing |
| 29 | ☑ | ✅ Pass | 2.5.8 Target Size | agent | `targets` is empty on both pages. | Nothing |
| 30 | ☑ | ✅ Pass | 3.1.1 Language of Page | agent | EN `lang="en" dir="ltr"`; AR `lang="ar" dir="rtl"`. | Nothing |
| 31 | ☑ | ✅ Pass | 3.2.1 On Focus | agent | `keyboard.navigated` is null: focusing never changes the page. | Nothing |
| 32 | ☑ | ✅ Pass | 3.2.3 Consistent Navigation | agent | `navOrder` is empty: the menu order matches in EN and AR. | Nothing |
| 33 | ☑ | ✅ Pass | 3.2.6 Consistent Help | agent | `help`: the Contact link sits in the header on both pages. | Nothing |
| 34 | ☑ | ✅ Pass | 4.1.2 Name, Role, Value | agent | axe finds no name, role or value violations; every Tab stop has a name and a role. | Nothing |
| 35 | – | ➖ N/A | 1.1.1 Non-text Content | judge | `images` is empty. The dot field, preloader and decorative dots are `aria-hidden`. | Nothing |
| 36 | – | ➖ N/A | 1.2.1 Audio-only and Video-only | you | `media` is empty on both pages. | Nothing |
| 37 | – | ➖ N/A | 1.2.2 Captions (Prerecorded) | you | `media` is empty. | Nothing |
| 38 | – | ➖ N/A | 1.2.3 Audio Description or Media Alternative | you | `media` is empty. | Nothing |
| 39 | – | ➖ N/A | 1.2.4 Captions (Live) | you | No live streams. | Nothing |
| 40 | – | ➖ N/A | 1.2.5 Audio Description (Prerecorded) | you | `media` is empty. | Nothing |
| 41 | – | ➖ N/A | 1.3.5 Identify Input Purpose | agent | `inputs` is empty: no form. | Nothing |
| 42 | – | ➖ N/A | 1.4.2 Audio Control | agent | `media` is empty; the theme click sound only plays when pressed. | Nothing |
| 43 | – | ➖ N/A | 2.1.4 Character Key Shortcuts | judge | No single-key shortcuts in `src/`. | Nothing |
| 44 | – | ➖ N/A | 2.2.1 Timing Adjustable | judge | No time limits or timed redirects. | Nothing |
| 45 | – | ➖ N/A | 2.5.1 Pointer Gestures | judge | No pinch, swipe or path gestures. | Nothing |
| 46 | – | ➖ N/A | 2.5.4 Motion Actuation | judge | No devicemotion or deviceorientation. | Nothing |
| 47 | – | ➖ N/A | 2.5.7 Dragging Movements | judge | Nothing is dragged. | Nothing |
| 48 | – | ➖ N/A | 3.2.2 On Input | agent | `inputs` is empty. | Nothing |
| 49 | – | ➖ N/A | 3.3.1 Error Identification | judge | No forms. | Nothing |
| 50 | – | ➖ N/A | 3.3.2 Labels or Instructions | judge | No forms. | Nothing |
| 51 | – | ➖ N/A | 3.3.3 Error Suggestion | judge | No forms. | Nothing |
| 52 | – | ➖ N/A | 3.3.4 Error Prevention | judge | No payments or legal steps. | Nothing |
| 53 | – | ➖ N/A | 3.3.7 Redundant Entry | judge | No multi-step forms. | Nothing |
| 54 | – | ➖ N/A | 3.3.8 Accessible Authentication | judge | No login. | Nothing |
| 55 | – | ➖ N/A | 4.1.3 Status Messages | judge | No forms or status messages. | Nothing |

**Last step (people only):** listen to the site with a screen reader (NVDA on Windows), and ask a disabled user to try it.
