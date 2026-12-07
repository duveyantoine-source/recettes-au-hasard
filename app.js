(function () {
  "use strict";
  const RECETTES = window.RECETTES || [];
  const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const ORDRE_RAYONS = ["Fruits et légumes", "Boucherie / Poisson", "Crèmerie / Fromages", "Frais (traiteur)", "Boulangerie", "Épicerie", "Surgelés", "Autre", "Placard"];
  const GROUPES = ["rapidite", "viandes", "feculents", "saisons", "legumes"];
  const ORDRE_SAISONS = ["Printemps", "Été", "Automne", "Hiver"];
  const CLE = "recettes-au-hasard-v2";
  const parId = new Map(RECETTES.map(r => [r.id, r]));

  // ---- État (sauvegardé dans le navigateur) ----
  let etat = { nombre: 3, personnes: 3, tirage: [], coches: {}, filtres: { rapidite: [], viandes: [], feculents: [], saisons: [], legumes: [] }, recherche: "", placard: true, etapes: {}, faites: {}, varier: { actif: true, soupe: 1, feculent: 2, legume: 2, viande: 0, rapides: 0 } };
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s) etat = Object.assign(etat, s, { filtres: Object.assign(etat.filtres, s.filtres || {}) }); } catch (e) {}
  etat.varier = Object.assign({ actif: true, soupe: 1, feculent: 2, legume: 2, viande: 0, rapides: 0 }, etat.varier || {});
  etat.filtres.rapidite = etat.filtres.rapidite || [];
  etat.etapes = etat.etapes || {}; etat.faites = etat.faites || {};
  etat.tirage = etat.tirage.filter(t => parId.has(t.id));
  const sauver = () => localStorage.setItem(CLE, JSON.stringify(etat));

  // ---- Lien de partage : #tirage=AAAA-MM-JJ&r=id.personnes,id.personnes ----
  const aujourdhui = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function lienPartage() {
    const r = etat.tirage.map(t => t.id + "." + t.personnes).join(",");
    return location.href.split("#")[0] + "#tirage=" + (etat.dateTirage || aujourdhui()) + "&r=" + r;
  }
  function dateLisible(iso) {
    const [a, m, j] = (iso || "").split("-").map(Number);
    if (!a) return "";
    return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  (function importerLien() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.get("r")) return;
    const tirage = h.get("r").split(",").map(x => { const [id, p] = x.split(".").map(Number); return { id, personnes: Math.max(1, p || etat.personnes) }; })
      .filter(t => parId.has(t.id)).slice(0, 7);
    if (tirage.length) {
      const meme = JSON.stringify(tirage) === JSON.stringify(etat.tirage);
      etat.tirage = tirage;
      etat.dateTirage = /^\d{4}-\d{2}-\d{2}$/.test(h.get("tirage") || "") ? h.get("tirage") : null;
      if (!meme) etat.coches = {};
      etat.recu = true;
      sauver();
    }
    history.replaceState(null, "", location.pathname + location.search);
  })();

  // ---- Filtres ----
  const sansAccent = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function correspond(r, sauf) {
    for (const g of GROUPES) {
      if (g === sauf) continue;
      const choix = etat.filtres[g];
      if (!choix.length) continue;
      const valeurs = r[g] || [];
      if (g === "saisons" && valeurs.includes("Toute l'année")) continue;
      if (!choix.some(c => valeurs.includes(c))) return false;
    }
    if (etat.recherche && sauf !== "recherche") {
      const q = sansAccent(etat.recherche);
      const texte = sansAccent(r.nom + " " + r.ingredients.map(i => i.nom).join(" "));
      if (!q.split(/\s+/).every(m => texte.includes(m))) return false;
    }
    return true;
  }
  const filtrees = () => RECETTES.filter(r => correspond(r));
  function valeursGroupe(g) {
    const compte = new Map();
    RECETTES.forEach(r => (r[g] || []).forEach(v => compte.set(v, (compte.get(v) || 0) + 1)));
    let vals = [...compte.keys()].filter(v => v !== "Toute l'année");
    if (g === "saisons") vals = ORDRE_SAISONS.filter(s => vals.includes(s));
    else if (g === "legumes") vals.sort((a, b) => compte.get(b) - compte.get(a));
    else vals.sort((a, b) => compte.get(b) - compte.get(a));
    return vals;
  }

  // ---- Unités ----
  const CONV = { g: ["g", 1], kg: ["g", 1000], ml: ["ml", 1], cl: ["ml", 10], dl: ["ml", 100], l: ["ml", 1000] };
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
    if (qte < 3) return Math.ceil(qte * 4 - 0.01) / 4;   // quarts possibles
    return Math.ceil(qte - 0.01);
  }
  const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
  function nombre(n) {
    const entier = Math.floor(n), reste = Math.round((n - entier) * 100) / 100;
    if (FRACTIONS[reste]) return (entier ? entier : "") + FRACTIONS[reste];
    return (Math.round(n * 100) / 100).toLocaleString("fr-FR");
  }
  const PLURIEL = ["sachet", "paquet", "pot", "boîte", "botte", "barquette", "tranche", "filet", "pincée"];
  function formater(qte, unite) {
    if (unite === "g" && qte >= 1000) return nombre(qte / 1000) + " kg";
    if (unite === "ml" && qte >= 1000) return nombre(qte / 1000) + " l";
    if (unite === "ml" && qte >= 100) return nombre(qte / 10) + " cl";
    if (!unite) return nombre(qte);
    return nombre(qte) + " " + unite + (PLURIEL.includes(unite) && qte > 1 ? "s" : "");
  }

  // ---- Tirage au hasard sans doublon ----
  function melanger(tab) {
    const a = tab.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // ---- Variété : limites par soupe, féculent, légume, viande ----
  const COURANTS = ["Tomate", "Carotte"];           // trop fréquents pour être limités
  const estSoupe = r => /velout|soupe|leblebi/i.test(r.nom);
  function categories(r) {
    const c = [];
    if (estSoupe(r)) c.push(["soupe", "Soupe"]);
    r.feculents.forEach(f => c.push(["feculent", f]));
    r.legumes.filter(l => !COURANTS.includes(l)).forEach(l => c.push(["legume", l]));
    r.viandes.forEach(v => c.push(["viande", v]));
    return c;
  }
  function compatible(r, choisies) {
    const v = etat.varier;
    if (!v.actif) return true;
    return categories(r).every(([type, val]) => {
      const max = v[type];
      if (!max) return true;
      return choisies.filter(o => categories(o).some(([t2, v2]) => t2 === type && v2 === val)).length < max;
    });
  }
  function tirer() {
    const choisies = [];
    const pool = melanger(filtrees());
    const rapide = r => r.tempsMax <= 35;
    const nbRapides = etat.varier.actif ? Math.min(etat.varier.rapides, etat.nombre) : 0;
    for (const r of pool) if (choisies.length < nbRapides && rapide(r) && compatible(r, choisies)) choisies.push(r);
    for (const r of pool) if (choisies.length < etat.nombre && !choisies.includes(r) && compatible(r, choisies)
      && (choisies.filter(rapide).length >= nbRapides || rapide(r))) choisies.push(r);
    for (const r of pool) if (choisies.length < etat.nombre && !choisies.includes(r) && compatible(r, choisies)) choisies.push(r);
    etat.relache = choisies.length < Math.min(etat.nombre, pool.length);
    for (const r of pool) if (choisies.length < etat.nombre && !choisies.includes(r)) choisies.push(r);
    etat.tirage = choisies.map(r => ({ id: r.id, personnes: etat.personnes }));
    etat.coches = {}; etat.dateTirage = aujourdhui(); etat.recu = false;
    sauver(); afficher();
  }
  function changer(pos) {
    const pris = new Set(etat.tirage.map(t => t.id));
    const autres = etat.tirage.filter((_, i) => i !== pos).map(t => parId.get(t.id));
    let libres = filtrees().filter(r => !pris.has(r.id));
    let varies = libres.filter(r => compatible(r, autres));
    const ancienne = parId.get(etat.tirage[pos].id);
    if (etat.varier.actif && ancienne.tempsMax <= 35 && autres.filter(r => r.tempsMax <= 35).length < etat.varier.rapides) {
      const rapides = varies.filter(r => r.tempsMax <= 35); if (rapides.length) varies = rapides;
    }
    if (varies.length) libres = varies;
    if (!libres.length) libres = RECETTES.filter(r => !pris.has(r.id));
    if (!libres.length) return;
    etat.tirage[pos].id = libres[Math.floor(Math.random() * libres.length)].id;
    sauver(); afficher();
  }
  function ajouterHasard() {
    if (etat.tirage.length >= 7) return;
    const choisies = etat.tirage.map(t => parId.get(t.id));
    const pris = new Set(choisies.map(r => r.id));
    let libres = filtrees().filter(r => !pris.has(r.id));
    const varies = libres.filter(r => compatible(r, choisies));
    if (varies.length) libres = varies;
    if (!libres.length) return;
    const r = libres[Math.floor(Math.random() * libres.length)];
    etat.tirage.push({ id: r.id, personnes: etat.personnes });
    etat.nombre = Math.max(etat.nombre, etat.tirage.length);
    sauver(); afficher();
  }
  function ajouter(id) {
    if (etat.tirage.some(t => t.id === id) || etat.tirage.length >= 7) return;
    etat.tirage.push({ id, personnes: etat.personnes });
    sauver(); afficher();
  }

  // ---- Liste de courses fusionnée ----
  function listeCourses() {
    const total = new Map();
    for (const t of etat.tirage) {
      const r = parId.get(t.id);
      const facteur = t.personnes / (r.portions || 1);
      for (const ing of r.ingredients) {
        if (ing.placard && !etat.placard) continue;
        const { qte, unite } = normaliser(ing.quantite * facteur, ing.unite);
        const cle = ing.nom.trim().toLowerCase() + "|" + unite;
        const ligne = total.get(cle) || { nom: ing.nom.trim(), unite, qte: 0, rayon: ing.placard ? "Placard" : (ing.rayon || "Autre"), recettes: [] };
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
      return (ia < 0 ? 98 : ia) - (ib < 0 ? 98 : ib);
    });
    return rayons.map(r => ({ rayon: r, lignes: parRayon[r].sort((a, b) => a.nom.localeCompare(b.nom, "fr")) }));
  }

  // ---- Affichage ----
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const tags = r => `<div class="tags"><span class="tag temps">⏱ ${esc(r.temps)}</span>${[...r.viandes, ...r.feculents, ...r.saisons].map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;

  function badge(r) {
    const fait = etat.faites[r.id];
    const coches = (etat.etapes[r.id] || []).filter(Boolean).length;
    if (fait) return `<span class="badge fait">✓ Réalisée le ${new Date(fait).toLocaleDateString("fr-FR")}</span>`;
    if (coches) return `<span class="badge encours">En cours : ${coches}/${r.etapes.length} étapes</span>`;
    return "";
  }

  // ---- Fiche recette (étapes à cocher) ----
  let fiche = null;   // { id, pos (index dans le tirage ou null), personnes }
  function ouvrirFiche(id, pos) {
    const t = pos != null ? etat.tirage[pos] : null;
    fiche = { id, pos: t ? pos : null, personnes: t ? t.personnes : etat.personnes };
    afficherFiche();
    const d = $("fiche"); if (!d.open) d.showModal();
  }
  function afficherFiche() {
    if (!fiche) return;
    const r = parId.get(fiche.id), f = fiche.personnes / (r.portions || 1);
    $("fiche-titre").textContent = r.nom;
    $("fiche-tags").innerHTML = tags(r) + badge(r);
    $("fiche-pers").textContent = fiche.personnes + " pers.";
    $("fiche-ingredients").innerHTML = r.ingredients.map(i => {
      const { qte, unite } = normaliser(i.quantite * f, i.unite);
      return `<li class="${i.placard ? "placard" : ""}"><span>${esc(i.nom)}</span><span class="qte">${formater(arrondir(qte, unite), unite)}</span></li>`;
    }).join("");
    const coches = etat.etapes[r.id] || [];
    $("fiche-etapes").innerHTML = r.etapes.map((e, k) => `<li class="${coches[k] ? "coche" : ""}">
      <label><input type="checkbox" data-etape="${k}" ${coches[k] ? "checked" : ""}>
      <div>${e.map(p => `<p>${esc(p)}</p>`).join("")}</div></label></li>`).join("");
    const n = coches.filter(Boolean).length;
    $("fiche-progres").textContent = "(" + n + "/" + r.etapes.length + ")";
    $("fiche-faite").textContent = etat.faites[r.id] ? "↺ Marquer comme non réalisée" : "✓ Recette réalisée";
  }

  function afficherFiltres() {
    document.querySelectorAll(".puces").forEach(div => {
      const g = div.dataset.filtre;
      div.innerHTML = valeursGroupe(g).map(v => {
        const n = RECETTES.filter(r => correspond(r, g) && ((r[g] || []).includes(v) || (g === "saisons" && r.saisons.includes("Toute l'année")))).length;
        const actif = etat.filtres[g].includes(v);
        return `<button type="button" class="puce ${actif ? "actif" : ""}" data-groupe="${g}" data-valeur="${esc(v)}" ${!n && !actif ? "disabled" : ""}>${esc(v)}<span class="nb">${n}</span></button>`;
      }).join("");
    });
    const n = filtrees().length;
    $("info-base").textContent = n === RECETTES.length
      ? RECETTES.length + " recettes dans la base."
      : n + " recette" + (n > 1 ? "s" : "") + " sur " + RECETTES.length + " correspondent aux filtres.";
    if ($("recherche").value !== etat.recherche) $("recherche").value = etat.recherche;
  }

  function afficher() {
    afficherFiltres();
    $("choix-nombre").innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n =>
      `<button type="button" data-n="${n}" class="${n === etat.nombre ? "actif" : ""}">${n}</button>`).join("");
    $("pers-valeur").textContent = etat.personnes;
    $("varier-actif").checked = etat.varier.actif;
    document.querySelectorAll("[data-limite]").forEach(sel => { sel.value = String(etat.varier[sel.dataset.limite]); sel.disabled = !etat.varier.actif; });
    $("varier-detail").hidden = !etat.varier.actif;
    const pool = filtrees().length;
    $("tirer").disabled = !pool;

    const pris0 = new Set(etat.tirage.map(t => t.id));
    const resteDispo = filtrees().some(r => !pris0.has(r.id));
    const boutonPlus = etat.tirage.length && etat.tirage.length < 7
      ? `<button type="button" id="plus-une" class="carte plus-une" ${resteDispo ? "" : "disabled"}><span>＋1 recette</span><small>au hasard</small></button>` : "";
    $("barre-tirage").hidden = !etat.tirage.length;
    $("date-tirage").textContent = etat.dateTirage
      ? (etat.recu ? "Tirage partagé du " : "Tirage du ") + dateLisible(etat.dateTirage)
      : "Tirage en cours";
    $("zone-recettes").innerHTML = etat.tirage.map((t, pos) => {
      const r = parId.get(t.id);
      return `<article class="carte">
        <span class="jour">${JOURS[pos] || "Repas " + (pos + 1)}</span>
        <h3><button type="button" class="ouvrir" data-ouvrir="${r.id}" data-pos="${pos}">${esc(r.nom)}</button></h3>
        ${badge(r)}
        ${tags(r)}
        <ul>${r.ingredients.filter(i => !i.placard).map(i => `<li>${esc(i.nom)}</li>`).join("")}</ul>
        <div class="bas">
          <div class="stepper">
            <button type="button" data-moins="${pos}" aria-label="Moins">−</button>
            <span>${t.personnes} pers.</span>
            <button type="button" data-plus="${pos}" aria-label="Plus">+</button>
          </div>
          <button type="button" data-changer="${pos}" title="Tirer une autre recette">🔄</button>
          <button type="button" data-retirer="${pos}" title="Retirer">✕</button>
        </div>
      </article>`;
    }).join("") + boutonPlus + (etat.tirage.length && etat.tirage.length < etat.nombre && pool < etat.nombre
      ? `<p class="vide">Seulement ${pool} recette(s) correspondent aux filtres.</p>` : "")
      + (etat.relache && etat.tirage.length ? `<p class="vide">Pas assez de recettes variées avec ces filtres : certaines limites n'ont pas pu être respectées.</p>` : "");

    const liste = filtrees();
    $("titre-parcourir").textContent = "Parcourir les recettes (" + liste.length + ")";
    const pris = new Set(etat.tirage.map(t => t.id));
    $("liste-parcourir").innerHTML = liste.length ? liste.map(r => `<div class="ligne-recette">
        <div class="infos"><button type="button" class="ouvrir" data-ouvrir="${r.id}"><strong>${esc(r.nom)}</strong></button>${badge(r)}${tags(r)}</div>
        <button type="button" data-ajouter="${r.id}" ${pris.has(r.id) || etat.tirage.length >= 7 ? "disabled" : ""}>${pris.has(r.id) ? "Choisie" : "+ Ajouter"}</button>
      </div>`).join("") : `<p class="vide">Aucune recette ne correspond.</p>`;

    const courses = listeCourses();
    $("zone-courses").hidden = !etat.tirage.length;
    $("voir-placard").checked = etat.placard;
    $("liste-courses").innerHTML = courses.map(g => `<div class="rayon ${g.rayon === "Placard" ? "placard" : ""}"><h4>${g.rayon === "Placard" ? "Placard (à vérifier)" : esc(g.rayon)}</h4>${
      g.lignes.map(l => `<label class="${etat.coches[l.cle] ? "coche" : ""}" title="${esc(l.recettes.join(", "))}">
        <input type="checkbox" data-cle="${esc(l.cle)}" ${etat.coches[l.cle] ? "checked" : ""}>
        <span>${esc(l.nom)}</span><span class="qte">${formater(l.qte, l.unite)}</span></label>`).join("")
    }</div>`).join("");
  }

  function texteCourses() {
    return listeCourses().map(g => (g.rayon === "Placard" ? "PLACARD (À VÉRIFIER)" : g.rayon.toUpperCase()) + "\n" +
      g.lignes.filter(l => !etat.coches[l.cle]).map(l => "- " + l.nom + " : " + formater(l.qte, l.unite)).join("\n")).join("\n\n");
  }

  // Texte pour Google Keep : un article par ligne (Keep transforme chaque ligne en case à cocher).
  function texteKeep() {
    return listeCourses().flatMap(g => g.lignes.filter(l => !etat.coches[l.cle])
      .map(l => l.nom + " : " + formater(l.qte, l.unite) + (g.rayon === "Placard" ? " (placard ?)" : ""))).join("\n");
  }
  function copierTexte(txt) {
    if (navigator.clipboard && window.isSecureContext)
      return navigator.clipboard.writeText(txt).catch(() => copierAncien(txt));
    return copierAncien(txt);
  }
  function copierAncien(txt) {
    const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } finally { t.remove(); }
    return Promise.resolve();
  }
  function confirmer(b, msg, duree = 2500) {
    const avant = b.textContent; b.textContent = msg; setTimeout(() => b.textContent = avant, duree);
  }
  async function envoyerKeep(b) {
    const titre = "Courses (" + etat.tirage.length + " recette" + (etat.tirage.length > 1 ? "s" : "") + ")";
    const texte = texteKeep();
    if (!texte) return confirmer(b, "Liste vide");
    if (navigator.share) {
      try { await navigator.share({ title: titre, text: texte }); return; }
      catch (err) { if (err.name === "AbortError") return; }
    }
    await copierTexte(texte);
    confirmer(b, "Copié ✓ Colle-le dans une note Keep", 3500);
  }

  async function partagerTirage(b) {
    if (!etat.tirage.length) return;
    if (!etat.dateTirage) { etat.dateTirage = aujourdhui(); sauver(); afficher(); }
    const url = lienPartage();
    const titre = "Repas du " + dateLisible(etat.dateTirage);
    const texte = titre + " :\n" + etat.tirage.map(t => "• " + parId.get(t.id).nom + " (" + t.personnes + " pers.)").join("\n");
    if (navigator.share) {
      try { await navigator.share({ title: titre, text: texte, url }); return; }
      catch (err) { if (err.name === "AbortError") return; }
    }
    await copierTexte(url);
    confirmer(b, "Lien copié ✓", 2500);
  }

  // ---- Événements ----
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.groupe) {
      const liste = etat.filtres[b.dataset.groupe], v = b.dataset.valeur, i = liste.indexOf(v);
      if (i >= 0) liste.splice(i, 1); else liste.push(v);
      sauver(); afficher();
    }
    else if (b.dataset.n) { etat.nombre = +b.dataset.n; sauver(); afficher(); }
    else if (b.dataset.changer) changer(+b.dataset.changer);
    else if (b.dataset.retirer) { etat.tirage.splice(+b.dataset.retirer, 1); sauver(); afficher(); }
    else if (b.dataset.ajouter) ajouter(+b.dataset.ajouter);
    else if (b.dataset.plus) { etat.tirage[+b.dataset.plus].personnes++; sauver(); afficher(); }
    else if (b.dataset.moins) { const t = etat.tirage[+b.dataset.moins]; if (t.personnes > 1) t.personnes--; sauver(); afficher(); }
    else if (b.id === "pers-plus" || b.id === "pers-moins") {
      etat.personnes = Math.max(1, etat.personnes + (b.id === "pers-plus" ? 1 : -1));
      etat.tirage.forEach(t => t.personnes = etat.personnes);
      sauver(); afficher();
    }
    else if (b.id === "reset-filtres") { GROUPES.forEach(g => etat.filtres[g] = []); etat.recherche = ""; sauver(); afficher(); }
    else if (b.dataset.ouvrir) ouvrirFiche(+b.dataset.ouvrir, b.dataset.pos != null ? +b.dataset.pos : null);
    else if (b.id === "fiche-fermer") $("fiche").close();
    else if (b.id === "fiche-plus" || b.id === "fiche-moins") {
      fiche.personnes = Math.max(1, fiche.personnes + (b.id === "fiche-plus" ? 1 : -1));
      if (fiche.pos != null && etat.tirage[fiche.pos] && etat.tirage[fiche.pos].id === fiche.id) { etat.tirage[fiche.pos].personnes = fiche.personnes; sauver(); afficher(); }
      afficherFiche();
    }
    else if (b.id === "fiche-reset") { delete etat.etapes[fiche.id]; sauver(); afficher(); afficherFiche(); }
    else if (b.id === "fiche-faite") {
      if (etat.faites[fiche.id]) delete etat.faites[fiche.id];
      else { etat.faites[fiche.id] = Date.now(); delete etat.etapes[fiche.id]; }
      sauver(); afficher(); afficherFiche();
    }
    else if (b.id === "plus-une") ajouterHasard();
    else if (b.id === "tirer") tirer();
    else if (b.id === "imprimer") window.print();
    else if (b.id === "keep") envoyerKeep(b);
    else if (b.id === "partager") partagerTirage(b);
    else if (b.id === "copier") copierTexte(texteCourses()).then(() => confirmer(b, "Copié ✓", 1500));
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.etape != null && fiche) {
      const arr = etat.etapes[fiche.id] = etat.etapes[fiche.id] || [];
      arr[+e.target.dataset.etape] = e.target.checked;
      const r = parId.get(fiche.id);
      if (r.etapes.every((_, k) => arr[k]) && !etat.faites[fiche.id]) { etat.faites[fiche.id] = Date.now(); delete etat.etapes[fiche.id]; }
      sauver(); afficher(); afficherFiche(); return;
    }
    if (e.target.dataset.cle) { etat.coches[e.target.dataset.cle] = e.target.checked; sauver(); afficher(); }
    else if (e.target.id === "varier-actif") { etat.varier.actif = e.target.checked; sauver(); afficher(); }
    else if (e.target.dataset.limite) { etat.varier[e.target.dataset.limite] = +e.target.value; sauver(); afficher(); }
    else if (e.target.id === "voir-placard") { etat.placard = e.target.checked; sauver(); afficher(); }
  });
  $("fiche").addEventListener("click", e => { if (e.target.id === "fiche") $("fiche").close(); });
  $("recherche").addEventListener("input", e => { etat.recherche = e.target.value.trim(); sauver(); afficher(); });

  afficher();
})();
