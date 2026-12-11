# Memory verstehen ? Lernunterlage f?r die Projektbesprechung

Ziel: Du erkl?rst jeden Teil in eigenen Worten und kannst kleine ?nderungen selbst vornehmen. Lies die Dateien parallel in VS Code. Nicht auswendig lernen: f?hre die Beispiele aus, setze Breakpoints und beobachte den Zustand. Die folgenden Ausschnitte sind teilweise didaktisch vereinfacht; die verlinkten Dateien sind die ma?gebliche Implementierung.

## 1. Das Gesamtbild

HTML ist das Ger?st. SCSS bestimmt die Gestaltung. TypeScript steuert die Logik. Vite wandelt TS und SCSS in Dateien um, die der Browser versteht. Alle vier Screens stehen bereits in index.html; das Attribut hidden steuert die Sichtbarkeit. Es gibt keinen Router, kein Backend und keine Datenbank.

```text
index.html -> main.ts -> initHomeScreen / initSettingsScreen
Play -> Settings -> Formular pr?fen -> createDeck -> MemoryRound
Klick auf Karte -> select -> comparePair -> onChange -> refreshBoard
Alle Paare -> showResult -> Game over -> Gewinner / Draw -> Home
```

## 2. Die Grundlagen

| Begriff | Erkl?rung im Projekt |
|---|---|
| const | Eine Variable, die nicht neu zugewiesen wird. Ein enthaltenes Objekt kann trotzdem ver?nderlich sein. |
| let | Ver?nderbare Variable, z. B. activeRound. |
| string / number / boolean | Text, Zahl, Wahrheitswert; z. B. label, id, isMatched. |
| Union Type | Erlaubt nur bestimmte Werte, z. B. blue oder orange. |
| Interface | Vertrag ?ber die Struktur eines Objekts, z. B. MemoryCard. |
| null | Absichtlich kein Wert, z. B. noch keine erste Karte. |
| readonly | TypeScript sch?tzt die entsprechende Eigenschaft vor Neuzuweisung. Kein automatischer Laufzeitschutz. |
| import / export | Funktionen und Typen zwischen Modulen teilen. |
| Generic | Ein Typ-Parameter, der eine Funktion f?r mehrere Typen nutzbar macht. |
| DOM | Die HTML-Struktur als Objekte, die JS lesen und ver?ndern kann. |
| Event / Callback | Browser-Ereignis und Funktion, die sp?ter aufgerufen wird. |
| Map | Verkn?pft Kartenobjekte mit ihren HTML-Buttons. |
| setTimeout | Plant einen sp?teren Aufruf, blockiert den Browser nicht. |
| TSDoc | Beschreibt Zweck, Parameter und R?ckgabe einer Funktion. |

## 3. Datei f?r Datei: alle 17 TypeScript-Dateien

