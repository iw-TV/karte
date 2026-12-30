# 1. So funktioniert es

Die Karte liegt nirgends als Datei. Sie entsteht jedes Mal neu auf dem Handy, das den Code scannt.

```mermaid
sequenceDiagram
  participant A as Deine App
  participant H as Handy
  participant G as GitHub Pages
  A->>A: Text packen, Link und QR-Code bauen
  H->>A: QR-Code scannen
  H->>G: Seite laden, ohne den Text
  G->>H: Leere Seite und Programmcode
  H->>H: Text auspacken und Karte zeichnen
```

## Der Trick mit dem Zeichen #

Ein Link kann hinter `#` noch etwas mitbringen. Gedacht ist das für Sprungmarken in langen Seiten. Browser behalten diesen Teil für sich und schicken ihn nicht an den Server. Die Karte nutzt ihn als Umschlag für den Text.

```
https://name.github.io/karte/#q1Yqzy9KVbJSKk...
└───────── Seite ───────────┘└── gepackter Text ──┘
```

## Was in den Umschlag kommt

Sieben Zeilen in fester Reihenfolge. Pflicht ist nur der Titel, die anderen Zeilen dürfen leer sein.

| Zeile | Inhalt | Beispiel | Länge höchstens |
| --- | --- | --- | --- |
| 1 | Art | Wissen | 40 |
| 2 | Titel | Warum ist der Himmel blau? | 160 |
| 3 | Text | Blaues Licht wird stärker gestreut … | 1600 |
| 4 | Quelle | Wikipedia | 60 |
| 5 | Datum | 25. Dezember | 40 |
| 6 | Adresse der Quelle, ohne `https://` | de.wikipedia.org/wiki/Rayleigh-Streuung | |
| 7 | Dateiname eines Bildes bei Wikimedia Commons | Beispiel.jpg | |

Was länger ist, schneidet die Seite ab. Einen neuen Absatz im Text schreibst du als Zeichen `\r`, weil `\n` schon die sieben Zeilen trennt.

Danach wird der Text zusammengedrückt, wie in einer ZIP-Datei (das Verfahren heißt deflate), und so umgeschrieben, dass er in einen Link passt (base64url). Der Teil hinter `#` darf höchstens 3000 Zeichen lang sein.

## Die Dateien

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Gerüst der Seite und Sicherheitsregeln |
| `karte.js` | Packt den Text aus und zeichnet das Bild |
| `rezept.js` | Einkaufsliste und Kochen bei Rezepten |
| `maerkte.js` | Eigenmarken und Fundorte je Supermarkt |
| `legal.html` | Impressum, Datenschutz und Lizenzen |
| `karte.css` | Aussehen der Seite rund um das Bild |
| `schrift/` | Die beiden Schriften, damit nichts von fremden Servern kommt |
| `.nojekyll` | Sagt GitHub: Dateien so ausliefern, wie sie sind |

Weiter: [2. Eigene Seite einrichten](2-eigene-seite-einrichten.md)
