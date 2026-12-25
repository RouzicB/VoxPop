'use client';
// Compte: D14/M19 preferences (with or without account), D14b/M32 my data, D14c/M29 my reports,
// D23 sign in, D23b sign up, D23c/D23d forgotten password.
import { useState, type FormEvent, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Link } from '../components/Lien';
import { Icon, type IconName } from '../components/icons/Icon';
import { Bouton, Champ, Interrupteur } from '../components/ui';
import { FormulaireCompte } from '../components/FormulaireCompte';
import { Page } from '../components/layout/Layout';
import { useStore, type Preferences } from '../state/store';
import { useUI } from '../state/ui';
import { cx, telecharger } from '../lib/utils';

function BarreCompte() {
  const pathname = usePathname();
  const liens: { to: string; label: string; icone: IconName }[] = [
    { to: '/compte', label: 'Préférences', icone: 'settings' },
    { to: '/compte/donnees', label: 'Mes données', icone: 'lock' },
    { to: '/compte/signalements', label: 'Mes signalements', icone: 'flag' },
    { to: '/methode', label: 'Notre méthode', icone: 'scale' },
  ];
  return (
    <nav className="barre-laterale barre-compte desktop-only" aria-label="Compte">
      <ul>
        {liens.map((l) => (
          <li key={l.to}>
            <Link href={l.to} className={cx('barre-laterale__lien', pathname === l.to && 'barre-laterale__lien--actif')} aria-current={pathname === l.to ? 'page' : undefined}>
              <Icon name={l.icone} size={20} /> {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function CadreCompte({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <Page className="compte">
      <h1 className="titre-page desktop-only">{titre}</h1>
      <div className="mise-en-page-laterale">
        <BarreCompte />
        <div className="compte__principal">{children}</div>
      </div>
    </Page>
  );
}

type Reglage = { cle: keyof Preferences; titre: string; texte: string; icone: IconName; teinte: string };

function LigneReglage({ r }: { r: Reglage }) {
  const { prefs, setPref } = useStore();
  const valeur = r.cle === 'theme' ? prefs.theme === 'sombre' : r.cle === 'qualite' ? prefs.qualite === 'economie' : (prefs[r.cle] as boolean);
  const changer = (v: boolean) => {
    if (r.cle === 'theme') setPref('theme', v ? 'sombre' : 'clair');
    else if (r.cle === 'qualite') setPref('qualite', v ? 'economie' : 'auto');
    else setPref(r.cle, v as never);
  };
  return (
    <li className="ligne-pref">
      <span className={cx('pastille', `teinte-${r.teinte}`)}><Icon name={r.icone} size={20} /></span>
      <span className="ligne-pref__txt"><strong>{r.titre}</strong><span>{r.texte}</span></span>
      <Interrupteur label={r.titre} actif={valeur} onChange={changer} />
    </li>
  );
}

export function Compte() {
  const { compte, deconnecter } = useStore();
  const { ouvrir, toast } = useUI();
  const sobriete: Reglage[] = [
    { cle: 'sousTitres', titre: 'Sous-titres activés par défaut', texte: 'Sur toutes les vidéos et les directs', icone: 'captions', teinte: 'sauge' },
    { cle: 'audioSeul', titre: 'Démarrer les directs en audio seul', texte: 'Moins de données et de batterie', icone: 'headphones', teinte: 'rose' },
    { cle: 'qualite', titre: 'Qualité vidéo réduite', texte: compte ? 'Qualité adaptée à ta connexion' : 'Vidéos en 480p maximum', icone: 'gauge', teinte: 'moutarde' },
    { cle: 'texteAgrandi', titre: 'Texte agrandi', texte: 'Texte agrandi dans toute l’application', icone: 'type', teinte: 'petrole' },
    { cle: 'theme', titre: 'Thème sombre', texte: 'Économise la batterie sur écran OLED', icone: 'moon', teinte: 'petrole' },
  ];
  const notifs: Reglage[] = [
    { cle: 'rappelsDebats', titre: 'Rappels de débats', texte: 'La veille et 10 minutes avant', icone: 'bell', teinte: 'moutarde' },
    { cle: 'reponsesVerifs', titre: 'Réponses à mes vérifications', texte: 'Quand une info que tu as envoyée est vérifiée', icone: 'shield-check', teinte: 'petrole' },
  ];

  return (
    <CadreCompte titre="Mon compte">
      {compte ? (
        <section className="carte carte-pad compte__identite" aria-label="Ton compte">
          <span className="compte__avatar" aria-hidden>{compte.pseudo.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>Connecté·e en tant que {compte.pseudo}</strong>
            <p>Compte vérifié le {compte.depuis}. Seul ton pseudo est visible pendant les débats en direct.</p>
          </div>
          <Bouton variante="contour" taille="sm" icone="log-out" onClick={() => { deconnecter(); toast('Tu es déconnecté·e', 'log-out'); }}>Se déconnecter</Bouton>
        </section>
      ) : (
        <section className="carte carte-pad compte__identite compte__identite--sans" aria-label="Sans compte">
          <span className="pastille pastille--grande teinte-moutarde"><Icon name="user-round" size={24} /></span>
          <div>
            <strong>Un compte seulement pour le direct</strong>
            <p>Tu peux tout lire et regarder les replays sans t’inscrire. Tes réglages restent sur cet appareil.</p>
          </div>
          <div className="actions">
            <Bouton taille="sm" to="/connexion">Se connecter</Bouton>
            <Bouton variante="contour" taille="sm" to="/inscription">Créer un compte</Bouton>
          </div>
        </section>
      )}

      {compte && (
        <div className="champ compte__pseudo">
          <span className="champ__label" id="h-pseudo">Pseudo</span>
          <button type="button" className="champ__boite" aria-labelledby="h-pseudo" onClick={() => ouvrir({ type: 'pseudo' })}>
            <Icon name="user-round" size={20} />
            <span>{compte.pseudo}</span>
            <span className="compte__changer"><Icon name="square-pen" size={16} /> Changer de pseudo</span>
          </button>
        </div>
      )}

      <section aria-labelledby="h-sobriete">
        <h2 className="titre-section compte__h" id="h-sobriete">Accessibilité et sobriété</h2>
        <ul className="carte liste-prefs">{sobriete.map((r) => <LigneReglage key={r.cle} r={r} />)}</ul>
      </section>

      <section aria-labelledby="h-notifs">
        <h2 className="titre-section compte__h" id="h-notifs">Notifications</h2>
        <ul className="carte liste-prefs">{notifs.map((r) => <LigneReglage key={r.cle} r={r} />)}</ul>
      </section>

      <section className="mobile-only" aria-labelledby="h-transparence">
        <h2 className="titre-section compte__h" id="h-transparence">Données et transparence</h2>
        <ul className="carte liste-liens">
          <li><Link href="/compte/donnees"><Icon name="lock" size={20} /> Mes données et comment les supprimer <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/compte/signalements"><Icon name="flag" size={20} /> Mes signalements <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/methode"><Icon name="scale" size={20} /> Notre méthode de neutralité <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/methode#financements"><Icon name="hand-coins" size={20} /> Qui finance VoxPop <Icon name="chevron-right" size={18} /></Link></li>
        </ul>
      </section>
      <p className="note-tirage mobile-only">VoxPop 1.0, projet étudiant</p>
    </CadreCompte>
  );
}

/* ---------- D14b / M32 · Mes données ---------- */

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
    <CadreCompte titre="Mes données">
      <section className="carte carte-pad" aria-labelledby="h-garde">
        <h2 className="sous-titre" id="h-garde">Ce que VoxPop garde</h2>
        <ul className="liste-donnees">
          <li><span className="pastille teinte-rose"><Icon name="user-round" size={20} /></span><span><strong>Ton pseudo</strong>Visible seulement quand tu poses une question pendant un débat.</span></li>
          <li><span className="pastille teinte-moutarde"><Icon name="bookmark" size={20} /></span><span><strong>Tes favoris et ta progression</strong>Pour reprendre là où tu t’es arrêté·e, sur tous tes appareils.</span></li>
          <li><span className="pastille teinte-petrole"><Icon name="flag" size={20} /></span><span><strong>Tes signalements</strong>Anonymes pour les autres utilisateurs.</span></li>
        </ul>
      </section>
      <section className="carte carte-pad" aria-labelledby="h-fait-pas">
        <h2 className="sous-titre" id="h-fait-pas">Ce que VoxPop ne fait pas</h2>
        <ul className="liste-donnees">
          <li><span className="pastille teinte-sauge"><Icon name="circle-x" size={20} /></span><span><strong>Aucune publicité, aucune revente</strong>Tes données ne sont ni vendues ni partagées.</span></li>
          <li><span className="pastille teinte-sauge"><Icon name="shield" size={20} /></span><span><strong>Pas de profil politique</strong>On ne déduit jamais tes opinions de ce que tu regardes.</span></li>
          <li><span className="pastille teinte-sauge"><Icon name="map-pin" size={20} /></span><span><strong>Aucune adresse gardée</strong>L’adresse que tu cherches dans « Mon vote » va au service d’adresses de l’État, le temps de la trouver. VoxPop ne la garde pas.</span></li>
        </ul>
        <p className="surtitre">Ce que VoxPop ne demande jamais</p>
        <ul className="puces">
          <li className="etiquette">Ton orientation politique</li>
          <li className="etiquette">Ton vote</li>
          <li className="etiquette">Tes opinions</li>
        </ul>
      </section>
      <section className="carte carte-pad" aria-labelledby="h-droits">
        <h2 className="sous-titre" id="h-droits">Tes droits</h2>
        <p>Tu peux récupérer ou effacer tes données à tout moment, sans justification.</p>
        <div className="actions">
          <Bouton icone="download" onClick={exporter}>Télécharger mes données</Bouton>
          {compte ? (
            <Bouton variante="danger" icone="trash-2" onClick={() => ouvrir({ type: 'supprimer-compte' })}>Supprimer mon compte</Bouton>
          ) : (
            <Bouton
              variante="danger"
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
    <CadreCompte titre="Mes signalements">
      <section className="carte" aria-labelledby="h-sig">
        <h2 className="sous-titre carte-pad" id="h-sig">Mes signalements <span className="compteur">{signalements.length}</span></h2>
        <ul className="liste-signalements">
          {signalements.map((s) => (
            <li key={s.id}>
              <span className="pastille teinte-petrole"><Icon name={s.detail.startsWith('Demande') ? 'shield-check' : s.detail.startsWith('Message') || s.detail.startsWith('Propos') ? 'message-square-text' : 'flag'} size={18} /></span>
              <span><strong>{s.titre}</strong><span>{s.detail}</span></span>
              <span className={cx('etiquette', s.statut === 'Corrigé' && 'etiquette--pour', s.statut === 'Retiré' && 'etiquette--contre', (s.statut === 'En cours' || s.statut === 'Reçu') && 'etiquette--moutarde')}>{s.statut}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="note-tirage"><Icon name="clock" size={16} /> On te répond sous 48 h. Tes signalements restent anonymes pour les autres utilisateurs.</p>
      <Bouton variante="contour" icone="scan-search" onClick={() => ouvrir({ type: 'demander-verif' })}>Demander une vérification</Bouton>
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
        <div className="auth__txt">
          <h1 className="titre-page">{connexion ? 'Connecte-toi à VoxPop' : 'Crée ton compte VoxPop'}</h1>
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
