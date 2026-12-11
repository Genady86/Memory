# Deployment-Anleitung (Windows / Ubuntu)

## Lokal prüfen

```bash
npm ci
npm test
npm run build
node tests/code-audit.mjs
node tests/deployment.mjs
npm run preview -- --host 127.0.0.1
```

Die ausgegebene Adresse im Browser öffnen. Auf GENAS-DEV kann der vorhandene Projektordner in VS Code geöffnet werden. Keine Administratorrechte notwendig. Der Preview-Server ist ein lokales Prüfwerkzeug, kein Produktionsserver.

## Nach Rechtefreigabe

Nur den **Inhalt** von dist/ auf den bestätigten statischen Webserver übertragen. Vite bündelt TypeScript als JavaScript und SCSS als CSS, kopiert öffentliche Assets und erzeugt relative Links. Die Anwendung benötigt keinen Node.js-Server im Hosting-Betrieb.

1. Rechtefreigabe und Zielordner klären.
2. dist/ frisch bauen und lokal prüfen.
3. Bestehende Zielinhalte sichern. Möglichst SFTP verwenden; niemals Zugangsdaten ins Repository schreiben. Dateien anderer Projekte nicht überschreiben.
4. Inhalt von dist/ in den bestätigten Zielordner übertragen.
5. Live-Adresse mit abschließendem Slash oder index.html öffnen; Webserver muss index.html als Standarddokument ausliefern.
6. Vier Themes, beide Spielerfarben, drei Größen, einen Sieg und Exit/Back to start prüfen.
7. Netzwerk- und Browserkonsole auf 404/Fehler kontrollieren; Smartphone prüfen.
8. Live-URL und Testdatum erst nach tatsächlichem Erfolg in README aufnehmen.

Kein Upload von docs/, Original-ZIP, .git, node_modules oder privaten Nachweisen. Bei Fehlern den vorherigen gesicherten Stand wiederherstellen.

## Prüfnachweis

tests/deployment.mjs startet einen lokalen HTTP-Server auf 127.0.0.1 mit zufälligem Port. Er liefert ausschließlich Dateien aus dist/ aus. Dateiinhalt per SHA-256 geprüft; fehlende Datei liefert 404. Chromium prüft beide URL-Basen, 72 Motive, Schriftfamilien, vollständige 4x4-Runden, Endstand, Konfetti, Rückkehr und delegierte Klicks auf untergeordnete Kartenelemente. Temporäres Browserprofil und Prüfserver werden beendet.

Das ist eine lokale Hosting-Simulation, keine Bestätigung der späteren Live-Umgebung. Fehlende Rechte oder Zugangsdaten bleiben Freigabeblocker.