| Datei | Aufgabe und zentrale Funktionen |
|---|---|
| [main.ts](../src/main.ts) | Importiert style.scss und startet die Initialisierung beider Screen-Module. |
| [dom.ts](../src/dom.ts) | requireElement pr?ft mit querySelector und instanceof, ob das gew?nschte Element existiert und den erwarteten Typ hat. |
| [types/settings.ts](../src/types/settings.ts) | Theme, PlayerColor, BoardSize als Union Types; GameSettings vollst?ndig, SettingsSelection erlaubt null. |
| [types/card.ts](../src/types/card.ts) | CardMotif enth?lt ID, Label und Bildpfad. MemoryCard erg?nzt Karten-ID, isFlipped, isMatched. BoardDimensions definiert Zeilen/Spalten. |
| [config/themes.ts](../src/config/themes.ts) | Ordnet internen Schl?sseln lesbare Namen zu; Default-Theme f?r die Vorschau. |
| [config/card-catalog.ts](../src/config/card-catalog.ts) | MOTIF_NAMES mit 18 Namen je Theme; assetUrl verwendet Vite BASE_URL; createMotif baut den Deskriptor; getMotifs liefert die Liste. |
| [game/settings-selection.ts](../src/game/settings-selection.ts) | parseTheme, parsePlayer, parseBoard validieren FormData-Werte; readSelection liest sie; completeSettings liefert g?ltige Einstellungen oder null. |
| [game/deck.ts](../src/game/deck.ts) | BOARD_DIMENSIONS, shuffle, createCard und createDeck erzeugen ein gemischtes Spielfeld mit genau zwei Karten pro Motiv. |
| [game/memory-round.ts](../src/game/memory-round.ts) | MemoryRound verwaltet Auswahl, Paarvergleich, Punkte, Zugwechsel, Timer und Ergebnis unabh?ngig vom DOM. |
| [screens/home-screen.ts](../src/screens/home-screen.ts) | initHomeScreen bindet Play/Back; openSettings und openHome schalten Sichtbarkeit und Fokus um. |
| [screens/settings-screen.ts](../src/screens/settings-screen.ts) | initSettingsScreen registriert Events; refreshSettings aktualisiert Vorschau und Start-Button; getGameSettings validiert; startGame verhindert Standard-Submit; openGameSetup erstellt Runde; returnToSettings/returnToHome r?umen auf. |
| [screens/settings-preview.ts](../src/screens/settings-preview.ts) | updatePreview setzt Theme, Labels und Artwork; showThemeArtwork blendet falsche Bilder aus; updateSummary schreibt die Auswahl in die Zusammenfassung. |
| [screens/game-board.ts](../src/screens/game-board.ts) | prepareBoard erzeugt Modell und Buttons; configureBoard setzt Theme/Spalten; createCardView bindet Klick an seine Runde; refreshBoard synchronisiert Modell und View; getStatus erzeugt Meldung; clearBoard beendet alte Runde. |
| [screens/card-view.ts](../src/screens/card-view.ts) | renderCard klont das HTML-Template; setCardImages setzt Pfade; updateCard setzt Klassen, ARIA und Tab-Reihenfolge; getCardLabel verr?t verdeckte Motive nicht. |
| [screens/score-view.ts](../src/screens/score-view.ts) | updateScore schreibt Punkte, Spielername und data-player ins HTML. |
| [screens/exit-dialog.ts](../src/screens/exit-dialog.ts) | initExitDialog bindet ?ffnen, Abbrechen und Best?tigen; openExitDialog nutzt showModal; closeExitDialog schlie?t; isExitDialogOpen sch?tzt Karteneingabe. |
| [screens/result-screen.ts](../src/screens/result-screen.ts) | showResult startet Ergebnisansicht; configureResult schreibt Endstand und Ergebnis; revealResult zeigt Gewinner/Draw; cancelTimer/hideResult beenden den ?bergang; initResultScreen bindet Buttons. |

## 4. Vom Formular bis zum Spielfeld

Die drei Radio-Gruppen haben jeweils denselben name innerhalb ihrer Gruppe. FormData liest nur die ausgew?hlten Werte. Die Parser lassen ausschlie?lich definierte Strings zu. completeSettings pr?ft, ob alles ausgew?hlt ist. Erst dann ist Start verf?gbar.

Beispiel: theme = food, playerColor = orange, boardSize = 4x6. Die Dimensions-Tabelle ergibt 4 Zeilen und 6 Spalten. 4 * 6 / 2 = 12 Motive. Der Katalog hat 18 Motive; shuffle mischt eine Kopie, slice w?hlt 12 aus, flatMap erzeugt je zwei Karten. Danach wird nochmals gemischt und jede Karte nach ihrer Position neu nummeriert. Darum gibt die Kartennummer keinen Hinweis auf das Paar.

Fisher-Yates: Von hinten nach vorne wird f?r jede Position zuf?llig ein Index zwischen 0 und der aktuellen Position gew?hlt und beide Elemente werden vertauscht. Das Originalarray bleibt unver?ndert.

?bung: Setze in createDeck einen Breakpoint nach COUNT. W?hle 6x6. Sage vorab COUNT und CARDS.length voraus: 18 und 36. Pr?fe, dass jedes Motiv zweimal vorkommt.

## 5. Herzst?ck MemoryRound

Die Klasse speichert private phase, first, matchedPairs, currentPlayer, scores, timer, generation und cards. scheduler ist eine Schnittstelle f?r Timer; onChange informiert die Oberfl?che. getState liefert eine Kopie der Punkte und eine Momentaufnahme. So kann die View die Punkte nicht einfach durch ?berschreiben des zur?ckgegebenen Objekts ver?ndern.

