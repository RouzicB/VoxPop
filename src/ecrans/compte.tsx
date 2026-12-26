'use client';
// Compte: D14/M19 preferences (with or without account), D14b/M32 my data, D14c/M29 my reports,
// D23 sign in, D23b sign up, D23c/D23d forgotten password.
import { useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon, type IconName } from '../components/icons/Icon';
import { Bouton, Champ, Interrupteur, Vide } from '../components/ui';
import { CadreCompte } from '../components/CadreCompte';
import { FormulaireCompte } from '../components/FormulaireCompte';
import { Page } from '../components/layout/Layout';
import { useStore, type Preferences } from '../state/store';
import { useUI } from '../state/ui';
import { cx, telecharger } from '../lib/utils';

type Reglage = { cle: Exclude<keyof Preferences, 'theme' | 'texteAgrandi'>; titre: string; texte: string; icone: IconName; teinte: string };

const VIDEOS: Reglage[] = [
  { cle: 'sousTitres', titre: 'Sous-titres', texte: 'Sur toutes les vidéos et les directs', icone: 'captions', teinte: 'sauge' },
  { cle: 'audioSeul', titre: 'Directs en audio seul', texte: 'Moins de données et de batterie', icone: 'headphones', teinte: 'rose' },
  { cle: 'qualite', titre: 'Qualité vidéo réduite', texte: 'Vidéos en 480p maximum', icone: 'gauge', teinte: 'moutarde' },
];

const NOTIFS: Reglage[] = [
  { cle: 'rappelsDebats', titre: 'Rappels de débats', texte: 'La veille et 10 minutes avant', icone: 'bell', teinte: 'moutarde' },
  { cle: 'reponsesVerifs', titre: 'Réponses à mes vérifications', texte: 'Quand une info que tu as envoyée est vérifiée', icone: 'shield-check', teinte: 'petrole' },
];

function LigneReglage({ r }: { r: Reglage }) {
  const { prefs, setPref } = useStore();
  const valeur = r.cle === 'qualite' ? prefs.qualite === 'economie' : (prefs[r.cle] as boolean);
  return (
    <li className="ligne-pref">
      <span className={cx('pastille', `teinte-${r.teinte}`)}><Icon name={r.icone} size={20} /></span>
      <span className="ligne-pref__txt"><strong>{r.titre}</strong><span>{r.texte}</span></span>
      <Interrupteur label={r.titre} actif={valeur} onChange={(v) => (r.cle === 'qualite' ? setPref('qualite', v ? 'economie' : 'auto') : setPref(r.cle, v as never))} />
    </li>
  );
}

/** A choice between pictures: what you see is what you get. */
function Tuiles<T extends string>({ nom, titre, note, valeur, onChange, options }: {
  nom: string; titre: string; note: string; valeur: T; onChange: (v: T) => void; options: { v: T; label: string; apercu: ReactNode }[];
}) {
  return (
    <fieldset className="tuiles">
      <legend>{titre}</legend>
      <div className="tuiles__liste">
        {options.map((o) => (
          <label key={o.v} className={cx('tuile', valeur === o.v && 'tuile--active')}>
            <span className="tuile__apercu" aria-hidden>{o.apercu}</span>
            <span className="tuile__nom">{o.label}</span>
            <input type="radio" name={nom} value={o.v} checked={valeur === o.v} onChange={() => onChange(o.v)} />
            <span className="radios__rond" aria-hidden />
          </label>
        ))}
      </div>
      <p className="tuiles__note">{note}</p>
    </fieldset>
  );
}

/** The site in miniature: the bar, the sun behind, two cards. */
const Miniature = ({ theme }: { theme: 'clair' | 'sombre' }) => (
  <span className={cx('miniature', `miniature--${theme}`)}><i /><i /><i /><i /></span>
);

