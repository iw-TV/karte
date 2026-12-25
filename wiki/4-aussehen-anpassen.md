# 4. Aussehen anpassen

Das Bild und die Seite darum werden getrennt gestaltet. Das Bild steht in `karte.js`, die Seite in `karte.css`.

| Was | Wo | Suche nach |
| --- | --- | --- |
| Farbe der Zeile über dem Titel | `karte.js` | `#93324C` |
| Farbe von Titel und Text | `karte.js` | `#16181C` |
| Hintergrund der Karte | `karte.js` | `#FFFFFF` |
| Breite, Höhe und Rand der Karte | `karte.js`, oben | `W = 1080, H = 1350, RAND = 88` |
| Farbe des Knopfs, hell und dunkel | `karte.css` | `--acc` |
| Texte auf Deutsch und Englisch | `karte.js` | `L("Deutsch", "English")` |

Passt ein Text nicht auf die Karte, wird die Schrift Schritt für Schritt kleiner. Reicht das nicht, wird die Karte höher.

## Andere Schrift

1. Schriftdatei im Format `woff2` in den Ordner `schrift` legen, samt Lizenztext.
2. In `karte.css` ganz oben bei `@font-face` den Dateinamen ändern.

Den Namen `Newsreader` oder `Schibsted` dort stehen zu lassen ist am einfachsten, dann musst du in `karte.js` nichts anpassen.

## Bilder von einer anderen Seite

Ab Werk sind nur Bilder von Wikimedia Commons erlaubt. Für eine andere Quelle änderst du die Funktion `gemaelde` in `karte.js` und die Zeile `Content-Security-Policy` in `index.html`. Diese Zeile legt fest, mit welchen Servern die Seite überhaupt sprechen darf. Die Quelle muss außerdem erlauben, dass fremde Seiten ihre Bilder verwenden (CORS), sonst lässt sich die Karte nicht sichern.

Weiter: [5. Datenschutz und Grenzen](5-datenschutz-und-grenzen.md)
