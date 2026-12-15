// Page « Envoyer un retour » de MatCool Panel (retour-panel.html et en/panel-feedback.html).
// MatCool Panel l'ouvre déjà remplie : #type=bug|idee|question&message=…&tech=…&lang=fr|en&version=…
// Après « # », le navigateur ne transmet rien au serveur. Panel 0.1.2 et avant : « ? » au lieu de « # », toujours accepté.
// La personne relit, puis clique sur « Envoyer » : l'envoi passe par Web3Forms, qui transmet un mail au studio.
// Rien n'est envoyé sans ce clic, et rien n'est gardé sur l'appareil. Tout texte est affiché avec textContent.
(function () {
  'use strict';

  // Clé d'accès Web3Forms du formulaire « MatCool Panel - Retours » (faite pour figurer dans une page publique :
  // elle permet seulement d'envoyer un mail au studio). Tant qu'elle est vide, l'envoi affiche « pas encore activé ».
  var CLE_WEB3FORMS = '5f8d689a-ee34-47f9-b019-fc91089fb97a';
  var ADRESSE_ENVOI = 'https://api.web3forms.com/submit';
  var MAX_MESSAGE = 600, MAX_TECH = 300;

  var langue = document.documentElement.lang === 'en' ? 'en' : 'fr';
  var TEXTES = {
    fr: {
      aideType: 'Choisis le type de retour.',
      aideVide: 'Écris ton message.',
      aideLong: 'Ton message dépasse 600 caractères.',
      aideMail: 'Vérifie ton e-mail, ou laisse-le vide.',
      aidePret: 'Relis, puis clique sur « Envoyer ».',
      envoi: 'Envoi…',
      compteur: function (n) { return n + ' / ' + MAX_MESSAGE; },
      infos: function (v, l) { return 'Envoyé depuis MatCool Panel' + (v ? ' ' + v : '') + (l ? ' (' + (l === 'en' ? 'anglais' : 'français') + ')' : '') + '.'; },
      okTitre: 'Merci ! 🙏',
      okTexte: 'Ton retour est bien arrivé au studio.',
      okMail: 'Je te réponds à l\'adresse que tu as indiquée.',
      okFin: 'Tu peux fermer cette page.',
      errTitre: 'L\'envoi n\'a pas marché',
      errTexte: 'Ton message est toujours là. Vérifie ta connexion, puis clique à nouveau sur « Envoyer ». Si ça ne marche toujours pas, écris à contact@matcoolgames.fr.',
      errInactif: 'L\'envoi n\'est pas encore activé sur cette page. Reviens un peu plus tard, ou écris à contact@matcoolgames.fr.'
    },
    en: {
      aideType: 'Choose the type of feedback.',
      aideVide: 'Write your message.',
      aideLong: 'Your message is longer than 600 characters.',
      aideMail: 'Check your email, or leave it empty.',
      aidePret: 'Read it over, then click “Send”.',
      envoi: 'Sending…',
      compteur: function (n) { return n + ' / ' + MAX_MESSAGE; },
      infos: function (v, l) { return 'Sent from MatCool Panel' + (v ? ' ' + v : '') + (l ? ' (' + (l === 'en' ? 'English' : 'French') + ')' : '') + '.'; },
      okTitre: 'Thank you! 🙏',
      okTexte: 'Your feedback reached the studio.',
      okMail: 'I will reply to the address you gave.',
      okFin: 'You can close this page.',
      errTitre: 'Sending failed',
      errTexte: 'Your message is still here. Check your connection, then click “Send” again. If it still doesn\'t work, write to contact@matcoolgames.fr.',
      errInactif: 'Sending is not switched on for this page yet. Please come back a little later, or write to contact@matcoolgames.fr.'
    }
  };
  var T = TEXTES[langue];
  // Libellés du mail, toujours en français (le mail est lu par le studio).
  var TYPES = { bug: 'Bug', idee: 'Idée', question: 'Question' };

  var $ = function (id) { return document.getElementById(id); };
  var boutonsType = Array.prototype.slice.call(document.querySelectorAll('.type[data-type]'));
  var message = $('message'), compteur = $('compteur'), mail = $('mail'), piege = $('site_web');
  var blocTech = $('bloc-tech'), texteTech = $('tech'), garderTech = $('garder-tech');
  var envoyer = $('envoyer'), aide = $('aide'), resultat = $('resultat'), infos = $('infos');

  // Paramètres posés par le Panel : nettoyés et limités, jamais interprétés comme du HTML.
  // Le message et le détail technique gardent leurs retours à la ligne ; les autres caractères de contrôle sont retirés.
  var params = new URLSearchParams(location.hash.slice(1) || location.search);
  var ligne = function (v, max) { return (v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); };
  var lignes = function (v, max) {
    return (v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
      .split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).join('\n')
      .replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
  };

  var type = params.get('type');
  if (!TYPES.hasOwnProperty(type)) type = '';
  message.value = lignes(params.get('message'), MAX_MESSAGE);
  var tech = lignes(params.get('tech'), MAX_TECH).split('\n').filter(Boolean).join('\n');
  var version = ligne(params.get('version'), 20);
  if (!/^[0-9A-Za-z.+\-]*$/.test(version)) version = '';
  var langueApp = params.get('lang') === 'en' ? 'en' : params.get('lang') === 'fr' ? 'fr' : '';
  var depuisPanel = ['type', 'message', 'tech', 'version'].some(function (k) { return params.has(k); });

  if (tech) { texteTech.textContent = tech; blocTech.hidden = false; }
  if (depuisPanel) { infos.textContent = T.infos(version, langueApp); infos.hidden = false; }

  // Le lien vers l'autre langue garde le retour en cours de rédaction.
  function majLiensLangue() {
    var q = new URLSearchParams();
    if (type) q.set('type', type);
    if (message.value.trim()) q.set('message', message.value.slice(0, MAX_MESSAGE));
    if (tech) q.set('tech', tech);
    if (langueApp) q.set('lang', langueApp);
    if (version) q.set('version', version);
    var s = q.toString();
    document.querySelectorAll('[data-autre-langue]').forEach(function (a) { a.href = a.getAttribute('href').split(/[?#]/)[0] + (s ? '#' + s : ''); });
  }

  function choisir(t) {
    type = t;
    boutonsType.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === type)); });
  }
  boutonsType.forEach(function (b) {
    b.addEventListener('click', function () { envoye = false; choisir(b.dataset.type); majBouton(); });
  });
  choisir(type);

  var mailValide = function () { var v = mail.value.trim(); return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };

  var envoye = false;
  function majBouton() {
    var n = message.value.length;
    compteur.textContent = T.compteur(n);
    compteur.classList.toggle('compteur--trop', n > MAX_MESSAGE);
    var probleme = !type ? T.aideType : !message.value.trim() ? T.aideVide : n > MAX_MESSAGE ? T.aideLong : !mailValide() ? T.aideMail : '';
    envoyer.disabled = !!probleme || envoye;
    if (!envoye) aide.textContent = probleme || T.aidePret;
    majLiensLangue();
  }
  [message, mail].forEach(function (c) { c.addEventListener('input', function () { envoye = false; majBouton(); }); });
  majBouton();

  function afficher(ok, textes) {
    resultat.className = 'carte resultat ' + (ok ? 'resultat--ok' : 'resultat--erreur');
    resultat.textContent = '';
    var h = document.createElement('h2'); h.textContent = ok ? T.okTitre : T.errTitre; resultat.appendChild(h);
    textes.forEach(function (l) { var p = document.createElement('p'); p.textContent = l; resultat.appendChild(p); });
    resultat.hidden = false;
    resultat.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function termine(avecMail) {
    envoye = true;
    envoyer.disabled = true;
    aide.textContent = '';
    afficher(true, avecMail ? [T.okTexte, T.okMail, T.okFin] : [T.okTexte, T.okFin]);
  }

  envoyer.addEventListener('click', function () {
    var texte = lignes(message.value, MAX_MESSAGE);
    if (!type || !texte || message.value.length > MAX_MESSAGE || !mailValide() || envoye) return;
    var adresse = mail.value.trim().slice(0, 120);
    // Champ piège rempli = robot : on fait semblant que tout va bien, sans rien envoyer.
    if (piege.value) { termine(false); return; }
    if (!CLE_WEB3FORMS) { afficher(false, [T.errInactif]); return; }

    var avecTech = !!tech && garderTech.checked;
    var corps = 'Retour sur MatCool Panel\n\n'
      + 'Type : ' + TYPES[type] + '\n'
      + 'Version du Panel : ' + (version || '—') + '\n'
      + 'Langue : ' + (langueApp || langue) + '\n'
      + 'Mail pour répondre : ' + (adresse || '—') + '\n'
      + 'Origine : ' + (depuisPanel ? 'MatCool Panel' : 'page ouverte sans le Panel') + '\n'
      + 'Date : ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' (UTC)\n\n'
      + 'Message :\n' + texte + '\n\n'
      + 'Détail technique :\n' + (avecTech ? tech : (tech ? '(retiré par la personne)' : '—'));

    var donnees = {
      access_key: CLE_WEB3FORMS,
      subject: '[MatCool Panel] Retour - ' + TYPES[type] + ' - ' + (version || 'version inconnue'),
      from_name: 'Retour MatCool Panel',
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
        termine(!!adresse);
      })
      .catch(function () {
        majBouton();
        afficher(false, [T.errTexte]);
      });
  });
})();