| Methode | Was passiert? |
|---|---|
| constructor | Speichert Deck, Timer-Schnittstelle, Callback und Startspieler. |
| canSelect | Nur ready/one-open; Karte muss zur Runde geh?ren, verdeckt und nicht gefunden sein. |
| select | Lehnt ung?ltige Auswahl ab; dreht Karte; speichert erste oder vergleicht mit erster. |
| comparePair | Vergleicht motif.id, nicht die eindeutige Karten-ID; entfernt first. |
| markPair | Markiert beide als gefunden, erh?ht Paarzahl und Punktestand, wartet 450 ms. |
| closePair | Bei Fehlpaar nach 1000 ms beide verdecken; weitere 450 ms Sperre. |
| finishMismatch | Wechselt Spieler nach dem Schlie?en; dann finishTurn. |
| finishTurn | Wenn alle Paare gefunden: complete, sonst ready. |
| getOutcome | Nur bei complete: blue, orange oder draw; sonst null. |
| setPhase | Setzt Phase und ruft onChange auf. |
| schedule | Plant einen Callback mit Generation; ignoriert veraltete Aufrufe. |
| dispose | Erh?ht Generation, l?scht Timer, entfernt first, setzt disposed. |

```text
ready -- erste Karte --> one-open
one-open -- zweite Karte --> checking
checking -- Treffer, 450 ms --> ready oder complete
checking -- Fehler, 1000 ms --> closing -- 450 ms --> ready (Spielerwechsel)
jeder aktive Zustand -- best?tigter Exit --> disposed
```

Bei einem Treffer bekommt nur der aktive Spieler einen Punkt. Beispiel Blau beginnt und findet zwei Paare: 2:0. Er ?ffnet ein falsches Paar: nach dem Zur?ckdrehen ist Orange am Zug. Orange findet ein Paar: 2:1. Summe der Punkte = gefundene Paare. Ein Unentschieden ist auf allen drei Gr??en m?glich (4:4, 6:6, 9:9).

Warum generation? Wenn ein Timer aus einer fr?heren Phase versp?tet aufgerufen wird, stimmt sein gespeicherter Wert nicht mit der aktuellen Generation ?berein. dispose und verbrauchte Callbacks machen alte Timer ung?ltig. Zus?tzlich wird beim Klick gepr?ft, ob activeRound noch dieselbe Instanz ist.

?bung: Breakpoints in select, comparePair, markPair und finishMismatch setzen. Zwei unterschiedliche Karten anklicken. Die Werte phase und currentPlayer beobachten. Danach zweimal dieselbe Karte anklicken: canSelect verhindert den zweiten Klick.

## 6. Modell und Oberfl?che

Das Modell entscheidet, nicht die CSS-Klasse. game-board.ts h?lt eine Map von MemoryCard zu HTMLButtonElement. prepareBoard nutzt ein DocumentFragment, klont f?r jede Karte das Template und f?gt die Buttons gemeinsam ein. Bei onChange wird refreshBoard ausgef?hrt. updateCard setzt is-flipped und is-matched. CSS reagiert darauf. updateScore liest die Momentaufnahme, getStatus meldet Fortschritt. showResult ignoriert unvollst?ndige Runden.

requireElement<T extends Element> ist ein Generic. Der ?bergebene Konstruktor HTMLButtonElement oder HTMLElement sorgt f?r eine Laufzeitpr?fung und einen passenden TypeScript-Typ. Das ist zuverl?ssiger als eine unkontrollierte Typbehauptung mit as.

## 7. HTML und SCSS: alle Layout-Dateien

index.html enth?lt main, vier sections, Header, Fieldsets, Radio-Labels, figure/figcaption, native Buttons, einen dialog und das card-template. Das Template ist keine sichtbare Karte, sondern wird im Code geklont. Native Buttons unterst?tzen Tastaturaktivierung. aria-label, aria-pressed und aria-disabled beschreiben den Zustand; die Spiellogik selbst muss die Sperre durchsetzen.

