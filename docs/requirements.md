# Memory - Anforderungsmatrix

Stand: M2.2, 11.12.2026. Verbindliche Quelle: [offizielle Checkliste](memory-checklist.md). Diese Matrix ist eine eigene Arbeitsdokumentation, keine Abnahme durch die Akademie. PASS bezeichnet den konkret getesteten Umfang.

| ID | Anforderung | Status | Nachweis / Restarbeit |
|---|---|---|---|
| US1.1 | Homescreen nach Vorgabe | Teilweise | m1-6-browser-report.json: Titel und Button nach Referenz; vollstaendiger visueller Abgleich offen |
| US1.2 | Button zur Settings-Page | PASS | tests/browser-round.mjs; m1-4-browser-report.json |
| US1.3 | Controller positioniert und animiert | PASS (funktional) | m1-6-browser-report.json; Originalgrafik, Animation und Reduced Motion; exakte Figma-Animationskurve offen |
| US2.1 | Zwei Spielerfarben | PASS | m1-4-browser-report.json, beide Startfarben |
| US2.2 | Drei Spielfeldgr??en | PASS | m1-4-browser-report.json, 4x4 / 4x6 / 6x6 |
| US2.3 | Verschiedene Themes | PASS | m1-4-browser-report.json |
| US2.4 | Mindestens zwei Themes | PASS | vier Themes in allen 72 Konfigurationen |
| US3.1 | Farbwechsel durch Layoutauswahl | PASS (funktional) | m1-2-test-report.json; Theme-Styles; finale visuelle Pr?fung offen |
| US3.2 | Kartenmotive ?ndern sich | PASS | m1-4-browser-report.json; m1-2-test-report.json |
| US4.1 | Spielfeldgr??e entspricht Auswahl | PASS | m1-4-browser-report.json |
| US4.2 | Theme-Farben und Motive | PASS (funktional) | m1-2-test-report.json, m1-4-browser-report.json; finale visuelle Pr?fung offen |
| US4.3 | Punktestand, aktueller Spieler, Exit Game | PASS | m1-6-browser-report.json; 72 Dialog-Abbruch- und Bestaetigungsfaelle |
| US4.4 | Fl?ssige Kartenanimation | PASS (funktional) | m1-2-test-report.json; m1-4-browser-report.json |
| US5.1 | Game-over-Anzeige mit Punktestand | PASS (funktional) | m1-5-browser-report.json; eigene Ergebnisansicht, finaler visueller Figma-Abgleich offen |
| US5.2 | Neue Runde nach Spielende | PASS | m1-5-browser-report.json; Back to start und Settings-Reset in 12 Runden |
| US5.3 | Gewinner mit meisten Punkten angezeigt | PASS (funktional) | m1-5-browser-report.json; alle vier Themes mit beiden Siegerfarben und Draw; exakter Figma-Abgleich offen |
| CC1 | HTML Coding Conventions | Teilweise | m2-0-final-qa.md; manuelle und gezielte automatisierte Pruefung bestanden; unabhaengige HTML-Validierung offen |
| CC2 | TypeScript Coding Conventions | PASS (im geprueften Umfang) | m2-0-code-audit.json; 17 Dateien, 59 Funktionen, max. 14 Zeilen; keine formale Zertifizierung |

## Eigene Implementierungsentscheidungen
Die Checkliste definiert keine konkrete Punktezahl pro Paar und keinen Zeitpunkt des Spielerwechsels. Wir verwenden einen Punkt je Paar, bei Treffern bleibt der Spieler am Zug, bei Fehlern wechselt er nach der Schlie?animation. Die ausgew?hlte Farbe beginnt. Beide Punkte starten bei null. Bei gleichen Punkten endet die Runde unentschieden. Die Summe der Punkte entspricht der Anzahl gefundener Paare.

## Zusatzfunktionen f?r die Abgabe
Vier Themes, 72 Originalmotive, lokale Fonts, Theme-Vorschau, Tastaturbedienung, Reduced Motion, sichere Timer, Eingabesperre, automatisierte Tests. Ergebnisbildschirme, Gewinner-Konfetti mit 1440px-Breakpoint und Back to start sind implementiert und funktional getestet. Originale Ergebnisgrafiken und finaler Figma-Abgleich bleiben offen.

## Reproduzierbare Tests
- npm test
- npm run test:browser
- npm run build

## M1.6 Designabgleich
Siehe [Designbericht](m1-6-figma-sync.md), [Browsertests](m1-6-browser-report.json) und [Screenshots](m1-6-screens/). Keine pixelgenaue Endabnahme; fehlende Originalquellen sind dokumentiert.

## M2.0 Final Quality Assurance
[Abnahmebericht](m2-0-final-qa.md), [Browsertests](m2-0-browser-report.json), [Codepruefung](m2-0-code-audit.json), [Screenshots](m2-0-screens/). 15 Unit-Tests, 72 Konfigurationen, 14 vollstaendige Runden, 24 Layoutpruefungen und 28 Kontrastmessungen bestanden. Figma-Endabnahme und umfassende Barrierefreiheitspruefung bleiben offen.

## M2.2 Curriculum Compliance
Kartenklasse und einfache Datenstrukturen umgesetzt. Siehe [Unterrichtsabgleich](m2-2-curriculum.md). Die vollstaendige Verifikation aller einzelnen Unterrichts-APIs bleibt offen.
