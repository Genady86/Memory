# Memory

Responsives Memory-Spiel für zwei Personen am selben Gerät. Ausbildungsprojekt der Developer Akademie: HTML, Vanilla TypeScript, SCSS und Vite.

**M2.7:** Finale technische Abgabeprüfung abgeschlossen (FUNCTIONAL PASS / SUBMISSION CONDITIONAL). Keine Abgabe- oder Veröffentlichungsfreigabe. Einzelbelege für bestimmte Browser-APIs und CSS-Details bleiben offen. Repository privat; keine öffentliche Auslieferung ohne Rechtefreigabe.

## Lokal starten
```bash
npm ci
npm run dev
```
Vite zeigt die lokale URL (standardmäßig http://localhost:5173/). Mit Strg+C beendest du den Server.

## Regeln
Wähle Theme, Startspieler und Spielfeldgröße. Zwei gleiche Motive geben einen Punkt, der Spieler bleibt am Zug. Bei einem falschen Paar wechselt der Spieler nach der Schließanimation. Am Ende gewinnt der höhere Punktestand, Gleichstand ergibt Draw. Exit game öffnet die Bestätigung, Back to start ermöglicht eine neue Runde.

| Themes | Größe | Paare |
|---|---|---|
| Code Vibes, Games, DA Projects, Food | 4 × 4 | 8 |
| Alle vier | 4 × 6 | 12 |
| Alle vier | 6 × 6 | 18 |

## Umsetzung
MemoryCard erzeugt unabhängige Kartenobjekte. Interfaces beschreiben Objekte, Type-Aliases erlaubte Werte. Ein gemeinsamer Click Listener am Spielfeld ermittelt die Karte über event.target und closest(). SCSS dreht den inneren Kartencontainer über is-flipped. Native Timer verhindern vorzeitige Eingaben und werden beim Abbruch gelöscht.

Extras: vier Themes, 72 Originalmotive, Live-Vorschau, Punkte, Exit-Dialog, Gewinner/Draw, Konfetti, Tastaturbedienung, Fokusführung, zugängliche Kartennamen und Reduced Motion.

## Struktur
- index.html: statische Screens und Kartentemplate
- src/main.ts: Einstieg
- src/dom.ts: HTML-Zugriff
- src/config/: Theme-Namen und Motivkatalog
- src/types/: Typen, Interfaces und MemoryCard
- src/game/: Deck, Einstellungen und MemoryRound
- src/screens/: Ansicht und Klicksteuerung
- src/styles/: SCSS
- public/assets/: Grafiken und Schriftlizenzen
- tests/: separate Prüfwerkzeuge
- docs/: Lernunterlagen und Nachweise
- dist/: generierter Build

## Testen
```bash
npm test
npm run build
node tests/code-audit.mjs
npm run test:browser
node tests/deployment.mjs
npm run preview -- --host 127.0.0.1
```
Browsertests benötigen Chromium, Chrome oder Edge (optional CHROME_PATH). HTML-Validierung separat mit Nu Html Checker und Java. Die Testwerkzeuge gehören nicht zur ausgelieferten Anwendung.

## User Stories & Status

Die fünf User Stories sind funktional umgesetzt. Die vollständige visuelle Figma-Endabnahme und einzelne Unterrichtsnachweise bleiben offen.

[Meine Abgabecheckliste](docs/checkliste-memory.md) · [Originale Checkliste](docs/memory-checklist.md)

## Design-Abgleich & Qualitätssicherung

| Phase | Bericht | Vergleichsbilder |
|---|---|---|
| M2.6.1 Homescreen | [Report](docs/m2-6-1-home-design.md) | [Screenshots](docs/m2-6-1-home-screens/) |
| M2.6.2 Settings | [Report](docs/m2-6-2-settings-design.md) | [Screenshots](docs/m2-6-2-settings-screens/) |
| M2.6.3 Spielfeld | [Report](docs/m2-6-3-board-design.md) | [Screenshots](docs/m2-6-3-board-screens/) |
| M2.6.4 Ergebnis | [Report](docs/m2-6-4-result-design.md) | [Screenshots](docs/m2-6-4-result-screens/) |

[Zentrale Figma-Übersicht](docs/m2-6-figma-abgleich.md) · [Testberichte](docs/test-reports/README.md) · [Dokumentation](docs/README.md)

| Prüfung (M2.7) | Ergebnis |
|---|---|
| Unit-Tests | [27/27 bestanden](docs/m2-7-unit-tests.txt) |
| Browser | [72 Konfigurationen, 12 Runden, 0 Fehler](docs/m2-7-browser-report.json) |
| Settings | [6 Bildschirmgrößen × 4 Themes](docs/m2-7-settings-after.json) |
| Spielfeld | [72 Design- und Funktionsfälle](docs/m2-7-board-after.json) |
| Ergebnis | [36 Runden, 216 Layoutprüfungen](docs/m2-7-final-review.md) |
| HTML | [0 Validator-Meldungen](docs/m2-7-html-validation.json) |
| Ergebnis-Barrierefreiheit | [152 Textkontrast-/Layoutmessungen](docs/m2-7-result-accessibility.json) |
| Originalpfade | [11 SVG-Pfad-/Füllfarbenvergleiche](docs/m2-7-figma-assets.json) |
| Code-Audit | [71 Funktionen, max. 14 Zeilen](docs/m2-7-code-audit.json) |
| Build und lokales Deployment | [Bestanden, zwei URL-Pfade](docs/m2-7-deployment-report.json) |
| npm audit | [0 gemeldete Schwachstellen](docs/m2-7-npm-audit.json) |

## Abgabevorbereitung

[Finaler Prüfbericht](docs/m2-7-final-review.md) · [Meine persönliche Lernunterlage mit 20 Verständnisfragen](docs/m2-7-abgabevorbereitung.md)

Vor der Abgabe: fehlende Figma-Frames und Unterrichtseinzelbelege, eigenes Code-Verständnis, physische Geräte und Screenreader, Rechtefreigabe und tatsächlicher Zielserver. Keine Veröffentlichung und kein Merge ohne separate Freigabe.

## Dokumentation
- [Karten erstellen und mischen](docs/learning-deck-de.md)
- [TypeScript leichter verstehen](docs/learning-typescript-de.md)
- [M2.5.5 TypeScript-Tests](docs/m2-5-5-typescript.md)
- [Offizielle Checkliste](docs/memory-checklist.md)
- [Anforderungsmatrix](docs/requirements.md)
- [M2.3 Unterrichtsabgleich](docs/m2-3-curriculum.md)
- [API-Inventar](docs/m2-3-api-inventory.json)
- [Deutsche Lernunterlage](docs/learning-guide-de.md)
- [Browser-Nachweis](docs/m2-3-browser-report.json)
- [Code-Audit](docs/m2-3-code-audit.json)
- [HTML-Validierung](docs/m2-3-html-validation.json)
- [Deployment-Nachweis](docs/m2-3-deployment-report.json)
- [Deployment](docs/deployment.md)
- [Asset-Rechte](docs/asset-rights.md)

## Herkunft und Abgabe
Originalgrafiken aus der bereitgestellten Figma-Komponentenbibliothek. Ergebnisgrafiken sind Ersatzdarstellungen; vollständige pixelgenaue Figma-Endabnahme offen. Schriftlizenzen liegen bei. Nur dist/ nach Freigabe auf den Ausbildungsserver übertragen. Keine Veröffentlichung der Original-ZIP oder Schulunterlagen. KI-Unterstützung transparent angeben; die Lernunterlage dient dem selbstständigen Verständnis. Keine vollständige Curriculum-Zertifizierung behauptet.
