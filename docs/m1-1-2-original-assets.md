# M1.1.2 - Original Asset Integration

Date: 2026-12-11. Baseline: e19f3fe.
Status: asset integration and functional regression PASS; full Figma comparison remains open.

## Source and provenance
- Original Memory.zip preserved unchanged at docs/figma-source/Memory.zip.
- SHA-256: 4115a5fd1dcfb1b24f03c0918d03827e6d4dd94d8d398e33e60fbc1481fc0c7f.
- Original archive has 24 entries (one SVG and 23 PNGs). Unpacked duplicate is excluded from Git.
- 72 motifs: 18 SVG paths isolated from Code Vibes, 18 embedded Games PNGs, 18 DA Projects PNGs from the ZIP, 18 embedded Food PNGs.
- Additional original assets: controller, Play arrow, palette, card back mark.
- Source mapping and SHA-256 for 76 assets: docs/figma-source/asset-manifest.json.
- Direct embedded-image extraction avoids the malformed tiling in the full SVG render. SVG vector motifs preserve their original paths and referenced definitions.
- Original archive and source evidence are local only; check rights before any public repository or deployment.

## Fonts
- Seven TTF files from the official https://github.com/google/fonts repository, five families: Red Rose, Almarai, Orbitron, Figtree, Delius Unicase.
- All five associated OFL license files preserved alongside the fonts. No runtime external font request required.
- October Devanagari and Hannotate SC not acquired; provenance/license not established.
- Family matches the design; exact font release used in Figma is not known.

## Integration
- Existing Home controller and arrow and Settings theme art replaced with original assets; palette and card back mark wired. Favicon now uses original controller. Removed obsolete preview placeholders; Git history preserves them.
- SCSS local font faces and theme-specific preview styles updated. No TypeScript gameplay changes or new packages.
- Game board, result screens and widescreen confetti are still upcoming. No source path for original confetti, pawn or scale has been verified in this archive; remaining original components retained in the source ZIP.

## Evidence
- Production build: PASS, 547ms, 11 modules, zero TypeScript/build errors.
- All 76 asset hashes verified against manifest and archive hash verified.
- Chromium: all 76 graphics decoded and rendered non-empty; seven font-face requests loaded.
- Gallery screenshot visually inspected: 72 motifs present and recognizable across four themes.
- 1440x1024, 1920x1080, 390x844: each passed all 24 settings combinations (72 total), no horizontal document overflow, no browser errors.
- At Figma reference viewport: Play button 250x98, y=652.96875, headline 140px, Red Rose loaded.
- Initial isolated preview test on port 4178 failed to navigate. Re-ran against existing production preview on port 4173 with cache disabled; passed.
- Test report: docs/asset-integration-test-report.json. Nine screenshot files (three Home, five Settings, one gallery).
- This is not a pixel-perfect design acceptance or gameplay test; board and result assets still need verification/implementation.

- Original upstream OFL text includes trailing spaces. License text retained; whitespace gate applied to all other staged files.