| SCSS-Datei | Aufgabe |
|---|---|
| [style.scss](../src/styles/style.scss) | L?dt Module mit @use, globale Box-Sizing-/Body-Regeln und hidden. |
| [_variables.scss](../src/styles/_variables.scss) | Gemeinsame Sass-Variablen f?r Farben/Schriften. |
| [_fonts.scss](../src/styles/_fonts.scss) | @font-face l?dt lokale Schriftdateien. |
| [_play-button.scss](../src/styles/components/_play-button.scss) | Wiederverwendbare Button-Gestaltung. |
| [_memory-card.scss](../src/styles/components/_memory-card.scss) | Kartenfl?chen, 3D-Flip, Fokus, Match-Rahmen und Reduced Motion. |
| [_exit-dialog.scss](../src/styles/components/_exit-dialog.scss) | Best?tigungsdialog, Hintergrund und Theme-Anpassungen. |
| [_home-screen.scss](../src/styles/screens/_home-screen.scss) | Titel, Play, Controller, Animation und mobile Regeln. |
| [_settings-screen.scss](../src/styles/screens/_settings-screen.scss) | Formularraster, Radio-Optionen, Zusammenfassung, Desktop/Mobile. |
| [_game-board.scss](../src/styles/screens/_game-board.scss) | Farben, Header, Punkte, responsive Grid-Spalten, Theme-Variablen. |
| [_result-screen.scss](../src/styles/screens/_result-screen.scss) | Ergebnis-Layouts, Symbole, Konfetti, 1440px-Breakpoint. |
| [_theme-preview.scss](../src/styles/themes/_theme-preview.scss) | Vorschau f?r alle vier Themes und ihre Karten. |

SCSS-Variablen beginnen mit $, werden beim Build ersetzt. CSS Custom Properties beginnen mit -- und k?nnen im Browser ge?ndert werden. data-theme w?hlt das Farbschema. Die Spaltenzahl setzt TypeScript ?ber --columns; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)) macht das Spielfeld dynamisch.

Beim Flip dreht sich der innere Container um 180 Grad (rotateY). Vorder- und R?ckseite sind ?bereinander positioniert. backface-visibility verhindert die Darstellung der R?ckseite der jeweiligen Fl?che; perspective erzeugt r?umliche Wirkung. Die Transition dauert 450 ms. prefers-reduced-motion schaltet die Animation ab; die Spielzustandswechsel bleiben zeitlich g?ltig.

?bung: ?ndere in einer lokalen ?bungskopie den Kartenradius oder die Spaltenl?cke, beobachte die Wirkung und setze sie anschlie?end zur?ck. Achte darauf, nicht versehentlich das Originaldesign dauerhaft zu ?ndern.

## 8. Ergebnis und Exit

Exit game ?ffnet einen nativen modalen Dialog. Abbrechen erh?lt die Runde und blockiert die Karteneingabe w?hrend der Anzeige; bereits geplante Vergleiche laufen weiter. Best?tigen f?hrt zu clearBoard, welches die alte Runde und Timer beendet und zu Settings zur?ckf?hrt. Beim letzten Paar schlie?t showResult gegebenenfalls einen offenen Dialog.

showResult zeigt zun?chst Game over, kopiert Endstand und Ergebnis aus RoundState und startet einen 1600-ms-Timer. Show result kann sofort weiterf?hren. revealResult zeigt The winner is oder DRAW, Konfetti nur beim Sieg und setzt Fokus auf Back to start. hideResult l?scht den Ergebnis-Timer. Back to start setzt das Formular zur?ck und stellt Home dar.

## 9. Build, Git und Tests

package.json enth?lt npm-Skripte und Entwicklungsabh?ngigkeiten; package-lock.json fixiert die aufgel?sten Versionen. tsconfig.json aktiviert strict und noEmit. vite.config.ts setzt base: './', damit der Build relativ zu seinem Verzeichnis funktioniert. npm ci installiert reproduzierbar; npm run build f?hrt tsc --noEmit und vite build aus. dist/ enth?lt den ausgelieferten Build. .gitignore schlie?t dist, node_modules und lokale .env-Dateien aus.

| Testdatei | Bedeutung |
|---|---|
| memory-round.test.mjs | Node-Test-Runner, Fake-Scheduler, 15 Tests f?r reine Spiellogik, ohne echten Browser. |
| browser-round.mjs | Chromium per DevTools-Protokoll; 72 Kombinationen, Layout, vollst?ndige Runden, Randf?lle und ausgew?hlte Kontraste. |
| code-audit.mjs | Wiederholbare Quellcode- und Integrit?tspr?fung (gezielte Regeln, kein vollst?ndiger Linter). |
| deployment.mjs | Lokale statische Auslieferung an zwei Pfaden, Dateihashes, Browser-Smoke-Test. |

