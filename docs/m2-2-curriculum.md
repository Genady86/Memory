# M2.2 ? Curriculum Compliance

Stand 11.12.2026. Gesicherter Ausgangspunkt: 5f6d02c, Tag m2.2-before-simplification.
Ziel: weniger Abstraktion, verst?ndliche Anwendungslogik, echte Kartenklasse und Erhalt aller Pflichtfunktionen.

## Unterrichtsgrundlage und Beleggrenzen

Aus den vom Nutzer zuvor bereitgestellten Kurslisten/Projektvorstellung (09.12. und 11.12.2026) sind folgende Themen belegt:

- TypeScript Basics 01?12: Einf?hrung, Installation, tsconfig, Primitive Types, Union Types und Klassen, Literals, Arrays, Tupels, Funktionen, Objekte, Interfaces, Import/Export.
- SCSS Basics 01?16: Sass/SCSS, Installation, Nesting, &, BEM, BEM-Nesting, Variablen, Partials, 7-1, Mixins, Parameter/Animationen, Media Queries/Maps, Funktionen, @for, @each, @forward.
- Memory: Projektvorstellung, Vite Installation, SCSS hinzuf?gen, Building Prozess, Vite-Projekteinstellungen, TS mit DOM, Flip Animation bauen, Bonus Vite-Templates, Cheat Sheet.
- Projektvorstellung: Karten als TypeScript-Klasse, jede Karte ein eigenes Klassenobjekt; zwei Spieler, drei Boardgr??en, mindestens zwei Themes, Match, Punkte, Exit-Best?tigung, Game over und Gewinner.
- Verbindliche Original-Checkliste: memory-checklist.md, unver?ndert. Offizielle HTML/TS Coding Conventions wie in M2.0.

Die vollst?ndigen Original-Lektionsinhalte bzw. Cheat Sheets liegen nicht vollst?ndig vor. Kurs?berschriften belegen Themen, nicht jede einzelne Methodenverwendung. KI-erstellte Lernstudios sind kein unabh?ngiger Unterrichtsnachweis. Deshalb ist die strikte Anforderung "ausschlie?lich nachweislich gelernte Funktionen" noch nicht vollst?ndig verifizierbar. Keine vollst?ndige Curriculum-Zertifizierung.

## Vereinfachungen im Anwendungscode

| Vorher | Jetzt |
|---|---|
| Karteninterface mit Objektliteral | MemoryCard-Klasse und separate new-Instanz f?r jede Karte |
| Generische Shuffle-Funktion, flatMap, Objekt-Spread | Typisierte Schleifen, push, einfache Array-Zuweisung |
| Record / Readonly<Record> | Explizite Interfaces und einfache Objekte |
| Map zur DOM-Zuordnung | Array aus CardView-Objekten |
| DocumentFragment | appendChild in einer Schleife |
| FormData | checked Radio-Button per querySelector |
| Selbst definierter Generic DOM-Helper | getElementById und explizit typisierte Element-Helfer |
| RoundScheduler und generation counter | window.setTimeout / clearTimeout mit Timer-ID- und Phasenpr?fung |
| Optional chaining / nullish coalescing an mehreren Stellen | Normale if-Abfragen / einfache Bedingungen |

Kein zus?tzliches npm-Paket, keine SCSS-?nderung, keine Originalgrafik ge?ndert. Exit-Best?tigungstext an den zuvor mitgeteilten Projektwortlaut angepasst: Yes, quit game. Designrestriktionen aus M1.6/M2.0 gelten weiter.

## Detailnachweise noch offen

Die folgenden Methoden/Syntax sind nicht durch die bisher greifbaren Originallektionen einzeln nachgewiesen, auch wenn sie in die belegten Themen passen oder f?r das bestehende HTML/Design n?tig sind. Die Anwendung beh?lt sie vorerst bei, damit nicht gepr?fte Ersatzl?sungen neue Fehler verursachen:
- Array-Methoden push, splice, includes, Schleifenvarianten und Math.floor/Math.random f?r Auswahl/Mischen.
- DOM-Methoden/Typen wie instanceof, querySelectorAll, HTMLTemplateElement, cloneNode, replaceChildren, dataset, classList.toggle, setAttribute, focus, form.reset, preventDefault und nativer dialog.showModal/close; Standard-DOM-Thema belegt, nicht jedes API-Detail.
- Native Timer, Callback-Typen und Timer-ID-Schutz; konkrete Unterrichtsbelege f?r die einzelnen APIs fehlen.
- TypeScript private/readonly, eingebaute DOM-Generics (NodeListOf), type-only imports; Vite BASE_URL; einzelne String-Methoden.
- CSS-Detailfunktionen/Properties (z. B. clamp/min, Custom Properties, prefers-reduced-motion und 3D-Transformationsparameter): SCSS/Responsive/Flip-Themen sind belegt, exakte Lektionen pro Eigenschaft nicht vollst?ndig vorliegend.

Fortgeschrittene Testwerkzeuge (Node Test Runner, Fake Timer, DevTools-Protokoll, HTTP-Testserver, Hashes) bleiben getrennt in tests/ und werden nicht an den Browser ausgeliefert. Sie sind keine Behauptung ?ber Unterrichtsstoff. Eine unabh?ngige vollst?ndige Zul?ssigkeitspr?fung ist erst mit den Original-Cheat-Sheets/Video-Transkripten m?glich.

## Status

Die funktionale Regression und die separate technische Pr?fung werden in den M2.2-Nachweisen dokumentiert. Die Lernunterlage erkl?rt den vereinfachten Stand. Die Rechtefreigabe zur ?ffentlichen Auslieferung bleibt offen; Repository bleibt privat.

## Final verification
- Unit tests: 16/16, including distinct MemoryCard class instances.
- Browser regression: 72 configurations, 12 result variants plus two large-board completed rounds, 24 layout checks, 28 contrast readings (minimum 4.62:1), no browser errors.
- TypeScript/source audit: 17 files, 67 named functions/methods, maximum 14 physical lines; all 76 original asset hashes checked. Existing targeted audit is not formal certification.
- Nu Html Checker 26.12.9: source and dist HTML, no messages.
- Static deployment: 93 files at each of two paths, all four themes and one complete round per path.
- First DOM-helper refactoring build failed on remaining old calls; corrected and re-tested. CSS, card images and existing visual design retained (except exit text).
- API inventory: m2-2-api-inventory.json. See also m2-2-code-audit.json, m2-2-browser-report.json, m2-2-html-validation.json and m2-2-deployment-report.json.

**Verdict: FUNCTIONAL PASS / PARTIAL CURRICULUM VERIFICATION.** Strict individual method proof requires the missing original lessons. Public hosting is not authorized by this milestone.
