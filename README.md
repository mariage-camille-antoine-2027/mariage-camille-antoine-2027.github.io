# Site du mariage de Camille & Antoine

Version statique du site (GitHub Pages), indépendante du projet Figma Make de la branche `main`.

- `index.html` : la page
- `img/` : photos et illustrations
- `mariage-camille-antoine.ics` : événement à ajouter à l'agenda

Le formulaire envoie les réponses vers un Google Sheet via Google Apps Script :
renseigner l'URL de l'application Web dans `ENDPOINT`, en bas de `index.html`.
Le champ « Adresse postale » propose les adresses de la Base Adresse Nationale (API de géocodage de la Géoplateforme, sans clé,
`BAN` dans `index.html`). La saisie libre reste possible, pour les adresses à l'étranger ou si le service ne répond pas.

La page `photos.html` propose de partager les photos après le mariage :
renseigner les liens dans `PHOTOS`, en bas de `photos.html` : `upload` (dépôt des invités,
même lien que le QR code des tables), `guests` (album des invités), `pro` (galerie de la photographe).

La page `logements.html` aide les invités à trouver où dormir autour de Loctudy : secteurs et temps de trajet,
jolis coins, accès, et des liens de recherche Airbnb (zone autour du domaine, `ZONE_AIRBNB`) et Booking (`VILLE`)
réglés sur les dates et le nombre de personnes choisis. On peut aussi ajouter des annonces précises dans `LOGEMENTS`
(nom, lien, photo, type, lieu, distance, couchages, prix, note, lat/lng pour la carte) : elles apparaissent en fiches et sur la carte.

La page `liste-de-mariage.html` présente la liste de mariage : chaque cadeau a sa propre cagnotte OnParticipe et sa carte ouvre
directement l'écran de participation. Le code de la cagnotte (fin de `onparticipe.fr/c/CODE`) est dans `data-c` et dans le lien ;
une carte sans cagnotte affiche « Bientôt ». La liste, les textes, les prix et les liens viennent du Google Sheet « Liste de mariage » :
tout changement là-bas est à reporter. Pour relier une cagnotte : `python3 outils/lier.py "Titre du cadeau=CODE"`
(vérifie que le titre et l'objectif concordent).
Les cadeaux sont rangés par niveau d'envie, selon la colonne « Priorité » du Google Sheet : 1 = « On en rêve » (section `p1`, 3 cœurs),
2 = « On en parle souvent » (`p2`, 2 cœurs), 3 = « On ne dirait pas non » (`p3`, 1 cœur). Pour changer la priorité d'un cadeau,
déplacer sa ligne `<li>` ; dans une section, l'ordre des lignes est l'ordre d'affichage (celui du Sheet).
Toutes les heures environ, `.github/workflows/jauges.yml` lance `outils/jauges.py`, qui relève le montant récolté de chaque cagnotte
et l'enregistre dans `jauges.json` (à ne pas modifier à la main).
`cadeaux.html` redirige vers cette page.

Vocabulaire entre nous, à ne jamais faire apparaître sur le site ni dans une adresse : la « V1 » est l'ancienne liste reliée à
MilleMercisMariage (retirée le 28 décembre 2026, dernière version dans le commit `afeb9a9`), la « V2 » est la liste actuelle, reliée à OnParticipe.
