# Site du mariage de Camille & Antoine

Version statique du site (GitHub Pages), indépendante du projet Figma Make de la branche `main`.

- `index.html` : la page
- `img/` : photos et illustrations
- `mariage-camille-antoine.ics` : événement à ajouter à l'agenda

Le formulaire envoie les réponses vers un Google Sheet via Google Apps Script :
renseigner l'URL de l'application Web dans `ENDPOINT`, en bas de `index.html`.

La page `photos.html` propose de partager les photos après le mariage :
renseigner les liens dans `PHOTOS`, en bas de `photos.html` : `upload` (dépôt des invités,
même lien que le QR code des tables), `guests` (album des invités), `pro` (galerie de la photographe).

La page `logements.html` aide les invités à trouver où dormir autour de Loctudy : secteurs et temps de trajet,
jolis coins, accès, et des liens de recherche Airbnb (zone autour du domaine, `ZONE_AIRBNB`) et Booking (`VILLE`)
réglés sur les dates et le nombre de personnes choisis. On peut aussi ajouter des annonces précises dans `LOGEMENTS`
(nom, lien, photo, type, lieu, distance, couchages, prix, note, lat/lng pour la carte) : elles apparaissent en fiches et sur la carte.

La page `liste-de-mariage.html` présente la liste de mariage : chaque carte ouvre le cadeau correspondant sur MilleMercisMariage,
où se font les paiements. La liste est une copie : tout cadeau ajouté, modifié ou retiré là-bas est à reporter dans la page.
Le pourcentage financé vient de `financement.json` : montant reçu en euros pour chaque numéro de cadeau (`recu`) et date de mise à jour (`maj`).
`cadeaux.html` redirige vers cette page.

La page `liste-de-mariage-v2.html` est une variante à l'essai, absente du menu : chaque carte ouvre directement l'écran de participation
de la cagnotte OnParticipe. Au retour sur la page, l'invité indique son montant et la jauge du cadeau avance. Ces montants sont déclaratifs :
ils sont enregistrés dans un Google Sheet, où ils se vérifient et se corrigent (colonne Montant). Pour l'activer, installer
`apps-script/cagnotte.gs` et renseigner `ENDPOINT` en bas de la page. Pour l'essayer sans rien envoyer : `liste-de-mariage-v2.html?demo`.
