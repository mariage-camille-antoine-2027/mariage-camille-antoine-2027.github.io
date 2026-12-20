/**
 * Mariage Camille & Antoine : réception des réponses du site (RSVP).
 *
 * À coller dans Extensions > Apps Script du Google Sheet (en remplacement du code existant),
 * puis Déployer > Gérer les déploiements > (crayon) > Version : « Nouvelle version » > Déployer.
 * L’URL de l’application Web ne change pas : rien à modifier sur le site.
 *
 * Ce que fait ce script :
 *  1. Il enregistre chaque réponse dans l’onglet « Réponses ». Si l’invité modifie sa réponse
 *     depuis le même appareil, la ligne existante est mise à jour au lieu d’en ajouter une.
 *  2. Il repère les doublons : la même personne présente dans deux réponses (par exemple un couple
 *     qui a répondu chacun sur son téléphone), ou des noms très proches (« Jean-Pierre » / « JP »,
 *     faute de frappe…). La colonne « Doublon ? » le signale et la ligne est colorée.
 *  3. Dans l’onglet « Invités » (une personne par ligne : Prénom, Nom), la colonne « A répondu ? »
 *     indique qui a répondu, qui est peut-être passé sous un autre nom, et qui relancer.
 *
 * Les vérifications se refont à chaque nouvelle réponse, à l’ouverture du Sheet,
 * et à la demande via le menu « Mariage ».
 */

const ONGLET_REPONSES = "Réponses";
const ONGLET_INVITES = "Invités";

const COLONNES = [
  "Reçue le", "Modifiée le", "Présence", "Nb adultes",
  "Prénom 1", "Nom 1", "Régime 1", "Prénom 2", "Nom 2", "Régime 2",
  "Nb enfants", "Enfants", "Adresse", "Chanson", "Question",
  "Doublon ?", "ID réponse", "Personnes",
];
const COL_INVITES = ["Prénom", "Nom", "A répondu ?", "Détail"];

const COULEUR_DOUBLON = "#f8c9c9";  // rouge pâle : même personne dans deux réponses
const COULEUR_VERIFIER = "#fde9b8"; // jaune : ressemblance à vérifier
const COULEUR_OUI = "#d6ecc9", COULEUR_NON = "#f8c9c9";

/* ————————————————————— Réception ————————————————————— */

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = (e && e.parameter) || {};
    const sh = feuille_(ONGLET_REPONSES, COLONNES);
    const head = entetes_(sh, COLONNES);
    const maintenant = new Date();

    const adultes = ["p1", "p2"].filter(id => p[id + "_first"] || p[id + "_last"]);
    const enfants = [];
    for (let i = 1; i <= 10; i++) if (p["kid" + i + "_first"] || p["kid" + i + "_last"]) enfants.push("kid" + i);
    const personnes = adultes.concat(enfants)
      .map(id => (p[id + "_first"] || "").trim() + "|" + (p[id + "_last"] || "").trim()).join(" ; ");

    const valeurs = {
      "Présence": p.intention || "",
      "Nb adultes": Number(p.partySize) || adultes.length,
      "Prénom 1": p.p1_first || "", "Nom 1": p.p1_last || "", "Régime 1": p.p1_diet || "",
      "Prénom 2": p.p2_first || "", "Nom 2": p.p2_last || "", "Régime 2": p.p2_diet || "",
      "Nb enfants": Number(p.kidCount) || 0, "Enfants": p.kids || "",
      "Adresse": p.address || "", "Chanson": p.music || "", "Question": p.question || "",
      "ID réponse": p.rsvpId || "", "Personnes": personnes,
    };

    // Même identifiant déjà présent : c’est une modification, on remplace la ligne
    let ligne = 0;
    if (p.rsvpId && sh.getLastRow() > 1) {
      const ids = sh.getRange(2, head["ID réponse"], sh.getLastRow() - 1, 1).getValues();
      const i = ids.findIndex(r => r[0] === p.rsvpId);
      if (i >= 0) ligne = i + 2;
    }
    if (ligne) {
      valeurs["Modifiée le"] = maintenant;
    } else {
      ligne = sh.getLastRow() + 1;
      valeurs["Reçue le"] = maintenant;
    }
    Object.keys(valeurs).forEach(k => {
      if (head[k]) sh.getRange(ligne, head[k]).setValue(valeurs[k]);
    });

    verifier_();
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Le formulaire du mariage fonctionne.");
}

