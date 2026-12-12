# M2.7 - Finale Abgabeprüfung

Basis ae8c0d8, GENAS-DEV, 12.12.2026.
FUNCTIONAL PASS / SUBMISSION CONDITIONAL. Keine formale Schulabnahme und keine Veröffentlichungsfreigabe. Anwendungscode, HTML, SCSS, Abhängigkeiten und Assets unverändert; identische Build-Hashes zu M2.6.4.

## Schulcheckliste (Original unverändert)

| Punkt | Prüfung | Ergebnis |
|---|---|---|
| US1 Homescreen entsprechend Vorgabe | M2.6.1 Original-Play-Komponenten, 6 aktuelle Viewports | Teilweise visuell belegt |
| US1 Startbutton | Space / Click, Settings und Fokus | PASS |
| US1 Controller positioniert und animiert | Normale Animation und Reduced Motion, 6 Viewports | Funktional PASS, Originalposition und Timing offen |
| US2 zwei Spieler | 24 Einstellungen pro Viewport | PASS |
| US2 drei Größen | 16/24/36 Karten | PASS |
| US2 unterschiedliche Themes | vier originalen Themes | PASS |
| US2 mindestens zwei Themes | vier, 18 Motive je Theme | PASS |
| US3 Farbschema | vier Theme-Selektoren und Browser | PASS |
| US3 Bildthemen | Original-Motive und Asset-Hash | PASS |
| US4 Spielfeldgröße | Spalten, Kartenanzahl und responsive Raster | PASS |
| US4 Farbe und Motive | vier Themes, Originalgrafiken | Funktional PASS, Frame-Details offen |
| US4 Punktestand, aktiver Spieler, Exit oberhalb | Browser und Exit-Dialog | PASS |
| US4 flüssige Flip-Animation | 24 gezielte normale Animationsfälle, Reduced Motion | PASS im geprüften Umfang |
| US5 Game over + Endstand | 36 vollständige Runden und separate initiale Messungen | PASS |
| US5 Gewinner | Blau/Orange/Draw je Theme und Größe | PASS |
| US5 neue Runde | Back to start, leere Settings, alte Timer gelöscht | PASS |
| HTML Coding Conventions | Einzelprüfung unten und Nu | PASS im geprüften Umfang |
| TS Coding Conventions | Einzelprüfung unten und Code-Audit | PASS im geprüften Umfang |

## Coding Conventions

Originale bereitgestellte Markdown-Richtlinien erneut gelesen (Coding Convention HTML(1).md, Coding Konvention TypeScript(1).md).

| HTML-Richtlinie | Befund |
|---|---|
| Semantische Tags / thematische section | main, section, header, form, fieldset, legend, dialog, figure |
| Hierarchie h1-h6 | je sichtbarem Screen h1, Dialog-/Ergebnis-h2, übrige Screens hidden |
| article eigenständiger Inhalt / aside Zusatzinfos | nicht erforderlich, keine solchen Inhalte |
| figure + figcaption | Theme-Vorschau entsprechend |
| Einrückung / Formatierung | 2 Leerzeichen, Audit bestanden |
| Keine unnötig tiefe Schachtelung / wenig div | überwiegend Layout-Wrapper, Karten benötigen inner und face; subjektive Vereinfachung keine formale Zertifizierung |
| Sprechende englische Namen / gepflegte Kommentare | IDs, Klassen und Texte sprechend; wenige HTML-Kommentare, Struktur direkt lesbar |
| alt-Texte | dekorative Bilder alt leer, Kartenmotiv über dynamischen aria-label, Vorschau figcaption |
| mailto / Tabellen caption-th / nav ul | nicht anwendbar, keine Mail, HTML-Tabellen oder Navigationsliste |
| strong/em / span / p | strong für aktiven Spieler, span für Inline-Anzeige, p für Text |
| Doctype, lang, UTF-8, title, favicon | vorhanden, Nu Html Checker 26.12.9: 0 Meldungen für Quelle und Build |
| Struktur und Styling trennen / keine Lorem-Ipsum-Platzhalter | HTML-Template getrennt, SCSS separat; keine Dummy-Inhalte |

