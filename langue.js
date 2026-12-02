// Propose l'autre langue du site selon la langue du navigateur.
// Aucune redirection et rien n'est stocké sur l'appareil : le bandeau se ferme pour la page en cours seulement.
(function () {
  var bandeau = document.querySelector('.bandeau-langue');
  if (!bandeau) return;
  var cible = bandeau.getAttribute('data-proposer');
  var liste = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  var langues = Array.prototype.map.call(liste, function (l) { return String(l).toLowerCase(); });
  var parleFrancais = langues.some(function (l) { return l.indexOf('fr') === 0; });
  var francaisDabord = langues[0].indexOf('fr') === 0;
  // Pas de bandeau quand on vient d'une autre page du site (par exemple après un clic sur FR ou EN).
  var navigationInterne = document.referrer && document.referrer.indexOf(location.origin + '/') === 0;
  var proposer = cible === 'en' ? !parleFrancais : francaisDabord;
  if (!proposer || navigationInterne) return;
  bandeau.hidden = false;
  bandeau.querySelector('.bandeau-langue__fermer').addEventListener('click', function () { bandeau.hidden = true; });
})();
