# M2.6.2 – Settings nach Figma

Basis: 46c5797. GENAS-DEV, 12.12.2026.
Quelle: unverändertes Memory.zip, Memory.svg (Buttons basic, Radio buttons und vier Theme-Preview-Komponenten). Die ursprünglichen Pfade wurden unverändert übernommen. Die SVG-ViewBox wurde aus dem jeweiligen Komponenten-Maskenrahmen bestimmt.

| Komponente | Vorher | Jetzt |
|---|---|---|
| Radio | Native Browser-Grafik | Originalpfade für checked und unchecked, weiterhin native Inputs |
| Auswahltext | 400 | 700 bei checked |
| Start | Text und Pfeil rechts | Play-Icon links, 126 x 53 px im Desktop-Normalzustand |
| Start disabled | Grau ohne Originalsymbol | Originalsymbol #A3A1A1, Hintergrund #DBDBD6 |
| Start hover | #FFF59A, Verschiebung | #F0EA6E, Original-Hover-Icon; Mindestmaße 139.657 x 60.6566 px bei Maus und >=1000 px |
| Summary | 546.08 x 81 px Referenz | Unverändert, dynamische Auswahl |
| Code Vibes Vorschau | 176 x 176 gemessen | 180 x 180 px |
| Games Vorschau | 150 x 150, Radius 12 | 170 x 220 px, Radius 19 |
| DA Projects Vorschau | 150 x 150 | 180 x 150 px, Radius 13, Front #F0F4F5 |
| Food Vorschau | 150 x 150 | 170 x 170 px, Front #F7E6D5 |

Maße der Vorschaukarten bei 1440 x 1024, nicht der eigentlichen Spielfeldkarten. Preview-Header: Desktop 430 px breit, Original-Komponentenfarben und Eckradien übernommen. Relative Positionen, Texte, Auswahlzusammenfassung und mobile Anordnung bleiben teilweise angepasste Implementierungen. Keine vollständigen Figma-Screens für jede Auflösung verfügbar.

## Einfach erklärt

- :checked zeigt das ausgewählte Symbol und formatiert den unmittelbar folgenden Text fett.
- :disabled zeigt den grauen Startzustand. Die bestehende TypeScript-Prüfung entscheidet weiterhin, ob Start erlaubt ist.
- :hover ändert den Startbutton nur optisch; die größere Variante gilt für breite Geräte mit Maus.
- aspect-ratio bestimmt Breite und Höhe der Vorschaukarten. Die vier vorhandenen Themes behalten ihre eigenen Motive.
- Native Radio-Inputs, Tastaturbedienung und Fokus bleiben erhalten. Bei erzwungenen Systemfarben wird wieder die native Radio-Darstellung verwendet.

Keine neue Bibliothek, keine TypeScript- oder HTML-Änderung. CSS-Bildersetzung, forced-colors und konkrete Medienabfragen sind Implementierungsentscheidungen, keine einzeln belegten Unterrichtslektionen.

## Nachweise

- [Vorher-Messung](m2-6-2-settings-before.json)
- [Nachher-Messung](m2-6-2-settings-after.json)
- [Vorher/Nachher-Screenshots](m2-6-2-settings-screens/)
- [Browser-Regression](m2-6-2-browser-report.json)
- [Code-Audit](m2-6-2-code-audit.json)
- [Lokaler Deployment-Test](m2-6-2-deployment-report.json)
- [Weitere Screenshots](m2-6-2-screens/)

Gezielter Test: 6 Viewports x 4 Themes vor und nach der Änderung, 16 Vergleichsbilder (1440 und 390 px), native Space-Auswahl, Start-Freigabe, Start einer 4x4-Runde und kein horizontaler Überlauf. Die ursprüngliche Gleichheitsprüfung der Scrollbreite berücksichtigte die vertikale Scrollbar nicht; die korrigierte Prüfung erlaubt kleinere Dokumentbreiten. Der erste Nachher-Hover-Test bei 1366 x 768 benötigte vorheriges Scrollen zum Button. Der Vorher-Hover bei dieser Größe ist deshalb nicht als belegter Hover-Zustand zu werten. Desktop Games und Mobile Food visuell betrachtet. Doppelte SCSS-Regel im Diff gefunden und entfernt.

Figma-Endabnahme bleibt teilweise offen: vollständige Frames, genaue Abstände, Header-Inhalte, Animationen und physische Geräteprüfung fehlen. Keine neue HTML-Validierung (index.html unverändert). Keine öffentliche Bereitstellung. Historische Nachweise bleiben unverändert.

## Weitere verifizierte Ergebnisse

27/27 Unit-Tests, TypeScript- und Vite-Build erfolgreich, 17 TypeScript-Dateien und 71 Funktionen im Code-Audit, maximal 14 Zeilen, 39 HTML-IDs und 76 bisherige Original-Asset-Hashes. npm audit meldet 0 Schwachstellen. Lokales Deployment an / und /portfolio/memory/ mit je 100 Dateien. Vier neue Radio-/Start-Grafiken wurden jeweils über ihre tatsächlichen CSS-URLs dekodiert; die Hover-Datei ist im Build enthalten und ihr CSS-Zustand wurde im Settings-Test gemessen. Keine öffentliche Bereitstellung.

- [Unit-Tests](m2-6-2-unit-tests.txt)
- [npm audit](m2-6-2-npm-audit.json)

Finale Browserregression nach SCSS-Bereinigung: 72 Konfigurationen, 12 vollständige Ergebnisrunden, 2 große Spielfeld-Sonderfälle, 24 Layoutprüfungen, 28 Kontrastmessungen (min. 4.62:1), keine Browserfehler. FUNCTIONAL PASS / PARTIAL FIGMA VERIFICATION.
