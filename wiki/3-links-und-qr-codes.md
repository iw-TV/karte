# 3. Links und QR-Codes erzeugen

Es gibt zwei Wege: ein kleines Skript am Computer oder ein paar Zeilen Code in deiner eigenen App.

## Weg A: Skript am Computer

Du brauchst [Node.js](https://nodejs.org), ein Programm, das JavaScript ohne Browser ausführt.

Speichere das hier als `link.mjs` und trage oben deine Adresse und deinen Inhalt ein:

```js
import { deflateRawSync } from "node:zlib";

const SEITE = "https://name.github.io/karte/";
const karte = {
  art: "Wissen",
  titel: "Warum ist der Himmel blau?",
  text: "Sonnenlicht enthält alle Farben. Die Luft lenkt blaues Licht viel stärker ab als rotes.\nDarum kommt Blau aus allen Richtungen bei uns an.",
  quelle: "Wikipedia",
  datum: "25. Dezember",
  adresse: "https://de.wikipedia.org/wiki/Rayleigh-Streuung",
  bild: "",
};

const eine = s => s.replace(/\s+/g, " ").trim();
const zeilen = [
  eine(karte.art), eine(karte.titel),
  karte.text.trim().replace(/\n+/g, "\r"),
  eine(karte.quelle), eine(karte.datum),
  karte.adresse.replace(/^https:\/\//, ""), karte.bild,
];
console.log(SEITE + "#" + deflateRawSync(zeilen.join("\n")).toString("base64url"));
```

Dann im selben Ordner:

```sh
node link.mjs
```

Heraus kommt der fertige Link. Einen QR-Code machst du daraus mit dem freien Paket [qrcode](https://www.npmjs.com/package/qrcode):

```sh
npx qrcode -o code.png "DEIN-LINK"
```

Nimm dafür keinen Online-Generator, wenn der Text privat ist: Dort würdest du den ganzen Inhalt mit abschicken.

## Weg B: in der eigenen App

Dieselbe Verpackung im Browser. `zeilen` ist die Liste von oben:

```js
async function kartenLink(seite, zeilen) {
  const strom = new Blob([zeilen.join("\n")]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(strom).arrayBuffer());
  const text = btoa(String.fromCharCode(...bytes));
  return seite + "#" + text.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
```

## Damit sich der Code gut scannen lässt

- Je kürzer der Text, desto gröber und leichter lesbar das Muster. Bis etwa 500 Zeichen ist eine gute Faustregel.
- Dunkler Code auf hellem Grund, mit weißem Rand ringsum.
- Vor dem Verteilen einmal mit einem zweiten Handy testen.

Weiter: [4. Aussehen anpassen](4-aussehen-anpassen.md)
