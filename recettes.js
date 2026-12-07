// Base de recettes. Chaque recette indique pour combien de personnes sont
// données les quantités ("portions"). L'app recalcule selon le nombre voulu.
// Rayons possibles : Fruits et légumes, Boucherie / Poisson, Crèmerie,
// Épicerie, Surgelés, Boulangerie, Autre.
// ⚠️ Recettes d'exemple : à remplacer par celles du PDF.
window.RECETTES = [
  {
    nom: "Spaghetti bolognaise", portions: 4,
    ingredients: [
      { nom: "Spaghetti", quantite: 400, unite: "g", rayon: "Épicerie" },
      { nom: "Bœuf haché", quantite: 400, unite: "g", rayon: "Boucherie / Poisson" },
      { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Carotte", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Gousse d'ail", quantite: 2, unite: "", rayon: "Fruits et légumes" },
      { nom: "Coulis de tomate", quantite: 500, unite: "g", rayon: "Épicerie" },
      { nom: "Parmesan", quantite: 50, unite: "g", rayon: "Crèmerie" }
    ]
  },
  {
    nom: "Poulet au curry et riz", portions: 4,
    ingredients: [
      { nom: "Blanc de poulet", quantite: 600, unite: "g", rayon: "Boucherie / Poisson" },
      { nom: "Lait de coco", quantite: 40, unite: "cl", rayon: "Épicerie" },
      { nom: "Curry en poudre", quantite: 2, unite: "c. à soupe", rayon: "Épicerie" },
      { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Riz basmati", quantite: 300, unite: "g", rayon: "Épicerie" }
    ]
  },
  {
    nom: "Quiche lorraine", portions: 6,
    ingredients: [
      { nom: "Pâte brisée", quantite: 1, unite: "", rayon: "Crèmerie" },
      { nom: "Lardons", quantite: 200, unite: "g", rayon: "Boucherie / Poisson" },
      { nom: "Œufs", quantite: 3, unite: "", rayon: "Crèmerie" },
      { nom: "Crème fraîche", quantite: 20, unite: "cl", rayon: "Crèmerie" },
      { nom: "Lait", quantite: 20, unite: "cl", rayon: "Crèmerie" },
      { nom: "Gruyère râpé", quantite: 100, unite: "g", rayon: "Crèmerie" }
    ]
  },
  {
    nom: "Saumon, haricots verts et pommes de terre", portions: 2,
    ingredients: [
      { nom: "Pavé de saumon", quantite: 2, unite: "", rayon: "Boucherie / Poisson" },
      { nom: "Haricots verts", quantite: 300, unite: "g", rayon: "Surgelés" },
      { nom: "Pommes de terre", quantite: 400, unite: "g", rayon: "Fruits et légumes" },
      { nom: "Citron", quantite: 1, unite: "", rayon: "Fruits et légumes" }
    ]
  },
  {
    nom: "Chili con carne", portions: 4,
    ingredients: [
      { nom: "Bœuf haché", quantite: 500, unite: "g", rayon: "Boucherie / Poisson" },
      { nom: "Haricots rouges en boîte", quantite: 400, unite: "g", rayon: "Épicerie" },
      { nom: "Tomates concassées", quantite: 400, unite: "g", rayon: "Épicerie" },
      { nom: "Oignon", quantite: 2, unite: "", rayon: "Fruits et légumes" },
      { nom: "Poivron rouge", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Riz basmati", quantite: 250, unite: "g", rayon: "Épicerie" }
    ]
  },
  {
    nom: "Gratin dauphinois et jambon", portions: 4,
    ingredients: [
      { nom: "Pommes de terre", quantite: 1, unite: "kg", rayon: "Fruits et légumes" },
      { nom: "Crème fraîche", quantite: 25, unite: "cl", rayon: "Crèmerie" },
      { nom: "Lait", quantite: 50, unite: "cl", rayon: "Crèmerie" },
      { nom: "Gousse d'ail", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Tranches de jambon", quantite: 4, unite: "", rayon: "Boucherie / Poisson" }
    ]
  },
  {
    nom: "Risotto aux champignons", portions: 4,
    ingredients: [
      { nom: "Riz arborio", quantite: 300, unite: "g", rayon: "Épicerie" },
      { nom: "Champignons de Paris", quantite: 400, unite: "g", rayon: "Fruits et légumes" },
      { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Bouillon de volaille", quantite: 1, unite: "l", rayon: "Épicerie" },
      { nom: "Parmesan", quantite: 60, unite: "g", rayon: "Crèmerie" },
      { nom: "Beurre", quantite: 30, unite: "g", rayon: "Crèmerie" }
    ]
  },
  {
    nom: "Salade niçoise", portions: 4,
    ingredients: [
      { nom: "Thon en boîte", quantite: 2, unite: "boîtes", rayon: "Épicerie" },
      { nom: "Œufs", quantite: 4, unite: "", rayon: "Crèmerie" },
      { nom: "Tomates", quantite: 4, unite: "", rayon: "Fruits et légumes" },
      { nom: "Haricots verts", quantite: 200, unite: "g", rayon: "Surgelés" },
      { nom: "Olives noires", quantite: 80, unite: "g", rayon: "Épicerie" },
      { nom: "Salade verte", quantite: 1, unite: "", rayon: "Fruits et légumes" }
    ]
  },
  {
    nom: "Croque-monsieur et salade", portions: 2,
    ingredients: [
      { nom: "Pain de mie", quantite: 4, unite: "tranches", rayon: "Boulangerie" },
      { nom: "Tranches de jambon", quantite: 2, unite: "", rayon: "Boucherie / Poisson" },
      { nom: "Gruyère râpé", quantite: 80, unite: "g", rayon: "Crèmerie" },
      { nom: "Beurre", quantite: 20, unite: "g", rayon: "Crèmerie" },
      { nom: "Salade verte", quantite: 0.5, unite: "", rayon: "Fruits et légumes" }
    ]
  },
  {
    nom: "Soupe de légumes", portions: 4,
    ingredients: [
      { nom: "Carotte", quantite: 3, unite: "", rayon: "Fruits et légumes" },
      { nom: "Poireau", quantite: 2, unite: "", rayon: "Fruits et légumes" },
      { nom: "Pommes de terre", quantite: 300, unite: "g", rayon: "Fruits et légumes" },
      { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Bouillon de volaille", quantite: 1, unite: "l", rayon: "Épicerie" }
    ]
  },
  {
    nom: "Omelette aux pommes de terre", portions: 2,
    ingredients: [
      { nom: "Œufs", quantite: 6, unite: "", rayon: "Crèmerie" },
      { nom: "Pommes de terre", quantite: 300, unite: "g", rayon: "Fruits et légumes" },
      { nom: "Oignon", quantite: 1, unite: "", rayon: "Fruits et légumes" }
    ]
  },
  {
    nom: "Lasagnes aux légumes", portions: 6,
    ingredients: [
      { nom: "Feuilles de lasagne", quantite: 250, unite: "g", rayon: "Épicerie" },
      { nom: "Courgette", quantite: 2, unite: "", rayon: "Fruits et légumes" },
      { nom: "Aubergine", quantite: 1, unite: "", rayon: "Fruits et légumes" },
      { nom: "Coulis de tomate", quantite: 700, unite: "g", rayon: "Épicerie" },
      { nom: "Mozzarella", quantite: 2, unite: "boules", rayon: "Crèmerie" },
      { nom: "Lait", quantite: 50, unite: "cl", rayon: "Crèmerie" },
      { nom: "Beurre", quantite: 40, unite: "g", rayon: "Crèmerie" }
    ]
  }
];
