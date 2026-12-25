'use client';
/** Shown instead of the technical error screen if a page fails (e.g. a section could not be downloaded). */
export default function ErreurRoute() {
  return (
    <div className="page container page--etroite erreur-route">
      <h1 className="titre-page">Cette page n’a pas pu s’afficher</h1>
      <p>La connexion a peut-être été coupée pendant le chargement. Recharge la page ou repars de l’accueil.</p>
      <div className="actions">
        <button type="button" className="btn btn--primaire btn--md" onClick={() => window.location.reload()}>Recharger la page</button>
        <a className="btn btn--contour btn--md" href="/">Revenir à l’accueil</a>
      </div>
    </div>
  );
}