Git speichert nachvollziehbare Zwischenst?nde. git status zeigt ?nderungen, git diff zeigt Unterschiede, git add w?hlt Dateien, git commit speichert einen Stand, git push synchronisiert. Die History enth?lt private Ausbildungsunterlagen; nicht ?ffentlich machen.

## 10. Lernplan f?r sieben Einheiten

1. Home und DOM: Play/Back mit Breakpoints verfolgen.
2. Typen und Settings: Union Types und Formularvalidierung erkl?ren.
3. Deck: 4x4/4x6/6x6 berechnen und shuffle nachvollziehen.
4. Paarvergleich: select und comparePair Schritt f?r Schritt erkl?ren.
5. Punkte und Timer: eine Fehlpaar-Runde, einen Treffer und dispose debuggen.
6. SCSS: Grid, CSS-Variablen, Flip und Responsive Design erl?utern.
7. Ergebnis, Tests und Abgabe: komplette Runde demonstrieren, Tests ausf?hren, offene Designabweichungen nennen.

## 11. Selbstpr?fung ohne Abschreiben

Beantworte zuerst ohne L?sung und ?ffne danach die Datei zur Kontrolle.

1. Wieso gibt es zwei IDs, card.id und motif.id?
2. Warum ist die erste Karte null, bevor du klickst?
3. Was unterscheidet checking und closing?
4. Warum reicht aria-disabled allein nicht als Eingabesperre?
5. Wie entsteht ein 6x6-Deck?
6. Wann genau wechselt die Spielerfarbe?
7. Wie wird der Gewinner berechnet?
8. Was passiert mit einem Timer bei Exit?
9. Warum kann der Score nicht ?ber die getState-Kopie ver?ndert werden?
10. Was bewirkt data-theme und wie kommt --columns in das Grid?
11. Weshalb nutzt du template statt innerHTML?
12. Was ist der Unterschied zwischen Unit- und Browsertest?
13. Warum muss die App nicht mit einem Node-Server betrieben werden?
14. Welche Figma-Abweichungen und Lizenzfragen sind offen?
15. Welche Teile hast du mit KI-Unterst?tzung entwickelt und welche kannst du selbst erkl?ren oder ?ndern?

### Kurze Kontrollantworten

1. Karten-ID identifiziert die Position, Motiv-ID das Paar. 2. Noch keine Auswahl. 3. Vergleich/Wartezeit vs. verdeckende Animation. 4. ARIA beschreibt, blockiert nicht automatisch JS. 5. 36 Karten aus 18 doppelt verwendeten Motiven, gemischt. 6. Nach dem Schlie?en eines Fehlpaars. 7. Punkte vergleichen, Gleichheit = Draw, nur nach complete. 8. L?schen und alte Generation ung?ltig machen. 9. Spread-Kopie statt Originalobjekt. 10. CSS-Selektoren und dynamische CSS-Variable. 11. Statisches Markup, saubere Trennung und kein HTML-String. 12. Reines Modell vs. echte Oberfl?che. 13. Statische Dateien reichen nach dem Build. 14. Siehe Abnahmebericht und Asset-Rechte. 15. Nur deine tats?chlichen Beitr?ge und dein Verst?ndnis ehrlich schildern.

## 12. Projektgespr?ch: ?bungsablauf

?ffne Home, erkl?re Settings, starte 4x4, zeige einen Fehler und Treffer, dann Exit abbrechen und best?tigen. Spiele danach eine Runde zu Ende. Zeige den Datenfluss im Debugger und erl?utere eine Methode ohne Ablesen. Zeige die Testausgabe und die Git-Historie. Nenne zum Schluss die offenen Figma-Details, fehlende Originalgrafiken und die noch nicht gekl?rte Ver?ffentlichung. Die KI-Unterst?tzung transparent beschreiben; nicht behaupten, ohne Hilfe entwickelt zu haben.

Lernziel erreicht, wenn du aus dem Kopf einen einfachen Paarvergleich mit zwei Karten und einem Punktestand schreiben und einen fremden Fehler im vorhandenen Code lokalisieren kannst.
