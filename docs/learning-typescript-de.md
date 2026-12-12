# M2.5.5 - TypeScript leichter verstehen

## Lernziel

Ich soll jede Spielregel im Code finden und in eigenen Worten erklaeren koennen.
Wie bei El Pollo Loco bleiben die Methoden klein und haben eine klare Aufgabe.
Die Methode Character.update() ruft dort einzelne Aufgaben auf, anstatt alles
in eine grosse Funktion zu schreiben. MemoryRound verwendet dieselbe Idee.

Grundlagen: TypeScript Cheat Sheet (Typen, Funktionen, Interfaces, Import/Export),
TypeScript Coding Conventions (lesbare Bedingungen, TSDoc, explizite Typen,
maximal 14 Zeilen), Kurslektion TypeScript mit DOM (closest und Nullpruefung).
Der M2.3-Bericht dokumentiert die Grenzen der vorhandenen Unterrichtsnachweise.

## 1. Spielerwechsel

Datei: src/game/memory-round.ts
Methode: finishMismatch()

Vorher wurde die Farbe in einer Zeile mit ? und : ausgewaehlt.
Jetzt sieht man beide Moeglichkeiten direkt:

```ts
if (this.currentPlayer === 'blue') {
  this.currentPlayer = 'orange';
} else {
  this.currentPlayer = 'blue';
}
this.finishTurn();
```

Der Wechsel findet weiterhin erst nach dem Umdrehen eines falschen Paares statt.
Bei einem Treffer bleibt der Spieler am Zug.

## 2. Gewinner und Spielende

getOutcome() prueft zuerst, ob das Spiel beendet ist.
Bei gleichen Punkten liefert die Methode draw.
Wenn Blau mehr Punkte hat, liefert sie blue. Sonst orange.

finishTurn() berechnet die Gesamtzahl der Paare und vergleicht sie mit
matchedPairs. Sind alle Paare gefunden, ist die Phase complete.
Sonst ist die Phase ready. Beide Wege stehen nun als if/else im Code.

## 3. Darf ich eine Karte anklicken?

canSelect() prueft zuerst, ob gerade gespielt werden darf und ob die Karte
zur Runde gehoert. Wenn nicht, gibt die Methode false zurueck.
Danach muss die Karte noch verdeckt und nicht gefunden sein.

selectCard() in game-board.ts beendet sich jetzt fruehzeitig,
wenn closest() keinen Kartenbutton findet. Die Suche nach dem Kartenobjekt
wird erst danach ausgefuehrt. Das spart eine verschachtelte Bedingung.
Auch Klicks auf die Bilder innerhalb der Karte funktionieren weiterhin.

## 4. Einstellungen und Beschriftung

parsePlayer() und parseBoard() pruefen die erlaubten Werte mit if und return.
Eine nicht erkannte Auswahl ergibt null.
completeSettings() prueft die drei moeglichen null-Werte direkt.
SettingsSelection ist das Interface fuer eine noch unvollstaendige Auswahl;
GameSettings beschreibt die fertige, gueltige Konfiguration.
Die Zusammenfassung vergleicht mit null, statt Boolean() aufzurufen.

getCardLabel() prueft nacheinander: gefunden, offen, verdeckt.
So verraten verdeckte Karten ihr Motiv nicht in der ARIA-Beschriftung.

## 5. Was bewusst unveraendert bleibt

MemoryCard, Kartenmischung, Timer und deren ID-Pruefung, Ereignisse,
HTML-Template, Tastaturbedienung, Fokus und alle vier Themes.
Es gibt keine neuen Bibliotheken oder neuen Anwendungstechniken.
Einfache if-Bloecke sind hier absichtlich etwas laenger als Kurzschreibweisen.
Kleine Methoden, TSDoc und ausdrueckliche Typen bleiben erhalten.

## 6. Fragen fuer mein Abgabegespraech

- Wann wird finishMismatch() aufgerufen?
- Warum wird bei einem Gleichstand draw zurueckgegeben?
- Wozu dient null in SettingsSelection?
- Warum prueft canSelect(), ob die Karte zur aktuellen Runde gehoert?
- Was passiert, wenn ich nicht auf eine Karte, sondern auf das Spielfeld klicke?
- Warum darf eine bereits gefundene Karte nicht erneut ausgewaehlt werden?

Die Lernunterlage ist eine Erklaerung des aktuellen Codes, kein Nachweis,
dass jede Browser-API im Unterricht gezeigt wurde. Historische Nachweise
bleiben separat erhalten.
