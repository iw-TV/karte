// Der ganze Inhalt der Karte steht hinter dem # im Link. Der Browser schickt diesen Teil nie an einen Server.
// Aufbau: gepackter Text, zeilenweise: Art, Titel, Text, Quelle, Datum, Adresse, Bilddatei bei Wikimedia Commons
"use strict";
const $ = id => document.getElementById(id), BROWSER_DE = /^de/i.test(navigator.language || "de"), L = (de, en) => DE ? de : en;
let DE = BROWSER_DE; // Rezepte bringen ihre Sprache mit, sonst entscheidet der Browser
const W = 1080, H = 1350, RAND = 88;

async function lies() {
  const h = location.hash.slice(1);
  if (!/^[\w-]{8,3000}$/.test(h)) return null;
  const roh = Uint8Array.from(atob(h.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const text = await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  if (text.length > 6000) return null;
  const [art, titel, inhalt, quelle, datum, adresse, datei] = text.split("\n").map(s => s.trim());
  return titel ? { art: art.slice(0, 40), titel: titel.slice(0, 160), inhalt: (inhalt || "").replace(/\r|\u2028/g, "\n").slice(0, 1600), quelle: (quelle || "").slice(0, 60), datum: (datum || "").slice(0, 40), adresse: adresse || "", datei: datei || "" } : null;
}

// Gemälde: Adresse der Vorschau bei Wikimedia erfragen. Klappt das nicht, bleibt die Karte ohne Bild
async function gemaelde(datei) {
  if (!datei) return null;
  try {
    const r = await fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=Artist%7CLicenseShortName&iiurlwidth=960&titles=" + encodeURIComponent("File:" + datei), { credentials: "omit" });
    const info = (await r.json()).query.pages[0].imageinfo[0], u = info.thumburl;
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u)) return null;
    const b = new Image(); b.crossOrigin = "anonymous"; b.src = u; await b.decode();
    b.nachweis = nachweis(info.extmetadata || {}); b.seite = /^https:\/\/commons\.wikimedia\.org\//.test(info.descriptionurl) ? info.descriptionurl : ""; return b;
  } catch { return null; }
}

// Viele Lizenzen verlangen, dass Urheber und Lizenz beim Bild stehen. Beides kommt von Wikimedia, der Urheber als HTML
function nachweis(m) {
  const wer = new DOMParser().parseFromString(m.Artist?.value || "", "text/html").body.textContent.replace(/\s+/g, " ").trim();
  const frei = (m.LicenseShortName?.value || "").trim(), lizenz = /^(public domain|pd\b)/i.test(frei) ? L("gemeinfrei", "public domain") : frei;
  return { wer: wer || L("Urheber siehe Commons", "author see Commons"), rest: [lizenz, "Wikimedia Commons"].filter(Boolean).join(", ") };
}

function umbruch(c, text, breite) {
  const zeilen = [];
  for (const absatz of text.split("\n")) {
    let z = "";
    for (let wort of absatz.split(/ +/)) {
      if (z && c.measureText(z + " " + wort).width > breite) { zeilen.push(z); z = ""; }
      z = z ? z + " " + wort : wort;
      // Ein einzelnes Wort, das nicht in die Zeile passt, wird getrennt
      while (c.measureText(z).width > breite) { let n = z.length - 1; while (n > 1 && c.measureText(z.slice(0, n) + "-").width > breite) n--; zeilen.push(z.slice(0, n) + "-"); z = z.slice(n); }
    }
    zeilen.push(z); zeilen.push(null); // null: kleiner Abstand zwischen Absätzen
  }
  zeilen.pop();
  return zeilen;
}

