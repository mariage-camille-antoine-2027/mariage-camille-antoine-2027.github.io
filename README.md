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

La page `logements.html` présente une sélection de logements autour de Loctudy : en bas du fichier,
renseigner `WISHLIST` (lien de partage d'une liste de favoris Airbnb) et ajouter les annonces dans
`LOGEMENTS` (nom, lien, photo, type, lieu, distance, couchages, prix, note, `pris: true` une fois réservé).
Les liens Airbnb, Booking et Abritel s'ouvrent directement sur les dates et le nombre de personnes choisis.
