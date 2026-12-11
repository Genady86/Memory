# Memory ? Lernunterlage zum vereinfachten Projekt

Stand M2.2. Ausbildungsprojekt mit KI-Unterst?tzung. Ziel: Den tats?chlich vorhandenen Code verstehen und selbst erkl?ren. Die nachfolgenden Beispiele sind Lernbeispiele, keine zus?tzlichen Projektfunktionen.

## 1. Was macht das Spiel?
Zwei Personen spielen an einem Ger?t. Eine Karte wird aufgedeckt, danach eine zweite. Gleiche Motive geben einen Punkt; der Spieler bleibt am Zug. Falsche Paare drehen sich zur?ck; der Spieler wechselt. Am Ende werden die Punkte verglichen.

## 2. Die Grundlagen
HTML enth?lt die Screens und das Kartentemplate. SCSS gestaltet sie. TypeScript verbindet das HTML mit der Logik. Vite erstellt die JavaScript- und CSS-Dateien f?r den Browser.

| Begriff | Verwendung |
|---|---|
| const / let | Feste Zuordnung bzw. ver?nderbare Variable |
| string / number / boolean | Text, Zahlen und Wahrheitswerte |
| null | Noch keine Auswahl oder kein Timer |
| Union Type | Erlaubte Werte wie blue oder orange |
| Interface | Form eines Objekts, etwa Einstellungen oder Punkte |
| Klasse | Bauplan einer Karte oder Spielrunde |
| constructor | Initialisiert ein neues Objekt |
| Array | Liste der Karten oder Motive |
| if / else | Entscheidungen |
| for | Wiederholung, z. B. Karten erstellen |
| import / export | Funktionen und Typen zwischen Dateien nutzen |

## 3. Alle TypeScript-Dateien

| Datei | Aufgabe |
|---|---|
| [main.ts](../src/main.ts) | Startet Home und Settings und l?dt SCSS. |
| [dom.ts](../src/dom.ts) | Holt Elemente mit getElementById. Die Funktionen requireButton, requireForm, requireTemplate und requireDialog pr?fen den erwarteten HTML-Typ. |
| [types/card.ts](../src/types/card.ts) | CardMotif und BoardDimensions sind Interfaces. MemoryCard ist eine Klasse. |
| [types/settings.ts](../src/types/settings.ts) | Theme, PlayerColor, BoardSize sowie vollst?ndige und unvollst?ndige Einstellungen. |
| [config/themes.ts](../src/config/themes.ts) | Einfache Interfaces und Objekte mit den sichtbaren Namen. |
| [config/card-catalog.ts](../src/config/card-catalog.ts) | 18 Motivnamen pro Theme, Bildpfade und Motivobjekte. |
| [game/settings-selection.ts](../src/game/settings-selection.ts) | Liest ausgew?hlte Radio-Buttons und pr?ft g?ltige Werte. |
| [game/deck.ts](../src/game/deck.ts) | W?hlt Motive, erzeugt Paare aus Kartenobjekten, mischt und nummeriert die Karten. |
| [game/memory-round.ts](../src/game/memory-round.ts) | Klasse f?r Paarvergleich, Punkte, Spielerwechsel, Timer und Spielende. |
| [screens/home-screen.ts](../src/screens/home-screen.ts) | Navigation Home/Settings. |
| [screens/settings-screen.ts](../src/screens/settings-screen.ts) | Einstellungen, Vorschau, Spielstart und R?ckkehr. |
| [screens/settings-preview.ts](../src/screens/settings-preview.ts) | Zeigt ausgew?hlte Theme-Grafiken und Zusammenfassung. |
| [screens/game-board.ts](../src/screens/game-board.ts) | Erzeugt Kartenelemente, verbindet Karten mit Buttons und aktualisiert die Ansicht. |
| [screens/card-view.ts](../src/screens/card-view.ts) | Klont HTML-Kartentemplate, setzt Bildpfade, Klassen und zug?ngliche Namen. |
| [screens/score-view.ts](../src/screens/score-view.ts) | Aktualisiert Punkte und aktuellen Spieler. |
| [screens/exit-dialog.ts](../src/screens/exit-dialog.ts) | Best?tigungsdialog ?ffnen, abbrechen und best?tigen. |
| [screens/result-screen.ts](../src/screens/result-screen.ts) | Game over, Endstand, Gewinner/Draw, Konfetti und Back to start. |

