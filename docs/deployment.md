# Deployment-Anleitung (Windows / Ubuntu)

## Lokal pr?fen

Im Projektordner:

```bash
npm ci
npm test
node tests/code-audit.mjs
npm run build
node tests/deployment.mjs
npm run preview -- --host 127.0.0.1
```

Die Ausgabeadresse im Browser ?ffnen. Auf GENAS-DEV kann der vorhandene Projektordner in VS Code ge?ffnet werden. Keine Administratorrechte notwendig. Der Preview-Server ist ein lokales Pr?fwerkzeug, kein Produktionsserver.

## Was wird ver?ffentlicht?

Nur der **Inhalt** von dist/ (index.html und assets/). Vite b?ndelt TypeScript als JavaScript und SCSS als CSS, kopiert ?ffentliche Assets und erzeugt relative Links. Die Anwendung ben?tigt keinen Node.js-Server im Hosting-Betrieb.

Nach schriftlicher Rechtefreigabe und Best?tigung des konkreten Zielordners kann ein vorhandener SFTP/FTP-Zugang zum Ausbildungsserver genutzt werden. Bevorzugt SFTP, wenn verf?gbar. Vorhandene Zielinhalte sichern; nicht die Dateien anderer Projekte ?berschreiben. Zugangsdaten niemals ins Repository oder in die URL schreiben.

- Zielordner und Freigabe kl?ren.
- dist/ frisch bauen und lokal pr?fen.
- Inhalt des Build-Ordners in den best?tigten Zielordner ?bertragen.
- Live-Adresse mit abschlie?endem Slash bzw. index.html ?ffnen; Webserver muss index.html als Standarddokument ausliefern.
- Alle vier Themes, beide Spielerfarben, drei Gr??en, einen Sieg und Exit/Back to start pr?fen.
- Netzwerk- und Browserkonsole auf 404/Fehler kontrollieren; auf Smartphone testen.
- Live-URL und Testdatum erst nach tats?chlichem Erfolg in README aufnehmen.

Kein Upload von docs/, Original-ZIP, .git, node_modules oder privaten Nachweisen. Bei Fehlern: vorherigen gesicherten Stand wiederherstellen.

## Pr?fnachweis

tests/deployment.mjs startet einen lokalen HTTP-Server auf 127.0.0.1 mit zuf?lligem Port. Er liefert ausschlie?lich Dateien aus dist/ aus, ohne SPA-Fallback. Jeder Dateiinhalt wird per SHA-256 gegen die lokale Datei gepr?ft; eine nicht vorhandene Datei liefert 404. Chromium pr?ft beide URL-Basen, alle 72 Kartenmotive ?ber 6x6-Runden (je Theme), Schriftfamilien, vollst?ndige 4x4-Runde, Endstand, Konfetti und R?ckkehr. Der Server und das tempor?re Browserprofil werden anschlie?end beendet. Das ist eine lokale Hosting-Simulation, keine Best?tigung der sp?teren Live-Umgebung.

Fehlende Rechte oder Zugangsdaten sind ein Freigabeblocker, kein Anlass, Sicherheitsmechanismen zu umgehen.
