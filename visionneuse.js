// Visionneuse des captures de MatCool Panel (pages Idées et MatCool Panel, FR et EN). Styles : idees.css.
(function () {
  'use strict';

  var T = document.documentElement.lang === 'en' ? {
    apercu: 'MatCool Panel preview, full size',
    fermer: 'Close (Esc)',
    glisser: 'Swipe to see the whole image, or turn your phone sideways.',
    precedente: 'Previous image (←)',
    suivante: 'Next image (→)'
  } : {
    apercu: 'Aperçu de MatCool Panel en grand',
    fermer: 'Fermer (Échap)',
    glisser: 'Fais glisser pour voir toute l\'image, ou tourne ton téléphone.',
    precedente: 'Image précédente (←)',
    suivante: 'Image suivante (→)'
  };

  // Galerie du Panel : un clic sur une image l'ouvre en grand dans la page ; ‹ › ou les flèches du clavier
  // passent d'une image à l'autre ; la croix, Échap ou un clic à côté referment.
  // Sans JavaScript (ou sans <dialog>), chaque lien ouvre simplement son image.
  var liens = Array.prototype.slice.call(document.querySelectorAll('.apercu__lien, .galerie__lien'));
  if (liens.length && typeof HTMLDialogElement === 'function') {
    var boite = document.createElement('dialog');
    boite.className = 'visionneuse';
    boite.setAttribute('aria-label', T.apercu);
    var bouton = function (classe, texte, titre) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = classe; b.textContent = texte;
      b.title = titre; b.setAttribute('aria-label', titre);
      boite.appendChild(b);
      return b;
    };
    var croix = bouton('visionneuse__fermer', '×', T.fermer);
    var conseil = document.createElement('p'); conseil.className = 'visionneuse__conseil'; conseil.textContent = T.glisser;
    boite.appendChild(conseil);
    var cadre = document.createElement('div'); cadre.className = 'visionneuse__cadre';
    var grande = document.createElement('img'); grande.decoding = 'async';
    cadre.appendChild(grande);
    boite.appendChild(cadre);
    var avant = bouton('visionneuse__fleche visionneuse__fleche--avant', '‹', T.precedente);
    var apres = bouton('visionneuse__fleche visionneuse__fleche--apres', '›', T.suivante);
    var bas = document.createElement('p'); bas.className = 'visionneuse__legende'; bas.setAttribute('aria-live', 'polite');
    boite.appendChild(bas);
    if (liens.length < 2) { avant.hidden = true; apres.hidden = true; }
    document.body.appendChild(boite);

    var courant = 0;
    var montrer = function (i) {
      courant = (i + liens.length) % liens.length;
      var l = liens[courant];
      grande.removeAttribute('src');
      grande.width = +l.dataset.largeur || 1920; grande.height = +l.dataset.hauteur || 830;
      grande.alt = l.querySelector('img').alt;
      grande.src = l.href;
      bas.textContent = (liens.length > 1 ? (courant + 1) + ' / ' + liens.length + ' — ' : '') + (l.dataset.legende || '');
      cadre.scrollLeft = 0; cadre.scrollTop = 0;
    };
    liens.forEach(function (l, i) {
      l.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // nouvel onglet demandé : on laisse faire
        e.preventDefault();
        montrer(i);
        document.documentElement.classList.add('visionneuse-ouverte');
        boite.showModal();
        croix.focus();
      });
    });
    avant.addEventListener('click', function () { montrer(courant - 1); });
    apres.addEventListener('click', function () { montrer(courant + 1); });
    boite.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); montrer(courant - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); montrer(courant + 1); }
    });
    croix.addEventListener('click', function () { boite.close(); });
    boite.addEventListener('click', function (e) { if (e.target === boite || e.target === cadre) boite.close(); });
    boite.addEventListener('close', function () { document.documentElement.classList.remove('visionneuse-ouverte'); liens[courant].focus(); });
  }
})();