/* ————————————————————— Menu ————————————————————— */

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Mariage")
    .addItem("Mettre à jour les vérifications", "verifierReponses")
    .addToUi();
  try { verifier_(); } catch (err) { console.warn(err); }
}

function verifierReponses() {
  const r = verifier_();
  SpreadsheetApp.getActive().toast(
    r.doublons + " doublon(s), " + r.aVerifier + " ressemblance(s) à vérifier" +
    (r.invites ? ", " + r.sansReponse + " invité(s) sans réponse sur " + r.invites : ""),
    "Vérifications à jour", 8);
}

/* ————————————————————— Vérifications ————————————————————— */

function verifier_() {
  const sh = feuille_(ONGLET_REPONSES, COLONNES);
  const head = entetes_(sh, COLONNES);
  const n = sh.getLastRow() - 1;
  const res = {doublons: 0, aVerifier: 0, invites: 0, sansReponse: 0};
  const data = n > 0 ? sh.getRange(2, 1, n, sh.getLastColumn()).getValues() : [];

  // Les personnes de chaque réponse
  const reps = data.map((r, i) => ({
    ligne: i + 2,
    presence: r[head["Présence"] - 1],
    adresse: norm_(r[head["Adresse"] - 1]),
    gens: personnesDe_(r, head),
  }));

  // 1. Doublons entre réponses
  const notes = reps.map(() => []);
  const niveau = reps.map(() => 0); // 0 rien, 1 à vérifier, 2 doublon
  for (let a = 0; a < reps.length; a++) {
    for (let b = a + 1; b < reps.length; b++) {
      const A = reps[a], B = reps[b];
      let trouve = false;
      A.gens.forEach(x => B.gens.forEach(y => {
        const m = compare_(x, y);
        if (!m) return;
        trouve = true;
        const txt = (m === 2 ? "Même personne" : "Ressemble") + " : " + x.nom + (m === 2 ? "" : " / " + y.nom);
        notes[a].push(txt + " (ligne " + B.ligne + ")");
        notes[b].push(txt + " (ligne " + A.ligne + ")");
        niveau[a] = Math.max(niveau[a], m); niveau[b] = Math.max(niveau[b], m);
      }));
      if (!trouve && A.adresse.length > 10 && A.adresse === B.adresse) {
        notes[a].push("Même adresse (ligne " + B.ligne + ")");
        notes[b].push("Même adresse (ligne " + A.ligne + ")");
        niveau[a] = Math.max(niveau[a], 1); niveau[b] = Math.max(niveau[b], 1);
      }
    }
  }
  if (n > 0) {
    sh.getRange(2, head["Doublon ?"], n, 1).setValues(notes.map(x => [x.join("\n")]));
    sh.getRange(2, 1, n, sh.getLastColumn()).setBackgrounds(
      niveau.map(v => new Array(sh.getLastColumn()).fill(v === 2 ? COULEUR_DOUBLON : v === 1 ? COULEUR_VERIFIER : null)));
  }
  res.doublons = niveau.filter(v => v === 2).length;
  res.aVerifier = niveau.filter(v => v === 1).length;

  // 2. Liste des invités : qui a répondu ?
  const inv = feuille_(ONGLET_INVITES, COL_INVITES);
  const hi = entetes_(inv, COL_INVITES);
  const m = inv.getLastRow() - 1;
  if (m > 0) {
    const rows = inv.getRange(2, 1, m, inv.getLastColumn()).getValues();
    const statut = [], detail = [], fonds = [];
    rows.forEach(r => {
      const g = personne_(r[hi["Prénom"] - 1], r[hi["Nom"] - 1]);
      if (!g.nom) { statut.push([""]); detail.push([""]); fonds.push([null, null]); return; }
      res.invites++;
      let exact = null, proche = null;
      reps.forEach(rep => rep.gens.forEach(y => {
        const c = compare_(g, y);
        if (c === 2 && !exact) exact = {rep: rep, y: y};
        if (c === 1 && !proche) proche = {rep: rep, y: y};
      }));
      if (exact) {
        statut.push(["Oui : " + (exact.rep.presence || "réponse reçue")]);
        detail.push(["Ligne " + exact.rep.ligne + " de « " + ONGLET_REPONSES + " »"]);
        fonds.push([COULEUR_OUI, null]);
      } else if (proche) {
        statut.push(["À vérifier"]);
        detail.push(["Réponse au nom de « " + proche.y.nom + " », ligne " + proche.rep.ligne]);
        fonds.push([COULEUR_VERIFIER, null]);
      } else {
        res.sansReponse++;
        statut.push(["Non, à relancer"]);
        detail.push([""]);
        fonds.push([COULEUR_NON, null]);
      }
    });
    inv.getRange(2, hi["A répondu ?"], m, 1).setValues(statut);
    inv.getRange(2, hi["Détail"], m, 1).setValues(detail);
    inv.getRange(2, hi["A répondu ?"], m, 2).setBackgrounds(fonds);
  }
  return res;
}