| TypeScript-Richtlinie | Befund |
|---|---|
| kebab-case / camelCase / PascalCase / UPPER_CASE | Audit 17 TS-Dateien, 71 benannte Funktionen, typisierte Konstanten; Klassen, Interfaces, Typen geprüft |
| max. 14 Zeilen | 71 benannte Funktionen/Methoden max. 14 physische Zeilen, Inline-Callbacks separat betrachtet |
| Semikolons / 2 Leerzeichen | manuell stichprobenartig, Einrückung automatisiert, kein vollwertiger Linter |
| Kein any | Audit bestanden |
| Imports gruppieren | Anwendungsdateien lokale Imports, Vite-Konfiguration Drittimport; keine gemischten Standard-/Dritt-/Lokalgruppen erforderlich |
| Explizite Typen/Rückgaben | benannte Methoden, Parameter, lokale Variablen und Interfaces typisiert; constructor besitzt keinen Rückgabetyp; Kontexttypen bei kleinen Callback-Ausdrücken |
| TSDoc | 71 benannte Funktionen mit TSDoc, Inline-Callbacks nicht als eigenständige öffentliche Methoden |
| Eine Aufgabe / lesbare Bedingungen | getrennte Modell-, Deck-, UI-, Score- und Result-Funktionen; einzelne kurze ternäre Ausdrücke bleiben; keine objektive Zertifizierung |
| Keine Magic Numbers | Spielzeiten und Punkt-/Paarzahl benannt; 0/1 für Initialisierung, Index und sichtbare Nummerierung sowie Basisrechnungen sind kontextbezogene Literale |
| HTML ausgelagert | kein innerHTML/outerHTML/insertAdjacentHTML, HTML-Kartentemplate |

Keine neue Regel eingeführt, kein pauschales Linter-/TSDoc-Semantikzertifikat. Testwerkzeuge sind nicht Teil der ausgelieferten Anwendung und nutzen teilweise komplexere Node-Techniken. Git-Suche in src/index.html ohne Treffer für console/debugger/TODO/FIXME/any/innerHTML.

## Unterrichtsabgleich

Originale erneut zugängliche Unterlagen: TS Cheat Sheet, Vite Cheat Sheet, SCSS Cheat Sheet, Merkblatt Modul 14 Lektion 27 (px-to-rem), HTML/TS Coding Conventions. Die 17 Quellenreferenzen und Transkriptzeitpunkte aus [M2.3](m2-3-curriculum.md) bleiben historische Belege; nicht jedes vollständige Originaltranskript konnte erneut geöffnet werden.

| Beleg | Verwendung |
|---|---|
| TS primitive Typen, Union/Literal, Array, Objekt, Interface, Funktionen und Module | MemoryCard, GameSettings, RoundState, Deck, explizite Rückgabetypen |
| Klassen/constructor/this (historische Q14), Typ-Aliase Q15 | MemoryCard und MemoryRound |
| DOM Q10, getElementById, event.target, closest, null, classList.toggle | Spielklick und UI |
| Flip Q11 | BEM, preserve-3d, rotateY, backface-visibility, transition; 450ms ist eigene Dauer |
| SCSS Cheat Sheet | Partials, @use, Nesting, Media Queries, Mixins; bedarfsgerechte statt volle 7-1-Struktur |
| Lektion 27 Merkblatt | abstracts/_functions.scss, math.div, px-to-rem, fct.px-to-rem(12) = 0.75rem |
| Vite Cheat Sheet/Q12 | Vanilla TS, strict, dev/build/preview, relative base './' |
| Noch ohne vollständigen Einzelbeleg | Math.random/floor/splice, replaceAll/String, einzelne JS-Grundlagen, readonly/private, DOM-Templates/cloneNode/dataset, native Dialoge, Timer-ID, focus, ARIA, CSS-Pseudoelemente/Custom Properties/aspect-ratio/forced-colors/Reduced Motion und weitere Detailwerte |

M2.5.5 entfernte Boolean-Konvertierungen an der Settings-Zusammenfassung und vereinfachte Bedingungen; der alte M2.3 API-Bestand ist historisch, keine aktuelle vollständige AST-Inventur. Kein neues Anwendungsframework. Fehlender Einzelbeleg ist nicht gleichbedeutend mit Verbot; Mentor muss die verbleibenden Techniken freigeben. Eigene Erklärung bleibt offen. Vergleich zu El Pollo Loco: kleine Aufgaben und verständliche Klassen, nicht die Canvas-Architektur kopiert.