export function Compte() {
  const { compte, prefs, setPref, deconnecter } = useStore();
  const { ouvrir, toast } = useUI();
  return (
    <CadreCompte page="compte" sujet="preferences" titre="Préférences">
      {compte ? (
        <section className="panneau__section compte__identite" aria-label="Ton compte">
          <span className="compte__avatar" aria-hidden>{compte.pseudo.slice(0, 1).toUpperCase()}</span>
          <div>
            <h2>{compte.pseudo}</h2>
            <p>Compte vérifié le {compte.depuis}. Seul ton pseudo est visible pendant les débats en direct.</p>
          </div>
          <div className="actions">
            <Bouton variante="contour" taille="sm" icone="square-pen" onClick={() => ouvrir({ type: 'pseudo' })}>Changer de pseudo</Bouton>
            <Bouton variante="contour" taille="sm" icone="log-out" onClick={() => { deconnecter(); toast('Tu es déconnecté·e', 'log-out'); }}>Se déconnecter</Bouton>
          </div>
        </section>
      ) : (
        <section className="panneau__section compte__identite" aria-label="Sans compte">
          <span className="compte__avatar"><Icon name="user-round" size={24} fill="#fffcf7" /></span>
          <div>
            <h2>Un compte seulement pour le direct</h2>
            <p>Tu peux tout lire et regarder les replays sans t’inscrire. Tes réglages restent sur cet appareil.</p>
          </div>
          <div className="actions">
            <Bouton to="/connexion">Se connecter</Bouton>
            <Bouton variante="contour" to="/inscription">Créer un compte</Bouton>
          </div>
        </section>
      )}

      <section className="panneau__section" aria-labelledby="h-affichage">
        <h2 id="h-affichage">Affichage</h2>
        <div className="panneau__duo">
          <Tuiles
            nom="theme"
            titre="Thème"
            note="Le thème sombre économise la batterie sur les écrans OLED."
            valeur={prefs.theme}
            onChange={(v) => setPref('theme', v)}
            options={[
              { v: 'clair', label: 'Clair', apercu: <Miniature theme="clair" /> },
              { v: 'sombre', label: 'Sombre', apercu: <Miniature theme="sombre" /> },
            ]}
          />
          <Tuiles
            nom="texte"
            titre="Taille du texte"
            note="S’applique à toute l’application."
            valeur={prefs.texteAgrandi ? 'agrandi' : 'standard'}
            onChange={(v) => setPref('texteAgrandi', v === 'agrandi')}
            options={[
              { v: 'standard', label: 'Normal', apercu: <span className="tuile__lettres">Aa</span> },
              { v: 'agrandi', label: 'Agrandi', apercu: <span className="tuile__lettres tuile__lettres--grandes">Aa</span> },
            ]}
          />
        </div>
      </section>

      <div className="panneau__section panneau__duo">
        <section aria-labelledby="h-videos">
          <h2 id="h-videos">Vidéos et directs</h2>
          <ul className="liste-prefs">{VIDEOS.map((r) => <LigneReglage key={r.cle} r={r} />)}</ul>
        </section>
        <section aria-labelledby="h-notifs">
          <h2 id="h-notifs">Notifications</h2>
          <ul className="liste-prefs">{NOTIFS.map((r) => <LigneReglage key={r.cle} r={r} />)}</ul>
        </section>
      </div>

      <section className="panneau__section mobile-only" aria-labelledby="h-transparence">
        <h2 id="h-transparence">Données et transparence</h2>
        <ul className="liste-liens">
          <li><Link href="/compte/donnees"><Icon name="lock" size={20} /> Mes données et comment les supprimer <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/compte/signalements"><Icon name="flag" size={20} /> Mes signalements <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/methode"><Icon name="scale" size={20} /> Notre méthode de neutralité <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/methode#financements"><Icon name="hand-coins" size={20} /> Qui finance VoxPop <Icon name="chevron-right" size={18} /></Link></li>
        </ul>
        <p className="note-tirage">VoxPop 1.0, projet étudiant</p>
      </section>
    </CadreCompte>
  );
}

/* ---------- D14b / M32 · Mes données ---------- */

type Point = { icone: IconName; teinte: string; titre: string; texte: string };

const GARDE: Point[] = [
  { icone: 'user-round', teinte: 'rose', titre: 'Ton pseudo', texte: 'Visible seulement quand tu poses une question pendant un débat.' },
  { icone: 'bookmark', teinte: 'moutarde', titre: 'Tes favoris et ta progression', texte: 'Pour reprendre là où tu t’es arrêté·e, sur tous tes appareils.' },
  { icone: 'flag', teinte: 'petrole', titre: 'Tes signalements', texte: 'Anonymes pour les autres utilisateurs.' },
];

const NE_FAIT_PAS: Point[] = [
  { icone: 'circle-x', teinte: 'sauge', titre: 'Aucune publicité, aucune revente', texte: 'Tes données ne sont ni vendues ni partagées.' },
  { icone: 'shield', teinte: 'sauge', titre: 'Pas de profil politique', texte: 'On ne déduit jamais tes opinions de ce que tu regardes.' },
  { icone: 'map-pin', teinte: 'sauge', titre: 'Aucune adresse gardée', texte: 'L’adresse que tu cherches dans « Mon vote » va au service d’adresses de l’État, le temps de la trouver. VoxPop ne la garde pas.' },
];

