# M2.6.1 – Figma-Homescreen

Basis: dbc4bb8. GENAS-DEV. Developer Akademie Memory.

## Originalquelle und Grenzen
Memory.zip (SHA-256 4115a5fd1dcfb1b24f03c0918d03827e6d4dd94d8d398e33e60fbc1481fc0c7f), Memory.svg, Bereich Buttons basic. Der Komponentenexport enthält beide Play-Button-Zustände, aber keine vollständigen Desktop- und Mobile-Homescreen-Frames. Deshalb wird keine pixelgenaue Abnahme des gesamten Homescreens behauptet.

Original SVG: Rechteck 250 x 98 px, Hover 269.229 x 101.942 px, beide #F0EA6E. Hover-Controller und Hover-Pfeil sind die Original-Pfade aus Memory.svg (direkte SVG-Kinder, nullbasierte Indizes 1042 und 1044). Die neuen SVG-Dateien übernehmen die Pfaddaten unverändert; ihre ViewBox wurde passend zum sichtbaren Pfad gewählt. Die vorhandenen Originaldateien bleiben unverändert.

## Abweichungen und Korrektur
Vorher: Hover #FFF59A, 250 x 98 px, translateY(-2px), unveränderte Symbole.
Nachher: #F0EA6E, 269.229 x 101.942 px als CSS-Vorgabe, kein Translate, originale Hover-Symbole.
Gemessen bei 1440 x 1024: 269.21875 x 101.9375 px (Browser-Rundung). Normalzustand weiterhin 250 x 98 px, y=652.96875, Titel 140 px.
Die Position des gesamten Hover-Frames ist nicht aus der Quelle ableitbar. Der neue Hover vergrößert den Button und verschiebt den zentrierten Inhalt um ca. 2 px nach oben; das ist keine separat belegte Figma-Position. Die SVG-Ansicht und die tatsächlichen Browser-Screenshots wurden visuell betrachtet.
Der bestehende normale Pfeil behält seine historische ViewBox (34 x 16); der Originalpfad reicht minimal über die rechte Grenze hinaus. Das ist nicht neu eingeführt und bleibt als mögliche Detailabweichung offen.

Mobile: vorhandenes Layout behalten, kein vergrößerter Hover bei Touch. Die mobile Anordnung ist eine responsive Umsetzung, kein verifizierter Original-Mobile-Frame. Controller-Animation bleibt erhalten; originale Dauer, Kurve und vollständige Frame-Geometrie sind nicht belegt.

## Einfach erklärt
In _home-screen.scss bekommt der Play-Button bei :hover dieselbe gelbe Farbe wie vorher. Die Media Query aktiviert die größeren Maße und die zwei anderen Grafiken nur für ausreichend breite Geräte mit Maus. content: url(...) ersetzt das dekorative Bild über CSS; das HTML und die zugängliche Beschriftung bleiben unverändert. Kein TypeScript-Umbau, keine neue Bibliothek. Die konkrete CSS-Bildersetzung und Geräteabfrage sind Implementierungsentscheidungen, nicht als einzeln im Unterricht nachgewiesen ausgegeben.

## Nachweise
- Homescreen vor und nach der Änderung: 6 Bildschirmgrößen je Durchlauf; 3 Desktop-Hover-Fälle je Durchlauf; 18 Screenshots insgesamt. Platzierung, horizontales Überlaufen, sichtbarer Button, Space-Tastaturaktivierung und Reduced Motion geprüft. Der erste Enter-CDP-Test schlug fehl; der Prüfschritt wurde auf die bereits etablierte Space-Simulation korrigiert und beide Durchläufe vollständig wiederholt. Keine Behauptung einer zusätzlichen Enter- oder physischen Geräteprüfung.
- 27/27 Unit-Tests; TypeScript und Vite Build erfolgreich.
- Code-Audit: 17 TypeScript-Dateien, 71 benannte Funktionen, max. 14 Zeilen, 39 HTML-IDs, 76 Original-Asset-Hashes.
- Browser: 72 Konfigurationen, 12 vollständige Ergebnisrunden, 2 große Spielfeld-Sonderfälle, 24 Layoutprüfungen, 28 Kontrastmessungen, min. 4.62:1, 0 Fehler.
- Lokale Deployment-Prüfung: / und /portfolio/memory/, je 95 Dateien, alle vier Themes und eine vollständige Runde. Beide Hover-Assets wurden unter beiden URL-Pfaden dekodiert; normale Controller-Animation controller-float bestätigt.
- npm audit: 0 gemeldete Schwachstellen.
- Historische Testberichte bleiben erhalten; neue Nachweise unter m2-6-1-*.
- Keine neue HTML-Validator-Prüfung (index.html unverändert), kein öffentliches Deployment, kein Merge nach main.

Urteil: FUNCTIONAL PASS / PARTIAL FIGMA VERIFICATION. Vollständige Original-Frames und Animationseigenschaften sind weiterhin für eine endgültige visuelle Abnahme erforderlich.
