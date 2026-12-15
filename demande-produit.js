// Page « Demander un produit domotique » (demande-produit.html et en/product-request.html).
// MatCool Panel l'ouvre déjà remplie : #brand=…&model=…&lang=fr|en&version=…
// L'utilisateur vérifie, puis clique sur « Envoyer » : l'envoi passe par Web3Forms, qui transmet un mail au studio.
// Rien n'est envoyé sans ce clic, et rien n'est gardé sur l'appareil.
(function () {
  'use strict';

  // Clé d'accès Web3Forms du formulaire « MatCool Panel - Demandes produits » (faite pour figurer dans une page publique :
  // elle permet seulement d'envoyer un mail au studio). Tant qu'elle est vide, l'envoi affiche « pas encore activé ».
  var CLE_WEB3FORMS = 'f65ad651-0f61-4fd6-9d4f-2dcb16bf6878';
  var ADRESSE_ENVOI = 'https://api.web3forms.com/submit';

  var langue = document.documentElement.lang === 'en' ? 'en' : 'fr';
  var TEXTES = {
    fr: {
      aideVide: 'Indique la marque et le modèle.',
      aidePret: 'Vérifie la marque et le modèle, puis clique sur « Envoyer ».',
      envoi: 'Envoi…',
      infos: function (v) { return 'Demande venue de MatCool Panel' + (v ? ', version ' + v : '') + '.'; },
      okTitre: 'Merci ! 🙏',
      okTexte: 'Le studio regardera si ce produit peut être ajouté dans une prochaine version.',
      okFin: 'Tu peux fermer cette page.',
      errTitre: 'L\'envoi n\'a pas marché',
      errTexte: 'Vérifie ta connexion, puis clique à nouveau sur « Envoyer ». Si ça ne marche toujours pas, écris à contact@matcoolgames.fr.',
      errInactif: 'L\'envoi n\'est pas encore activé sur cette page. Reviens un peu plus tard, ou écris à contact@matcoolgames.fr.'
    },
    en: {
      aideVide: 'Enter the brand and the model.',
      aidePret: 'Check the brand and the model, then click “Send”.',
      envoi: 'Sending…',
      infos: function (v) { return 'Request from MatCool Panel' + (v ? ', version ' + v : '') + '.'; },
      okTitre: 'Thank you! 🙏',
      okTexte: 'The studio will look into adding this product in a future version.',
      okFin: 'You can close this page.',
      errTitre: 'Sending failed',
      errTexte: 'Check your connection, then click “Send” again. If it still doesn\'t work, write to contact@matcoolgames.fr.',
      errInactif: 'Sending is not switched on for this page yet. Please come back a little later, or write to contact@matcoolgames.fr.'
    }
  };
  var T = TEXTES[langue];

  var $ = function (id) { return document.getElementById(id); };
  var marque = $('marque'), modele = $('modele'), piege = $('site_web');
  var envoyer = $('envoyer'), aide = $('aide'), resultat = $('resultat'), infos = $('infos');

  // Paramètres posés par le Panel. Valeurs nettoyées et limitées ; jamais interprétées comme du HTML.
  // Elles sont après « # », que le navigateur ne transmet pas au serveur (« ? » : Panel 0.1.2 et avant, toujours accepté).
  var contenu = location.hash.slice(1) || location.search.slice(1);
  var params = new URLSearchParams(contenu);
  var propre = function (v, max) { return (v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); };
  marque.value = propre(params.get('brand'), 40);
  modele.value = propre(params.get('model'), 60);
  var version = propre(params.get('version'), 20);
  if (!/^[0-9A-Za-z.+\-]*$/.test(version)) version = '';
  var langueApp = params.get('lang') === 'en' ? 'en' : params.get('lang') === 'fr' ? 'fr' : '';
  var depuisPanel = params.has('brand') || params.has('model') || params.has('version');
  if (depuisPanel) { infos.textContent = T.infos(version); infos.hidden = false; }

  // Le lien vers l'autre langue garde la marque, le modèle et la version.
  if (contenu) {
    document.querySelectorAll('[data-autre-langue]').forEach(function (a) { a.href = a.getAttribute('href').split(/[?#]/)[0] + '#' + contenu; });
  }

  var envoye = false;
  function majBouton() {
    var pret = !!(marque.value.trim() && modele.value.trim());
    envoyer.disabled = !pret || envoye;
    if (!envoye) aide.textContent = pret ? T.aidePret : T.aideVide;
  }
  [marque, modele].forEach(function (c) {
    c.addEventListener('input', function () { envoye = false; majBouton(); });
  });
  majBouton();

  function afficher(ok, lignes) {
    resultat.className = 'carte resultat ' + (ok ? 'resultat--ok' : 'resultat--erreur');
    resultat.textContent = '';
    var h = document.createElement('h2'); h.textContent = ok ? T.okTitre : T.errTitre; resultat.appendChild(h);
    lignes.forEach(function (l) { var p = document.createElement('p'); p.textContent = l; resultat.appendChild(p); });
    resultat.hidden = false;
    resultat.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function termine() {
    envoye = true;
    envoyer.disabled = true;
    aide.textContent = '';
    afficher(true, [T.okTexte, T.okFin]);
  }

  envoyer.addEventListener('click', function () {
    var m = propre(marque.value, 40), p = propre(modele.value, 60);
    if (!m || !p || envoye) return;
    // Champ piège rempli = robot : on fait semblant que tout va bien, sans rien envoyer.
    if (piege.value) { termine(); return; }
    if (!CLE_WEB3FORMS) { afficher(false, [T.errInactif]); return; }

    // Libellés toujours en français (le mail est lu par le studio).
    var corps = 'Demande de produit domotique pour MatCool Panel\n\n'
      + 'Marque : ' + m + '\n'
      + 'Modèle : ' + p + '\n'
      + 'Langue : ' + (langueApp || langue) + '\n'
      + 'Version du Panel : ' + (version || '—') + '\n'
      + 'Origine : ' + (depuisPanel ? 'MatCool Panel' : 'page ouverte sans le Panel') + '\n'
      + 'Date : ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' (UTC)';

    envoyer.disabled = true;
    aide.textContent = T.envoi;
    fetch(ADRESSE_ENVOI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: CLE_WEB3FORMS,
        subject: '[MatCool Panel] Demande de produit - ' + m + ' ' + p,
        from_name: 'Demande de produit MatCool Panel',
        // Champ piège de Web3Forms : vide pour un humain (Web3Forms rejette l'envoi s'il est rempli).
        botcheck: piege.value,
        message: corps
      })
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j.success) throw new Error(res.j.message || 'échec');
        termine();
      })
      .catch(function () {
        majBouton();
        afficher(false, [T.errTexte]);
      });
  });
})();
