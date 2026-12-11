# Memory – Anforderungsmatrix

Stand M2.3, 11.12.2026. Originalquelle: [offizielle Checkliste](memory-checklist.md). Eigene Arbeitsdokumentation, keine Abnahme durch die Akademie. PASS bezeichnet den konkret getesteten Umfang.

| ID | Anforderung | Status | Nachweis / Restarbeit |
|---|---|---|---|
| US1.1 | Homescreen nach Vorgabe | Teilweise | m1-6-figma-sync.md; vollständiger visueller Figma-Abgleich offen |
| US1.2 | Button zur Settings-Page | PASS | m2-3-browser-report.json |
| US1.3 | Controller positioniert und animiert | PASS (funktional) | Originalgrafik, Animation; exakte Figma-Kurve offen |
| US2.1 | Zwei Spielerfarben | PASS | Beide Startfarben |
| US2.2 | Drei Spielfeldgrößen | PASS | 4x4 / 4x6 / 6x6 |
| US2.3 | Verschiedene Themes | PASS | Vier Themes |
| US2.4 | Mindestens zwei Themes | PASS | Vier Themes in 72 Konfigurationen |
| US3.1 | Farbwechsel durch Layoutauswahl | PASS (funktional) | Theme-Styles; finale visuelle Prüfung offen |
| US3.2 | Kartenmotive ändern sich | PASS | Originalmotive |
| US4.1 | Spielfeldgröße entspricht Auswahl | PASS | Browser-Regression |
| US4.2 | Theme-Farben und Motive | PASS (funktional) | Originalmotive; finale visuelle Prüfung offen |
| US4.3 | Punkte, aktiver Spieler, Exit Game | PASS | Dialog-Abbruch und Bestätigung |
| US4.4 | Flüssige Kartenanimation | PASS (funktional) | 3D-Flip; 450 ms |
| US5.1 | Game over und Endstand | PASS (funktional) | Eigene Ergebnisgrafiken; finaler visueller Figma-Abgleich offen |
| US5.2 | Neue Runde | PASS | Back to start und Settings-Reset |
| US5.3 | Gewinner nach Punkten | PASS (funktional) | Beide Gewinnerfarben und Draw in vier Themes |
| CC1 | HTML Coding Conventions | PASS (geprüfter Umfang) | m2-3-html-validation.json; kein vollständiger Accessibility-Audit |
| CC2 | TypeScript Coding Conventions | PASS (geprüfter Umfang) | m2-3-code-audit.json; gezielter Audit, keine formale Zertifizierung |

## Implementierungsentscheidungen

Ein Punkt pro Paar; bei Treffern bleibt der Spieler am Zug, bei Fehlern wechselt er nach der Schließanimation. Die ausgewählte Farbe startet. Bei gleichen Punkten endet die Runde unentschieden. Die Summe der Punkte entspricht der Anzahl gefundener Paare.

## Nachweise und Grenzen

[M2.3 Curriculum](m2-3-curriculum.md), [API-Inventar](m2-3-api-inventory.json), [Browser](m2-3-browser-report.json), [Code-Audit](m2-3-code-audit.json), [HTML](m2-3-html-validation.json), [Deployment](m2-3-deployment-report.json), [Screenshots](m2-3-screens/). Die vollständige Methodenevidenz bleibt teilweise offen. Die frühere Design-Abnahme [M1.6](m1-6-figma-sync.md) und [M2.0](m2-0-final-qa.md) bleibt unverändert. Keine Behauptung pixelgenauer Endabnahme oder vollständiger WCAG-Konformität.

Extras für die Abgabe: vier Themes, 72 Originalmotive, lokale Fonts, Vorschau, Tastaturbedienung, Reduced Motion, sichere Timer, Eingabesperre, Tests, Konfetti und Exit-Dialog.
