# Design audit: v6-shadcn (localhost:5173), 2026-12-02

**Evidence:** local render in headless Microsoft Edge (Playwright) at 375×812, 768×1024 and 1440×900 in both themes, plus in-page probes. No automated design lint ran.
**Classifier:** PERSUADE (a freelance portfolio; the win is a WhatsApp message).
**Scope:** the single page (Index / About / Work / Contact sections).

## Scores

| | Baseline | Final |
|---|---|---|
| Design score | **C+** | **B+** |
| AI slop score | **B**: a real person's real work, with a few template tells (tracked mono kicker labels, decorative dot field) | **B** |

| Category | Baseline | Final |
|---|---|---|
| Visual hierarchy | B | A |
| Typography | B | B |
| Spacing & layout | B+ | A |
| Color & contrast | D | B |
| Interaction states | B+ | B+ |
| Responsive | B | A |
| Content | A- | A- |
| AI slop | B | B |
| Motion | A | A |
| Performance | A | A |

## First impression (baseline)

- The site communicates **a competent, no-nonsense local engineer**.
- I notice **a hard field of black dots running straight through the hero copy**, and the "dark mode" toggle does nothing visible.
- The first 3 things my eye goes to are: **the NOUR / ELFITOURI name**, **the black dot grid**, **the crimson WhatsApp button**. The dot grid should not be second.
- One word: **interrupted**.

## Root cause of the three high-impact findings

The shadcn theme pasted into `src/index.css` replaced v6's own token block. It also keyed dark mode to a `.dark` class, which the site never sets (it uses `<html data-theme>`), and its `@custom-variant dark (&:is(.dark *))` overrode the correct variant on line 6.

## Findings

| ID | Impact | Category | Finding | Status |
|---|---|---|---|---|
| FINDING-001 | High | Color | Dark theme never applied: toggle showed the moon but the page stayed white; shadcn `dark:` utilities were dead | **Fixed, verified**: `.dark` → `[data-theme="dark"]`, removed the duplicate `@import "tailwindcss"` and the overriding `@custom-variant`, added `color-scheme` per theme |
| FINDING-002 | High | Hierarchy | Dot field painted opaque black dots over the hero text (desktop right half, whole hero on mobile). `--dot-a/-b/-strength` undefined → `rgba(NaN…)` rejected → canvas default black, losing all alpha and the left-side fade | **Fixed, verified**: dot tokens defined from the theme (crimson → ink in light; lifted crimson → off-white in dark) |
| FINDING-003 | High | Color | `--brand`, `--brand-2`, `--surface`, `--row-hover` undefined: eyebrow, section labels, "NE." dot, active-nav dot, email underline, copy-check icon and `::selection` lost their accent | **Fixed, verified**: tokens defined (brand = theme primary in light, `oklch(0.70 0.17 16.9)` in dark) |
| FINDING-004 | Medium | Spacing | Pasted dark theme had `--radius: 1.85rem` vs `0.625rem` in light: every corner would change shape on theme toggle | **Fixed, verified**: both 0.625rem |
| FINDING-005 | Medium | Interaction | Touch targets under 44px: Work filter tabs 29px tall, copy-email button 28×28, email link 24px tall | Deferred (component JSX change) |
| FINDING-006 | Medium | Typography | Text under 12px: tech tags and meta labels at 10.88px and 11.2px | Deferred |
| FINDING-007 | Medium | Color | Light theme `--muted-foreground` is `oklch(0.29 0.096 35.6)`, a warm maroon, so body copy and nav read dark red next to cool neutral headings and compete with the crimson CTA | Deferred: it's the theme you chose, so your call |
| FINDING-008 | Medium | Color | Dark theme `--primary` is near-white, so the main CTA loses the brand crimson in dark mode | Deferred: theme decision |
| FINDING-009 | Polish | Typography | `--tracking-normal: 0.025em` letter-spaces all lowercase body text | Deferred |
| FINDING-010 | Polish | Content | Web/Desktop application cards show "—" in the date slot | Deferred |
| FINDING-011 | Polish | Code hygiene | `index.css` still has two `@theme inline` blocks and two `@layer base` blocks from the paste; the later ones win | Deferred |

## Quick wins (under 30 min each)

1. FINDING-005: give the filter tabs and copy button `min-h-11` (44px) on touch screens.
2. FINDING-006: raise tags/meta labels to 12px.
3. FINDING-007: swap light `--muted-foreground` to a neutral gray (e.g. `oklch(0.45 0.01 286)`) if the maroon wasn't intentional.
4. FINDING-008: point the dark CTA at `--brand` instead of `--primary`.

## Summary

- Findings: 11. Fixed: 4 (verified 4, best-effort 0, reverted 0). Deferred: 7.
- Files changed: `src/index.css` only (CSS-only). Original backed up at `C:\Users\AL-NOOR\AppData\Local\Temp\claude\601765911957f937\ff3953c3-0252-40c5-bc64-df29cc64a8a4\scratchpad\backup\index.css.orig`.
- No git repo, so there are no commits; each fix is logged above.
- Console errors: 0 before and after. No horizontal scroll at any width.

> Design review found 11 issues, fixed 4. Design score C+ → B+, AI slop score B → B.