function zeichne(k, bild) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), B = W - 2 * RAND;
  const serif = n => `600 ${n}px Newsreader, Georgia, serif`, sans = (n, g = 400) => `${g} ${n}px Schibsted, system-ui, sans-serif`;
  // Größen verkleinern, bis alles auf die Karte passt. Reicht das nicht, wird die Karte höher
  const voll = bild ? 1620 : H; let hoehe = voll, plan;
  const lang = (x, gx) => x.reduce((n, z) => n + gx * (z === null ? .42 : 1.38), 0);
  const rechne = (gt, gx, max) => {
    c.font = serif(gt); const t = umbruch(c, k.titel, B); c.font = sans(gx); const x = k.inhalt ? umbruch(c, k.inhalt, B) : [];
    let bh = 0, bb = 0; if (bild) { const f = Math.min(B / bild.naturalWidth, max / bild.naturalHeight); bb = bild.naturalWidth * f; bh = bild.naturalHeight * f; }
    const unten = 60 + 34 + 72;
    return { gt, gx, t, x, bh, bb, ende: RAND + (bild ? bh + 86 : 0) + 40 + 26 + t.length * gt * 1.05 + (x.length ? 40 + lang(x, gx) : 0) + 44 + unten };
  };
  const breit = Math.max(...k.titel.split(" ").map(w => { c.font = serif(100); return c.measureText(w).width; }));
  const start = Math.min(bild ? 88 : 124, 100 * B / breit);
  for (let s = 0; s <= 12; s++) { plan = rechne(Math.max(start * (1 - s * .04), Math.min(start, 62)), Math.max(54 - s * 1.6, 38), 860 - s * 34); if (plan.ende <= voll) break; }
  if (plan.ende > voll) hoehe = Math.min(Math.ceil(plan.ende), 2300);
  cv.width = W; cv.height = hoehe;
  c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, W, hoehe); c.textBaseline = "alphabetic";
  let y = RAND;
  if (bild) { c.drawImage(bild, RAND, y, plan.bb, plan.bh); y += plan.bh + 86;
    // Bildnachweis unter dem Bild. Ein langer Name wird gekürzt, die Lizenz bleibt immer ganz
    c.font = sans(26); c.fillStyle = "#3A3F47"; const vor = L("Bild: ", "Image: "), nach = ", " + bild.nachweis.rest; let wer = bild.nachweis.wer;
    while (wer.length > 3 && c.measureText(vor + wer + nach).width > B) wer = wer.replace(/…$/, "").slice(0, -1).trimEnd() + "…";
    c.fillText(vor + wer + nach, RAND, y - 50); }
  c.fillStyle = "#93324C"; c.font = sans(38, 600); c.fillText(k.art, RAND, y + 30); y += 40 + 26;
  c.fillStyle = "#16181C"; c.font = serif(plan.gt); if ("letterSpacing" in c) c.letterSpacing = "-0.01em";
  for (const z of plan.t) { y += plan.gt * 1.05; c.fillText(z, RAND - 2, y - plan.gt * .16); }
  if ("letterSpacing" in c) c.letterSpacing = "0px";
  if (plan.x.length) { y += 40; c.font = sans(plan.gx); for (const z of plan.x) { if (z === null) { y += plan.gx * .42; continue; } y += plan.gx * 1.38; c.fillText(z, RAND, y - plan.gx * .34); } }
  const fuss = hoehe - RAND;
  if (k.quelle || k.datum) c.fillRect(RAND, fuss - 66, B, 3); c.font = sans(36); c.fillStyle = "#3A3F47";
  const dw = c.measureText(k.datum).width; let q = k.quelle;
  while (q.length > 3 && c.measureText(q).width > B - dw - 40) q = q.replace(/…$/, "").slice(0, -1).trimEnd() + "…";
  c.fillText(q, RAND, fuss - 6); c.textAlign = "right"; c.fillText(k.datum, W - RAND, fuss - 6);
  return cv;
}

async function zeig() {
  const melde = t => { $("bild").hidden = true; $("sichern").hidden = true; $("quelle").hidden = true; $("bildrecht").hidden = true; $("recht").textContent = L("Impressum", "Imprint"); $("recht").href = "legal.html#" + L("de", "en"); $("hinweis").textContent = ""; $("info").textContent = t; };
  DE = BROWSER_DE; Rezept.aus();
  let k = null;
  try { k = await lies(); if (k && /^(Rezept|Recipe)$/.test(k.art)) DE = k.art === "Rezept"; document.documentElement.lang = L("de", "en"); } catch { return melde(L("Dieser Link ist unvollständig. Scanne den Code noch einmal.", "This link is incomplete. Please scan the code again.")); }
  if (!k) return melde(location.hash.length > 1 ? L("Dieser Link ist unvollständig. Scanne den Code noch einmal.", "This link is incomplete. Please scan the code again.") : L("Hier erscheint eine Karte, wenn du einen passenden QR-Code scannst.", "A card appears here when you scan a matching QR code."));
  melde(L("Karte wird gezeichnet …", "Drawing the card …"));
  const [bild] = await Promise.all([gemaelde(k.datei), document.fonts.load("600 60px Newsreader"), document.fonts.load("400 40px Schibsted"), document.fonts.load("600 40px Schibsted")]);
  const typ = bild ? "image/jpeg" : "image/png", name = (k.titel.replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 40) || "Karte") + (bild ? ".jpg" : ".png");
  let blob = null, datei = null, lauf = 0;
  const male = async () => {
    const nr = ++lauf, cv = zeichne(k, bild), b = await new Promise(r => cv.toBlob(r, typ, .92)); if (nr !== lauf) return;
    blob = b; datei = new File([b], name, { type: typ });
    $("bild").src = cv.toDataURL(typ, .92); $("bild").width = cv.width; $("bild").height = cv.height;
    $("bild").alt = [k.art, k.titel, k.inhalt, bild && L("Bild: ", "Image: ") + bild.nachweis.wer + ", " + bild.nachweis.rest, k.quelle, k.datum].filter(Boolean).join(". ");
  };
  await male(); $("bild").hidden = false; $("info").textContent = "";
  $("sichern").textContent = L("Bild sichern", "Save image"); $("sichern").hidden = false;
  $("sichern").onclick = async () => {
    if (navigator.canShare?.({ files: [datei] })) { try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  };
  let ziel = null; try { ziel = new URL("https://" + k.adresse); } catch { /* ohne Adresse kein Knopf */ }
  if (k.adresse && ziel && ziel.protocol === "https:" && !ziel.username && ziel.hostname.includes(".")) { $("quelle").href = ziel.href; $("quelle").textContent = L("Zu ", "Open ") + ziel.hostname.replace(/^www\./, ""); $("quelle").hidden = false; }
  $("hinweis").textContent = L("Der Text steckt im Link, hier wird nichts gespeichert.", "The text is inside the link, nothing is stored here.");
  if (bild?.seite) { $("bildrecht").href = bild.seite; $("bildrecht").textContent = L("Bildnachweis", "Image credit"); $("bildrecht").hidden = false; }
  const rezept = Rezept.lies(k); if (rezept) Rezept.an(rezept, (inhalt, datum) => { k.inhalt = inhalt; k.datum = datum; male(); });
}
addEventListener("hashchange", zeig);
zeig();
