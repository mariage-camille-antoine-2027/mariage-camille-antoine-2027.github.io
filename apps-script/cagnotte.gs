/**
 * Jauges de liste-de-mariage-v2.html.
 * À coller dans Extensions > Apps Script d'un Google Sheet NEUF, puis :
 * Déployer > Nouveau déploiement > Application Web, « Exécuter en tant que : moi », « Accès : tout le monde ».
 * Copier l'URL obtenue dans ENDPOINT, en bas de liste-de-mariage-v2.html.
 *
 * Une ligne par clic sur un cadeau ; le montant se remplit quand l'invité le confirme.
 * La colonne Montant se corrige à la main : c'est elle qui fait foi pour les jauges.
 */
const COLONNES = ["Date", "N° cadeau", "Cadeau", "Montant", "Jeton"];

function feuille_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let f = ss.getSheetByName("Participations");
  if (!f) {
    f = ss.insertSheet("Participations");
    f.appendRow(COLONNES);
    f.setFrozenRows(1);
  }
  return f;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const recu = {};
  feuille_().getDataRange().getValues().slice(1).forEach(l => {
    const m = Number(l[3]);
    if (m > 0) recu[l[1]] = (recu[l[1]] || 0) + m;
  });
  return json_({ recu });
}

function doPost(e) {
  const verrou = LockService.getScriptLock();
  try {
    verrou.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    const id = String(d.id), jeton = String(d.jeton);
    const montant = Math.round(Number(d.montant) * 100) / 100;
    if (!/^\d{7}$/.test(id) || !/^[\w-]{10,40}$/.test(jeton)) return json_({ ok: false });
    if (d.montant != null && !(montant >= 1 && montant <= 10000)) return json_({ ok: false });

    const f = feuille_();
    const n = f.getDataRange().getValues().findIndex((l, i) => i > 0 && l[4] === jeton);
    if (n < 0) {
      // pas de « = + - @ » en tête : le Sheet y verrait une formule
      const nom = String(d.nom || "").slice(0, 100).replace(/^[=+\-@\s]+/, "");
      f.appendRow([new Date(), id, nom, montant || "", jeton]);
    } else if (montant && f.getRange(n + 1, 4).getValue() === "") {
      f.getRange(n + 1, 4).setValue(montant);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    verrou.releaseLock();
  }
}