## 4. Die Kartenklasse

In types/card.ts hat die Klasse MemoryCard vier Eigenschaften: id, motif, isFlipped und isMatched. Der Konstruktor setzt die ID und das Motiv. Beide Zust?nde beginnen mit false.

```ts
const MOTIF: CardMotif = { id: 'git', label: 'Git', image: './assets/themes/code-vibes/git.svg' };
const FIRST: MemoryCard = new MemoryCard(0, MOTIF);
const SECOND: MemoryCard = new MemoryCard(1, MOTIF);
FIRST.isFlipped = true;
```

FIRST und SECOND sind zwei unterschiedliche Objekte. Beide haben dasselbe Motiv, aber SECOND bleibt verdeckt. Das ist der Grund, warum wir zweimal new MemoryCard verwenden. Die Karten-ID identifiziert die Position, motif.id identifiziert das Motiv und damit ein Paar.

## 5. Karten erzeugen

Die Einstellungen bestimmen die Zahl der Paare: 4x4 = 8, 4x6 = 12, 6x6 = 18. chooseMotifs w?hlt zuf?llig ein Motiv, f?gt es mit push zum Ergebnis hinzu und entfernt es mit splice aus der verf?gbaren Liste. createPairs erstellt f?r jedes Motiv zwei Karten. shuffleCards vertauscht Karten in einer Schleife mit einem zuf?llig ausgew?hlten Index. Zum Schluss erh?lt jede Karte die ID ihrer Position. Dadurch verr?t die Nummer kein Paar.

?bung: Setze einen Breakpoint in createDeck und sage f?r 4x6 zuerst COUNT und danach CARDS.length voraus: 12 und 24.

## 6. Spielrunde

MemoryRound speichert Karten, die erste Auswahl, den aktiven Spieler, Punkte und die Phase. canSelect pr?ft, ob die Karte ausgew?hlt werden darf. select deckt die Karte auf. Ist bereits eine erste Karte offen, folgt comparePair.

| Methode | Erkl?rung |
|---|---|
| constructor | Merkt sich Karten, Startspieler und die Funktion zur Anzeigeaktualisierung. |
| getState | Gibt die aktuelle Phase, Punkte, Spieler und Ergebnis zur?ck. Die Punkte sind ein neues Objekt. |
| canSelect | Nur verdeckte, nicht gefundene Karten der aktiven Runde sind ausw?hlbar. |
| select | Deckt eine g?ltige Karte auf. |
| comparePair | Vergleicht motif.id der beiden Karten. |
| markPair | Beide bleiben offen, aktiver Spieler erh?lt einen Punkt. |
| closePair | Falsche Karten drehen sich zur?ck. |
| finishMismatch | Nach dem Zur?ckdrehen wechselt der Spieler. |
| finishTurn | N?chster Zug oder Spielende. |
| getOutcome | Vergleicht beide Punktest?nde nach Abschluss der Runde. |
| setPhase | ?ndert den Zustand und aktualisiert die Anzeige. |
| schedule | Verwendet window.setTimeout. Nur der aktuell gespeicherte Timer darf seine Aktion ausf?hren. |
| dispose | L?scht den Timer und beendet die Runde endg?ltig. |

```text
ready -> one-open -> checking
Treffer: nach 450 ms -> ready oder complete
Fehlpaar: nach 1000 ms -> closing -> nach 450 ms ready
Exit best?tigt -> disposed
```

Warum ein Timer? Damit beide Karten sichtbar sind, bevor sie zur?ckgedreht werden. clearTimeout verhindert, dass eine beendete Runde sp?ter noch Aktionen ausf?hrt. Zus?tzlich pr?ft der Callback die gespeicherte Timer-ID und die Phase. Die Karten d?rfen w?hrend checking/closing nicht weiter angeklickt werden.

?bung: ?ffne zwei falsche Karten und beobachte phase und currentPlayer im Debugger. ?ffne anschlie?end ein richtiges Paar. Die Summe der Punkte muss der Anzahl gefundener Paare entsprechen.

## 7. HTML mit TypeScript verbinden

getElementById holt ein Element. addEventListener verbindet einen Klick mit einer Funktion. classList.toggle f?gt eine CSS-Klasse abh?ngig von einem Wahrheitswert hinzu oder entfernt sie. textContent ?ndert Text ohne HTML-String. hidden zeigt einen Screen oder blendet ihn aus.

