# Memory – Lernunterlage M2.3

Ziel: Du kannst jeden Schritt selbst erklären. Grundlage sind die Originalunterrichtsnachweise im M2.3-Bericht.

## 1. Zusammenspiel
HTML liefert die Struktur. TypeScript speichert Zustände und verarbeitet Klicks. SCSS gestaltet die Karten. Vite übersetzt TypeScript nach JavaScript und SCSS nach CSS. Der Browser führt den fertigen JavaScript-Code aus.

| Datei | Aufgabe |
|---|---|
| main.ts | Initialisiert Home und Settings. |
| dom.ts | Findet HTML-Elemente anhand der ID und prüft den Elementtyp. |
| types/card.ts | CardMotif, BoardDimensions und MemoryCard-Klasse. |
| types/settings.ts | Theme, PlayerColor, BoardSize und Settings-Interfaces. |
| config/themes.ts | Namen für die Auswahl. |
| config/card-catalog.ts | 18 Motivnamen pro Theme und Bildpfade. |
| game/settings-selection.ts | Liest und prüft ausgewählte Radio-Buttons. |
| game/deck.ts | Wählt Motive, erzeugt Paare, mischt und nummeriert Karten. |
| game/memory-round.ts | Auswahl, Vergleich, Punkte, Spielerwechsel, Timer und Spielende. |
| screens/home-screen.ts | Öffnet Settings oder Home. |
| screens/settings-screen.ts | Formular, Spielstart, Exit und Rückkehr. |
| screens/settings-preview.ts | Theme-Vorschau und Zusammenfassung. |
| screens/game-board.ts | Rendert Karten, reagiert auf Klicks und aktualisiert die Ansicht. |
| screens/card-view.ts | Klont HTML-Template, setzt Motiv und Kartenstatus. |
| screens/score-view.ts | Punkte und aktiver Spieler. |
| screens/exit-dialog.ts | Native Exit-Bestätigung. |
| screens/result-screen.ts | Game over, Endstand, Sieger, Draw und Konfetti. |

## 2. Gelernte TypeScript-Grundlagen
String = Text, number = Zahl, boolean = wahr/falsch. Union Types begrenzen mögliche Werte. Eine Klasse ist ein Bauplan. Ein Interface beschreibt die Form eines Objekts. Type-Aliases verwenden wir für erlaubte Werte.

```ts
type PlayerColor = 'blue' | 'orange';

interface CardMotif {
  readonly id: string;
  readonly label: string;
  readonly image: string;
}
```

readonly verhindert eine erneute Zuweisung über den entsprechend typisierten Zugriff, aber ist keine Laufzeit-Sperre.

## 3. Kartenklasse
MemoryCard enthält id, motif, isFlipped und isMatched. Die ersten beiden Werte setzt der Konstruktor, die Zustände beginnen mit false. Kein Ausrufezeichen zur Umgehung der Typprüfung.

```ts
const MOTIF: CardMotif = {
  id: 'git',
  label: 'Git',
  image: './assets/themes/code-vibes/git.svg'
};

const FIRST: MemoryCard = new MemoryCard(0, MOTIF);
const SECOND: MemoryCard = new MemoryCard(1, MOTIF);
FIRST.isFlipped = true;
```

SECOND bleibt verdeckt, obwohl beide Karten dasselbe Motiv besitzen. card.id bezeichnet die Position; card.motif.id bezeichnet das Motiv. Ein Paar wird über motif.id verglichen.

## 4. Deck und Mischen
4 × 4 = 16 Karten = 8 Paare; 4 × 6 = 24 Karten = 12 Paare; 6 × 6 = 36 Karten = 18 Paare. CARDS_PER_PAIR ist die benannte Konstante 2.
chooseMotifs wählt ein zufälliges Motiv und entfernt es aus der verfügbaren Liste. createPairs erstellt zwei eigene Objekte pro Motiv. shuffleCards geht rückwärts durch das Array und vertauscht Karten mit zufälligen Positionen. Danach bekommt jede Karte ihre endgültige ID.

## 5. DOM – der Unterrichtsklicker im echten Projekt
Bei der Initialisierung wird genau ein Click Listener am Spielfeld BOARD registriert. selectCard liest event.target, prüft die Runde und sucht mit closest('.memory-card') den nächstgelegenen Kartenbutton. findCard durchsucht CARD_VIEWS nach diesem Button. Erst dann entscheidet MemoryRound.select, ob der Klick zulässig ist.

```ts
function selectCard(event: MouseEvent): void {
  const TARGET: HTMLElement | null = event.target as HTMLElement | null;
  if (!TARGET || activeRound === null || isExitDialogOpen()) {
    return;
  }
  const BUTTON: HTMLButtonElement | null = TARGET.closest('.memory-card') as HTMLButtonElement | null;
  if (BUTTON) {
    const CARD: MemoryCard | null = findCard(BUTTON);
    if (CARD) {
      activeRound.select(CARD);
    }
  }
}
```

