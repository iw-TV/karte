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
  [/^tempeh/i, ["Kühlregal, beim Tofu.", "Chilled section, next to the tofu."], { rewe: "REWE Bio Tempeh Natur" }, ["Gibt es nicht überall. Tofu geht auch.", "Not sold everywhere. Tofu works too."]],
  [/^tofu/i, ["Kühlregal, bei den veganen Sachen.", "Chilled section, with the vegan products."], { rewe: "REWE Bio pflanzlich", lidl: "Vemondo" }],
  [/^tahin/i, ["Heißt auch Tahini. Bei internationalen Lebensmitteln oder bei Bio.", "Also called Sesammus. With international or organic food."], { edeka: "EDEKA Bio Tahin Sesammus" }, ["Hier oft nur in Aktionswochen.", "Often only during special weeks here."]],
  [/^miso/i, ["Heißt auch Misopaste. Asia-Regal oder Kühlregal.", "Also called Misopaste. Asian shelf or chilled section."], {}, ["Gibt es nicht überall. Sojasauce geht zur Not, enthält aber meist Weizen.", "Not sold everywhere. Soy sauce works at a pinch, but usually contains wheat."]],
  [/^kimchi/i, ["Kühlregal.", "Chilled section."], {}, ["Gibt es nicht überall. Frisches Sauerkraut geht auch.", "Not sold everywhere. Fresh sauerkraut works too."]],
  [/^sauerkraut/i, ["Frisch aus dem Kühlregal, nicht aus der Dose.", "Fresh from the chilled section, not canned."], {}],
  [/^haferdrink/i, ["Auf „mit Calcium“ achten. Bio-Drinks haben meist keins.", "Look for „mit Calcium“. Organic ones usually have none."], {}],
  [/^sojajoghurt/i, ["Kühlregal. Auf der Packung steht oft nur „Soja“ statt „Joghurt“.", "Chilled section. The pack often says only „Soja“."], {}],
  [/^graupen/i, ["Heißt auch Perlgraupen. Beim Reis oder bei den Hülsenfrüchten.", "Also called Perlgraupen. With the rice or pulses."], {}],
  [/^hirse/i, ["Beim Reis oder bei Bio.", "With the rice or organic food."], {}],
  [/^berglinsen/i, ["Bei den Hülsenfrüchten.", "With the pulses."], {}, ["Falls es keine gibt: Tellerlinsen, Garzeit auf der Packung beachten.", "If there are none: Tellerlinsen, check the cooking time on the pack."]],
  [/^passierte tomaten/i, ["Heißt auch Passata.", "Also called Passata."], {}],
  [/^leinsamen/i, ["Beim Müsli oder bei den Backzutaten.", "With the muesli or baking goods."], {}],
  [/^gnocchi/i, ["Kühlregal, bei der frischen Pasta.", "Chilled section, with the fresh pasta."], {}],
];
// Englische Karten nennen den deutschen Namen in Klammern: "kale (Grünkohl)"
const deutsch = zutat => DE ? zutat : zutat.match(/\(([^()]+)\)$/)?.[1] || zutat;
const fundort = (zutat, markt) => {
  zutat = deutsch(zutat);
  const m = MAERKTE[markt], f = m && FUNDORT.find(x => x[0].test(zutat)); if (!f) return "";
  return [f[2][markt] ? L("Such nach", "Look for") + ` „${f[2][markt]}“.` : "", L(...f[1]), m.klein && f[3] ? L(...f[3]) : ""].filter(Boolean).join(" ");
};
const marktzeile = markt => { const m = MAERKTE[markt]; if (!m) return ""; return m.nurBio ? L("Hier ist alles bio.", "Everything here is organic.") : m.bio ? L("Bio heißt hier", "Organic brand here:") + ` „${m.bio}“.` : L("Pflanzliches heißt hier", "Plant-based brand here:") + ` „${m.pflanzlich}“.`; };
// Abteilungen für die geteilte Liste, in der Reihenfolge, wie man meist durch den Laden geht. Die erste passende Regel gilt
const ABTEILUNG = [
  ["Zu Hause prüfen", /^(salz|pfeffer|gewürze)\b/i],
  ["Tiefkühlung", /\(TK\)|^TK-|tiefgekühlt|tiefkühl/i],
  ["Vorratsregal", /\((glas|dose)\)|kokosmilch|haferdrink|mehl|passierte|getrocknet/i],
  ["Brot", /brot|brötchen|toast/i],
  ["Kühlregal", /tofu|tempeh|miso|kimchi|sauerkraut|joghurt|sahne|butter|milch|käse|mozzarella|feta|quark|schmand|gnocchi|^ei(er)?$|filet|hähnchen|hack|lachs|fisch/i],
  ["Vorratsregal", /linsen|bohnen|erbsen|hafer|hirse|graupen|nudeln|pasta|reis|zucker|tahin|nüsse|mandeln|leinsamen|kerne|öl\b|honig|senf|essig|backpulver|vanille|zimt|majoran|oregano|thymian|kümmel|curry|kurkuma|pulver/i],
  ["Gemüse und Obst", /apfel|äpfel|birne|banane|beeren|zitrone|kohl|wirsing|brokkoli|spinat|salat|möhre|karotte|pastinake|bete|sellerie|kartoffel|kürbis|lauch|zwiebel|knoblauch|ingwer|champignon|pilz|tomate|paprika|gurke|zucchini|radieschen|basilikum|petersilie|kräuter/i],
];
const LAUFWEG = ["Gemüse und Obst", "Brot", "Kühlregal", "Tiefkühlung", "Vorratsregal", "Sonstiges", "Zu Hause prüfen"];
const ABTEILUNG_EN = { "Gemüse und Obst": "Fruit and vegetables", "Brot": "Bread", "Kühlregal": "Chilled", "Tiefkühlung": "Frozen", "Vorratsregal": "Dry goods", "Sonstiges": "Other", "Zu Hause prüfen": "Check at home" };
const abteilung = zutat => (ABTEILUNG.find(a => a[1].test(deutsch(zutat))) || ["Sonstiges"])[0];
const produkt = (zutat, markt) => FUNDORT.find(x => x[0].test(deutsch(zutat)))?.[2][markt] || "";
