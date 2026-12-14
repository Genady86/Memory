# Memory – Schritt für Schritt

Dieses Dokument beschreibt den Aufbau des aktuellen Memory-Projekts. Es ist mein Lern- und Arbeitsplan zur Aufgabe der Developer Akademie, keine offizielle Schulabnahme.

Grundlagen: [offizielle Checkliste](memory-checklist.md), [Figma-Design](https://www.figma.com/design/teDxq4ywNg46iqiWHpHQYM/Memory?node-id=46-2&p=f), HTML- und TypeScript-Coding-Conventions sowie der Unterricht zu TypeScript, SCSS und Vite.

## 1. Ziel und Anforderungen

Memory wird von zwei Spielern am selben Gerät gespielt. Ein gefundenes Paar gibt einen Punkt; der Spieler bleibt am Zug. Bei zwei unterschiedlichen Karten werden beide wieder verdeckt und der andere Spieler übernimmt. Nach dem letzten Paar erscheint Game over und anschließend der Gewinner oder ein Draw.

| User Story | Umsetzung |
|---|---|
| 1 | Startseite mit Play, Controller-Animation, Navigation zu Settings |
| 2 | Zwei Spielerfarben, drei Spielfeldgrößen, vier Themes |
| 3 | Unterschiedliche Farben und Motive |
| 4 | Spielraster, Punkte, aktueller Spieler, Exit game und Kartenanimation |
| 5 | Game over, Endstand, Gewinner/Draw und neue Runde über Back to start |

Extra: Die Settings erhalten nach einer Theme-Auswahl einen passenden Hintergrund. Das ist eine eigene Ergänzung zur Figma-Vorlage, kein zusätzlicher Pflichtpunkt und kein weiterer Spielmodus.

## 2. Entwicklungsumgebung

Verwendet werden HTML, TypeScript, SCSS und Vite. Es gibt keine zusätzlichen Anwendungsframeworks.

Im vorhandenen Projektordner (Git Bash):

```bash
git switch main
npm install
npm run dev
```

Die Adresse aus dem Terminal im Browser öffnen. Mit Strg+C wird ein selbst gestarteter Vite-Server beendet. Falls der Server bereits läuft, denselben Browser-Tab benutzen und mit Strg+F5 neu laden.

Nur wenn man ein neues Übungsprojekt in einem anderen Ordner erstellt, verwendet man den Vite-Generator. Das bestehende Memory nicht erneut initialisieren.

## 3. Dateien und ihre Aufgaben

```text
Memory/
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── public/assets/
│   ├── backgrounds/
│   ├── fonts/
│   ├── icons/
│   ├── images/
│   ├── results/
│   └── themes/
├── src/
│   ├── main.ts
│   ├── dom.ts
│   ├── types/
│   │   ├── card.ts
│   │   └── settings.ts
│   ├── config/
│   │   ├── card-catalog.ts
│   │   └── themes.ts
│   ├── game/
│   │   ├── deck.ts
│   │   ├── memory-round.ts
│   │   └── settings-selection.ts
│   ├── screens/
│   │   ├── home-screen.ts
│   │   ├── settings-screen.ts
│   │   ├── settings-preview.ts
│   │   ├── game-board.ts
│   │   ├── card-view.ts
│   │   ├── score-view.ts
│   │   ├── exit-dialog.ts
│   │   └── result-screen.ts
│   └── styles/
│       ├── abstracts/
│       ├── base/
│       ├── components/
│       ├── screens/
│       ├── themes/
│       └── style.scss
└── docs/
```

index.html enthält die Struktur. TypeScript verwaltet Daten, Auswahl und Spielablauf. SCSS regelt ausschließlich die Gestaltung. Vite verbindet diese Dateien beim Entwickeln und erstellt den Webserver-Build.

## 4. HTML-Grundgerüst und Startseite

Zuerst die vier Bereiche in index.html anlegen: home-screen, settings-screen, game-screen und result-screen. Anfangs ist nur der Homescreen sichtbar. Die anderen Bereiche besitzen das Attribut hidden.

Der Play-Button hat eine eindeutige ID. In home-screen.ts bekommt er einen Click-Event-Listener. openSettings() blendet Home aus und Settings ein. openHome() macht das Gegenteil. Die Funktionen setzen zusätzlich den Tastaturfokus.

main.ts importiert style.scss sowie initHomeScreen() und initSettingsScreen(). Beim Start werden beide Initialisierungsfunktionen aufgerufen.

## 5. Settings und TypeScript-Typen

In types/settings.ts stehen die erlaubten Werte:

```ts
export type Theme = 'code-vibes' | 'games' | 'da-projects' | 'food';
export type PlayerColor = 'blue' | 'orange';
export type BoardSize = '4x4' | '4x6' | '6x6';
```

Ein Union-Type erlaubt nur die aufgeführten Werte. GameSettings beschreibt eine vollständige Auswahl. SettingsSelection erlaubt zusätzlich null, solange der Benutzer noch nichts ausgewählt hat.

Die Radio-Buttons in index.html haben drei Namen: theme, player und board. readSelection() in game/settings-selection.ts liest jeweils den angekreuzten Button. completeSettings() liefert null, wenn noch eine Auswahl fehlt.

settings-screen.ts registriert das change-Ereignis am Formular. refreshSettings() liest die Auswahl, aktualisiert Vorschau und Zusammenfassung und aktiviert den Start-Button erst bei vollständigen Einstellungen.

## 6. Neue Hintergründe: der schrittweise Aufbau

Die vier bisherigen Themes behalten ihre ursprünglichen Karten, Farben und Vorschauen. Nur der Settings-Hintergrund wechselt.

| Theme | Hintergrundmotiv | Datei |
|---|---|---|
| Code Vibes | Weltraum, Sterne, Planeten | code-vibes.svg |
| Games | Unterwasserwelt, Fische, Korallen | games.svg |
| DA Projects | Wald, Blätter, Bach | da-projects.svg |
| Food | Süßigkeiten, Lollis, Donut | food.svg |

Die Motivzuordnung ist eine gestalterische Entscheidung. Die Bilder sind eigene KI-unterstützt erstellte SVG-Illustrationen nach den freigegebenen visuellen Entwürfen; keine fotorealistischen Kopien und keine Figma-Originale. Sie werden lokal geladen, enthalten keine abgebildeten Bedienelemente und benötigen keine externe Bibliothek.

### 6.1 Ordner und Bilder vorbereiten

Die vier SVGs liegen in public/assets/backgrounds/. Vite kopiert den public-Ordner beim Build. Die Hintergründe sind dekorativ, nicht Teil des Spiels.

### 6.2 HTML erweitern

Das bestehende Settings-section-Element erhält data-theme="". Ein zusätzlicher dekorativer Container steht vor dem bisherigen Layout.

Beispiel für eines der vier Bilder:

```html
<div class="settings-background" aria-hidden="true">
  <img class="settings-background__image"
    data-background="code-vibes"
    src="/assets/backgrounds/code-vibes.svg" alt="">
</div>
```

Im Projekt enthält dieser Container alle vier Bilder. data-background benennt die jeweilige Grafik; alt="" und aria-hidden="true" kennzeichnen die Dekoration. Die ursprünglichen Radio-Buttons und alle anderen Elemente bleiben bestehen.

### 6.3 TypeScript mit der Auswahl verbinden

In src/screens/settings-preview.ts wird zuerst die vorhandene Settings-Section geholt:

```ts
const SETTINGS_SCREEN: HTMLElement = requireElement('settings-screen');
```

In der bestehenden Funktion updatePreview() steht zusätzlich:

```ts
SETTINGS_SCREEN.dataset.theme = selection.theme === null ? '' : selection.theme;
```

dataset erlaubt TypeScript, HTML-Datenattribute zu lesen und zu setzen. dataset.theme entspricht data-theme im HTML. Die Bedingung prüft, ob noch kein Theme gewählt wurde. Dann bleibt das Attribut leer; andernfalls erhält es den tatsächlichen Theme-Namen.

Damit läuft der Datenfluss über die bereits vorhandenen Funktionen:

Radio-Button → change → refreshSettings() → readSelection() → updatePreview() → data-theme → SCSS.

Es wird kein neuer Event-Listener, keine zweite Theme-Auswahl und kein zusätzlicher Spielzustand benötigt.

### 6.4 SCSS für den Hintergrund

Die Datei src/styles/screens/_settings-background.scss positioniert den dekorativen Container mit position: absolute und inset: 0 hinter den Bedienelementen. position: relative am Settings-Bereich macht ihn zum Bezugspunkt. isolation: isolate und z-index: -1 halten die Grafiken im Hintergrund dieses Bereichs. pointer-events: none sorgt dafür, dass keine Auswahl blockiert wird.

Alle Bilder starten mit opacity: 0. Nur die zum data-theme passende Grafik erhält opacity: 1. Die 450-ms-Transition blendet sie weich ein.

```scss
.settings-screen[data-theme='code-vibes'] [data-background='code-vibes'] {
  opacity: 1;
}
```

Die tatsächliche Datei enthält gemeinsame Selektoren für alle vier Themes. object-fit: cover füllt den vorhandenen Bereich. Ein heller Verlauf schützt die Lesbarkeit der Auswahltexte. Auf kleinen Bildschirmen wird der Bildausschnitt angepasst. Bei Reduced Motion entfällt der Übergang; im erzwungenen Kontrastmodus bleibt der Hintergrund aus.

In style.scss bindet @use 'screens/settings-background'; das neue Partial ein.

### 6.5 Verhalten

Ohne Auswahl bleibt der ursprüngliche weiße Hintergrund und die Code-Vibes-Vorschau bestehen. Ein Theme-Klick verändert Hintergrund, Kartenvorschau und Zusammenfassung gleichzeitig. Spielerfarbe und Spielfeldgröße ändern den Hintergrund nicht. Exit game führt zurück zu den erhaltenen Einstellungen. Back to start nach der abgeschlossenen Runde setzt das Formular zurück und stellt den weißen Settings-Hintergrund wieder her.

## 7. Kartenmodell, Auswahl und Mischen

types/card.ts beschreibt CardMotif (id, label, image), BoardDimensions und die Klasse MemoryCard.

Jede Karte ist ein eigenes Objekt. Zwei Karten eines Paares besitzen dasselbe Motiv, aber unterschiedliche Karten-IDs und unabhängige Zustände isFlipped und isMatched.

config/card-catalog.ts enthält 18 Motive je Theme. getMotifs() erstellt eine neue Liste mit den Bildpfaden. Das Programm wählt daraus so viele unterschiedliche Motive, wie für das Spielfeld erforderlich sind.

| Spielfeld | Karten | Motive/Paare |
|---|---:|---:|
| 4 x 4 | 16 | 8 |
| 4 x 6 | 24 | 12 |
| 6 x 6 | 36 | 18 |

game/deck.ts enthält BOARD_DIMENSIONS. createDeck() berechnet die Paarzahl, chooseMotifs() wählt zufällig ohne Wiederholung, createPairs() erzeugt pro Motiv zwei MemoryCard-Objekte, shuffleCards() mischt das Array und zuletzt bekommt jede Karte ihre eigene ID.

## 8. Spielfeld und Kartenanimation

prepareBoard() in screens/game-board.ts erstellt das Deck und eine neue MemoryRound. configureBoard() setzt Theme, Startspieler und Spielfeldgröße über data-Attribute.

card-view.ts klont das HTML-Template card-template für jede Karte und trägt die richtigen Bilder ein. updateCard() setzt die CSS-Klassen is-flipped und is-matched entsprechend den Kartendaten.

Die SCSS-Datei components/_memory-card.scss dreht den inneren Kartenbereich mit rotateY(180deg). backface-visibility: hidden blendet jeweils die Rückseite der gedrehten Fläche aus. Die Transition dauert 450 Millisekunden. Das Raster und seine Abstände stehen in screens/_game-board.scss.

### Hover-Effekt

In components/_memory-card.scss erhält eine verdeckte, auswählbare Karte beim Überfahren mit der Maus einen farbigen Rahmen und Schatten. translateY(-2px) hebt den Kartenbutton leicht an. var(--game-accent) verwendet die vorhandene Akzentfarbe des Themes. :hover gilt nur bei Geräten mit Mauszeiger; gesperrte, aufgedeckte und gefundene Karten bleiben unverändert. Die Transition dauert 180 ms. Bei Reduced Motion entfällt die Bewegung. Die 450-ms-Drehung des inneren Kartenelements bleibt davon getrennt.

## 9. Regeln einer Spielrunde

game/memory-round.ts enthält den eigentlichen Spielablauf. Die Klasse MemoryRound speichert den Zustand und teilt der Oberfläche Änderungen mit.

1. ready: Der Spieler darf die erste verdeckte Karte auswählen.
2. one-open: Die erste Karte ist offen; die zweite darf aufgedeckt werden.
3. checking: Die Motive werden verglichen. Weitere Karten sind gesperrt.
4. Bei einem Paar: Beide Karten werden als gefunden markiert, ein Punkt wird addiert und derselbe Spieler bleibt am Zug.
5. Bei keinem Paar: Die Karten bleiben 1000 ms sichtbar, werden umgedreht und wechseln nach der 450-ms-Schließanimation den Spieler.
6. ready: Solange noch Paare fehlen, geht die Runde weiter.
7. complete: Alle Paare sind gefunden; der Endstand steht fest.

disposed bedeutet, dass eine Runde beendet und ihr Timer abgebrochen wurde. Das ist beispielsweise beim Verlassen einer laufenden Runde wichtig.

score-view.ts zeigt die Punktestände und den aktuellen Spieler. clearBoard() entfernt die alte Runde, damit beim Neustart keine früheren Karten oder laufenden Timer übrig bleiben.

## 10. Game Over

result-screen.ts zeigt bei einer abgeschlossenen Runde den Endstand und danach den Gewinner oder DRAW. Die Ergebnisanzeige verwendet weiterhin das ausgewählte Kartentheme. Bei einem Sieg erscheint Konfetti. Back to start führt über returnToHome() zurück zum Homescreen, setzt die Auswahl zurück und ermöglicht eine neue Runde.

Die Ergebnisansichten orientieren sich an der Figma-Gesamtübersicht. Die Farben unterscheiden sich nach Theme und nach Anzeigephase (data-stage).

| Theme | Game over | Winner und Draw | Symbol |
|---|---|---|---|
| Code Vibes | Anthrazit, türkisfarbene Überschrift | Anthrazit, Konfetti beim Sieg | Konturfigur / Waage |
| Games | Dunkelblau, pinkfarbene Überschrift | Dunkelblau | Goldener Pokal / Waage |
| DA Projects | Petrolblau, korallfarbene Überschrift | Petrolblau | Konturfigur / Waage |
| Food | Orange | Hellgrau | Konturfigur / Waage |

Die originalen Gewinner- und Draw-Grafiken sind aus den bereitgestellten Figma-SVG-Frames extrahiert und liegen in public/assets/results/figma/. Das HTML enthält semantische Bedienelemente und dekorative Symbol-Container. In screens/_result-screen.scss wählen CSS-Selektoren mit data-theme, data-stage und data-outcome die Farben und das richtige Symbol. Die Spielregeln und die TypeScript-Auswertung bleiben unverändert. Der Endstand erscheint wie im Figma-Game-Over-Frame. Auf der Winner- oder Draw-Ansicht bleibt er für Screenreader verfügbar. Bei Unentschieden erscheint "It's a DRAW". Der originale Konfetti-Ausschnitt bleibt zentriert und wird ab 1440 px in einer bis zu 1440 px breiten Fläche dargestellt. Der Inhalt bleibt dabei gleich breit.

Die vier vollständigen Game-Over-Originalframes (1440 x 1024) legen die Hintergrund- und Überschriftenfarben sowie die Maße der Punktestandboxen fest. Code Vibes: 323 x 62 px; Games: 222 x 66 px; DA Projects und Food: 220 x 76 px. Bei Code Vibes steht Blau links, bei den anderen Themes Orange. Das kleine Spielfigur-Symbol in score-pawn.svg stammt aus dem bereitgestellten DA-Projects-Original. Die Punktestände werden weiterhin dynamisch über die vorhandenen TypeScript-Funktionen angezeigt.

Die Schriftgestaltung wurde mit HTML und SCSS nachgebildet. Für die Lesbarkeit bleiben die Punktestandfarben teilweise dunkler; Food erhält einen leichten Schatten hinter der weißen Schrift. Show result bleibt als zusätzlicher Bedienbutton erhalten. Die Winner- und Draw-Originalframes liegen nun für alle vier Themes vor. Die Schriftgrößen und Abstände wurden daran angepasst. Die Widescreen-Regel folgt dem gelieferten Designhinweis; ein separater vollständiger Widescreen-Frame liegt nicht vor.

## 11. SCSS-Struktur und Coding Conventions

- abstracts/_variables.scss: Farben und Schriftfamilien an einer zentralen Stelle.
- abstracts/_mixins.scss: Wiederverwendbare SCSS-Regeln, etwa grid-center.
- abstracts/_functions.scss: px-to-rem() berechnet einen rem-Wert aus Pixeln.
- base/_fonts.scss: Lokale Schriftdefinitionen.
- components/: Wiederverwendbare Bedienelemente.
- screens/: Styles der einzelnen Ansichten.
- themes/_theme-preview.scss: Farbwerte und Kartenformate der Vorschau.
- style.scss: Lädt die Partials mit @use.

Bei 16 px Basis ergeben 24 px / 16 = 1,5 rem. Die SCSS-Funktion verwendet dafür math.div.

Für den eigenen Code gelten die bereitgestellten HTML- und TypeScript-Konventionen: sprechende englische Namen, kebab-case für Dateien, camelCase für Funktionen, PascalCase für Klassen und Typen, UPPER_CASE für Konstanten, zwei Leerzeichen, Semikolons, explizite Typen und Rückgabewerte, kurze Funktionen mit maximal 14 Zeilen, TSDoc und HTML-Struktur getrennt von TypeScript. Die neue Hintergrundzuordnung verwendet die bereits vorhandene Funktion und bleibt innerhalb dieser Funktionslänge.

## 12. Eigene Kontrolle im Browser

Das sind manuelle Lernaufgaben, keine Testautomatisierung und keine zusätzlichen Abgabepflichten.

- [ ] Play und Back ausprobieren.
- [ ] Nacheinander alle vier Themes auswählen: Hintergrund und Vorschau müssen zusammenpassen.
- [ ] Ohne vollständige Auswahl darf Start nicht aktiv sein.
- [ ] Jede Spielfeldgröße auswählen und die Karten zählen.
- [ ] Ein richtiges Paar finden: Punkt +1, gleicher Spieler.
- [ ] Ein falsches Paar finden: beide Karten schließen, anderer Spieler.
- [ ] Exit game abbrechen und anschließend bestätigen.
- [ ] Eine Runde beenden und Gewinner oder Draw kontrollieren.
- [ ] Back to start anklicken und den leeren Settings-Stand kontrollieren.
- [ ] Browserfenster verkleinern; Texte und Buttons müssen erreichbar bleiben.

Offizielle Checkliste separat selbst abarbeiten. Die zusätzlichen Hintergründe als Extra beim Mentor erwähnen. Eine pixelgenaue Figma-Abnahme ist damit nicht automatisch erfolgt.

## 13. Build und Upload

```bash
npm run build
npm run preview
```

Vite erzeugt den Ordner dist/. TypeScript wird als JavaScript und SCSS als CSS gebündelt. Die Originalbilder, die lokalen Schriften und die vier neuen SVGs werden mitgeliefert. base: './' in vite.config.ts unterstützt die Bereitstellung im Unterordner.

Nach Freigabe und Klärung des Zielordners ausschließlich den Inhalt von dist/ auf den Ausbildungsserver übertragen, nicht den Git-Ordner, die Quellcode-Ordner, node_modules oder docs/. Mehr dazu in [Deployment](deployment.md). Die tatsächliche Live-Adresse erst nach dem Upload eintragen.

## 14. Meine Vorbereitung auf das Abgabegespräch

Ich sollte diese Fragen anhand meines Quellcodes selbst erklären können:

1. Was ist der Unterschied zwischen Theme und Hintergrund?
2. Was bedeuten data-theme, dataset und null?
3. Was passiert nach einem change-Ereignis im Formular?
4. Warum benötigt das neue Design keinen zweiten Event-Listener?
5. Wie entsteht aus acht Motiven ein Deck mit 16 Karten?
6. Was unterscheidet die Karten-ID von der Motiv-ID?
7. Warum bleibt ein Spieler bei einem richtigen Paar am Zug?
8. Wie wird während der Kartenanimation ein weiterer Klick blockiert?
9. Welche Aufgaben haben HTML, TypeScript, SCSS und Vite?
10. Welche Teile sind Figma-Vorgabe und welche meine zusätzlichen Gestaltungsideen?

Die Dokumentation und die neuen Hintergrundgrafiken entstanden mit KI-Unterstützung. Die eigene Erklärung und das praktische Durchspielen bleiben Teil meiner Lernarbeit.


### Exit-Dialog und Auswahl

Die vier originalen Exit-Dialoge geben Hintergrundfarben, Maße, Beschriftungen und Button-Stile vor. Der native HTML-Dialog und seine bestehende TypeScript-Steuerung bleiben erhalten. Für bessere Lesbarkeit sind einzelne Button-Textfarben bewusst dunkler als in Figma. Die Radio-Buttons bleiben exklusiv pro Gruppe; ihre ausgewählten Labels werden über eine kurze SCSS-Animation aktualisiert. Reduced Motion deaktiviert diese Bewegung.