Im game-board.ts gibt es nun ein einfaches Array CARD_VIEWS. Ein Eintrag besteht aus card und button. Eine Schleife aktualisiert jeden Button. Kein Map-Objekt. Das HTML-Template wird geklont; appendChild f?gt den Button ein. Die Kartendaten bleiben im TypeScript-Objekt, die Darstellung im HTML und SCSS.

Die Radio-Gruppen werden mit querySelector und :checked gelesen, nicht mit FormData. Eine fehlende Auswahl ergibt null, daher bleibt Start deaktiviert.

## 8. SCSS und responsive Gestaltung

| Datei | Aufgabe |
|---|---|
| style.scss | Globale Styles und @use der Module |
| _variables.scss | Sass-Variablen |
| _fonts.scss | Lokale Schriften mit @font-face |
| components/_play-button.scss | Play-Button |
| components/_memory-card.scss | Karte, Rahmen, Flip, Fokus |
| components/_exit-dialog.scss | Exit-Dialog |
| screens/_home-screen.scss | Homescreen und Controller |
| screens/_settings-screen.scss | Formular, Raster und Zusammenfassung |
| screens/_game-board.scss | Spielfeld, Header, Themes |
| screens/_result-screen.scss | Ergebnisansicht und Konfetti |
| themes/_theme-preview.scss | Theme-Vorschau |

Nesting erm?glicht verschachtelte Selektoren, & verweist auf den ?bergeordneten Selektor. BEM strukturiert die Klassennamen. Media Queries ver?ndern das Layout je nach Bildschirmgr??e. CSS Grid bildet Zeilen und Spalten. Die Klasse is-flipped l?st per transform/rotateY die Kartenanimation aus; backface-visibility versteckt die R?ckseite. Die TypScript-Logik entscheidet, wann die Klasse gesetzt wird.

## 9. Ergebnis und Exit

Exit game ?ffnet einen nativen HTML-Dialog. No, back to game erh?lt die Runde; Yes, quit game beendet sie. Nach dem letzten Paar erscheint Game over, danach das Ergebnis. Der Endstand bleibt sichtbar. Back to start l?scht alte Spielzust?nde und setzt die Einstellungen zur?ck.

## 10. Lernfragen

1. Warum ist MemoryCard eine Klasse und CardMotif ein Interface?
2. Warum brauchen zwei Karten mit demselben Motiv zwei Objekte?
3. Wie werden 24 Karten erzeugt?
4. Warum vergleichen wir motif.id und nicht card.id?
5. Wann erh?lt ein Spieler einen Punkt?
6. Wann wechselt der Spieler?
7. Wie verhindern wir eine dritte offene Karte?
8. Was macht clearTimeout?
9. Warum speichern wir die Karte und ihren Button in einem Array?
10. Wie erkennt SCSS, dass eine Karte offen ist?
11. Wie wird der Gewinner berechnet?
12. Was muss vor einer ?ffentlichen Ver?ffentlichung gekl?rt werden?

Beantworte zuerst selbst und zeige danach die passende Stelle im Code.

## 11. Testen und Abgeben

npm run dev startet Vite. npm test pr?ft die reine Spiellogik. npm run build pr?ft die Typen und baut die Seite. Die zus?tzlichen automatisierten Browser-, Code- und Deployment-Skripte befinden sich getrennt in tests/. Sie verwenden teilweise fortgeschrittene Techniken und sind nicht Bestandteil der ausgelieferten Anwendung. Sie wurden als KI-unterst?tzte Pr?fwerkzeuge erstellt.

Die vollst?ndigen Original-Kursvideos und Cheat Sheets liegen hier nicht vollst?ndig vor. Die verwendeten Kursthemen sind belegt, nicht jede einzelne Browser-API. Die noch offenen Detailnachweise stehen in m2-2-curriculum.md. Keine Behauptung, dass jede einzelne Funktion im Unterricht bereits behandelt wurde. ?be insbesondere die dort genannten DOM-/Timer-Methoden und kl?re sie bei Bedarf mit dem Mentor. Erkl?re bei der Abgabe ehrlich, welche Teile du selbst beherrschst und bei welchen du Unterst?tzung erhalten hast.
