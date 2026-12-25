// Wo kaufst du ein? Namen der Eigenmarken und Hilfe bei Zutaten, die man schwer findet.
// Stand Dezember 2026. Sortimente ändern sich und sind je Filiale verschieden, darum steht hier nichts über Preise oder Bestand
"use strict";
const MAERKTE = {
  edeka: { name: "Edeka", bio: "EDEKA Bio" }, rewe: { name: "Rewe", bio: "REWE Bio" },
  netto: { name: "Netto", bio: "BioBio", klein: true }, lidl: { name: "Lidl", pflanzlich: "Vemondo", klein: true },
  alnatura: { name: "Alnatura", bio: "Alnatura", nurBio: true }, vollcorner: { name: "VollCorner (München)", nurBio: true },
};
// [Zutat, wo sie steht und wie sie noch heißt, belegte Produktnamen je Markt, Ersatz für kleinere Märkte]
const FUNDORT = [
  [/^tempeh/i, "Kühlregal, beim Tofu.", { rewe: "REWE Bio Tempeh Natur" }, "Gibt es nicht überall. Tofu geht auch."],
  [/^tofu/i, "Kühlregal, bei den veganen Sachen.", { rewe: "REWE Bio pflanzlich", lidl: "Vemondo" }],
  [/^tahin/i, "Heißt auch Tahini. Bei internationalen Lebensmitteln oder bei Bio.", { edeka: "EDEKA Bio Tahin Sesammus" }, "Hier oft nur in Aktionswochen."],
  [/^miso/i, "Heißt auch Misopaste. Asia-Regal oder Kühlregal.", {}, "Gibt es nicht überall. Sojasauce geht zur Not."],
  [/^kimchi/i, "Kühlregal.", {}, "Gibt es nicht überall. Frisches Sauerkraut geht auch."],
  [/^sauerkraut/i, "Frisch aus dem Kühlregal, nicht aus der Dose.", {}],
  [/^haferdrink/i, "Auf „mit Calcium“ achten. Bio-Drinks haben meist keins.", {}],
  [/^sojajoghurt/i, "Kühlregal. Auf der Packung steht oft nur „Soja“ statt „Joghurt“.", {}],
  [/^graupen/i, "Heißt auch Perlgraupen. Beim Reis oder bei den Hülsenfrüchten.", {}],
  [/^hirse/i, "Beim Reis oder bei Bio.", {}],
  [/^berglinsen/i, "Bei den Hülsenfrüchten.", {}, "Falls es keine gibt: Tellerlinsen, Garzeit auf der Packung beachten."],
  [/^passierte tomaten/i, "Heißt auch Passata.", {}],
  [/^leinsamen/i, "Beim Müsli oder bei den Backzutaten.", {}],
  [/^gnocchi/i, "Kühlregal, bei der frischen Pasta.", {}],
];
const fundort = (zutat, markt) => {
  const m = MAERKTE[markt], f = m && FUNDORT.find(x => x[0].test(zutat)); if (!f) return "";
  return [f[2][markt] ? `Such nach „${f[2][markt]}“.` : "", f[1], m.klein && f[3] || ""].filter(Boolean).join(" ");
};
const marktzeile = markt => { const m = MAERKTE[markt]; if (!m) return ""; return m.nurBio ? "Hier ist alles bio." : m.bio ? `Bio heißt hier „${m.bio}“.` : `Pflanzliches heißt hier „${m.pflanzlich}“.`; };
// Abteilungen für die geteilte Liste, in der Reihenfolge, wie man meist durch den Laden geht. Die erste passende Regel gilt
const ABTEILUNG = [
  ["Zu Hause prüfen", /^(salz|pfeffer|gewürze)\b/i],
  ["Tiefkühlung", /\(TK\)|tiefgekühlt|tiefkühl/i],
  ["Vorratsregal", /\((glas|dose)\)|kokosmilch|haferdrink|mehl|passierte|getrocknet/i],
  ["Brot", /brot|brötchen|toast/i],
  ["Kühlregal", /tofu|tempeh|miso|kimchi|sauerkraut|joghurt|sahne|butter|milch|käse|mozzarella|feta|quark|schmand|gnocchi|^ei(er)?$|filet|hähnchen|hack|lachs|fisch/i],
  ["Vorratsregal", /linsen|bohnen|erbsen|hafer|hirse|graupen|nudeln|pasta|reis|zucker|tahin|nüsse|mandeln|leinsamen|kerne|öl\b|honig|senf|essig|backpulver|vanille|zimt|majoran|oregano|thymian|kümmel|curry|kurkuma|pulver/i],
  ["Gemüse und Obst", /apfel|äpfel|birne|banane|beeren|zitrone|kohl|wirsing|brokkoli|spinat|salat|möhre|karotte|pastinake|bete|sellerie|kartoffel|kürbis|lauch|zwiebel|knoblauch|ingwer|champignon|pilz|tomate|paprika|gurke|zucchini|radieschen|basilikum|petersilie|kräuter/i],
];
const LAUFWEG = ["Gemüse und Obst", "Brot", "Kühlregal", "Tiefkühlung", "Vorratsregal", "Sonstiges", "Zu Hause prüfen"];
const abteilung = zutat => (ABTEILUNG.find(a => a[1].test(zutat)) || ["Sonstiges"])[0];
const produkt = (zutat, markt) => FUNDORT.find(x => x[0].test(zutat))?.[2][markt] || "";
