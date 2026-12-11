# M1.3 - Memory Game Logic

Date: 2026-12-11. Baseline: 7ea578e. Status: FUNCTIONAL PASS for pair matching and round lifecycle.

## Implementation
- MemoryRound is independent of the DOM and uses an injectable scheduler.
- A covered card can be selected once. At most two unmatched cards can be open at a time.
- Matching cards remain revealed and cannot be selected again. The matched pair count increases once.
- A mismatch remains visible for 1000ms, then closes; input remains locked for the 450ms closing animation.
- A match locks input for 450ms during its reveal animation.
- Exiting or replacing a round cancels pending timers. Generation checks and round identity prevent stale callbacks or detached buttons affecting a new round.
- Completion is detected after all pairs are found. Progress is announced through an accessible live status region.
- The selected player label and zero score placeholders remain unchanged until M1.4. No player switch, scoring or winner screen claimed.
- Existing assets, theme styles, board sizes and flip animation retained. No added dependencies.

## Tests
Run npm test (Node 26 or another Node version supporting native TypeScript type stripping).
Run npm run test:browser (Chrome/Edge/Chromium installed; CHROME_PATH can select the executable).
The browser runner starts its own local production preview on an ephemeral port and isolated browser profile; it closes both afterwards.
- Unit tests: 9/9, including all 8/12/18 pair completion counts and stale callback simulations.
- Browser tests: 72 configurations across 1440x1024, 1920x1080 and 390x844.
- Three complete 4x4 rounds, three real mismatch/closing-lock tests, three stale-timer restart tests and three native keyboard activation tests.
- Verified original theme motif loading, pair counts, unique IDs, input locks and fresh round state.
- Zero browser errors. Final tested build: 16 modules, 538ms, zero reported TypeScript/build errors.
- Code audit: 21 application functions/methods, maximum 13 lines, TSDoc presence, camelCase, two-space code indentation, no any. Targeted checks only; full convention certification remains open.
- Initial indentation audit incorrectly counted JSDoc asterisk alignment. Corrected audit passed without changing application code.

## Evidence
- tests/memory-round.test.mjs
- tests/browser-round.mjs
- docs/m1-3-browser-report.json
- docs/m1-3-code-audit.json

## Decisions
1000ms mismatch dwell and 450ms animation lock are implementation choices; no exact Figma timing has been supplied.
Matched pairs remain open, consistent with the project requirements. Round completion is a status notification, not yet the final themed result screen.
