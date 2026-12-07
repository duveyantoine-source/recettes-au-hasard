(function () {
  "use strict";
  const RECETTES = window.RECETTES || [];
  const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const ORDRE_RAYONS = ["Fruits et légumes", "Boucherie / Poisson", "Crèmerie", "Boulangerie", "Épicerie", "Surgelés", "Autre"];
  const CLE = "recettes-au-hasard-v1";

  // ---- État (sauvegardé dans le navigateur) ----
  let etat = { nombre: 3, personnes: 4, tirage: [], coches: {} };
  try { Object.assign(etat, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  etat.tirage = etat.tirage.filter(t => RECETTES[t.index]);
  const sauver = () => localStorage.setItem(CLE, JSON.stringify(etat));

  // ---- Unités : on ramène g/kg en g et ml/cl/l en ml pour pouvoir additionner ----
  const CONV = { g: ["g", 1], kg: ["g", 1000], mg: ["g", 0.001], ml: ["ml", 1], cl: ["ml", 10], dl: ["ml", 100], l: ["ml", 1000] };
  function normaliser(qte, unite) {
    const u = (unite || "").trim().toLowerCase();
    if (CONV[u]) return { qte: qte * CONV[u][1], unite: CONV[u][0] };
    return { qte, unite: (unite || "").trim() };
  }
  function arrondir(qte, unite) {
    if (unite === "g" || unite === "ml") {
      if (qte >= 1000) return Math.ceil(qte / 50) * 50;
      if (qte >= 100) return Math.ceil(qte / 10) * 10;
      return Math.ceil(qte / 5) * 5;
    }
    if (qte < 2) return Math.ceil(qte * 2) / 2;   // demi-unité possible
    return Math.ceil(qte);                         // on arrondit au-dessus
  }
  function formater(qte, unite) {
    const nb = n => (Math.round(n * 100) / 100).toLocaleString("fr-FR");
    if (unite === "g" && qte >= 1000) return nb(qte / 1000) + " kg";
    if (unite === "ml" && qte >= 1000) return nb(qte / 1000) + " l";
    if (unite === "ml" && qte >= 100) return nb(qte / 10) + " cl";
    if (!unite) return nb(qte);
    return nb(qte) + " " + unite;
  }

  // ---- Tirage au hasard sans doublon ----
  function melanger(tab) {
    const a = tab.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function tirer() {
    const n = Math.min(etat.nombre, RECETTES.length);
    etat.tirage = melanger(RECETTES.map((_, i) => i)).slice(0, n).map(index => ({ index, personnes: etat.personnes }));
    etat.coches = {};
    sauver(); afficher();
  }
  function changer(pos) {
    const pris = new Set(etat.tirage.map(t => t.index));
    const libres = RECETTES.map((_, i) => i).filter(i => !pris.has(i));
    if (!libres.length) return;
    etat.tirage[pos].index = libres[Math.floor(Math.random() * libres.length)];
    sauver(); afficher();
  }

  // ---- Liste de courses fusionnée ----
  function listeCourses() {
    const total = new Map();
    for (const t of etat.tirage) {
      const r = RECETTES[t.index];
      const facteur = t.personnes / (r.portions || 1);
      for (const ing of r.ingredients) {
        const { qte, unite } = normaliser(ing.quantite * facteur, ing.unite);
        const cle = ing.nom.trim().toLowerCase() + "|" + unite;
        const ligne = total.get(cle) || { nom: ing.nom.trim(), unite, qte: 0, rayon: ing.rayon || "Autre", recettes: [] };
        ligne.qte += qte;
        ligne.recettes.push(r.nom);
        total.set(cle, ligne);
      }
    }
    const parRayon = {};
    for (const [cle, l] of total) {
      l.cle = cle;
      l.qte = arrondir(l.qte, l.unite);
      (parRayon[l.rayon] = parRayon[l.rayon] || []).push(l);
    }
    const rayons = Object.keys(parRayon).sort((a, b) => {
      const ia = ORDRE_RAYONS.indexOf(a), ib = ORDRE_RAYONS.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return rayons.map(r => ({ rayon: r, lignes: parRayon[r].sort((a, b) => a.nom.localeCompare(b.nom, "fr")) }));
  }

  // ---- Affichage ----
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function afficher() {
    $("choix-nombre").innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n =>
      `<button type="button" data-n="${n}" class="${n === etat.nombre ? "actif" : ""}">${n}</button>`).join("");
    $("pers-valeur").textContent = etat.personnes;
    $("info-base").textContent = RECETTES.length + " recettes dans la base.";

    $("zone-recettes").innerHTML = etat.tirage.map((t, pos) => {
      const r = RECETTES[t.index];
      return `<article class="carte">
        <span class="jour">${JOURS[pos] || "Repas " + (pos + 1)}</span>
        <h3>${esc(r.nom)}</h3>
        <ul>${r.ingredients.map(i => `<li>${esc(i.nom)}</li>`).join("")}</ul>
        <div class="bas">
          <div class="stepper">
            <button type="button" data-moins="${pos}" aria-label="Moins">−</button>
            <span>${t.personnes} pers.</span>
            <button type="button" data-plus="${pos}" aria-label="Plus">+</button>
          </div>
          <button type="button" data-changer="${pos}">🔄 Changer</button>
        </div>
      </article>`;
    }).join("");

    const liste = listeCourses();
    $("zone-courses").hidden = !etat.tirage.length;
    $("liste-courses").innerHTML = liste.map(g => `<div class="rayon"><h4>${esc(g.rayon)}</h4>${
      g.lignes.map(l => `<label class="${etat.coches[l.cle] ? "coche" : ""}" title="${esc(l.recettes.join(", "))}">
        <input type="checkbox" data-cle="${esc(l.cle)}" ${etat.coches[l.cle] ? "checked" : ""}>
        <span>${esc(l.nom)}</span><span class="qte">${formater(l.qte, l.unite)}</span></label>`).join("")
    }</div>`).join("");
  }

  function texteCourses() {
    return listeCourses().map(g => g.rayon.toUpperCase() + "\n" +
      g.lignes.map(l => "- " + l.nom + " : " + formater(l.qte, l.unite)).join("\n")).join("\n\n");
  }

  // ---- Événements ----
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.n) { etat.nombre = +b.dataset.n; sauver(); afficher(); }
    else if (b.dataset.changer) changer(+b.dataset.changer);
    else if (b.dataset.plus) { etat.tirage[+b.dataset.plus].personnes++; sauver(); afficher(); }
    else if (b.dataset.moins) { const t = etat.tirage[+b.dataset.moins]; if (t.personnes > 1) t.personnes--; sauver(); afficher(); }
    else if (b.id === "pers-plus" || b.id === "pers-moins") {
      etat.personnes = Math.max(1, etat.personnes + (b.id === "pers-plus" ? 1 : -1));
      etat.tirage.forEach(t => t.personnes = etat.personnes);
      sauver(); afficher();
    }
    else if (b.id === "tirer") tirer();
    else if (b.id === "imprimer") window.print();
    else if (b.id === "copier") {
      navigator.clipboard.writeText(texteCourses()).then(() => { b.textContent = "Copié ✓"; setTimeout(() => b.textContent = "Copier", 1500); });
    }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.cle) { etat.coches[e.target.dataset.cle] = e.target.checked; sauver(); afficher(); }
  });

  afficher();
})();
