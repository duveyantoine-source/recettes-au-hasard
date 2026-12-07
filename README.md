# Recettes au hasard

Petite app web (HTML/JS, sans serveur) :
- tire au hasard 1 à 7 recettes (une par jour), sans doublon, avec un bouton « Changer » par recette ;
- ajuste les quantités selon le nombre de personnes (global ou par recette) ;
- génère une liste de courses fusionnée, classée par rayon, à cocher, copier ou imprimer.

## Utiliser
Ouvrir `index.html` dans un navigateur, ou l'héberger sur GitHub Pages
(Settings → Pages → Deploy from branch → `main` / racine).

## Ajouter des recettes
Tout est dans `recettes.js`. Chaque recette :
```js
{ nom: "Nom", portions: 4, ingredients: [
  { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" },
  { nom: "Riz", quantite: 300, unite: "g", rayon: "Épicerie" } ] }
```
Unités additionnées automatiquement : g/kg, ml/cl/l. Un même ingrédient doit avoir le même nom
dans toutes les recettes pour être regroupé.
