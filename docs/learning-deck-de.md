# Memory - Karten erstellen und mischen

## Mein Lernziel
Ich kann erklaeren, wie das Spielfeld entsteht. Wie in El Pollo Loco
soll jede Funktion eine eigene, kleine Aufgabe haben. Ich verwende
TypeScript und SCSS nach den Vorgaben der Developer Akademie.

## Ablauf in src/game/deck.ts

1. createDeck liest die Spielfeldgroesse.
2. getMotifs liefert die 18 Motive des Themes.
3. chooseMotifs waehlt die benoetigte Anzahl ohne Wiederholung.
4. createPairs erstellt zwei eigene MemoryCard-Objekte pro Motiv.
5. shuffleCards vertauscht die Positionen.
6. createDeck nummeriert die fertigen Karten.

| Feld | Karten | Paare |
| --- | ---: | ---: |
| 4x4 | 16 | 8 |
| 4x6 | 24 | 12 |
| 6x6 | 36 | 18 |

## Warum zwei Objekte?

Die beiden Karten eines Paares haben dasselbe Motiv, aber jeweils
einen eigenen Zustand. Wenn ich eine Karte aufdecke, bleibt die
andere verdeckt. card.id ist die Position; card.motif.id ist das Motiv.

## Mischen verstehen

Die Schleife laeuft von hinten nach vorne. Math.random() liefert eine
Zahl von 0 bis kleiner als 1. Math.floor rundet ab. Damit entsteht
eine zufaellige Position zwischen 0 und dem aktuellen index.

Die Karte an index und die Karte an TARGET werden getauscht.
Die Hilfsvariable CARD merkt sich eine Karte fuer den Tausch.
Das ist wie das Vertauschen von zwei Spielobjekten in einer Liste.

## Vergleich mit El Pollo Loco

In Character.update() werden einzelne Aufgaben wie checkJump(),
updateMovement() und applyGravity() aufgerufen.
Memory nutzt dieselbe Idee: chooseMotifs(), createPairs() und
shuffleCards() haben jeweils eine klare Aufgabe.
Die Coding Conventions fuer Memory bleiben massgeblich
(zwei Leerzeichen, explizite Typen, maximal 14 Zeilen, TSDoc).
Keine zusaetzlichen Manager-Klassen nur wegen der Struktur
von El Pollo Loco.

## Selbst erklaeren

- Warum teile ich die Kartenanzahl durch zwei?
- Warum verwende ich zweimal new MemoryCard?
- Warum entfernt chooseMotifs ein bereits gewaehltes Motiv?
- Warum darf TARGET nie groesser als index sein?
- Warum nummeriere ich die Karten erst nach dem Mischen?

## Tests

tests/deck.test.mjs ist ein separates Pruefwerkzeug und kein
Anwendungscode. Es prueft 24 Einstellungen mit sechs kontrollierten
Zufallsfolgen, die Kartenobjekte, Motivpaare und Bilddateien.
Die Tests zeigen korrekte Paare und wechselnde Reihenfolgen,
aber keine statistisch nachgewiesene Gleichverteilung.
Der Node-Modul-Hook dient nur der Ausfuehrung des Testcodes
mit den vorhandenen Vite-Importpfaden. Keine neue Abhaengigkeit.
