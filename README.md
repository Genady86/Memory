# Memory

Memory für zwei Spieler am selben Gerät. Ausbildungsprojekt der Developer Akademie mit HTML, TypeScript, SCSS und Vite.

## Spielregeln

Wähle ein Theme, den Startspieler und die Spielfeldgröße. Ein richtiges Paar gibt einen Punkt und der Spieler bleibt am Zug. Bei einem falschen Paar wechselt der Spieler. Am Ende gewinnt der höhere Punktestand. Bei Gleichstand gibt es ein Unentschieden (Draw).

Themes: Code Vibes, Games, DA Projects und Food (je 18 Motive).

| Spielfeld | Karten | Paare |
|---|---:|---:|
| 4 x 4 | 16 | 8 |
| 4 x 6 | 24 | 12 |
| 6 x 6 | 36 | 18 |

Weitere Funktionen: Theme-Vorschau, Kartenanimation, Exit-Bestätigung, Konfetti beim Sieg, Neustart, Tastaturbedienung und Reduced Motion.

## Lokal starten

Voraussetzung: Node.js und npm.

```bash
npm ci
npm run dev
```

Die im Terminal angezeigte Adresse im Browser öffnen. Strg+C beendet den Server.

## Projektaufbau

| Datei / Ordner | Aufgabe |
|---|---|
| index.html | Spielseiten und Kartenvorlage |
| src/main.ts | Start der Anwendung |
| src/types/ | Typen, Interfaces und MemoryCard |
| src/game/ | Einstellungen, Karten und Spielregeln |
| src/screens/ | Darstellung und Bedienung |
| src/config/ | Themes und Motive |
| src/styles/ | SCSS |
| public/assets/ | Bilder und Schriften |
| tests/ | Tests |
| docs/ | Lernunterlagen und Nachweise |

## Testen und Build

```bash
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Weitere Prüfungen: [Testberichte und Testanleitung](docs/test-reports/README.md).

## Abgabestand

Die fünf User Stories sind funktional umgesetzt. M2.7: 27 Unit-Tests, 72 Browserkonfigurationen, HTML-Validierung ohne Meldungen und zwei lokale Deployment-Tests bestanden. Die Nachweise stehen im [Prüfbericht](docs/m2-7-final-review.md); die [erneute Prüfung M2.8](docs/m2-8-cleanup.md) bestätigt den unveränderten Build. Die vollständige Figma-Abnahme und einzelne Unterrichtsnachweise fehlen noch.

- [Abgabecheckliste](docs/checkliste-memory.md)
- [Figma-Abgleich und Screenshots](docs/m2-6-figma-abgleich.md)
- [Persönliche Abgabevorbereitung](docs/m2-7-abgabevorbereitung.md)
- [Alle Dokumente](docs/README.md)

## Herkunft und Freigabe

Die Kartenmotive stammen aus der bereitgestellten Figma-Vorlage. Die Ergebnisgrafiken sind Ersatzdarstellungen. Schriftlizenzen liegen bei. Bei Entwicklung, Tests und Dokumentation wurde KI-Unterstützung eingesetzt. Die eigene Mitarbeit und das Verständnis werden nach den Abgaberegeln transparent erläutert.

Das Repository bleibt privat. Keine Veröffentlichung der Schulunterlagen oder Original-ZIP. Vor einer Veröffentlichung sind Rechte, Mentor-Abstimmung und die separate Freigabe zu klären. Nur der Inhalt von dist/ darf danach auf den bestätigten Ausbildungsserver übertragen werden.

[Asset-Rechte](docs/asset-rights.md) · [Deployment-Anleitung](docs/deployment.md)
