// Sign in / sign up form (D22, D23). Accounts are simulated on this device: the e-mail code
// is shown on screen, nothing is sent anywhere.
import { useState, type FormEvent } from 'react';
import { Link } from './Lien';
import { Icon } from './icons/Icon';
import { Bouton, Champ } from './ui';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';

export function FormulaireCompte({ mode, setMode, apres, direct }: {
  mode: 'connexion' | 'inscription';
  setMode: (m: 'connexion' | 'inscription') => void;
  apres: () => void;
  direct?: boolean;
}) {
  const { connecter } = useStore();
  const { toast } = useUI();
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [charte, setCharte] = useState(false);
  const [rester, setRester] = useState(true);
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [saisi, setSaisi] = useState('');

  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErreur('Entre une adresse e-mail valide.');
    if (mdp.length < 8) return setErreur('Ton mot de passe doit faire 8 caractères minimum.');
    if (mode === 'inscription') {
      if (pseudo.trim().length < 3) return setErreur('Ton pseudo doit faire au moins 3 caractères.');
      if (!charte) return setErreur('Accepte la charte des débats pour continuer.');
      setCode(String(Math.floor(100000 + Math.random() * 900000)));
      return;
    }
    connecter({ pseudo: email.split('@')[0].replace(/[^\w.-]/g, '').slice(0, 20) || 'Moi', email, depuis: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) });
    toast('Te voilà connecté·e', 'circle-check');
    apres();
  };

  if (code) {
    return (
      <form
        className="carte carte-pad form-compte"
        onSubmit={(e) => {
          e.preventDefault();
          if (saisi.replace(/\s/g, '') !== code) return setErreur('Ce code ne correspond pas. Vérifie l’e-mail reçu.');
          connecter({ pseudo: pseudo.trim(), email, depuis: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) });
          toast('Compte créé et vérifié', 'circle-check');
          apres();
        }}
      >
        <h2>Vérifie ton adresse</h2>
        <p className="section-intro">On t’a envoyé un code à 6 chiffres à <strong>{email}</strong>. Un seul compte par personne.</p>
        <p className="info-encart"><Icon name="info" size={16} /> Démo : ton code est <strong>{code}</strong></p>
        <Champ label="Code à 6 chiffres" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={saisi} onChange={(e) => setSaisi(e.target.value)} autoFocus />
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
        <Bouton type="submit" pleine>{direct ? 'Valider et rejoindre le direct' : 'Valider mon compte'}</Bouton>
        <button type="button" className="lien-discret" onClick={() => { setCode(null); setSaisi(''); }}>Modifier mon adresse</button>
      </form>
    );
  }

  const connexion = mode === 'connexion';
  return (
    <form className="carte carte-pad form-compte" onSubmit={soumettre} noValidate>
      <h2>{connexion ? 'Connexion' : 'Créer un compte'}</h2>
      <p className="section-intro">
        {connexion
          ? direct ? 'Content de te revoir. Le direct reprend où tu en étais.' : 'Entre l’e-mail et le mot de passe de ton compte.'
          : direct ? 'Ton pseudo est la seule chose que les autres verront pendant le direct.' : 'Ton pseudo est la seule chose que les autres verront.'}
      </p>
      {!connexion && <Champ label="Pseudo public" icone="user-round" placeholder="ex. lea_22" autoComplete="nickname" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={20} />}
      <Champ label="Adresse e-mail" icone="mail" type="email" autoComplete="email" placeholder="prenom@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="champ-mdp">
        <Champ
          label={connexion ? 'Ton mot de passe' : 'Mot de passe'}
          type={voir ? 'text' : 'password'}
          autoComplete={connexion ? 'current-password' : 'new-password'}
          icone="lock"
          placeholder="8 caractères minimum"
          value={mdp}
          onChange={(e) => setMdp(e.target.value)}
        />
        <button type="button" className="champ-mdp__voir" onClick={() => setVoir(!voir)} aria-label={voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
          <Icon name={voir ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
      {connexion ? (
        <div className="form-compte__ligne">
          {!direct && (
            <label className="case"><input type="checkbox" checked={rester} onChange={(e) => setRester(e.target.checked)} /> Rester connecté sur cet appareil</label>
          )}
          <Link href="/mot-de-passe-oublie" className="lien-discret">Mot de passe oublié ?</Link>
        </div>
      ) : (
        <>
          <label className="case"><input type="checkbox" checked={charte} onChange={(e) => setCharte(e.target.checked)} /> <span>J’accepte la <Link href="/methode/charte">charte des débats</Link> (respect, pas d’insultes, pas de fausses infos).</span></label>
          <p className="info-encart"><Icon name="mail" size={16} /> On t’envoie un code à 6 chiffres par e-mail pour vérifier que tu es une vraie personne. Un seul compte par personne.</p>
        </>
      )}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <Bouton type="submit" pleine>
        {connexion ? (direct ? 'Se connecter et rejoindre le direct' : 'Se connecter') : direct ? 'Créer mon compte et rejoindre le direct' : 'Créer mon compte'}
      </Bouton>
      <p className="form-compte__separateur"><span>{connexion ? 'Pas encore de compte ?' : 'Déjà inscrit·e ?'}</span></p>
      <Bouton variante="clair" pleine onClick={() => { setErreur(''); setMode(connexion ? 'inscription' : 'connexion'); }}>
        {connexion ? (direct ? 'Créer un compte en 2 minutes' : 'Créer un compte') : 'J’ai déjà un compte'}
      </Bouton>
      <p className="form-compte__note">Tes données sont hébergées en Europe et ne sont jamais revendues. Tu peux supprimer ton compte à tout moment.</p>
    </form>
  );
}
