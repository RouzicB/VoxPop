/** localStorage key of the state kept on this device. */
export const CLE = 'voxpop:v1';

/**
 * Runs in <head>, before the first paint of the pre-rendered page: applies the saved theme and
 * text size (no flash), and shows the welcome screen once on a phone (M33).
 */
export const SCRIPT_DEMARRAGE = `(function () {
  var etat = {};
  try { etat = JSON.parse(localStorage.getItem('${CLE}')) || {}; } catch (e) {}
  var prefs = etat.prefs || {};
  var root = document.documentElement;
  root.dataset.theme = prefs.theme === 'sombre' ? 'sombre' : 'clair';
  root.dataset.texte = prefs.texteAgrandi ? 'agrandi' : 'standard';
  if (!etat.onboarding && location.pathname === '/' && matchMedia('(max-width: 959px)').matches) location.replace('/bienvenue');
})();`;
