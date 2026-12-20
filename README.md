# Site du mariage de Camille & Antoine

Version statique du site (GitHub Pages), indépendante du projet Figma Make de la branche `main`.

- `index.html` : la page
- `img/` : photos et illustrations
- `mariage-camille-antoine.ics` : événement à ajouter à l'agenda

Le formulaire envoie les réponses vers un Google Sheet via Google Apps Script :
renseigner l'URL de l'application Web dans `ENDPOINT`, en bas de `index.html`.
Le code du script est dans `apps-script/Code.gs` (à coller dans Extensions > Apps Script du Sheet,
puis Déployer > Gérer les déploiements > Nouvelle version, pour garder la même URL). Il :
- met à jour la ligne existante quand un invité modifie sa réponse (le site envoie un identifiant `rsvpId`) ;
- signale dans la colonne « Doublon ? » la même personne présente dans deux réponses, ou des noms proches à vérifier ;
- remplit la colonne « A répondu ? » de l'onglet « Invités » (une personne par ligne : Prénom, Nom), pour savoir qui relancer.

Le site garde la réponse dans le navigateur de l'invité : s'il revient, il voit qu'il a déjà répondu
et peut modifier sa réponse ou répondre pour une autre personne.

La page `photos.html` propose de partager les photos après le mariage :
renseigner les liens dans `PHOTOS`, en bas de `photos.html` : `upload` (dépôt des invités,
même lien que le QR code des tables), `guests` (album des invités), `pro` (galerie de la photographe).

La page `logements.html` aide les invités à trouver où dormir autour de Loctudy : secteurs et temps de trajet,
jolis coins, accès, et des liens de recherche Airbnb (zone autour du domaine, `ZONE_AIRBNB`) et Booking (`VILLE`)
réglés sur les dates et le nombre de personnes choisis. On peut aussi ajouter des annonces précises dans `LOGEMENTS`
(nom, lien, photo, type, lieu, distance, couchages, prix, note, lat/lng pour la carte) : elles apparaissent en fiches et sur la carte.
