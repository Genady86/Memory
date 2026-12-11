# M2.0 - Final Quality Assurance

Date: 2026-12-11. Baseline: a9defac. Verdict: FUNCTIONAL PASS / PARTIAL DESIGN & ACCESSIBILITY ACCEPTANCE.
This is an internal engineering review, not an academy certificate.

## Scope and sources
- Unmodified official checklist: memory-checklist.md (SHA-256 verified).
- Official [HTML conventions](https://docs.google.com/document/d/1qI49pHzrxVKayE1xHW8tp8sgM85GEjhFMZ3nfp674zQ/edit) and [TypeScript conventions](https://docs.google.com/document/d/1NpzBN6BmUQvWc1KRzN_Y3cC8gGe4Q1fdWMQ5U0Lt5nY/edit) were reopened and read.
- All 17 application TypeScript files, index.html, settings and game/result styles, configuration and existing tests inspected. No additional dependencies.
- Previous Figma references and open deviations documented in m1-6-figma-sync.md.

## Corrections
- Assign card IDs after shuffling; accessible covered-card numbering follows position rather than revealing pairs.
- Consumed timer callbacks invalidate their generation, preventing repeated notifications.
- Matched cards removed from sequential tab navigation; live round status includes both scores and current player.
- Shared DOM helper replaces duplicate home-screen helper.
- Semantic group roles for score and settings summary; improved radio markup formatting.
- Two-space indentation in configuration files.
- Decorative controller animation ends after five seconds, with reduced-motion support.
- Accessible score/active-player foreground colors and Games confirmation button improved. Card assets and back colors unchanged. Some foreground colors differ intentionally from Figma.

## Verification
- npm test: 15/15.
- npm run test:browser: final run PASS, exit 0. Production build 502ms, 19 modules; zero browser errors.
- 72 configurations (four themes x two starters x three sizes x three viewports), 12 complete 4x4 outcome rounds, plus complete 4x6 and 6x6 rounds. Both large-board rounds tested early result exit and old timer isolation.
- Completion with an open exit dialog tested in 12 rounds. Covered labels, matched-card tab order, exit/cancel, keyboard, stale timers and reset verified.
- 24 layout checks across six additional viewport runs, with 390x844 also in gameplay regression.
- 28 targeted rendered text contrast readings in game header/status and exit dialog; minimum 4.62:1. First full run failed at 3.30:1 (Code Vibes orange), 3.31:1 (blue) and 4.41:1 (Games blue); corrected and reran successfully.
- 76 original asset hashes, original ZIP and checklist verified unchanged. 24 new screenshots recorded by browser suite.
- Code audit: 17 TS files, 59 named functions/methods, maximum 14 physical lines; 39 unique HTML IDs. Reproducible command: node tests/code-audit.mjs.

## Official convention review
| Rule group | Finding |
|---|---|
| HTML semantics and heading hierarchy | main, sections, headers, fieldsets, legends, figure/figcaption and dialog appropriate; screen headings; divs used for grouping/layout. |
| HTML readability and English names | consistent indentation, meaningful IDs/classes, radio markup improved. |
| HTML accessibility | alt attributes present; decorative graphics intentionally empty; card accessible name changes with state; labeled forms/dialog; score groups and live status. Tables, email links and nav lists not applicable to this app. |
| HTML text semantics | headings, paragraphs, strong and spans used appropriately. |
| HTML metadata and separation | doctype, lang, UTF-8, title and favicon present; presentation in SCSS; no inline handlers or placeholder copy. |
| HTML validity | targeted source and browser checks passed; no independent full HTML-validator run. Card template image src set before insertion at runtime. |
| TS file names, identifiers and indentation | 17 application files checked; kebab-case filenames, PascalCase types/classes, camelCase functions, UPPER_CASE typed constants, 2-space indentation. |
| TS function size and documentation | 59 named functions/methods, max 14 lines, TSDoc presence checked; inline callbacks considered separately. |
| TS typing and style | strict TypeScript build passes, no any, explicit application signatures, semicolons and local imports; configuration imports third-party first. |
| TS Clean Code | small modules, named timing constants, no inline HTML, shared DOM helper, clear selection conditions. |
The convention audit combines manual review and targeted regex checks; not an exhaustive AST-based lint or formal HTML certification. Tests are JavaScript tooling, not application TypeScript.

## Remaining acceptance limitations
- Pixel-identical Figma acceptance cannot be claimed: original result pawn, scale, confetti and exit icon, October Devanagari/Hannotate SC, exact remaining theme frames, 4x6 spacing and controller animation timing are not verified. Prior M1.6 design notes apply.
- Contrast changes and finite animation deliberately prioritize usability over exact colors/timing. Dialog affirmative wording and result transition are implementation decisions.
- No complete WCAG audit, actual screen-reader testing, Firefox/Safari or physical-device testing. Contrast measurements cover game header/status/dialog only, not every rendered state or result/preview element. Browser runner uses Chromium with emulated viewports.
- No public deployment in this phase; confirm rights to original design assets before publishing.
- Functional requirements pass in tested scope. Homescreen visual acceptance and full formal HTML/TS convention certification remain partial; no claim that academy has approved submission.
