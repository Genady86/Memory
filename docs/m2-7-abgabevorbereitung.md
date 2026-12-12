# Memory - Meine persönliche Abgabevorbereitung

Basis: ae8c0d8 (Anwendung unverändert). Keine auswendig gelernte Behauptung über selbst geschriebenen Code: Ich zeige, was ich selbst erklären kann und lege KI-Unterstützung nach den Projektregeln offen. Wie bei El Pollo Loco: kleine Methoden, eine klare Aufgabe, zuerst die Logik verstehen.

## 1. Mein Spiel in eigenen Worten

Zwei Personen spielen am selben Gerät. Ich wähle Theme, Startspieler und Spielfeldgröße. Ein richtiges Paar gibt einen Punkt und der Spieler bleibt dran. Ein falsches Paar wird wieder verdeckt und der andere Spieler übernimmt. Sind alle Paare gefunden, zeigt das Spiel den Endstand und den Gewinner oder Draw.

## 2. Die Dateien in der richtigen Reihenfolge

| Datei | Meine Erklärung |
|---|---|
| index.html | Enthält vier Screens, Formular, Exit-Dialog und Kartentemplate. |
| src/main.ts | Importiert style.scss und startet initHomeScreen sowie initSettingsScreen. |
| src/screens/home-screen.ts | Öffnet Settings und stellt den Fokus um. |
| src/game/settings-selection.ts | Liest drei Radio-Gruppen, prüft erlaubte Werte und fehlende Auswahl. |
| src/types/settings.ts | Theme, PlayerColor, BoardSize und Interfaces für die Settings. |
| src/config/card-catalog.ts | Liefert pro Theme 18 Motive mit relativen Asset-URLs. |
| src/types/card.ts | MemoryCard speichert Position, Motiv und eigenen Kartenstatus. |
| src/game/deck.ts | Wählt Motive, erzeugt Paare, mischt, nummeriert. |
| src/screens/game-board.ts | Verbindet Kartenobjekte mit Buttons und aktualisiert die Ansicht. |
| src/screens/card-view.ts | Klont das HTML-Template, setzt Bilder, Klassen und zugängliche Namen. |
| src/game/memory-round.ts | Steuert Auswahl, Paarvergleich, Punkte, Zeiten und Gewinner. |
| src/screens/score-view.ts | Zeigt Punktestand und aktiven Spieler. |
| src/screens/result-screen.ts | Zeigt Game over und danach den Gewinner oder Draw. |
| src/screens/exit-dialog.ts | Bestätigung vor Abbruch, keine Kartenwahl bei offenem Dialog. |
| src/styles/ | SCSS-Partials, Variablen, Mixins, Funktionen und Theme-Design. |

## 3. Lektion A - Klasse und Objekt (wie Character in El Pollo Loco)

Öffne src/types/card.ts. Eine Klasse ist der Bauplan, ein Objekt eine konkrete Karte.

    export class MemoryCard {
      id: number;
      motif: CardMotif;
      isFlipped: boolean = false;
      isMatched: boolean = false;

      constructor(id: number, motif: CardMotif) {
        this.id = id;
        this.motif = motif;
      }
    }

Der gezeigte Ausschnitt lässt nur den TSDoc-Kommentar weg; die Datei enthält ihn. CardMotif ist ein Interface mit id, label und image (readonly). Zwei Karten mit dem gleichen Motiv müssen eigene Objekte sein, sonst würde ein Klick beide verändern.

Praktisch: Zeige im createPairs aus deck.ts die beiden Aufrufe new MemoryCard(0, motif). Erkläre this, constructor und boolean.

## 4. Lektion B - Einstellungen und Kartendeck

Öffne src/game/settings-selection.ts. readSelection liefert drei Werte, die null sein dürfen. completeSettings prüft sie und liefert entweder GameSettings oder null. refreshSettings setzt START_GAME.disabled passend dazu.

Öffne src/game/deck.ts. createDeck berechnet Paare = Zeilen * Spalten / 2. Für 6x6 sind das 18 Paare. chooseMotifs nimmt ein Motiv aus einer frischen Liste und entfernt es mit splice, damit es nicht erneut ausgewählt wird. createPairs erzeugt zwei Objekte pro Motiv. shuffleCards läuft von hinten nach vorne; Math.random und Math.floor liefern eine zufällige gültige Position. Danach erhält jede Karte ihre Position als id.

