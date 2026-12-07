# Recettes au hasard

Petite app web (HTML/JS, sans serveur) pour la base de 89 recettes HelloFresh :
- affiche le temps « à table dans » de chaque fiche ; filtre par **temps** (≤ 35 min ou plus),
  par **viande** (bœuf, porc, poulet, dinde, végétarien), **féculent** (riz, pâtes, nouilles, semoule…),
  **saison** et **légume**, plus une recherche libre ;
- tire au hasard 1 à 7 recettes (une par jour) parmi les recettes filtrées, sans doublon ;
  bouton 🔄 pour changer une recette, ✕ pour la retirer, ou « Parcourir » pour en choisir une à la main ;
- ajuste les quantités selon le nombre de personnes (global ou par recette) ;
- option « Varier les repas » (activée par défaut) : au plus 1 soupe, 2 recettes du même féculent et
  2 recettes avec le même légume par tirage (tomate et carotte exclues, trop fréquentes),
  et un nombre minimum de recettes rapides (≤ 35 min) ; réglable ;
- génère une liste de courses fusionnée, classée par rayon, à cocher, copier ou imprimer.
  Les ingrédients « à ajouter vous-même » des fiches sont regroupés dans « Placard (à vérifier) ».

## La base de recettes
- `recettes.js` : la base utilisée par l'app (`window.RECETTES`). `recettes.json` : la même chose en JSON.
- Chaque recette : `nom`, `portions` (nombre de personnes de la fiche), `viandes`, `feculents`, `legumes`,
  `saisons`, `ingredients` (`nom`, `quantite`, `unite`, `rayon`, `placard`).
- Saison = saison de la semaine de livraison imprimée sur la fiche ; « Toute l'année » quand elle est illisible.
- Les unités « sachet », « paquet », « pot » sont celles des fiches HelloFresh.

## Mettre en ligne
GitHub → Settings → Pages → Deploy from branch → `main` / `(root)`.

## Fiche recette et étapes
Cliquer sur le nom d'une recette (tirage ou « Parcourir ») ouvre sa fiche : ingrédients aux quantités
du nombre de personnes choisi, puis les étapes à cocher. La recette passe « En cours » dès la première
étape cochée et « Réalisée » quand tout est coché (ou avec le bouton). Mémorisé dans le navigateur.
Les étapes sont lues automatiquement sur les scans, puis relues : 20 fiches mal lues ont été retranscrites
à la main. De petites fautes peuvent subsister sur les autres.

## +1 recette
Après un tirage, la carte « ＋1 recette » ajoute une recette au hasard (filtres et option « Varier »
respectés), jusqu'à 7.

## Envoyer vers Google Keep
Le bouton « 📝 Envoyer vers Keep » ouvre le menu de partage du téléphone avec la liste (un article
par ligne, articles déjà cochés exclus). Choisir Keep, puis dans la note : ⋮ → « Afficher les cases
à cocher ». Sur ordinateur (sans menu de partage), la liste est copiée : la coller dans une note Keep.

## Partager le tirage
« 🔗 Partager le tirage » envoie un lien (menu de partage du téléphone, sinon copié) qui contient
les recettes, le nombre de personnes et la date du tirage. Ouvert sur un autre appareil, il remplace
le tirage en cours par celui reçu (« Tirage partagé du … »). Les cases cochées ne sont pas transmises.
