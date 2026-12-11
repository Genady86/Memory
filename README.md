# Memory

Ein responsives Memory-Spiel f?r zwei Personen am selben Ger?t. Ausbildungsprojekt der Developer Akademie (TypeScript & SCSS).

**Status:** Funktional gepr?ft; lokaler Produktions-Build gepr?ft. Das Repository bleibt privat, bis die Ver?ffentlichung der bereitgestellten Originalgrafiken gekl?rt ist.

## Spiel starten

Voraussetzungen: Node.js und npm (getestet mit Node.js 26.13.1), ein moderner Browser. F?r die automatisierten Browsertests wird Chrome, Edge oder Chromium ben?tigt.

```bash
npm ci
npm run dev
```

Die lokale Adresse wird von Vite im Terminal ausgegeben (standardm??ig http://localhost:5173/). Mit Strg+C beendest du den Server.

## Spielregeln

1. Play anklicken, Theme, Startspieler und Spielfeldgr??e w?hlen.
2. Zwei Karten aufdecken. Gleiche Motive ergeben einen Punkt; der Spieler bleibt am Zug.
3. Bei unterschiedlichen Motiven werden die Karten wieder verdeckt und der andere Spieler ?bernimmt.
4. Sobald alle Paare gefunden sind, entscheidet der Endstand. Bei Gleichstand erscheint Draw.
5. Back to start startet die Auswahl f?r eine neue Runde. Exit game bietet einen Best?tigungsdialog.

| Theme | Spielfeld | Kartenpaare |
|---|---|---|
| Code Vibes, Games, DA Projects, Food | 4 ? 4 | 8 |
| Alle vier Themes | 4 ? 6 | 12 |
| Alle vier Themes | 6 ? 6 | 18 |

## Zusatzfunktionen

- Vier statt zwei Themes, jeweils 18 Originalmotive (insgesamt 72).
- Live-Vorschau und Zusammenfassung der Einstellungen.
- Zweistufige Ergebnisanzeige mit blauem/orangem Gewinner oder Unentschieden; Konfetti bei Sieg, langer Streifen ab 1440 px.
- Exit-Best?tigung, Schutz vor Mehrfachklicks und veralteten Timern.
- Tastaturbedienung, dynamische zug?ngliche Kartennamen, Live-Spielstand, Fokusf?hrung, Reduced Motion und verbesserte Textkontraste.
- Lokale Schriftarten, responsive Layouts und automatisierte Unit-, Browser-, Code- und Deployment-Tests.

## Lernstand und Umsetzung

Die Anwendung verwendet eine eigene Kartenklasse, einfache Arrays, Schleifen, Interfaces, typisierte Funktionen, direkte DOM-Zugriffe und native Timer. Die fortgeschrittenen Testwerkzeuge sind vom Anwendungscode getrennt. Die einzelnen Unterrichtsnachweise und offenen API-Details stehen in [M2.2 Curriculum Compliance](docs/m2-2-curriculum.md).

## Technologie und Struktur

HTML5, TypeScript (Strict Mode), SCSS und Vite. Kein Frontend-Framework, kein Backend, kein Benutzerkonto. Der Spielstand liegt nur im Arbeitsspeicher der Seite.

```text
index.html             Statische Screens und Kartentemplate
src/
  main.ts              Einstieg und Initialisierung
  dom.ts               Typgepr?fter Zugriff auf HTML-Elemente
  config/              Theme-Namen und Motivkatalog
  types/               Typen und Interfaces
  game/                Settings, Deck, MemoryRound
  screens/             Darstellung, Navigation und Ereignisse
  styles/              SCSS-Module
public/assets/         Grafiken, Fonts und Font-Lizenzen
tests/                 Wiederverwendbare Pr?fungen
docs/                  Anforderungen, Nachweise, Lernunterlage
dist/                  Generierter Produktions-Build (nicht in Git)
```

## Pr?fen und bauen

```bash
npm test
node tests/code-audit.mjs
npm run build
npm run test:browser
node tests/deployment.mjs
npm run preview -- --host 127.0.0.1
```

Die Browsertests suchen eine vorhandene Chromium-Installation. Falls n?tig CHROME_PATH auf die ausf?hrbare Datei setzen. Der Deployment-Test pr?ft den fertigen Build an zwei lokalen URL-Pfaden; vorher npm run build ausf?hren.

Die HTML-Validierung erfolgt lokal mit dem offiziellen Nu Html Checker (Java erforderlich). Nach Bezug von vnu.jar aus dem offiziellen Projekt:

```bash
java -jar /pfad/zu/vnu.jar --format json --stdout index.html dist/index.html
```

## Abgabe und Deployment

Nur den Inhalt von dist/ auf einen freigegebenen statischen Webserver ?bertragen, nicht das Repository, docs/, die Original-ZIP, node_modules oder Zugangsdaten. Die Vite-Basis ist relativ (./). Die Anwendung wurde lokal unter / und /portfolio/memory/ gepr?ft. Keine ?ffentliche Ver?ffentlichung ohne gekl?rte Nutzungsrechte. Siehe [Deployment-Anleitung](docs/deployment.md) und [Asset-Rechte](docs/asset-rights.md).

## Dokumentation und Lernmaterial

- [Offizielle Checkliste](docs/memory-checklist.md) (unver?nderte Quelle)
- [Anforderungsmatrix](docs/requirements.md)
- [Qualit?tspr?fung M2.0](docs/m2-0-final-qa.md)
- [Unterrichtsabgleich M2.2](docs/m2-2-curriculum.md)
- [Lernunterlage zur Code-Erkl?rung](docs/learning-guide-de.md)
- [Deployment-Nachweis](docs/m2-2-deployment-report.json)
- [HTML-Validierung](docs/m2-2-html-validation.json)

## Herkunft und Rechte

Ausbildungsprojekt mit Figma-Vorlage der Developer Akademie. Originalgrafiken stammen aus der bereitgestellten Komponentenbibliothek; die ?ffentliche Nutzung ist nicht abschlie?end gekl?rt. Die f?nf Schriftfamilien werden mit ihren OFL-1.1-Lizenzdateien ausgeliefert. Ergebnisgrafiken sind eigene Ersatzdarstellungen. Es wird keine pauschale Open-Source-Lizenz f?r fremde Inhalte erteilt.

Die Umsetzung wurde mit KI-Unterst?tzung entwickelt und gepr?ft. Die Lernunterlage dient dem eigenst?ndigen Verst?ndnis; die pers?nliche Projektabnahme und die geltenden Ausbildungsregeln bleiben ma?geblich.
