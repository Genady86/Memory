# M1.2 - Theme Engine & Card System

Date: 2026-12-11. Baseline: 9100bc5 (accepted M1.1.2).
Status: FUNCTIONAL PASS for card system; full game logic and pixel-perfect Figma acceptance remain open.

## Implementation
- src/types/card.ts: typed motif, card and board dimensions.
- src/config/card-catalog.ts: 72 verified original motifs, 18 per theme; deployment-relative asset URLs.
- src/game/deck.ts: 4x4 / 4x6 / 6x6 board dimensions, random unique motif selection and Fisher-Yates shuffle. Each motif occurs exactly twice; each card has an independent ID and state.
- src/screens/card-view.ts: reusable native button cloned from the HTML template, original front and back artwork, ARIA labels and pressed state.
- src/screens/game-board.ts: applies theme, selected player and dimensions; builds and clears the board.
- Settings now opens a real card preview and Exit game returns to settings. Starting again creates a fresh deck.
- SCSS: 3D perspective, preserve-3d, rotateY(180deg), hidden backfaces, keyboard focus indicator, reduced-motion support.
- Original local fonts and existing artwork retained. No added dependencies.

## Figma decisions
- Code Vibes: verified 120px square desktop cards; 4x4 width 528px with 16px gaps; 6x6 width 750px with 6px gaps.
- 4x6 is interpreted as four rows and six columns, 800px wide with 16px gaps; the exact reference for this layout is not yet available.
- Content width capped at 1217px from the Code Vibes header reference. Explicit 1440px widescreen breakpoint, full-width background. Smaller screens use a fluid board and tighter gaps.
- Theme colors and font families use the previously extracted design tokens. Other theme-specific header/layout details and missing original icon/typography assets require further design review.
- Flip duration 450ms ease-in-out is an implementation choice, not a verified Figma timing specification.
- The temporary preview hint is intentionally visible; scoring remains zero and the selected current player is displayed but not switched. Independent card flipping is intentional in this milestone, not final game rules.

## Verification
- Baseline integrity: 76/76 original asset hashes checked.
- Production build: PASS (15 modules, 513ms, no TypeScript or build errors).
- Chromium production preview, cache disabled: 1440x1024, 1920x1080, 390x844.
- 24 combinations per viewport (4 themes x 2 player colors x 3 dimensions), 72/72 total.
- 3648 programmatic flip state changes (1216 per viewport); exact card and pair counts, unique IDs, image decoding, theme mapping, grid dimensions, covered initial state and clearing on exit verified.
- All 72 original motifs observed; 72 distinct shuffled board sequences in this sample.
- Six native Space-key activation checks passed, with measured final 180-degree transform, 0.45s transition and hidden backface. Reduced-motion transition duration 0s. Zero browser errors.
- First keyboard test using CDP Enter without a complete key sequence failed; re-tested with focus emulation and native Space events, passed.
- Ten screenshots saved; Code Vibes desktop/mobile and flipped Games screenshots visually inspected.
- Browser checks were run via an inline Node/CDP harness; JSON evidence preserved. Harness not yet committed as a reusable test runner.
- No full game rule, winner, scoring or match-lock acceptance is claimed.

## Evidence
- docs/m1-2-test-report.json
- docs/m1-2-board-*.png
- docs/m1-2-flipped-*.png
- docs/m1-2-code-audit.json

## Next milestone
M1.3: move card interaction into a round controller; limit to two open cards, compare motif IDs, lock input during evaluation, retain matched cards and safely reset timers on exit. M1.4 will complete score and player-turn behavior.
