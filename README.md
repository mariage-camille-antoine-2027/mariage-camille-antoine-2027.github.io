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

La page `liste-de-mariage-v2.html` est une variante à l'essai, absente du menu : chaque cadeau a sa propre cagnotte OnParticipe
et sa carte ouvre directement l'écran de participation. Le code de la cagnotte (fin de `onparticipe.fr/c/CODE`) est dans `data-c` et dans le lien ;
une carte sans cagnotte affiche « Bientôt ». La liste, les textes, les prix et les liens viennent du Google Sheet « Liste de mariage » : tout changement là-bas est à reporter.
Toutes les heures environ, `.github/workflows/jauges.yml` lance `outils/jauges.py`, qui relève le montant récolté de chaque cagnotte
et l'enregistre dans `jauges.json` (à ne pas modifier à la main).
Pour relier une nouvelle cagnotte : `python3 outils/lier.py "Titre du cadeau=CODE"` (vérifie que le titre et l'objectif concordent).