Das ist der tatsächliche M2.3-Handler. closest findet beim Klick auf ein Motivbild den umgebenden Button. Die Zuordnung zum aktuellen Array verhindert die Auswahl fremder Karten. null bedeutet, dass kein passendes Element gefunden wurde. as ist nur eine Typbehauptung, keine Laufzeitprüfung.

Eine Karte wird aus dem getrennten HTML-Template geklont, mit Bildpfaden versehen und per appendChild eingefügt. CARD_VIEWS enthält pro Karte das Objekt und den Button. textContent leert das Spielfeld beim Abbruch. Diese zusätzlichen DOM-APIs sind nicht alle im Unterricht einzeln gezeigt.

## 6. Spielrunde
| Methode | Was passiert? |
|---|---|
| getState | Phase, Paarzahl, Punkte, Spieler und Ergebnis. Die Punkte sind ein neues Objekt. |
| hasCard | Prüft per Schleife, ob dieses Kartenobjekt zum Deck gehört. |
| canSelect | Nur verdeckte, nicht gefundene Karten während einer erlaubten Phase sind auswählbar. |
| select | Deckt eine Karte auf; bei der zweiten startet der Vergleich. |
| comparePair | Vergleicht beide Motiv-IDs. |
| markPair | Markiert den Treffer und gibt dem Spieler einen Punkt. |
| closePair | Dreht ein falsches Paar zurück. |
| finishMismatch | Wechselt den Spieler nach der Schließanimation. |
| finishTurn | Erlaubt einen neuen Zug oder beendet die Runde. |
| getOutcome | Vergleicht die Endpunkte. |
| setPhase | Ändert Phase und meldet das der Darstellung. |
| schedule | Startet den Timer; nur der aktuell gespeicherte Timer darf auslösen. |
| dispose | Löscht den Timer und beendet die Runde. |

```text
ready -> one-open -> checking
Treffer: nach 450 ms -> ready oder complete
Fehlpaar: nach 1000 ms -> closing -> nach 450 ms ready
Exit bestätigt -> disposed
```

450 ms ist die bisherige Projektdauer. Der Unterricht demonstriert 300 ms, verlangt aber keinen festen Wert. setTimeout und clearTimeout sind notwendige, noch nicht einzeln nachgewiesene Methoden. Die Timer-ID schützt vor veralteten Aktionen. Beim Exit darf die alte Runde nicht später die neue Runde verändern.

## 7. SCSS – Flip
Der Button bleibt stehen. Nur .memory-card__inner rotiert. Beide Flächen liegen absolut übereinander. Die Motivseite ist vorher um 180 Grad gedreht. transform-style: preserve-3d erhält die 3D-Anordnung. backface-visibility: hidden blendet die abgewandte Seite aus. is-flipped dreht den inneren Container mit rotateY(180deg). transition erzeugt den flüssigen Wechsel.
In _game-board.scss legt data-size die Spaltenanzahl fest: 4 oder 6. TypeScript muss keinen CSS-Wert mehr setzen.

## 8. Einstellungen, Exit und Ergebnis
SettingsSelection erlaubt null, solange eine Auswahl fehlt. GameSettings benötigt alle drei Werte. completeSettings prüft das. Der ausgewählte Spieler startet. Nach dem letzten Paar erscheint Game over, danach das Ergebnis. Bei Exit-Abbruch bleibt die Runde erhalten, bei Bestätigung wird sie beendet. Back to start setzt Auswahl und Spielzustände zurück.

## 9. Eigene Prüfungsvorbereitung
1. Erstelle selbst eine Karte.
2. Erkläre type, interface und class.
3. Warum haben zwei gleiche Motive unabhängige Zustände?
4. Zeichne den Weg vom Klick über closest bis select.
5. Zeige, wo ein dritter Klick blockiert wird.
6. Erkläre Punktevergabe und Spielerwechsel.
7. Welche CSS-Eigenschaft dreht die Karte?
8. Warum muss der Timer beim Exit gelöscht werden?
9. Erkläre die drei Spielfeldgrößen und vier Themes.
10. Finde einen Fehler über Konsole und Breakpoint.
11. Erkläre npm run dev und npm run build.
12. Nenne die offenen Unterrichtsbelege aus dem Bericht.

Beantworte zuerst selbst, dann kontrolliere den Quellcode. Die Testwerkzeuge in tests/ sind separat; sie sind keine gelernten Anwendungstechniken. Mit npm test prüfst du die Spiellogik, mit npm run build Typen und Build und mit npm run test:browser die Browser-Regressionsfälle.

## 10. Ehrliche Abgabe
Die 17 Quellen belegen wesentliche Grundlagen, nicht jede einzelne Browser-Methode. Im [Curriculum-Bericht](m2-3-curriculum.md) und [API-Inventar](m2-3-api-inventory.json) sind die Lücken benannt. Keine Decorators, kein any, keine eigenen Generics. Die Anwendung wurde mit KI-Unterstützung entwickelt. Übe und erkläre transparent, was du selbst beherrschst und wo du Hilfe hattest. Rechtefreigabe und finaler Figma-Abgleich bleiben offen.
