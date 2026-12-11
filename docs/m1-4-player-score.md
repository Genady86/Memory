# M1.4 - Player & Score System

Date: 2026-12-11. Baseline: M1.3 (1a00ffd).
- Original checklist copied byte-for-byte, SHA-256 be0b289800f52224220e142b7bdc7a815cf2a1d957faa29e112b45d51ef4a753.
- MemoryRound owns scores and current player. Score snapshots are copied. A match awards one point and retains the turn. Mismatches switch after the closing animation; stale callbacks cannot switch the new round.
- Selected player starts, scores reset on restart. Winner/draw calculated only after the final pair animation. Current score and player update in the existing game header; completed round status displays winner/draw.
- Separate game-over/winner/draw screens remain M1.5. No full Figma acceptance claimed.
- Scoring and turn rules are implementation decisions, not explicit checklist requirements.
- Unit tests: 13/13, including 18 result scenarios across three board sizes, two starters and three outcomes.
- Browser tests: 72 configurations across three viewports; three completed 4x4 rounds with Blue winner, Orange winner and draw; restart, stale timer, keyboard and score conservation tested. No browser errors. Build: 17 modules, 482ms.
- Existing browser runner updated; no added dependencies. Targeted source audit covers modified application functions, not full academy certification.
- Requirements: docs/requirements.md. Evidence: docs/m1-4-browser-report.json, docs/m1-4-code-audit.json.
