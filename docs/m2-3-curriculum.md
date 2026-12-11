# M2.3 – Final Curriculum Verification

Datum: 11.12.2026. Gesicherte Basis: 1d6b5313a5cbbcf707ae6987aaf6816d337770c8, Tag m2.3-before-verification. Nur Memory auf GENAS-DEV bearbeitet.

## Quellenregister (17 Einträge)

| ID | Quelle | Nachweisumfang |
|---|---|---|
| Q01 | [HTML Coding Conventions](https://docs.google.com/document/d/1qI49pHzrxVKayE1xHW8tp8sgM85GEjhFMZ3nfp674zQ/edit), Markdown-Kopie | Semantik, HTML-Struktur, Barrierefreiheit, Alt-Texte, Doctype/lang/UTF-8/Favicon |
| Q02 | [TypeScript Coding Conventions](https://docs.google.com/document/d/1NpzBN6BmUQvWc1KRzN_Y3cC8gGe4Q1fdWMQ5U0Lt5nY/edit), Markdown-Kopie | 14 Zeilen, TSDoc, explizite Typen, Namensgebung, getrenntes HTML |
| Q03 | TypeScript (1).pdf, S. 1–2 | Primitive Types, Union, Literals, Arrays, Tupel, Funktionen, Objekte, Interfaces, Import/Export, strict |
| Q04 | SCSS cheet sheet.pdf, S. 1–2 | Nesting, BEM, Partials, @use, Mixins, Media Queries, Maps, @each |
| Q05 | Vite Cheat Sheet, 2 Seiten | TypeScript/SCSS-Einbindung, strict, Bundler, dev/build/preview, base |
| Q06 | memory-checklist.md (Original, unverändert) | User Stories und Coding Conventions |
| Q07 | [Projektvorstellung](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133587) | Früherer Gesprächsnachweis zum Transkript: Kartenklasse, Paarspiel, drei Größen, 2+ Themes, Punkte, Sieger. Vollständiger Originalwortlaut hier nicht erneut abrufbar |
| Q08 | Memory-Lektionsübersicht | Umfang des Kurses; Titel sind kein Nachweis einzelner APIs |
| Q09 | TypeScript-Bonus-Lektionsübersicht | Umfang der Bonuslektionen |
| Q10 | [TS mit DOM](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133523), Transkript | 02:27 getElementById; 02:44–03:04 null/if; 03:13 click/addEventListener; 03:28 Arrow Function; 03:52 target; 04:15 as HTMLElement; 04:26 closest; 05:09 HTMLButtonElement; 05:40 classList.toggle |
| Q11 | [Flip Animation](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133519), Transkript | 00:39 BEM; 02:08 relative; 02:27 100%; 02:45–03:04 transition/ease-in-out; 03:17 preserve-3d; 03:45 absolute; 04:13 inset; 04:49 transparent; 04:53 border; 05:46 rotateY(180deg); 06:22–07:22 is-flipped/inner; 07:54 backface-visibility |
| Q12 | [Vite Projekt-Templates](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133522), Transkript | 00:23 create vite, 00:44 vanilla-ts, 02:30 npm install, 02:46 dev, 03:34 Import/Export |
| Q13 | [Interfaces Deepdive](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133729), Transkript | 00:16 optional, 00:27 readonly, 02:03 extends, 03:33 mehrere Interfaces, 04:13 numerische Literals, 05:29 strukturelle Kompatibilität |
| Q14 | [Interfaces mit Klassen](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133732), Transkript | 00:27 class, 00:40 implements, 02:21 direkte Initialisierung, 02:40 constructor, 02:54 this, 03:03 Parameter, 03:33 ! nur vorübergehend, 05:53 Objekte |
| Q15 | [Type-Alias oder Interface](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133730), Transkript | 01:00 type, 02:29 &, 03:57 Declaration Merging, 05:12 Interface für Objekte, 06:03 type für Literals |
| Q16 | [Any oder Unknown](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133733), Transkript | 00:06 any vermeiden, 01:12 unknown, 02:19 typeof, 02:36 Narrowing, 02:43 null/undefined |
| Q17 | [Decorators](https://developer-akademie.teachable.com/courses/kurs-1-die-ersten-schritte-developer-akademie2/lectures/64133731), Transkript | Exkurs; 03:58–04:23 this und Arrow Functions, 05:02 new, 06:09 tsc; ab 06:53 fortgeschritten, nicht erforderlich |

Ein früheres TypeScript-Transkript (09.12.2026) wurde im Gesprächsarchiv als Nachweis für Array push wiedergefunden; kein neuer vollständiger Originalauszug. Die 17 Einträge umfassen auch Übersichten und frühere Gesprächsnachweise, nicht 17 unabhängig erneut abgerufene vollständige Dokumente. Keine Originalkopien der neuen Quellen ins Repository übernommen.

## Entscheidungen

- Q10: ein Click Listener am Spielfeld, event.target als HTMLElement, closest('.memory-card'), Nullprüfung, Suche des Kartenobjekts im normalen Array, danach select. Keine Listener an jeder einzelnen Karte.
- MemoryCard bleibt; Eigenschaften direkt oder im Konstruktor initialisiert (Q14), kein erzwungenes !. Q13 belegt readonly an Interfaces. Kein redundantes CardData-Interface.
- Q15: type für zulässige Werte, interface für Objekte. Q16: kein any. Q17: keine Decorators/Prototype-Manipulation.
- Q11: BEM, inner/face, 180-Grad-Rotation, preserve-3d, backface-visibility und transition bereits implementiert. Die Kursdauer 300 ms ist ein Beispiel; die bestehende, getestete Dauer 450 ms bleibt erhalten. 900px perspective und zusätzliche Fokus-/Reduced-Motion-Regeln sind nicht ausdrücklich im Transkript belegt.
- Entfernt: Array.includes (Schleife), join (String-Template), replaceChildren (textContent), style.setProperty (CSS-Größen-Selektoren), import.meta.env.BASE_URL (relative Asset-Pfade passend zu base './'). CSS-Spaltenzahl für 4x6/6x6 deklarativ auf 6 gesetzt; keine visuelle Änderung beabsichtigt.
- Behalten: HTML-Template und cloneNode, native Dialoge und zeitgesteuerte Spielzustände. Eine Ersetzung nur wegen fehlender Belege würde HTML-Auslagerung, Tastaturbedienung oder zuverlässige Spielabläufe gefährden. Nicht als direkt unterrichtet ausweisen.

## Einzelprüfung der Anwendungstechniken

Die maschinenlesbare Bestandsaufnahme m2-3-api-inventory.json enthält je Datei die vorkommenden Member-Aufrufe und Belegstatus sowie CSS-Eigenschaften, Funktionen und At-Rules. Lexikalische Bestandsaufnahme, kein vollständiger AST- oder semantischer Beweis. Der TypeScript-7-Paketexport stellte die erwartete klassische Compiler-API nicht bereit; deshalb lexikalischer Audit und manuelle Prüfung.

| Bereich | Urteil |
|---|---|
| Typen, Interfaces, Literal/Union, Klassen, Konstruktoren, Arrays, Funktionen, Module | Auf Themenebene belegt Q03/Q13–Q16 |
| getElementById, click/addEventListener, target, closest, Type Assertions, null-Prüfung, classList.toggle | Direkt belegt Q10; zweites Boolean-Argument von toggle nicht einzeln gezeigt |
| push | Früherer Unterrichtsnachweis im Gesprächsarchiv |
| Math.floor, Math.random, splice, replaceAll, String, Boolean | Einzelbelege fehlen; für Mischen, Beschriftungen, Konvertierung |
| for/for-of/while, ternäre Ausdrücke, Template Literals, Operatoren, Array-Indizes, property access, delete, throw Error | Basis-JS/TS; einzelne Originallektion hier nicht vollständig belegt |
| private, readonly an Klassen, import type, Callback-Funktionstypen, NodeListOf, konkrete DOM-Typen über HTMLElement/HTMLButtonElement hinaus, instanceof | Nicht vollständig einzeln belegt; erhalten für Typsicherheit und klare Zuständigkeit |
| querySelector, querySelectorAll, cloneNode, appendChild, firstElementChild, content, dataset, textContent, hidden, value, disabled, src, setAttribute, tabIndex | Nicht einzeln belegt; benötigt für HTML, Themes, Einstellungen, Bilder, Status und Barrierefreiheit |
| focus, showModal, close, open, reset, preventDefault, change/submit-Events | Nicht einzeln belegt; behalten für native Bedienung und korrekten Exit-/Formularablauf |
| setTimeout, clearTimeout, Timer-ID-Prüfung | Nicht einzeln belegt; nötig für Sichtbarkeit der Karten, Eingabesperre, Animation und Abbruch |
| BEM/Nesting, Variablen, Partials, @use, Media Queries, relative/absolute, inset, transition, preserve-3d, rotateY, backface-visibility | Belegt Q04/Q11 |
| CSS Grid/Flex, Pseudoklassen, gradients, Custom Properties, clamp/min/minmax/repeat, filter, @font-face, @keyframes, prefers-reduced-motion, perspective und übrige Detailwerte | Teils Layout-Grundlagen bzw. Q04-Beispiele; exakte Eigenschaft-/Wertkombination nicht für jede Regel einzeln belegt. Design erhalten |
| Vite dev/build/preview, strict, defineConfig und base | Belegt Q05/Q12; relative Basis './' ist portable Variante des Unterordner-Beispiels |
| Map, Record, flatMap, eigene Generics, FormData, DocumentFragment, Scheduler-Abstraktion | Bereits M2.2 entfernt, bleiben entfernt |
| Automatisierte Tests | Separate Prüfwerkzeuge außerhalb der ausgelieferten Anwendung |

**Curriculum-Urteil: PARTIAL VERIFICATION.** Die 17 Einträge beweisen nicht jede Browser-API, jeden CSS-Wert oder frühere JavaScript-Lektionen. Unbelegt bedeutet nicht automatisch verboten. Offene Einzelbelege mit den Originallektionen oder Mentor klären. Keine vollständige Curriculum-Zertifizierung und keine Zusicherung eigenständiger Erstellung.

## Dokumentation und Rechte

README und Lernunterlage in UTF-8 neu geschrieben. Die früheren Fragezeichen durch Windows-Pipeline-Encoding waren tatsächlich in den Dateien gespeichert; historische Nachweise unverändert gelassen. Keine neue Installation oder Abhängigkeit. Keine öffentliche Veröffentlichung, keine Rechteänderung, kein Zugriff auf andere Projekte. Der genaue Figma-Endabgleich und die Nutzungsrechte bleiben offen. Frühere Design-Abweichungen und Ersatz-Ergebnisgrafiken bleiben dokumentiert.

## Final technical verification

- Unit tests: 16/16, including distinct MemoryCard instances.
- Browser: 72 configurations, 12 complete result rounds plus two large-board rounds, 24 layout checks, 28 contrast readings (minimum 4.62:1), 0 browser errors.
- Targeted code audit: 17 TypeScript files, 71 named functions/methods, maximum 14 physical lines; all 76 original asset hashes checked.
- Nu Html Checker 26.12.9: source and dist HTML, no messages.
- Static hosting: 93 files at each of two paths, all four themes, one full round per path; nested image and inner-card clicks passed, empty-board clicks ignored.
- Only board CSS column declarations changed; index.html, card flip SCSS, original assets and prior reports unchanged.
- UTF-8 and local links checked in the six current German documentation files. Historical records retained. The first large documentation transfer exceeded Windows command length; separate file writes succeeded.

**Final verdict: FUNCTIONAL PASS / PARTIAL CURRICULUM VERIFICATION.** No public deployment or formal school acceptance.