## Figma und Rechte

[Home](m2-6-1-home-design.md), [Settings](m2-6-2-settings-design.md), [Board](m2-6-3-board-design.md), [Result](m2-6-4-result-design.md) erneut geprüft. 76 ursprüngliche Asset-Hashes und Originalarchiv/Checkliste geprüft. 11 ergänzte SVG-Pfade und Füllfarben bytegleich als XML-Attributwerte aus Memory.svg (kein Beweis vollständiger Geometrie oder ViewBox). Originalarchiv unverändert. Vollständige Figma-Frames fehlen: Homescreen Controller-Position/Timing, Settings-Abstände, vollständige Raster/Header, Ergebnisgrafiken/Fonts/Timing. Ergebnis-SVGs sind Ersatzdarstellungen; kontrastverbesserte Farben, mobile Ableitung, Food-Rahmen und weitere Detailwerte weichen möglicherweise ab. Keine externe Figma-Vollprüfung.

Asset-Rechte gemäß [asset-rights.md](asset-rights.md) offen; keine neue rechtliche Prüfung. 7 Font-Dateien und 5 OFL-Texte vorhanden; fehlende Schriften nicht installiert. Nur privater Entwicklungsbranch, keine Veröffentlichung auf Schulserver, kein Merge nach main. Schriftliche Mentor-/Rechtefreigabe und Transparenz zur KI-Nutzung vor Abgabe klären.

## Technische Nachweise

| Prüfung | Ergebnis |
|---|---|
| Unit | 27/27, einschließlich 144 deterministischer Deck-Fälle |
| Build | tsc --noEmit, Vite; identische CSS-/JS-Hashes zu M2.6.4 |
| Browser | 72 Konfigurationen, 12 Ergebnisrunden, 24 Layoutprüfungen, 2 große Sonderfälle, 0 Fehler |
| Home / Settings / Board | 6 / 24 / 72 gezielte Fälle, 24 normale Flip-/Paarprüfungen |
| Ergebnis | 36 vollständige Runden, 216 Outcome-Layouts, 36 Neustarts und Reduced Motion |
| Zusatz-A11y | 12 separate 4x4-Ergebnisrunden, 152 Textkontrast-/Bounds-Messungen, min. 4.54:1, keine Befunde |
| Spielfeldkontrast | 28 Messungen, min. 4.62:1 |
| HTML | Nu Html Checker 26.12.9, index.html und dist/index.html, 0 Meldungen |
| npm audit | 0 gemeldete Schwachstellen |
| Deployment | / und /portfolio/memory/, je 104 Dateien; vier Themes, eine Runde pro Pfad |

Ergebnis-A11y: Space für Play, Radios, Start, Show result und Back to start, programmatische Fokuspositionen geprüft. Kontrast berechnet aus CSS-Textfarbe und zusammengesetzten einfarbigen Hintergründen; keine Pixelmessung über Konfetti, kein vollständiger WCAG-Test, keine Prüfung aller Hover-/Focus-/High-Contrast-/Zoom-Zustände oder Screenreader. Layouts auf emulierten Viewports, nicht physischen Geräten. Ergebnisse bis 36 Karten real durchgespielt. HTML-Validator prüft Syntax und Standards, nicht jede pädagogische Richtlinie.

Build CSS SHA-256 5277D8F5D8BFCAC6F274E01CF4DFED09F826B6CC9E7DC83B2A2CA3A37179756C; JS BE9DF0B9AE0D9A7299C6D5F5682F7252F321D6AE5ADC2D78BD21D3D8801D906C. Keine Änderungen unter src/, public/, index.html, package.json, package-lock.json.

[Neue Testnachweise](test-reports/README.md) · [Persönliche Abgabevorbereitung](m2-7-abgabevorbereitung.md)

## Freigabestatus

Technische Prüfung abgeschlossen. Abgabe-/Veröffentlichungsfreigabe bleibt false. Offene Punkte: fehlende Figma-Frames, einzelne Unterrichtstechniken mit Mentor bestätigen, persönliche Code-Erklärung, physische Mobile-/Screenreader-Prüfung, Nutzungsrechte, separate Freigabe und echte Zielserver-Prüfung. Keine neue Funktion, kein Upload, kein Merge.