const ListePoints = ({ points }: { points: Point[] }) => (
  <ul className="liste-points">
    {points.map((x) => (
      <li key={x.titre}>
        <span className={cx('pastille', `teinte-${x.teinte}`)}><Icon name={x.icone} size={20} /></span>
        <span><strong>{x.titre}</strong>{x.texte}</span>
      </li>
    ))}
  </ul>
);

export function MesDonnees() {
  const etat = useStore();
  const { compte, prefs, rappels, enregistres, signalements, vues } = etat;
  const { ouvrir, toast } = useUI();
  const exporter = () => {
    telecharger('voxpop-donnees.json', JSON.stringify({
      exporteLe: new Date().toISOString(),
      compte: compte ? { pseudo: compte.pseudo, email: compte.email, verifieLe: compte.depuis } : null,
      preferences: prefs,
      rappels,
      gardesPourPlusTard: enregistres,
      progression: vues,
      signalements,
    }, null, 2));
    toast('Tes données sont téléchargées (voxpop-donnees.json)', 'download');
  };
  return (
    <CadreCompte page="compte" sujet="donnees" titre="Mes données">
      <div className="panneau__section panneau__duo">
        <section aria-labelledby="h-garde">
          <h2 id="h-garde">Ce que VoxPop garde</h2>
          <ListePoints points={GARDE} />
        </section>
        <section aria-labelledby="h-fait-pas">
          <h2 id="h-fait-pas">Ce que VoxPop ne fait pas</h2>
          <ListePoints points={NE_FAIT_PAS} />
        </section>
      </div>
      <section className="panneau__section panneau__ligne" aria-labelledby="h-jamais">
        <h2 id="h-jamais">Ce qu’on ne te demande jamais</h2>
        <ul className="puces">
          <li className="etiquette">Ton orientation politique</li>
          <li className="etiquette">Ton vote</li>
          <li className="etiquette">Tes opinions</li>
        </ul>
      </section>
      <section className="panneau__section panneau__ligne" aria-labelledby="h-droits">
        <div>
          <h2 id="h-droits">Tes droits</h2>
          <p>Tu peux récupérer ou effacer tes données à tout moment, sans justification.</p>
        </div>
        <div className="actions">
          <Bouton icone="download" onClick={exporter}>Télécharger mes données</Bouton>
          {compte ? (
            <Bouton variante="contour" className="btn--efface" icone="trash-2" onClick={() => ouvrir({ type: 'supprimer-compte' })}>Supprimer mon compte</Bouton>
          ) : (
            <Bouton
              variante="contour"
              className="btn--efface"
              icone="trash-2"
              onClick={() => {
                localStorage.removeItem('voxpop:v1');
                toast('Données de cet appareil effacées', 'trash-2');
                setTimeout(() => window.location.assign('/'), 600);
              }}
            >
              Effacer les données de cet appareil
            </Bouton>
          )}
        </div>
      </section>
    </CadreCompte>
  );
}

/* ---------- D14c / M29 · Mes signalements ---------- */

