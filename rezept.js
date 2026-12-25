// Rezeptkarten: Wer scannt, wählt unten zwischen Bild, Einkaufsliste und Kochen.
// Erwartet im Text der Karte eine Zeile "Zutaten: 200 g Mehl, 2 Stück Ei." und danach nummerierte Schritte "1. Alles mischen."
// Kommas innerhalb einer Zutat stehen vor einem geschützten Leerzeichen, damit sie die Liste nicht trennen
"use strict";
const Rezept = (() => {
  const BRUCH = { "½": .5, "¼": .25, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3 };
  const PAARE = [["Glas", "Gläser"], ["Zehe", "Zehen"], ["Scheibe", "Scheiben"], ["Stange", "Stangen"], ["Prise", "Prisen"], ["Dose", "Dosen"], ["clove", "cloves"], ["jar", "jars"], ["slice", "slices"], ["stalk", "stalks"]];
  const EINHEIT = /^(kg|g|ml|l|EL|TL|Stück|Stk\.?|Bund|Pck\.|Glas|Gläser|Zehen?|Scheiben?|Stangen?|Prisen?|Dosen?|tbsp|tsp|cloves?|jars?|slices?|stalks?)\s+(.+)$/;

  function zutat(roh) {
    const s = roh.replace(/\u00a0/g, " ").trim(), m = s.match(/^(\d+(?:[.,]\d+)?)?([½¼¾⅓⅔])?\s*(.+)$/);
    // Ohne Zahl, mit Schrägstrich (1/8 TL), mit Spanne (2-3) oder ausdrücklich für eine feste Zahl Portionen: nicht umrechnen
    if (!m || (!m[1] && !m[2]) || /^\s*[/\-–]|^bis /.test(m[3]) || /\(für \d+\)$/.test(s)) return { name: s, fest: /\d/.test(s) };
    const e = m[3].match(EINHEIT);
    return { zahl: (m[1] ? +m[1].replace(",", ".") : 0) + (BRUCH[m[2]] || 0), einheit: e ? e[1] : "", name: e ? e[2] : m[3] };
  }

  function lies(k) {
    if (!/^(Rezept|Recipe)$/.test(k.art)) return null;
    const z = k.inhalt.split("\n").map(s => s.trim()).filter(Boolean);
    const kopf = z[0]?.match(/^(Zutaten|Ingredients): /); if (!kopf) return null;
    const zutaten = z[0].slice(kopf[0].length).replace(/\.$/, "").split(/, +/).filter(Boolean).map(zutat), schritte = [], rest = [];
    for (const s of z.slice(1)) { const m = s.match(/^\d+\. (.+)$/); m ? schritte.push(m[1]) : rest.push(s); }
    if (!zutaten.length || !schritte.length) return null;
    const por = +(k.datum.match(/^(\d+) (?:Portion|serving)/) || [])[1] || 0, text = rest.map(s => s.match(/^(?:Mengen in den Schritten gelten für|Amounts in the steps are for) (\d+)/)).find(Boolean);
    return { titel: k.titel, zutaten, schritte, por, textPor: text ? +text[1] : por, allergene: (rest.map(s => s.match(/^(?:Allergene|Allergens): (.+)$/)).find(Boolean) || [])[1] || "", gekuerzt: rest.some(s => /^(Die weiteren Schritte|The remaining steps)/.test(s)) };
  }

  const zahl = n => { const g = Math.floor(n + 1e-9), r = n - g; return Math.abs(r - .5) < .01 ? (g || "") + "½" : n.toLocaleString(L("de-DE", "en-GB"), { maximumFractionDigits: n < 10 ? 2 : 0 }); };
  function menge(x, f) {
    if (x.zahl === undefined) return "";
    let n = x.zahl * f, e = x.einheit;
    if (e === "kg") { n *= 1000; e = "g"; } else if (e === "l") { n *= 1000; e = "ml"; }
    if (e === "g" || e === "ml") { n = n < 20 ? Math.round(n) || 1 : Math.round(n / 5) * 5; if (n >= 1000) { n /= 1000; e = e === "g" ? "kg" : "l"; } }
    else if (f !== 1) n = Math.max(.5, Math.round(n * 2) / 2);
    const p = PAARE.find(a => a.includes(e)); if (p) e = p[n > 1 ? 1 : 0];
    return zahl(n) + (e ? "\u00a0" + e : "");
  }

  // Welche Zutaten kommen in einem Schritt vor? Verglichen wird das Hauptwort ohne Endung
  const glatt = s => s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
  function dabei(x, t) {
    const w = x.name.replace(/ ?\(.*|,.*| (mit|with) .*/g, "").toLowerCase().split(/[\s-]+/).at(-1);
    if (w.length < 2 || /^gewürze$/.test(w)) return false;
    if (w === "ei") return /\beier?n?\b/i.test(t);
    if (w === "eggs") return /\beggs?\b/i.test(t);
    if (w === "oil") return /\boil\b/i.test(t);
    if (/öl$/.test(w)) return /(^|[^a-zäöüß])öl\b/i.test(t) || t.toLowerCase().includes(w);
    return glatt(t).includes(glatt(w).slice(0, Math.max(4, w.length - (w.length > 5 ? 2 : 1))));
  }
  const dauern = t => [...t.matchAll(/(\d+)(?:\s*(?:bis|to)\s*(\d+))?\s*(Minuten?|Stunden?|minutes?|hours?)/g)].map(m => ({ text: m[0], s: +m[1] * (/^[Sh]/.test(m[3]) ? 3600 : 60) }));
  const uhrzeit = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };

  const el = (tag, eig = {}, ...kinder) => { const e = document.createElement(tag); for (const [a, w] of Object.entries(eig)) a.startsWith("on") ? e[a] = w : e.setAttribute(a, w); e.append(...kinder.filter(x => x !== null && x !== "")); return e; };

  let r = null, st = null, neuBild = null, wach = null, ton = null, takt = 0;
  const merke = () => { try { sessionStorage.setItem("rezept", JSON.stringify({ h: location.hash, ...st })); } catch { /* dann eben ohne */ } };
  const faktor = () => r.por ? st.por / r.por : 1;
  const portionen = () => !r.por ? "" : st.por + " " + (st.por === 1 ? L("Portion", "serving") : L("Portionen", "servings"));
  const zeile = x => [menge(x, faktor()), x.name + (x.fest && faktor() !== 1 && !/\(für /.test(x.name) ? ` (${L("für", "for")} ${r.por})` : "")];

  // Der Text fürs Bild, mit den gewählten Portionen
  const bildtext = () => [L("Zutaten: ", "Ingredients: ") + r.zutaten.map(x => zeile(x).filter(Boolean).join(" ")).join(", ") + ".", r.allergene ? L("Allergene: ", "Allergens: ") + r.allergene : "", ...r.schritte.map((s, i) => `${i + 1}. ${s}`),
    st.por !== r.textPor && r.schritte.some(mitMenge) ? L(`Mengen in den Schritten gelten für ${r.textPor} Portionen.`, `Amounts in the steps are for ${r.textPor} servings.`) : "", r.gekuerzt ? L("Die weiteren Schritte passen nicht auf die Karte.", "The remaining steps do not fit on the card.") : ""].filter(Boolean).join("\n");
  const mitMenge = t => /\d+ ?(ml|Liter|EL|TL|g|kg|litres?|tbsp|tsp)\b/.test(t);

  const allergie = () => r.allergene ? el("p", { class: "allergie" }, el("b", {}, L("Allergene: ", "Allergens: ")), r.allergene) : "";

  function einkauf() {
    const offen = r.zutaten.length - st.hat.length, box = $("einkauf");
    const stufe = (d, zeichen, name) => el("button", { type: "button", class: "rund", "aria-label": name, onclick: () => { st.por = Math.min(24, Math.max(1, st.por + d)); merke(); einkauf(); neuBild(bildtext(), portionen()); } }, zeichen);
    box.replaceChildren(
      el("h1", {}, r.titel),
      el("div", { class: "kopf" }, el("p", { "aria-live": "polite" }, offen ? L(`Noch ${offen} offen`, `${offen} left`) : L("Alles da", "Got everything")),
        r.por ? el("div", { class: "stufen" }, stufe(-1, "−", L("Weniger Portionen", "Fewer servings")), el("output", {}, portionen()), stufe(1, "+", L("Mehr Portionen", "More servings"))) : ""),
      allergie(),
      el("label", { class: "markt" }, el("span", {}, L("Wo kaufst du ein?", "Where do you shop?")), el("select", { onchange: e => { st.markt = e.target.value; merke(); einkauf(); $("einkauf").querySelector("select").focus({ preventScroll: true }); } },
        ...[["", L("Egal", "Anywhere")], ...Object.entries(MAERKTE).map(([id, m]) => [id, m.name])].map(([id, n]) => el("option", { value: id, ...(id === (st.markt || "") ? { selected: "" } : {}) }, n)))),
      marktzeile(st.markt) ? el("p", { class: "leise" }, marktzeile(st.markt) + L(" Sortiment je nach Filiale.", " Stock varies by shop.")) : "",
      el("div", { class: "zeilen" }, ...r.zutaten.map((x, i) => { const [m, n] = zeile(x), wo = st.hat.includes(i) ? "" : fundort(x.name, st.markt); return el("button", { type: "button", class: "zeile", "aria-pressed": st.hat.includes(i), onclick: e => { const an = !st.hat.includes(i); st.hat = an ? [...st.hat, i] : st.hat.filter(j => j !== i); merke(); const o = box.scrollTop; einkauf(); box.scrollTop = o; box.querySelectorAll(".zeile")[i].focus({ preventScroll: true }); } }, el("span", {}, n, wo ? el("small", {}, wo) : ""), el("b", {}, m)); })));
    leiste();
  }

  // Schlichter Text ohne Sternchen: "- " wird in WhatsApp zur Aufzählung und bleibt überall sonst lesbar
  function listentext() {
    const f = r.zutaten.filter((_, i) => !st.hat.includes(i)), gruppen = new Map(LAUFWEG.map(a => [a, []]));
    for (const x of f.length ? f : r.zutaten) { const [m, n] = zeile(x), p = produkt(x.name, st.markt); gruppen.get(abteilung(x.name)).push(`- ${n}${m ? ", " + m : ""}${p ? ` (${p})` : ""}`); }
    const kopf = [r.por ? portionen() : "", MAERKTE[st.markt]?.name || ""].filter(Boolean).join(", ");
    return [[L("Einkauf: ", "Shopping: ") + r.titel, kopf].filter(Boolean).join("\n"), ...[...gruppen].filter(g => g[1].length).map(([a, l]) => L(a, ABTEILUNG_EN[a]) + "\n" + l.join("\n")), r.allergene ? L("Allergene: ", "Allergens: ") + r.allergene : ""].filter(Boolean).join("\n\n");
  }
  async function teile() {
    const t = listentext();
    if (navigator.share) { try { await navigator.share({ title: r.titel, text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(t); $("hinweis").textContent = L("Liste kopiert.", "List copied."); } catch { $("hinweis").textContent = L("Teilen ging hier nicht.", "Sharing did not work here."); }
  }

  const piep = () => { try { navigator.vibrate?.([300, 150, 300]); } catch { /* egal */ } if (!ton) return; const t = ton.currentTime; for (const d of [0, .28, .56]) { const o = ton.createOscillator(), g = ton.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.4, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .2); o.connect(g).connect(ton.destination); o.start(t + d); o.stop(t + d + .22); } };
  function ticke() {
    for (const u of st.uhren) {
      const rest = (u.ende - Date.now()) / 1000, b = document.querySelector(`[data-uhr="${u.id}"]`);
      if (rest <= 0 && (u.p || 0) < 12 && Date.now() - u.ende >= (u.p || 0) * 2500) { u.p = (u.p || 0) + 1; piep(); }
      if (b) { b.classList.toggle("um", rest <= 0); b.lastChild.textContent = rest <= 0 ? L("fertig", "done") : uhrzeit(rest); }
    }
    if (!st.uhren.length) { clearInterval(takt); takt = 0; }
  }
  const starte = () => { takt ||= setInterval(ticke, 250); ticke(); };

  function koche() {
    const i = st.i, n = r.schritte.length, t = r.schritte[i] || "", mit = i < n ? r.zutaten.filter(x => dabei(x, t)) : [];
    $("kochen").replaceChildren(
      el("p", { class: "leise" }, r.titel + (r.por ? ", " + portionen() : "")),
      el("div", { class: "weg", role: "img", "aria-label": i < n ? L(`Schritt ${i + 1} von ${n}`, `Step ${i + 1} of ${n}`) : L("Fertig", "Done") }, ...r.schritte.map((_, j) => el("i", { class: j <= i ? "an" : "" }))),
      ...st.uhren.map(u => el("button", { type: "button", class: "uhr", "data-uhr": u.id, onclick: e => { const b = e.currentTarget; if (u.ende > Date.now() && !b.dataset.sicher) { b.dataset.sicher = 1; b.firstChild.textContent = L("Noch einmal tippen: Stopp", "Tap again to stop"); setTimeout(() => { if (b.isConnected) { delete b.dataset.sicher; b.firstChild.textContent = u.name; } }, 3000); return; } st.uhren = st.uhren.filter(x => x !== u); merke(); koche(); } }, el("span", {}, u.name), el("b", {}, ""))),
      st.uhren.length ? el("p", { class: "leise" }, L("Lass die Seite offen, sonst klingelt es nicht.", "Keep this page open, or it will not ring.")) : "",
      el("h1", { tabindex: "-1" }, i < n ? L(`Schritt ${i + 1} von ${n}`, `Step ${i + 1} of ${n}`) : r.gekuerzt ? L("Hier endet die Karte", "The card ends here") : L("Guten Appetit", "Enjoy your meal")),
      el("p", { class: "gross" }, i < n ? t : r.gekuerzt ? L("Das Rezept ist länger. Lass dir den Rest zeigen.", "The recipe is longer. Ask for the rest.") : ""),
      i === 0 ? allergie() : "",
      el("div", { class: "reihe" }, ...dauern(t).map(d => el("button", { type: "button", onclick: () => { try { ton ||= new (window.AudioContext || window.webkitAudioContext)(); ton.resume(); } catch { /* ohne Ton */ } st.uhren.push({ id: "u" + Date.now().toString(36), name: L(`Schritt ${i + 1}, `, `Step ${i + 1}, `) + d.text, ende: Date.now() + d.s * 1000 }); merke(); koche(); starte(); } }, "Timer " + d.text))),
      mit.length ? el("div", { class: "zeilen" }, ...mit.map(x => { const [m, nn] = zeile(x); return el("div", { class: "zeile" }, el("span", {}, nn), el("b", {}, m)); })) : "",
      r.por && st.por !== r.textPor && mitMenge(t) ? el("p", { class: "leise" }, L(`Mengen im Text gelten für ${r.textPor} Portionen.`, `Amounts in the text are for ${r.textPor} servings.`)) : "");
    if (st.uhren.length) starte();
    leiste();
  }
  const geh = d => { st.i = Math.min(r.schritte.length, Math.max(0, st.i + d)); merke(); koche(); $("kochen").scrollTop = 0; $("kochen").querySelector("h1").focus({ preventScroll: true }); };

  function leiste() {
    const n = r.schritte.length, taste = (t, f, haupt) => el("button", { type: "button", class: haupt ? "" : "still", onclick: f }, t);
    $("tasten").replaceChildren(...(st.blick === "einkauf" ? [st.hat.length < r.zutaten.length ? taste(L("Liste teilen", "Share list"), teile, true) : taste(L("Jetzt kochen", "Start cooking"), () => zeig("kochen"), true)]
      : st.blick === "kochen" ? [st.i ? taste(L("Zurück", "Back"), () => geh(-1)) : "", st.i < n ? taste(st.i === n - 1 && !r.gekuerzt ? L("Fertig", "Done") : L("Weiter", "Next"), () => geh(1), true) : taste(L("Von vorn", "Start over"), () => { st.i = 0; geh(0); }, true)] : []).filter(Boolean));
  }
  const halte = async () => { try { if (st?.blick === "kochen") wach = await navigator.wakeLock.request("screen"); else { await wach?.release(); wach = null; } } catch { /* Bildschirm kann dann ausgehen */ } };

  function zeig(blick) {
    st.blick = blick; merke(); document.body.dataset.blick = blick;
    document.querySelectorAll("#wahl button").forEach(b => b.setAttribute("aria-pressed", b.dataset.blick === blick));
    $("hinweis").textContent = blick === "bild" ? L("Der Text steckt im Link, hier wird nichts gespeichert.", "The text is inside the link, nothing is stored here.") : blick === "einkauf" ? L("Deine Häkchen bleiben nur auf diesem Handy.", "Your ticks stay on this phone only.") : "";
    if (blick === "einkauf") einkauf(); else if (blick === "kochen") koche(); else leiste();
    halte();
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden && st?.blick === "kochen") halte(); });

  return {
    lies,
    aus() { r = st = null; clearInterval(takt); takt = 0; delete document.body.dataset.blick; $("wahl").hidden = true; $("tasten").replaceChildren(); },
    an(rezept, male) {
      r = rezept; neuBild = male; let alt = null;
      try { alt = JSON.parse(sessionStorage.getItem("rezept")); } catch { /* neu anfangen */ }
      st = alt?.h === location.hash ? { por: alt.por, hat: alt.hat, i: alt.i, uhren: alt.uhren, blick: alt.blick, markt: alt.markt } : { por: r.por || 1, hat: [], i: 0, uhren: [], blick: "bild" };
      const namen = { bild: L("Bild", "Image"), einkauf: L("Einkaufen", "Shop"), kochen: L("Kochen", "Cook") };
      $("wahl").replaceChildren(...Object.entries(namen).map(([b, n]) => el("button", { type: "button", "data-blick": b, onclick: () => zeig(b) }, n)));
      $("wahl").setAttribute("aria-label", L("Ansicht", "View")); $("wahl").hidden = false;
      if (st.por !== r.por) male(bildtext(), portionen());
      zeig(st.blick);
    },
  };
})();