Übung: Schreibe die Rechnung für 4x4, 4x6 und 6x6 auf. Erkläre, weshalb card.id und card.motif.id nicht dasselbe bedeuten.

## 5. Lektion C - Vom Klick bis zur sichtbaren Karte

Öffne game-board.ts: initGameBoard registriert einen Click Listener am Spielfeld. selectCard benutzt event.target und closest('.memory-card'), damit auch der Klick auf ein Bild im Button funktioniert. findCard findet das dazugehörige Objekt. activeRound.select(CARD) startet die Spiellogik.

MemoryRound.select prüft mit canSelect, ob die Karte erlaubt ist. Die erste Karte wird gespeichert, die zweite mit ihr verglichen. refreshBoard übernimmt den aktuellen Zustand, updateCard setzt is-flipped, is-matched und ARIA. SCSS dreht den inneren Container um 180 Grad.

Übung: Öffne die Entwicklerwerkzeuge und beobachte is-flipped beim Klick auf eine Karte. Das ist wie die Verbindung von Objektzustand und Darstellung bei El Pollo Loco, aber mit DOM statt Canvas.

## 6. Lektion D - Punkte, falsche Paare und Timer

Öffne memory-round.ts. comparePair vergleicht motif.id. markPair markiert zwei Karten, erhöht matchedPairs und die Punkte des aktuellen Spielers. closePair verdeckt falsche Karten. finishMismatch wechselt Blau und Orange mit if/else. finishTurn prüft, ob alle Paare gefunden sind.

    if (this.currentPlayer === 'blue') {
      this.currentPlayer = 'orange';
    } else {
      this.currentPlayer = 'blue';
    }

REVEAL_DELAY = 1000 und FLIP_DELAY = 450. checking und closing verhindern weitere Klicks. dispose löscht den Timer und deaktiviert die alte Runde. schedule prüft zusätzlich die Timer-ID und die Phase. Das schützt eine neue Runde vor alten verzögerten Aktionen.

Übung: Erkläre den Unterschied zwischen einem richtigen und einem falschen Paar. Verlasse eine Runde direkt nach einem falschen Paar und starte erneut.

## 7. Lektion E - Ergebnis und Neustart

getOutcome liefert vor complete null, bei gleichen Punkten draw, sonst die Farbe mit dem höheren Punktestand. showResult erhält den fertigen Zustand, zeigt Game over und startet einen 1600ms-Timer. revealResult zeigt Gewinner oder Draw, Konfetti nur beim Sieg. returnToHome ruft clearBoard auf, setzt das Formular zurück und stellt den Fokus auf Play.

Übung: Bei 8 Paaren und einem Endstand 4:4, 5:3 oder 3:5 die Rückgabe von getOutcome vorhersagen.

## 8. Lektion F - SCSS und Vite

style.scss bindet Partials mit @use ein. _mixins.scss enthält grid-center (display: grid; place-items: center). Ein Mixin liefert CSS-Regeln. _functions.scss enthält px-to-rem($pixel, $base: 16) und gibt math.div($pixel, $base) * 1rem zurück. In _play-button.scss ergibt fct.px-to-rem(12) genau 0.75rem.

_memory-card.scss: preserve-3d, backface-visibility: hidden, rotateY(180deg), transition: transform 450ms ease-in-out. Das sind die zentralen Flip-Techniken; 450ms ist die vorhandene Projektentscheidung, nicht die vorgegebene Kursdauer.

npm run dev startet den Entwicklungsserver. npm run build prüft TypeScript und erstellt dist. npm run preview zeigt den Build lokal. base: './' macht relative Pfade für Unterordner möglich. Nicht node_modules oder dist von Hand bearbeiten.

## 9. Mein 20-Minuten-Abgabegespräch

