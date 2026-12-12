# M2.6.3 - Spielfeld nach Figma

Basis: d7bf4b8, GENAS-DEV. Quelle: unverändertes Memory.zip (SHA-256 4115a5fd1dcfb1b24f03c0918d03827e6d4dd94d8d398e33e60fbc1481fc0c7f), Memory.svg. Die Maße der Vorschau aus M2.6.2 sind nicht die Maße der Spielkarten.

## Original-Komponenten und Änderung

| Theme | Karte vorher | Karte jetzt | Exit vorher | Exit jetzt |
|---|---|---|---|---|
| Code Vibes | 120 x 120 | 120 x 120 | 207 x 62 | 207 x 62 |
| Games | 120 x 120 | 105 x 120 | 195 x 54 | 195 x 54 |
| DA Projects | 120 x 120 | 120 x 100 | ca. 148 x 55 | 172 x 54 |
| Food | 120 x 120 | 122 x 122 | ca. 192 x 56 | 173 x 46 |

Alle Maße in px, gemessen bei 1440 x 1024. Originalkarten aus Memory.svg: Code Vibes direkte SVG-Kinder 706-713, Games Gruppe 597-600, DA Projects 237/265, Food 26-33 (nullbasierte Indizes). Normale Ecken 0/12/13/0 px bleiben. DA Projects hat auch abweichende Komponentenvarianten; die regulären Karten behalten 13 px. Originale Frontfarben und Back-Farben bzw. Gradienten bleiben erhalten: Code Vibes #E8F3F0 und Türkis-Gradient, Games #F6F1F3 und Pink-Gradient, DA Projects #DDEAEF/#1E7594, Food #F4ECE4/#F3832D.

| Theme | 4x4 | 4x6 | 6x6 |
|---|---:|---:|---:|
| Code Vibes | 528 | 800 | 750 |
| Games | 468 | 710 | 660 |
| DA Projects | 528 | 800 | 750 |
| Food | 536 | 812 | 762 |

Spielfeldbreite = Spalten * Kartenbreite + (Spalten - 1) * Abstand. Bestehende Desktop-Abstände 16/16/6 px, mobile Abstände 6/6/4 px. Die Code-Vibes-4x4- und 6x6-Referenzen sind aus M1.2 dokumentiert; andere vollständige Raster nicht belegt. Deshalb sind die übrigen Rasterbreiten eine Ableitung aus den Originalkomponenten, keine exakten Figma-Frames. Die responsive Verkleinerung bleibt.

## Exit, Punkte und Flip

Vier Exit-Symbole wurden unverändert aus den Originalpfaden (SVG-Gruppen 699, 590, 200, 13) kopiert. Die ViewBox entspricht den jeweiligen Maskenrahmen. Originalfarbene Hintergründe und Rahmen für Code Vibes/Games sowie die belegten Größen und hellen Buttonflächen für DA Projects/Food. Der unregelmäßige Food-Rahmen ist eine CSS-Annäherung. DA Projects/Food-Hover bleiben vereinfachte Zustände. Die native Schaltfläche und der Exit-Dialog bleiben erhalten.

Gefundene Games-Karten: 3px Innenrahmen #ED1B76 statt 2px (SVG-Gruppe 594). Gefundene DA-Projects-Karten: #F0FBFF und 2px Innenrahmen #1E7594 (206-207). Code Vibes mit 5px Rahmen und Food unverändert. Schatten und Übergänge sind nicht pixelgenau verifiziert.

Punkte und aktiver Spieler werden weiterhin durch MemoryRound und updateScore aktualisiert. Die kontrastverbesserten Textfarben bleiben bewusst erhalten; sie sind Abweichungen von einzelnen Originalfarbtönen. Score-Panel-Geometrie und exakte Typografie der vollständigen Header sind nicht vollständig belegt. 450ms Flip, rotateY(180deg), versteckte Rückseite, Eingabesperre, Reduced Motion und Spielregeln bleiben unverändert. Die Dauer ist eine vorhandene Implementierungsentscheidung, kein belegter Figma-Timingwert.

## Einfach erklärt

Die vorhandene CSS-Variable --card-ratio bestimmt die Form der Karte. Games verwendet 105/120, DA Projects 120/100; quadratische Karten verwenden 1. Das Grid bekommt eine passende maximale Breite, bleibt aber auf kleinen Bildschirmen flexibel. Das Exit-Symbol ist nur Dekoration: Die Beschriftung und die eigentliche Klickfunktion bleiben gleich. TypeScript, HTML und Spiellogik werden nicht verändert. Keine neuen Abhängigkeiten oder zusätzlichen Frameworks. Konkrete CSS-Variablen, Medienabfragen und Pseudoelemente sind Implementierungsentscheidungen; einzelne Unterrichtsnachweise bleiben offen.

## Nachweise

- [Vorher](m2-6-3-board-before.json) / [Nachher](m2-6-3-board-after.json)
- [48 Vergleichsbilder](m2-6-3-board-screens/) (1440 und 390 px, alle 12 Varianten, je vorher/nachher)
- [Browser](m2-6-3-browser-report.json)
- [Code-Audit](m2-6-3-code-audit.json)
- [Deployment](m2-6-3-deployment-report.json)
- [Unit-Tests](m2-6-3-unit-tests.txt)
- [npm audit](m2-6-3-npm-audit.json)
- [Weitere Screenshots](m2-6-3-screens/)

Gezielter Vorher-/Nachher-Test je 72 Fälle (6 Bildschirmgrößen x 4 Themes x 3 Größen): richtige Kartenanzahl und Spaltenzahl, Proportion, keine horizontale Überbreite, ursprüngliche Motive dekodiert, Punktestand 0:0, Orange startet, Flip bei Reduced Motion, Exit-Cancel und Exit-Confirm. Desktop Games 4x4 und Mobile DA Projects 6x6 visuell kontrolliert.

27/27 Unit-Tests, TypeScript/Vite-Build, Code-Audit mit 71 Funktionen (max. 14 Zeilen), 76 bisherige Original-Asset-Hashes. npm audit meldet 0 Schwachstellen. Deployment lokal an / und /portfolio/memory/ je 104 Dateien; alle vier Exit-Assets über tatsächliche CSS-URLs unter beiden Pfaden dekodiert.

Keine neue HTML-Validierung, da index.html unverändert. Keine physische Geräteprüfung, keine Veröffentlichung auf dem Schulserver, keine formale Figma- oder Curriculum-Zertifizierung. Die ursprüngliche Checkliste und historischen Nachweise bleiben unverändert.

## Finaler Status

FUNCTIONAL PASS / PARTIAL FIGMA VERIFICATION. Vollständige Browserregression: 72 Konfigurationen, 12 vollständige Ergebnisrunden, 24 Layoutprüfungen, 2 große Spielfeld-Sonderfälle, 28 Kontrastmessungen (Minimum 4.62:1), 0 Browserfehler. Zusätzlich 24 Animations- und Paarprüfungen (4 Themes x 6 Viewports): 0.45s normale Transition, 180-Grad-Transformation, hidden backface, beide Karten matched, erster Punktgewinn, gezielte Prüfung der neuen Games-/DA-Projects-Matched-Stile. Keine Änderung der Spiellogik.
