# Memory – Meine Abgabecheckliste

Stand: M2.8. Grundlage: [offizielle Checkliste](memory-checklist.md) (unverändert). Dies ist meine Arbeitsübersicht, keine Abnahme durch die Developer Akademie.

| Anforderung | Stand | Nachweis |
|---|---|---|
| US1: Homescreen nach Vorgabe | Teilweise visuell bestätigt | [Homescreen](m2-6-1-home-design.md) |
| US1: Play führt zu Settings | Funktional erfüllt | [Homescreen-Test](m2-7-home-after.json) |
| US1: Controller positioniert und animiert | Vorhanden, exakte Position/Animation offen | [Homescreen-Bericht](m2-6-1-home-design.md) |
| US2: Blau / Orange | Erfüllt | [Settings](m2-7-settings-after.json) |
| US2: 4x4, 4x6, 6x6 | Erfüllt | [Browser](m2-7-browser-report.json) |
| US2: Mindestens zwei Themes | Erfüllt: vier | [Settings](m2-6-2-settings-design.md) |
| US3: Farbwechsel | Funktional erfüllt | [Browser](m2-7-browser-report.json) |
| US3: Unterschiedliche Bildmotive | Erfüllt: 72 Originalmotive | [Deck-Tests](m2-5-4-deck-tests.md) |
| US4: Ausgewählte Größe und Theme | Funktional erfüllt | [Browser](m2-7-browser-report.json) |
| US4: Punkte, aktueller Spieler, Exit Game | Funktional erfüllt | [Browser](m2-7-browser-report.json) |
| US4: Karten drehen sich | Funktional erfüllt: 450 ms, Reduced Motion | [Browser](m2-7-browser-report.json) |
| US5: Game over und Endstand | Funktional erfüllt | [Ergebnisbilder](m2-7-result-screens/) |
| US5: Gewinner und Draw | Funktional erfüllt | [Browser](m2-7-browser-report.json) |
| US5: Neue Runde | Funktional erfüllt: Back to start, Settings | [Browser](m2-7-browser-report.json) |
| HTML-Konventionen | Geprüfter Umfang bestanden | [HTML-Validierung M2.7](m2-7-html-validation.json) |
| TypeScript-Konventionen | Geprüfter Umfang bestanden | [Code-Audit](m2-7-code-audit.json) |

## Meine vier Themes

| Theme | Kartenmotive | Gestaltung |
|---|---|---|
| Code Vibes | 18 Programmiermotive | Dunkelgrau/Türkis |
| Games | 18 Spielemotive | Blau/Pink |
| DA Projects | 18 Projektmotive | Hellblau/Petrol |
| Food | 18 Lebensmittelmotive | Beige/Orange |

Extras: vier Themes, Vorschau, Tastaturbedienung, Reduced Motion, Exit-Dialog, Unentschieden, Konfetti und lokale Schriften.

## Vor der Abgabe noch offen

Abgeschlossen: [Spielfeld-Abgleich](m2-6-3-board-design.md), [Ergebnisquellen](m2-6-4-result-design.md), [technische Prüfung M2.7](m2-7-final-review.md).

- [ ] Fehlende Figma-Frames, Ersatzgrafiken und Unterrichtsnachweise mit dem Mentor klären.
- [ ] [20 Verständnisfragen](m2-7-abgabevorbereitung.md) selbst beantworten und den Code erklären können.
- [ ] Physische Mobilgeräte und Screenreader prüfen.
- [ ] Rechte und KI-Unterstützung mit dem Mentor klären, separate Abgabe-/Veröffentlichungsfreigabe einholen und danach Zielserver prüfen. Kein Merge nach main und keine Veröffentlichung bisher.

[Zentraler Figma-Abgleich](m2-6-figma-abgleich.md) · [Testübersicht](test-reports/README.md) · [Historische Anforderungsmatrix M2.3](requirements.md)
