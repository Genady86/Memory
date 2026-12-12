# Testberichte

Verzeichnisübersicht: Die Originalberichte bleiben an ihren bisherigen Pfaden, damit historische Links gültig bleiben. Keine doppelten Berichtskopien.

| Phase | Browser | Code | Deployment | Design |
|---|---|---|---|---|
| M2.3 | [Browser](../m2-3-browser-report.json) | [Code](../m2-3-code-audit.json) | [Deployment](../m2-3-deployment-report.json) | [Bilder](../m2-3-screens/) |
| M2.5.4 | [Browser](../m2-5-4-browser-report.json) | [Code](../m2-5-4-code-audit.json) | [Deployment](../m2-5-4-deployment-report.json) | [Deck](../m2-5-4-deck-tests.md) |
| M2.5.5 | [Browser](../m2-5-5-browser-report.json) | [Code](../m2-5-5-code-audit.json) | [Deployment](../m2-5-5-deployment-report.json) | [TypeScript](../m2-5-5-typescript.md) |
| M2.6.1 | [Browser](../m2-6-1-browser-report.json) | [Code](../m2-6-1-code-audit.json) | [Deployment](../m2-6-1-deployment-report.json) | [Home](../m2-6-1-home-design.md) |
| M2.6.2 | [Browser](../m2-6-2-browser-report.json) | [Code](../m2-6-2-code-audit.json) | [Deployment](../m2-6-2-deployment-report.json) | [Settings](../m2-6-2-settings-design.md) |
| M2.6.3 | [Browser](../m2-6-3-browser-report.json) | [Code](../m2-6-3-code-audit.json) | [Deployment](../m2-6-3-deployment-report.json) | [Board](../m2-6-3-board-design.md) |
| M2.6.4 | [Browser](../m2-6-4-browser-report.json) | [Code](../m2-6-4-code-audit.json) | [Deployment](../m2-6-4-deployment-report.json) | [Result](../m2-6-4-result-design.md) |

[HTML-Validierung M2.3](../m2-3-html-validation.json) · [Aktueller Figma-Abgleich](../m2-6-figma-abgleich.md) · [Checkliste](../checkliste-memory.md)

## Aktuelle Zusatznachweise M2.6.2

- [Unit-Tests](../m2-6-2-unit-tests.txt)
- [npm audit](../m2-6-2-npm-audit.json)
- [Settings Vorher](../m2-6-2-settings-before.json) / [Nachher](../m2-6-2-settings-after.json)

## Zusatznachweise M2.6.3

- [Unit-Tests](../m2-6-3-unit-tests.txt)
- [npm audit](../m2-6-3-npm-audit.json)
- [Board Vorher](../m2-6-3-board-before.json) / [Nachher](../m2-6-3-board-after.json)

## Zusatznachweise M2.6.4

- [Unit-Tests](../m2-6-4-unit-tests.txt)
- [npm audit](../m2-6-4-npm-audit.json)
- [Ergebnis 4x4](../m2-6-4-result-4x4.json) / [4x6](../m2-6-4-result-4x6.json) / [6x6](../m2-6-4-result-6x6.json)

## M2.7 - Finale Abgabeprüfung

| Prüfung | Nachweis |
|---|---|
| Gesamtergebnis | [Finaler Bericht](../m2-7-final-review.md) |
| Unit | [27/27](../m2-7-unit-tests.txt) |
| Browser | [72 Konfigurationen](../m2-7-browser-report.json) |
| Code | [Code-Audit](../m2-7-code-audit.json) |
| HTML | [Nu Html Checker](../m2-7-html-validation.json) |
| Home | [Test](../m2-7-home-after.json) / [Bilder](../m2-7-home-screens/) |
| Settings | [Test](../m2-7-settings-after.json) / [Bilder](../m2-7-settings-screens/) |
| Board | [Test](../m2-7-board-after.json) / [Bilder](../m2-7-board-screens/) |
| Ergebnis | [4x4](../m2-7-result-4x4.json) / [4x6](../m2-7-result-4x6.json) / [6x6](../m2-7-result-6x6.json) / [Bilder](../m2-7-result-screens/) |
| Ergebnis-A11y | [152 Messungen](../m2-7-result-accessibility.json) |
| Figma | [11 Originalpfade](../m2-7-figma-assets.json) |
| Deployment | [Zwei lokale Pfade](../m2-7-deployment-report.json) |
| npm audit | [0 gemeldete Schwachstellen](../m2-7-npm-audit.json) |
| Weitere Browserbilder | [Screenshots](../m2-7-screens/) |

[Persönliche Abgabevorbereitung](../m2-7-abgabevorbereitung.md)

## Tests lokal ausführen

- npm test: Spielregeln und Kartendeck.
- npm run build: TypeScript prüfen und dist erstellen.
- npm run preview -- --host 127.0.0.1: Build im Browser prüfen.

Die zusätzlichen Browser- und Audit-Skripte unter tests/ verwenden feste Ausgabepfade aus M2.7. Für neue Nachweise zuerst eine getrennte Ausgabekopie mit neuen Berichtspfaden verwenden, damit alte Berichte und Screenshots erhalten bleiben. Die vorhandenen Testskripte werden nicht zur Website ausgeliefert. Browserprüfungen benötigen Chrome, Chromium oder Edge; HTML-Validierung benötigt Java und Nu Html Checker.

## M2.8 - Bereinigung

[Kurzer Bericht und erneute Testnachweise](../m2-8-cleanup.md).
