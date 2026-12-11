# Asset-Rechte und Ver?ffentlichungsfreigabe

Stand: 11.12.2026. Interne Quellenpr?fung, keine Rechtsberatung.

| Inhalt | Herkunft | Status |
|---|---|---|
| 72 Kartenmotive, 4 zus?tzliche Grafiken | Bereitgestellte Memory.zip; Einzelzuordnung im asset-manifest.json | ?ffentliche Nutzung nicht nachgewiesen |
| Original-ZIP, Checkliste, Figma-Ausz?ge und Screenshots | Ausbildungsunterlagen bzw. davon abgeleitete Nachweise | Nicht ?ffentlich weitergeben ohne gesonderte Freigabe |
| Red Rose, Almarai, Orbitron, Figtree, Delius Unicase | Google Fonts Upstream; 7 TTF und 5 OFL-Dateien | OFL 1.1, Lizenz und Copyright-Hinweise mitliefern |
| October Devanagari, Hannotate SC | Nicht eingebunden | Keine Lizenz/Datei verifiziert |
| Ergebnis-Pawn, Waage, Konfetti | Im Projekt erstellte Ersatzdarstellungen | Keine Original-Figma-Grafiken; keine pauschale Freigabe fremder Inhalte |

## Quellen

- [Developer Akademie AGB](https://developerakademie.com/agb/), Stand der dort ver?ffentlichten Fassung 03.06.2025: ? 7 Abs. 2 schr?nkt die Weitergabe von Weiterbildungsinhalten ein, Abs. 4 regelt Nutzungsrechte der Akademie an Arbeitsergebnissen. ? 7a behandelt Eigenleistungen, ? 8 die Servernutzung und Rechte Dritter. Daraus folgt keine belegte allgemeine Freigabe aller Originalmotive. Der konkrete Umschulungsvertrag und abweichende projektspezifische Erlaubnisse wurden nicht eingesehen.
- [Figma Community copyright and licensing](https://help.figma.com/hc/en-us/articles/360042296374-Figma-Community-copyright-and-licensing): Community-Dateien k?nnen je nach Ressourcentyp unterschiedlich lizenziert sein; die konkrete Schulvorlage ist nicht als entsprechend lizenzierte Community-Ressource nachgewiesen.
- [OFL 1.1](https://opensource.org/license/OFL-1.1) und [OFL FAQ](https://openfontlicense.org/ofl-faq/): Mitlieferung unver?nderter Fonts mit Lizenz und Copyright-Hinweisen m?glich, unter den Lizenzbedingungen. Die Lizenztexte liegen in public/assets/fonts/.
- [Herkunft der Original-Assets](figma-source/asset-manifest.json) und [Importbericht](m1-1-2-original-assets.md). SHA-256 weist Identit?t nach, nicht Nutzungsrechte.

## Freigabeschritte vor externer Ver?ffentlichung

1. Mentor bzw. Rechteinhaber schriftlich um Freigabe des fertigen Spiels auf dem Ausbildungsserver und gegebenenfalls im ?ffentlichen Portfolio bitten. Dabei die Originalmotive und Drittmarken/-spielgrafiken ausdr?cklich ansprechen.
2. Getrennt kl?ren, ob ein ?ffentliches Quellcode-Repository erlaubt w?re. Eine Erlaubnis zum Hosting der fertigen Anwendung ist nicht automatisch eine Erlaubnis zur Ver?ffentlichung der Vorlagen, ZIP-Dateien oder Checklisten.
3. Eigene Mitarbeit und KI-Unterst?tzung transparent nach den konkreten Projektregeln angeben; keine pauschale Zusicherung ausschlie?licher Eigenleistung.
4. Wenn Freigabe fehlt, Repository privat lassen. F?r eine ?ffentliche Portfolio-Version gegebenenfalls eine separate Variante mit selbst erstellten oder einzeln frei lizenzierten Assets entwickeln.
5. Keine Sichtbarkeits?nderung des bestehenden Repositorys: auch ?ltere Commits enthalten gesch?tzte Materialien. Vor ?ffentlicher Quellcodever?ffentlichung eine getrennte, bereinigte Historie pr?fen.

**Entscheidung M2.1:** keine ?ffentliche Ver?ffentlichung und keine automatische Deployment-Pipeline. Das private Repository enth?lt Original-ZIP und Ausbildungsnachweise bereits aus fr?heren Meilensteinen; die Sichtbarkeit bleibt unver?ndert. Auch die Berechtigung zur weiteren privaten Weitergabe ist gegebenenfalls anhand der konkreten Vertragsbedingungen zu kl?ren. Keine zus?tzliche Freigabe an Dritte in M2.1.