export function MesSignalements() {
  const { signalements } = useStore();
  const { ouvrir } = useUI();
  return (
    <CadreCompte
      page="compte"
      sujet="signalements"
      titre="Mes signalements"
      action={<Bouton icone="scan-search" onClick={() => ouvrir({ type: 'demander-verif' })}>Demander une vérification</Bouton>}
    >
      <section className="panneau__section" aria-label="Suivi de tes signalements">
        {signalements.length ? (
          <ul className="liste-signalements">
            {signalements.map((s) => (
              <li key={s.id}>
                <span className="pastille teinte-petrole"><Icon name={s.detail.startsWith('Demande') ? 'shield-check' : s.detail.startsWith('Message') || s.detail.startsWith('Propos') ? 'message-square-text' : 'flag'} size={20} /></span>
                <span><strong>{s.titre}</strong><span>{s.detail}</span></span>
                <span className={cx('etiquette', s.statut === 'Corrigé' && 'etiquette--pour', s.statut === 'Retiré' && 'etiquette--contre', (s.statut === 'En cours' || s.statut === 'Reçu') && 'etiquette--moutarde')}>{s.statut}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Vide icone="flag" titre="Aucun signalement pour le moment" texte="Quand tu signales une erreur ou un message, tu suis la réponse ici." />
        )}
      </section>
      <p className="note-tirage panneau__note"><Icon name="clock" size={16} /> On te répond sous 48 h. Tes signalements restent anonymes pour les autres utilisateurs.</p>
    </CadreCompte>
  );
}

/* ---------- D23 / D23b · Connexion et inscription ---------- */

function PageAuth({ mode: initial }: { mode: 'connexion' | 'inscription' }) {
  const router = useRouter();
  const [mode, setMode] = useState(initial);
  const connexion = mode === 'connexion';
  return (
    <Page className="auth-page">
      <div className="auth">
        <div className="carte auth__txt">
          <h1 className="titre-page">{connexion ? <><span className="insecable">Connecte-toi</span> à VoxPop</> : 'Crée ton compte VoxPop'}</h1>
          <p className="auth__intro">
            {connexion
              ? 'Retrouve ton pseudo, tes débats suivis et tes réglages. Le compte est gratuit et sans publicité.'
              : 'Gratuit, sans publicité, et prêt en une minute. Un pseudo et une adresse e-mail suffisent.'}
          </p>
          <ul className="avantages">
            <li><span className="pastille teinte-moutarde"><Icon name="messages-square" size={20} /></span><span><strong>Participe aux débats en direct</strong>Pose tes questions aux candidat·es, discute dans le chat et vote pendant l’émission.</span></li>
            <li><span className="pastille teinte-petrole"><Icon name="bell" size={20} /></span><span><strong>Retrouve ce que tu suis</strong>Tes rappels de débats, tes signalements et tes réglages te suivent sur tous tes appareils.</span></li>
            <li><span className="pastille teinte-rose"><Icon name="lock" size={20} /></span><span><strong>Ton anonymat est protégé</strong>Tu apparais avec un pseudo de ton choix. Ton nom et ton e-mail ne sont jamais affichés, ni transmis aux partis ou aux candidat·es.</span></li>
          </ul>
          <p className="info-encart"><Icon name="info" size={16} /> Sans compte, tu peux lire toutes les fiches, comparer les candidat·es et regarder les replays.</p>
          <Link href="/compte" className="lien-fleche">Régler l’affichage sans compte <Icon name="arrow-right" size={16} /></Link>
        </div>
        <FormulaireCompte
          mode={mode}
          setMode={(m) => { setMode(m); router.replace(m === 'connexion' ? '/connexion' : '/inscription'); }}
          apres={() => router.replace('/compte')}
        />
      </div>
    </Page>
  );
}

export function Connexion() {
  return <PageAuth mode="connexion" key="connexion" />;
}

export function Inscription() {
  return <PageAuth mode="inscription" key="inscription" />;
}

/* ---------- D23c / D23d · Mot de passe oublié ---------- */

export function MotDePasse() {
  const [email, setEmail] = useState('');
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState('');
  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErreur('Entre une adresse e-mail valide.');
    setEnvoye(true);
  };
  return (
    <Page className="auth-page" etroite>
      {envoye ? (
        <div className="carte carte-pad form-compte form-compte--centre">
          <span className="pastille pastille--grande teinte-sauge"><Icon name="mail" size={26} /></span>
          <h1 className="titre-page">Regarde tes e-mails</h1>
          <p>Si un compte existe avec cette adresse, un lien vient d’arriver. Il reste valable 30 minutes. Pense à vérifier tes courriers indésirables.</p>
          <Bouton to="/connexion" pleine>Revenir à la connexion</Bouton>
          <button type="button" className="lien-discret" onClick={() => setEnvoye(false)}>Renvoyer le lien</button>
        </div>
      ) : (
        <form className="carte carte-pad form-compte" onSubmit={soumettre} noValidate>
          <span className="pastille pastille--grande teinte-moutarde"><Icon name="lock" size={26} /></span>
          <h1 className="titre-page">Mot de passe oublié</h1>
          <p className="section-intro">Entre ton adresse e-mail : on t’envoie un lien pour choisir un nouveau mot de passe.</p>
          <Champ label="Adresse e-mail" type="email" autoComplete="email" placeholder="toi@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
          <Bouton type="submit" pleine icone="send">Envoyer le lien</Bouton>
          <div className="form-compte__bascule">
            <span>Ça te revient ?</span>
            <Link href="/connexion" className="lien-discret">Revenir à la connexion</Link>
          </div>
        </form>
      )}
    </Page>
  );
}
