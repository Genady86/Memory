# M2.5.3 - SCSS-Struktur und Mixins

Basis: da8bd29. Unterricht: SCSS Cheat Sheet, S. 1-2 (Partials, @use, 7-1-Muster, Mixins).
Die vorhandene Struktur wird bedarfsgerecht geordnet, nicht durch leere Ordner erweitert.

- abstracts/_variables.scss: vorhandene Variablen, unveraenderter Inhalt.
- abstracts/_functions.scss: px-to-rem aus Lektion 27.
- abstracts/_mixins.scss: grid-center (display: grid; place-items: center).
- base/_fonts.scss: vorhandene Schriftdefinitionen, unveraenderter Inhalt.
- components/, screens/, themes/: bestehende Aufteilung bleibt.
- style.scss: Einstiegspunkt, bisherige CSS-Reihenfolge bleibt.

Sechs gleiche Regelbloecke in fuenf Dateien verwenden jetzt @include mix.grid-center.
Ein Mixin gibt CSS-Regeln aus; eine Funktion gibt einen Wert zurueck.
Die konkrete grid-center-Kombination ist eine Anwendung des belegten Mixin-Konzepts,
nicht als woertliches Unterrichtsbeispiel ausgewiesen.

## Nachweise
- npm test: 21/21 bestanden.
- npm run build: TypeScript und Vite erfolgreich.
- CSS SHA-256 vorher/nachher: 58E2F2D909BB44588FE7EA0275FF737A660262EDB0A91307F466C8F817785290
- JS SHA-256 vorher/nachher: 3174C480358CF3C3B6CAA4F351D9CFA0343321C33CF555455FE3F0F8239EE3A4

Keine neuen Abhaengigkeiten, kein geaenderter Anwendungscode, keine neuen Grafiken.
Keine neue Browser- oder Figma-Endabnahme in dieser Phase.
Main und origin/main bleiben auf acf3766; kein Push.
