# M1.1.1 - Figma synchronization (partial)

Date: 2026-12-11. Baseline: 8dbd698.

## Evidence-backed changes
- Home frame reference 1440 x 1024: #303131, #F0EA6E, exact intro text, 140px heading, 250 x 98px Play button and one decorative controller at 5% opacity.
- Settings: white background, 1103px maximum layout width, 54px heading, 24px labels, 20px options, 24px radios, 54px group gaps, #F6F6F6 summary, #DBDBD6 disabled state, #A3A1A1 disabled text.
- Code Vibes preview: supplied exact background and card gradients, #E8F3F0 front, 460 x 412 reference dimensions.
- Existing TypeScript settings and game configuration handoff unchanged.
- CSS remains responsive; no additional dependencies.

## Next board reference (not implemented here)
- Code Vibes 4 x 4: 120px cards, 16px gaps, approximately 528px board.
- Code Vibes 6 x 6: 120px cards, approximately 6px gaps, approximately 750px board.
- Header: 1217px reference width; scores use Red Rose 24px bold; Code Vibes player colors #2BB1FF and #F58E39.
- Result frames: #303131 background; #4DD5BC accent; Red Rose typography. Actual result screens remain to be implemented.

## Regression evidence
- npm run build successful (TypeScript + Vite).
- Chromium at 1440 x 1024 and 390 x 844: 24 settings combinations each, all 48 passed; no browser errors or horizontal document overflow.
- Desktop Play button measured 250 x 98px at y=652.96875 (reference y=653); heading 140px.
- Test report: design-sync-test-report.json. Four screenshots: design-sync-home-figma.png, design-sync-home-mobile.png, design-sync-settings-figma.png, design-sync-settings-mobile.png.

## Open visual work
- Red Rose and Almarai family names declared, but local original font binaries are absent; fallback rendering is not final.
- Original controller, card back mark, card motifs and other image assets not yet available; current SVGs are substitutes.
- Settings frame layout, button icon/details and other theme gradients/typography require further synchronization against full original exports. Mobile layout is an adaptation, not a supplied Figma mobile frame.
- No claim of pixel-perfect or full Figma acceptance.
