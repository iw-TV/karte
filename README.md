# Karte

Aus einem QR-Code wird eine Bildkarte, die man auf dem Handy sichern kann. Ohne App, ohne Konto, ohne Datenbank.

<img src="wiki/bilder/beispiel.png" alt="Beispielkarte: Warum ist der Himmel blau? Darunter ein kurzer Text, die Quelle und das Datum" width="300">

[Diese Karte im Browser öffnen](https://iw-tv.github.io/karte/#Nc1NSsRAFATgfYN3qAvYA4JrQYK4mNXMIuvXpkweef0y9I-i55mbzMVkAi6L4qsatVZ6GKX0DK0NEwveNWcakkl_CefNnW76sTTQ23K7WoOYEW9SEj1iUOLYPxuMvradseK4iy-lobbbtawskASxirI11vgw7KfrlnPDq0mH9LovO0533H2mI1HRvUI8hlFXvXBSCU_PEQN_mRNLmBi__5u4lflwT4eT_Bh1Xh7PrbB3n8Mf)

## Wofür ich das gebaut habe

Ich sammle in einer privaten App Nachrichten, Wissen und Bilder. Oft will ich jemandem, der mir gegenübersitzt, etwas davon mitgeben. Die App soll dafür aber privat bleiben, und niemand soll sich irgendwo anmelden müssen.

Darum zeigt meine App einen QR-Code. Wer ihn scannt, bekommt genau diesen einen Eintrag als Bild und sonst nichts.

## Wie es funktioniert

```mermaid
flowchart LR
  A[Deine App oder ein Skript] -->|packt den Text in einen Link| B[QR-Code]
  B -->|scannen| C[Diese Seite]
  C -->|zeichnet im Browser| D[Bildkarte zum Sichern]
```

Der ganze Text steht im Link, hinter dem Zeichen `#`. Diesen Teil schickt der Browser nicht an den Server. Die Seite selbst speichert nichts, setzt keine Cookies und zählt keine Besuche. In diesem Repo liegen nur Programmcode, Anleitung und ein Beispiel.

## Rezepte können mehr

Hat eine Karte die Art „Rezept“, kann man nach dem Scannen wählen:

- **Bild:** das ganze Rezept als Bild sichern.
- **Einkaufen:** Zutaten abhaken, Portionen ändern, Markt wählen, Liste teilen.
- **Kochen:** ein Schritt pro Bildschirm, mit Timern und den passenden Zutaten.

Häkchen und Portionen bleiben nur auf dem Handy, das gescannt hat. Wie der Text dafür aussehen muss, steht in [Rezepte](wiki/6-rezepte.md).

## Selbst bauen

Du brauchst nur ein GitHub-Konto. Das [Wiki](wiki/README.md) führt dich durch:

1. [So funktioniert es](wiki/1-so-funktioniert-es.md)
2. [Eigene Seite einrichten](wiki/2-eigene-seite-einrichten.md)
3. [Links und QR-Codes erzeugen](wiki/3-links-und-qr-codes.md)
4. [Aussehen anpassen](wiki/4-aussehen-anpassen.md)
5. [Datenschutz und Grenzen](wiki/5-datenschutz-und-grenzen.md)
6. [Rezepte](wiki/6-rezepte.md)

## In English

This page turns a QR code into an image card you can save on your phone. No app, no account, no database. The text is packed into the link after the `#`, a part the browser does not send to the server. I built it to hand a single item from my private app to someone sitting across from me. The guide in [wiki](wiki/README.md) is in German, the page itself switches to English by browser language. Code and guide are under the MIT license, pictures on cards keep their own.

## Kontakt

Tobias Vatheuer, München: [LinkedIn](https://de.linkedin.com/in/tobias-vatheuer-aa22851a0). Ein privates Projekt, ohne Verbindung zu meinem Arbeitgeber.

## Lizenz

Code und Anleitung: MIT, siehe [LICENSE](LICENSE). Schriften und andere fremde Teile behalten ihre eigenen Lizenzen, aufgelistet in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Vibe Coding mit Claude.

Bilder auf den Karten kommen von Wikimedia Commons und haben jeweils eine eigene Lizenz. Die Seite schreibt Urheber und Lizenz mit auf die Karte.