1. Zwei Minuten: Spielidee und vier Themes zeigen.
2. Vier Minuten: Settings wählen und eine Runde anfangen.
3. Vier Minuten: MemoryCard und createDeck erklären.
4. Fünf Minuten: select, comparePair, markPair, finishMismatch und finishTurn zeigen.
5. Drei Minuten: SCSS-Flip, px-to-rem, responsive Theme-Styles erklären.
6. Zwei Minuten: Tests, offene Figma-Details, Rechte und KI-Unterstützung transparent erklären.

## 10. Verständnisfragen - erst selbst beantworten

1. Warum gibt es SettingsSelection und GameSettings?
2. Was ist ein Interface, was ist eine Klasse?
3. Was bedeutet this im Konstruktor?
4. Warum braucht ein Paar zwei MemoryCard-Objekte?
5. Wie viele Paare enthält 4x6?
6. Warum entfernt chooseMotifs das ausgewählte Motiv?
7. Warum wird die id erst nach dem Mischen gesetzt?
8. Was macht closest beim Klick auf ein Bild?
9. Welche Phasen erlauben einen Kartenklick?
10. Wann wird ein Punkt vergeben, wann der Spieler gewechselt?
11. Warum existieren REVEAL_DELAY und FLIP_DELAY?
12. Weshalb wird der alte Timer beim Verlassen gelöscht?
13. Wie erkennt finishTurn, dass das Spiel vorbei ist?
14. Was liefert getOutcome bei 4:4?
15. Wie gelangt isFlipped vom Objekt in die CSS-Klasse?
16. Warum wird das Motiv einer verdeckten Karte nicht im ARIA-Namen verraten?
17. Was unterscheidet @mixin von @function?
18. Wie viel rem sind 24px bei Basis 16?
19. Was passiert bei npm run build?
20. Warum ist eine bestandene Funktionsprüfung keine Figma- oder Schulabnahme?

## 11. Lösungshinweise zur Selbstkontrolle

1. Unvollständige Auswahl darf null sein; zum Spielen müssen alle drei Werte gültig sein.
2. Interface beschreibt die Form eines Objekts; Klasse ist ein Bauplan mit Initialisierung und ggf. Methoden.
3. this bezeichnet das aktuelle Objekt.
4. Jeder Kartenstatus muss unabhängig sein.
5. 12.
6. Damit jedes gewählte Motiv genau ein Paar erzeugt.
7. Die id entspricht der fertigen Position, das Motiv bleibt dasselbe.
8. Sucht den nächsten passenden Vorfahren, auch wenn ein untergeordnetes Element angeklickt wurde.
9. ready und one-open; außerdem muss die Karte dazugehören und verdeckt/unmatched sein.
10. Treffer: ein Punkt, gleicher Spieler; Fehler: Wechsel nach dem Schließen.
11. Sichtbare Karten und Animation brauchen Zeit; Eingaben bleiben gesperrt.
12. Damit die alte Runde nicht später die neue Runde oder Ergebnisanzeige beeinflusst.
13. matchedPairs entspricht cards.length / 2.
14. draw, wenn complete.
15. updateCard verwendet classList.toggle('is-flipped', card.isFlipped).
16. Damit auch Nutzer assistiver Technik fair spielen können.
17. Mixin gibt Regeln aus, Funktion gibt einen Wert zurück.
18. 1.5rem.
19. TypeScript wird geprüft, Vite erzeugt HTML/CSS/JS und kopiert Assets nach dist.
20. Fehlende Original-Frames, einzelne Unterrichtsbelege, eigene Erklärung und Nutzungsrechte sind gesondert zu klären.

## 12. Meine persönliche Freigabe

- [ ] Ich kann die Klasse und den Deck-Aufbau ohne Vorlage erklären.
- [ ] Ich kann den Klick, Punktestand, Spielerwechsel und Neustart erklären.
- [ ] Ich kann selbst eine kleine Codeänderung begründen und testen.
- [ ] Ich kann SCSS und Vite selbst starten und erklären.
- [ ] Ich habe die offenen Design-/Unterrichtsfragen mit meinem Mentor geklärt.
- [ ] Ich habe die Regeln zur KI-Unterstützung und Asset-Rechte geklärt.

Keine dieser persönlichen Aussagen wurde automatisch abgehakt. Die technische Prüfung ersetzt kein eigenes Verständnis.