/* ————————————————————— Noms ————————————————————— */

// Les personnes d’une ligne de réponse (colonne technique « Personnes », sinon colonnes visibles)
function personnesDe_(r, head) {
  const tech = String(r[head["Personnes"] - 1] || "");
  if (tech) return tech.split(" ; ").map(t => t.split("|")).map(t => personne_(t[0], t[1])).filter(g => g.nom);
  return [personne_(r[head["Prénom 1"] - 1], r[head["Nom 1"] - 1]),
          personne_(r[head["Prénom 2"] - 1], r[head["Nom 2"] - 1])].filter(g => g.nom);
}

function personne_(prenom, nom) {
  const p = norm_(prenom), n = norm_(nom);
  return {p: p, n: n, nom: (String(prenom || "").trim() + " " + String(nom || "").trim()).trim()};
}

// minuscules, sans accents ni tirets, espaces simples
function norm_(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[-'’.]/g, " ").replace(/\s+/g, " ").trim();
}

// 2 = même personne, 1 = ressemblance à vérifier, 0 = différent
function compare_(x, y) {
  if (!x.p && !x.n || !y.p && !y.n) return 0;
  if (x.p === y.p && x.n === y.n) return 2;
  // prénom et nom inversés
  if (x.p === y.n && x.n === y.p) return 1;
  const nomProche = x.n === y.n || (Math.min(x.n.length, y.n.length) >= 4 && lev_(x.n, y.n) <= 1);
  if (!nomProche) return 0;
  return prenomProche_(x.p, y.p) ? 1 : 0;
}

function prenomProche_(a, b) {
  if (!a || !b) return true; // prénom oublié d’un côté
  if (a === b) return true;
  const ini = s => s.split(" ").map(w => w[0]).join("");
  const colle = s => s.replace(/ /g, "");
  // « JP » / « Jean Pierre »
  if (colle(a) === ini(b) || colle(b) === ini(a)) return true;
  // « Max » / « Maxime », « Jean » / « Jean Pierre »
  if (Math.min(a.length, b.length) >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true;
  // fautes de frappe
  const d = lev_(colle(a), colle(b)), l = Math.min(a.length, b.length);
  return (l >= 4 && d <= 1) || (l >= 7 && d <= 2);
}

function lev_(a, b) {
  const v = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = v[0]; v[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = v[j];
      v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return v[b.length];
}

/* ————————————————————— Onglets ————————————————————— */

// Onglet existant ou créé avec ses en-têtes
function feuille_(nom, colonnes) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nom);
  if (!sh) {
    sh = ss.insertSheet(nom);
    sh.getRange(1, 1, 1, colonnes.length).setValues([colonnes]).setFontWeight("bold");
    sh.setFrozenRows(1);
    if (nom === ONGLET_REPONSES) sh.hideColumns(colonnes.indexOf("Personnes") + 1);
  }
  return sh;
}

// Numéro de colonne de chaque en-tête ; les colonnes manquantes sont ajoutées à droite
function entetes_(sh, colonnes) {
  const last = Math.max(sh.getLastColumn(), 1);
  const row = sh.getRange(1, 1, 1, last).getValues()[0].map(String);
  const head = {};
  row.forEach((h, i) => { if (h) head[h] = i + 1; });
  let next = row.filter(Boolean).length ? last + 1 : 1;
  colonnes.forEach(c => {
    if (!head[c]) { sh.getRange(1, next).setValue(c).setFontWeight("bold"); head[c] = next++; }
  });
  return head;
}
