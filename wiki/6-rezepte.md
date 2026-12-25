# 6. Rezepte

Aus einem Rezept macht die Seite drei Ansichten: Bild, Einkaufen und Kochen. Dafür braucht sie keine neue Zeile im Umschlag, nur eine feste Schreibweise.

| Zeile | Inhalt | Beispiel |
| --- | --- | --- |
| 1 | Art, genau so | Rezept |
| 2 | Titel | Linsensuppe |
| 3 | Zutaten, dann nummerierte Schritte | siehe unten |
| 4 | Dauer | 40 Minuten |
| 5 | Portionen | 4 Portionen |

```
Zutaten: 200 g Berglinsen, 2 Stück Möhre, 1 EL Olivenöl, Salz.
1. Möhre würfeln und 5 Minuten anbraten.
2. Linsen dazu, 25 Minuten köcheln.
```

- Jeder Schritt ist ein eigener Absatz, im Umschlag also durch `\r` getrennt.
- Steht ein Komma in einer Zutat, folgt danach ein geschütztes Leerzeichen (`\u00a0`). Sonst werden daraus zwei Zutaten.
- Freiwillig: ein Absatz „Allergene: Soja, Sesam. Packungen prüfen.“ vor den Schritten. Er erscheint beim Einkaufen, beim ersten Schritt und in der geteilten Liste. Auf Englisch beginnt er mit „Allergens:“. Die Seite prüft nichts nach, die Angabe muss stimmen.
- Aus „25 Minuten“ im Text wird von selbst ein Timer.
- Gelten die Mengen in den Schritten für andere Portionen als die Zutaten, kommt als letzter Absatz dazu: „Mengen in den Schritten gelten für 4 Portionen.“

Passt etwas nicht zu dieser Form, erscheint wie bisher nur das Bild.

## Auf Englisch

Heißt die Art „Recipe“, ist die ganze Seite englisch, sonst deutsch. Die feste Schreibweise lautet dann:

```
Ingredients: 200 g brown lentils (Berglinsen), 2 carrots (Möhre), 1 tbsp olive oil (Olivenöl).
1. Dice the carrots and fry for 5 minutes.
2. Add the lentils, simmer for 25 minutes.
```

In Zeile 5 steht „4 servings“. Der deutsche Name in Klammern hilft beim Suchen im Laden. Übersetzen kann die Seite nicht: Der Text muss schon englisch ankommen.

## Supermärkte

In `maerkte.js` stehen die Namen der Eigenmarken und Hinweise, wo eine Zutat steht. Das ist Handarbeit, Stand Dezember 2026. Preise und Bestand kennt die Seite nicht.

## Was gespeichert wird

Häkchen, Portionen, Markt und laufende Timer liegen im Browser des Handys, das gescannt hat, und nur bis der Tab geschlossen wird. Zwei Handys gleichen sich nicht ab.

[Zurück zur Übersicht](README.md)
