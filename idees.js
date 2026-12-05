// Page « liste d'idées » pour MatCool Panel (idees.html et en/ideas.html).
// Les idées restent dans le navigateur (localStorage) tant qu'elles ne sont pas envoyées.
// L'envoi passe par Web3Forms, qui transmet un mail à la boîte du studio. Rien n'est envoyé en arrière-plan.
(function () {
  'use strict';

  // Clé d'accès Web3Forms (faite pour figurer dans une page publique : elle permet seulement d'envoyer un mail au studio).
  // Formulaire « MatCool Panel - Idées ». Format du mail : D:\MATCOOL_PANEL\work\beta\Format mail idees recues.md
  // Si la clé est vidée, l'envoi affiche un message d'erreur et la liste reste gardée.
  var CLE_WEB3FORMS = '2c8fd387-f1db-43b1-8105-381b9c471e39';
  var ADRESSE_ENVOI = 'https://api.web3forms.com/submit';
  var MAX = 50;
  var CLE_BROUILLON = 'mcp-idees';

  var TEXTES = {
    fr: {
      types: { 'Idée': '💡 Idée', 'Il me manque': '🧩 Il me manque', 'Remarque': '💬 Remarque' },
      compte: function (n) { return n + (n > 1 ? ' idées' : ' idée'); },
      vide: 'Rien pour l\'instant : à toi de jouer !',
      saisie: '+ Nouvelle idée (Entrée)',
      plein: 'Maximum de 50 atteint : envoie, puis recommence si besoin',
      supprimer: 'Supprimer',
      aideVide: 'Ajoute au moins une idée.',
      aideListe: 'Tes idées restent sur cette page tant que tu ne les envoies pas.',
      envoi: 'Envoi en cours…',
      okTitre: 'Merci ! 🙏',
      okTexte: 'Tes idées sont bien parties. Je les lirai toutes.',
      okRecontact: 'Si tu as laissé ton adresse et coché la case, je reviendrai vers toi pour la bêta.',
      errTitre: 'L\'envoi n\'a pas marché',
      errTexte: 'Pas de panique : ta liste est gardée dans ce navigateur. Réessaie dans un moment, ou écris à contact@matcoolgames.fr.',
      errInactif: 'L\'envoi n\'est pas encore activé sur cette page. Ta liste est gardée dans ce navigateur : reviens un peu plus tard.',
      apercu: 'Aperçu de MatCool Panel en grand',
      fermer: 'Fermer (Échap)',
      glisser: 'Fais glisser pour voir toute l\'image, ou tourne ton téléphone.'
    },
    en: {
      types: { 'Idée': '💡 Idea', 'Il me manque': '🧩 I\'m missing', 'Remarque': '💬 Comment' },
      compte: function (n) { return n + (n > 1 ? ' ideas' : ' idea'); },
      vide: 'Nothing yet: your turn!',
      saisie: '+ New idea (Enter)',
      plein: 'Limit of 50 reached: send them, then start again if needed',
      supprimer: 'Delete',
      aideVide: 'Add at least one idea.',
      aideListe: 'Your ideas stay on this page until you send them.',
      envoi: 'Sending…',
      okTitre: 'Thank you! 🙏',
      okTexte: 'Your ideas have been sent. I will read every one of them.',
      okRecontact: 'If you left your email address and ticked the box, I will get back to you about the beta.',
      errTitre: 'Sending failed',
      errTexte: 'Don\'t worry: your list is kept in this browser. Try again in a moment, or write to contact@matcoolgames.fr.',
      errInactif: 'Sending is not switched on for this page yet. Your list is kept in this browser: please come back a little later.',
      apercu: 'MatCool Panel preview, full size',
      fermer: 'Close (Esc)',
      glisser: 'Swipe to see the whole image, or turn your phone sideways.'
    }
  };

  var langue = document.documentElement.lang === 'en' ? 'en' : 'fr';
  var T = TEXTES[langue];
  var $ = function (id) { return document.getElementById(id); };
  var liste = $('liste'), saisie = $('saisie'), ajouter = $('ajouter'), compte = $('compte');
  var envoyer = $('envoyer'), aide = $('aide'), resultat = $('resultat');
  var pseudo = $('pseudo'), mail = $('mail'), recontact = $('recontact'), piege = $('site_web');

  var type = 'Idée';
  var idees = [];
  try { idees = JSON.parse(localStorage.getItem(CLE_BROUILLON) || '[]'); } catch (e) { idees = []; }
  if (!Array.isArray(idees)) idees = [];
  idees = idees.filter(function (it) { return it && typeof it.t === 'string' && T.types[it.k]; }).slice(0, MAX);

  // Lien personnalisé envoyé par mail : ?de=pseudo pré-remplit le pseudo et indique la source dans le mail reçu.
  // Le script en tête de page l'a déjà retiré de l'adresse (pour la mesure d'audience) et gardé pour l'onglet.
  var source = new URLSearchParams(location.search).get('de') || '';
  if (!source) { try { source = sessionStorage.getItem('mcp-de') || ''; } catch (e) { source = ''; } }
  source = source.trim().slice(0, 60);
  if (source) pseudo.value = source;

  // Le lien vers l'autre langue garde le ?de= du lien personnalisé.
  if (source) {
    document.querySelectorAll('a[data-autre-langue]').forEach(function (a) { a.href = a.getAttribute('href') + '?de=' + encodeURIComponent(source); });
  }

  function sauver() {
    try { localStorage.setItem(CLE_BROUILLON, JSON.stringify(idees)); } catch (e) { /* stockage indisponible : la liste vit seulement dans la page */ }
  }

  function dessiner() {
    liste.textContent = '';
    if (!idees.length) {
      var vide = document.createElement('li');
      vide.className = 'vide';
      vide.textContent = T.vide;
      liste.appendChild(vide);
    }
    idees.forEach(function (it, i) {
      var li = document.createElement('li');
      var eti = document.createElement('span'); eti.className = 'eti'; eti.textContent = T.types[it.k].replace(/^\S+\s/, '');
      var t = document.createElement('span'); t.className = 't'; t.textContent = it.t;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = '🗑'; b.title = T.supprimer; b.setAttribute('aria-label', T.supprimer + ' : ' + it.t); b.dataset.i = i;
      li.appendChild(eti); li.appendChild(t); li.appendChild(b);
      liste.appendChild(li);
    });
    compte.textContent = T.compte(idees.length);
    var plein = idees.length >= MAX;
    saisie.disabled = plein; ajouter.disabled = plein;
    saisie.placeholder = plein ? T.plein : T.saisie;
    envoyer.disabled = !idees.length;
    aide.textContent = idees.length ? T.aideListe : T.aideVide;
    sauver();
  }

  function ajouterIdee() {
    var t = saisie.value.trim().slice(0, 300);
    if (!t || idees.length >= MAX) return;
    idees.push({ k: type, t: t });
    saisie.value = '';
    dessiner();
    if (!saisie.disabled) saisie.focus();
  }

  document.querySelectorAll('.type').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.type').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      type = b.dataset.k;
      saisie.focus();
    });
  });

  liste.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (!b) return;
    idees.splice(+b.dataset.i, 1);
    dessiner();
    saisie.focus();
  });

  saisie.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); ajouterIdee(); }
  });
  ajouter.addEventListener('click', ajouterIdee);

  document.querySelectorAll('.puces').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var p = e.target.closest('.puce');
      if (!p) return;
      var actif = p.getAttribute('aria-pressed') === 'true';
      if (!g.dataset.multi) g.querySelectorAll('.puce').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      // Choix multiples : « Je ne streame pas » ou « Rien » (data-seul) exclut les autres réponses, et inversement.
      else if (!actif) g.querySelectorAll('.puce').forEach(function (c) { if (c !== p && (p.dataset.seul || c.dataset.seul)) c.setAttribute('aria-pressed', 'false'); });
      p.setAttribute('aria-pressed', actif ? 'false' : 'true');
    });
  });

  // Les réponses sont écrites en français dans le mail (valeurs data-v), quelle que soit la langue de la page.
  function choix(g) {
    var v = Array.prototype.map.call(document.querySelectorAll('[data-g="' + g + '"] .puce[aria-pressed="true"]'), function (c) { return c.dataset.v; });
    return v.join(', ') || '—';
  }

  function afficher(ok, lignes) {
    resultat.className = 'carte resultat ' + (ok ? 'resultat--ok' : 'resultat--erreur');
    resultat.textContent = '';
    var h = document.createElement('h2'); h.textContent = ok ? T.okTitre : T.errTitre; resultat.appendChild(h);
    lignes.forEach(function (l) { var p = document.createElement('p'); p.textContent = l; resultat.appendChild(p); });
    resultat.hidden = false;
    resultat.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  envoyer.addEventListener('click', function () {
    if (!idees.length) return;
    // Champ piège rempli = robot : on fait semblant que tout va bien, sans rien envoyer.
    if (piege.value) { idees = []; dessiner(); afficher(true, [T.okTexte]); return; }
    if (!CLE_WEB3FORMS) { afficher(false, [T.errInactif]); return; }

    var nom = pseudo.value.trim().slice(0, 60);
    var adresse = mail.value.trim().slice(0, 120);
    // Libellés et types toujours en français, quelle que soit la langue de la page (seul le texte saisi change).
    var origine = source ? 'lien envoyé à ' + source : 'page publique du site';
    var corps = 'Nouvelles idées pour MatCool Panel\n\n'
      + 'Langue : ' + langue + '\n'
      + 'Source : ' + origine + '\n'
      + 'Pseudo : ' + (nom || '—') + '\n'
      + 'Mail : ' + (adresse || '—') + '\n'
      + 'Recontact accepté : ' + (recontact.checked ? 'oui' : 'non') + '\n'
      + 'Usage du PC : ' + choix('usage') + '\n'
      + 'Plateforme : ' + choix('plateforme') + '\n'
      + 'Outils : ' + choix('outil') + '\n'
      + 'Deuxième écran : ' + choix('ecran') + '\n\n'
      + idees.map(function (it, i) { return (i + 1) + '. [' + it.k + '] ' + it.t; }).join('\n');

    var donnees = {
      access_key: CLE_WEB3FORMS,
      subject: '[MatCool Panel] Idées - ' + (nom || 'anonyme') + ' - ' + origine,
      from_name: 'Page idées MatCool Panel',
      // Champ piège de Web3Forms : vide pour un humain (Web3Forms rejette l'envoi s'il est rempli).
      botcheck: piege.value,
      message: corps
    };
    if (adresse) donnees.email = adresse;

    envoyer.disabled = true;
    aide.textContent = T.envoi;
    fetch(ADRESSE_ENVOI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(donnees)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j.success) throw new Error(res.j.message || 'échec');
        idees = [];
        dessiner();
        afficher(true, recontact.checked && adresse ? [T.okTexte, T.okRecontact] : [T.okTexte]);
      })
      .catch(function () {
        envoyer.disabled = !idees.length;
        aide.textContent = idees.length ? T.aideListe : T.aideVide;
        afficher(false, [T.errTexte]);
      });
  });

  // Aperçu du Panel : un clic l'ouvre en grand dans la page ; la croix, Échap ou un clic à côté le referme.
  // Sans JavaScript (ou sans <dialog>), le lien ouvre simplement l'image.
  var lien = document.querySelector('.apercu__lien');
  if (lien && typeof HTMLDialogElement === 'function') {
    var boite = document.createElement('dialog');
    boite.className = 'visionneuse';
    boite.setAttribute('aria-label', T.apercu);
    var croix = document.createElement('button');
    croix.type = 'button'; croix.className = 'visionneuse__fermer'; croix.textContent = '×';
    croix.title = T.fermer; croix.setAttribute('aria-label', T.fermer);
    var cadre = document.createElement('div'); cadre.className = 'visionneuse__cadre';
    var grande = document.createElement('img');
    grande.alt = lien.querySelector('img').alt; grande.width = 1920; grande.height = 830; grande.decoding = 'async';
    var conseil = document.createElement('p'); conseil.className = 'visionneuse__conseil'; conseil.textContent = T.glisser;
    cadre.appendChild(grande);
    boite.appendChild(croix); boite.appendChild(conseil); boite.appendChild(cadre);
    document.body.appendChild(boite);

    lien.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // nouvel onglet demandé : on laisse faire
      e.preventDefault();
      if (!grande.src) grande.src = lien.href;
      document.documentElement.classList.add('visionneuse-ouverte');
      boite.showModal();
      cadre.scrollLeft = 0;
      croix.focus();
    });
    croix.addEventListener('click', function () { boite.close(); });
    boite.addEventListener('click', function (e) { if (e.target === boite || e.target === cadre) boite.close(); });
    boite.addEventListener('close', function () { document.documentElement.classList.remove('visionneuse-ouverte'); lien.focus(); });
  }

  dessiner();
})();
