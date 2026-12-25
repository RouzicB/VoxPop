// Everything that floats above the page: toasts, glossary bubble, dialogs and the live audio mini-player.
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import { Link } from '../Lien';
import { Icon } from '../icons/Icon';
import { useUI, type Dialogue } from '../../state/ui';
import { useStore } from '../../state/store';
import { useHydrate } from '../../lib/utils';
import { Bouton, Champ, Feuille, Interrupteur, ListeRadio, Portrait, Puce } from '../ui';
import { GLOSSAIRE_PAR_SLUG } from '../../data/glossaire';
import { CANDIDATS_PAR_ID, nomComplet, type CandidatId } from '../../data/candidats';
import { trouverSujet, PAS_DE_PROPOSITION } from '../../data/themes';
import { DIRECT } from '../../data/debats';

function Toasts() {
  const { toasts, fermerToast } = useUI();
  if (!useHydrate()) return null; // no <body> to portal into when pre-rendering
  return createPortal(
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <Icon name={t.icone} size={18} color="currentColor" fill="none" />
          <span>{t.texte}</span>
          {t.action && (
            <button type="button" className="toast__action" onClick={() => { t.action!.onClick(); fermerToast(t.id); }}>
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>,
    document.body,
  );
}

function BulleGlossaire() {
  const { glossaire, fermerMot } = useUI();
  const mot = glossaire ? GLOSSAIRE_PAR_SLUG[glossaire] : null;
  return (
    <Feuille
      ouvert={!!mot}
      onClose={fermerMot}
      surTitre="Glossaire"
      surIcone="book-open"
      titre={mot?.mot}
      className="bulle-glossaire"
      pied={
        <>
          <Bouton variante="contour" to="/glossaire" onClick={fermerMot}>Tous les mots</Bouton>
          <Bouton onClick={fermerMot}>Compris</Bouton>
        </>
      }
    >
      {mot && (
        <>
          <p className="bulle-glossaire__def">{mot.long}</p>
          {mot.exemple && <p className="bulle-glossaire__ex">Exemple : {mot.exemple.replace(/^Exemple : /, '')}</p>}
          <a className="bulle-glossaire__source" href={mot.source.url} target="_blank" rel="noopener noreferrer">
            <Icon name="library" size={16} />
            <span><strong>Sources</strong> · {mot.source.nom}</span>
            <Icon name="external-link" size={16} />
          </a>
        </>
      )}
    </Feuille>
  );
}

function Signaler({ d }: { d: Extract<Dialogue, { type: 'signaler-message' | 'signaler-erreur' }> }) {
  const { fermer, toast } = useUI();
  const { ajouterSignalement } = useStore();
  const message = d.type === 'signaler-message';
  const options = message
    ? (['Insulte ou harcèlement', 'Fausse information', 'Propos discriminatoires', 'Spam ou publicité', 'Autre'] as const)
    : (['Une source est fausse ou obsolète', 'L’explication est confuse', 'Le contenu me semble orienté', 'Autre'] as const);
  const [motif, setMotif] = useState<string>(options[0]);
  const router = useRouter();
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre={message ? 'Signaler ce message' : 'Signaler une erreur'}
      surIcone="flag"
      titre={message ? 'Pourquoi ce message pose problème ?' : 'Qu’est-ce qui ne va pas ?'}
      className="feuille--signaler"
      pied={
        <>
          <Bouton variante="clair" onClick={fermer}>Annuler</Bouton>
          <Bouton
            icone="send"
            onClick={() => {
              ajouterSignalement(
                message
                  ? { titre: `Message de ${d.auteur}`, detail: `${motif} · aujourd’hui`, statut: 'Reçu', motif }
                  : { titre: d.titre, detail: `${motif} · aujourd’hui`, statut: 'Reçu' },
              );
              fermer();
              toast('Signalement envoyé. Merci, on le relit sous 48 h.', 'flag');
              if (message) router.push('/debats/direct/signalement');
            }}
          >
            Envoyer
          </Bouton>
        </>
      }
    >
      <div className="feuille__cite">
        {message && <span className="initiale" aria-hidden>{d.auteur[0] === 'A' ? '?' : d.auteur[0]}</span>}
        <div>
          <p className="feuille__cite-meta">{message ? `${d.auteur} · ${d.il}` : d.contexte}</p>
          <p>{message ? d.texte : d.titre}</p>
        </div>
      </div>
      <ListeRadio nom="motif" label="Motif" options={options.map((o) => ({ v: o, label: o }))} valeur={motif} onChange={setMotif} />
      <p className="feuille__note"><Icon name="lock" size={16} /> C’est anonyme.</p>
    </Feuille>
  );
}

function ReglagesLecture() {
  const { fermer } = useUI();
  const { prefs, setPref } = useStore();
  return (
    <Feuille ouvert onClose={fermer} surTitre="Lecteur" surIcone="settings-2" titre="Réglages de lecture" pied={<Bouton pleine onClick={fermer}>Terminé</Bouton>}>
      <ul className="reglages">
        <li>
          <span className="reglages__picto teinte-sauge"><Icon name="captions" size={18} /></span>
          <span className="reglages__txt">
            <strong>Sous-titres</strong>
            <span>{prefs.sousTitres ? 'Affichés sur toutes les vidéos' : 'Masqués pour le moment'}</span>
          </span>
          <Interrupteur label="Sous-titres" actif={prefs.sousTitres} onChange={(v) => setPref('sousTitres', v)} />
        </li>
        <li>
          <span className="reglages__picto teinte-petrole"><Icon name="headphones" size={18} /></span>
          <span className="reglages__txt">
            <strong>Audio seul</strong>
            <span>{prefs.audioSeul ? 'Le son continue, l’image est coupée' : 'Vidéo et son'}</span>
          </span>
          <Interrupteur label="Audio seul" actif={prefs.audioSeul} onChange={(v) => setPref('audioSeul', v)} />
        </li>
      </ul>
      <p className="feuille__qualite-titre">Qualité vidéo</p>
      <ListeRadio
        nom="qualite"
        label="Qualité vidéo"
        valeur={prefs.qualite}
        onChange={(v) => setPref('qualite', v)}
        options={[
          { v: 'auto', label: 'Automatique · s’adapte à ta connexion' },
          { v: 'economie', label: 'Économie de données · 480p maximum' },
          { v: 'haute', label: 'Haute · 1080p, consomme plus' },
        ]}
      />
      <p className="feuille__note">Ces choix s’appliquent à toutes les vidéos. Tu les retrouves dans Compte et préférences.</p>
    </Feuille>
  );
}

function Pseudo() {
  const { fermer, toast } = useUI();
  const { compte, setPseudo } = useStore();
  const [v, setV] = useState(compte?.pseudo ?? '');
  const ok = /^[^\s]{3,20}$/.test(v);
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre="Compte"
      surIcone="user-round"
      titre="Choisis ton pseudo"
      pied={
        <Bouton pleine disabled={!ok} onClick={() => { setPseudo(v); fermer(); toast('Pseudo enregistré'); }}>
          Enregistrer
        </Bouton>
      }
    >
      <p className="feuille__texte">Il s’affiche seulement quand tu poses une question pendant un débat. Évite ton nom et ton prénom.</p>
      <Champ label="Pseudo" icone="user-round" placeholder="ex. Mistral_29" value={v} onChange={(e) => setV(e.target.value)} maxLength={20} aide="3 à 20 caractères, sans espace. Tu peux le changer à tout moment." />
    </Feuille>
  );
}

function SupprimerCompte() {
  const { fermer, toast } = useUI();
  const { supprimerCompte } = useStore();
  const router = useRouter();
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre="Action définitive"
      surIcone="trash-2"
      titre="Supprimer ton compte ?"
      pied={
        <>
          <Bouton variante="danger" pleine onClick={() => { supprimerCompte(); fermer(); toast('Compte supprimé', 'trash-2'); router.push('/'); }}>
            Supprimer définitivement
          </Bouton>
          <Bouton variante="clair" pleine onClick={fermer}>Annuler</Bouton>
        </>
      }
    >
      <p className="feuille__texte">
        Ton pseudo, tes favoris et tes réglages seront effacés tout de suite. Tes questions déjà publiées restent visibles, sans ton pseudo. On ne pourra pas revenir en arrière.
      </p>
    </Feuille>
  );
}

function Accessibilite() {
  const { fermer, toast } = useUI();
  const [motif, setMotif] = useState('Texte trop petit ou peu contrasté');
  const [detail, setDetail] = useState('');
  return (
    <Feuille ouvert onClose={fermer} surTitre="Accessibilité" surIcone="accessibility" titre="Qu’est-ce qui te gêne ?" pied={<Bouton pleine icone="send" onClick={() => { fermer(); toast('Signalement envoyé. Merci, on le relit sous 48 h.', 'flag'); }}>Envoyer</Bouton>}>
      <ListeRadio
        nom="a11y"
        label="Problème"
        valeur={motif}
        onChange={setMotif}
        options={['Texte trop petit ou peu contrasté', 'Mal lu par le lecteur d’écran', 'Bouton difficile à toucher', 'Autre'].map((o) => ({ v: o, label: o }))}
      />
      <label className="zone-texte">
        <span className="champ__label">Précise si tu veux (facultatif)</span>
        <textarea rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} />
      </label>
    </Feuille>
  );
}

const PLATEFORMES = ['TikTok', 'Instagram', 'YouTube', 'X', 'Un ami', 'Autre'];

function DemanderVerif({ texte }: { texte?: string }) {
  const { fermer, toast } = useUI();
  const { ajouterSignalement } = useStore();
  const [info, setInfo] = useState(texte ?? '');
  const [ou, setOu] = useState<string | null>(null);
  const [prevenir, setPrevenir] = useState(true);
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre="Vérifier"
      surIcone="shield-check"
      titre="Demander une vérification"
      pied={
        <Bouton
          pleine
          icone="send"
          disabled={info.trim().length < 8}
          onClick={() => {
            ajouterSignalement({ titre: `« ${info.trim().replace(/^«\s*|\s*»$/g, '')} »`, detail: 'Demande de vérification · aujourd’hui', statut: 'En cours' });
            fermer();
            toast('Demande envoyée. On te répond sous 48 h.', 'send');
          }}
        >
          Envoyer la demande
        </Bouton>
      }
    >
      <p className="feuille__texte">C’est anonyme. On vérifie d’abord les infos les plus partagées.</p>
      <label className="zone-texte">
        <span className="champ__label">L’info à vérifier</span>
        <textarea rows={3} value={info} onChange={(e) => setInfo(e.target.value)} placeholder="« Les étudiants ne pourront plus voter par procuration »" />
      </label>
      <p className="champ__label">Où l’as-tu vue ? (facultatif)</p>
      <div className="puces">
        {PLATEFORMES.map((p) => (
          <Puce key={p} actif={ou === p} onClick={() => setOu(ou === p ? null : p)}>{p}</Puce>
        ))}
      </div>
      <div className="ligne-reglage">
        <span>Me prévenir quand c’est vérifié</span>
        <Interrupteur label="Me prévenir quand c’est vérifié" actif={prevenir} onChange={setPrevenir} />
      </div>
      <p className="feuille__note">Délai moyen visé : 48 h · retrouve ta demande dans Compte › Mes signalements.</p>
    </Feuille>
  );
}

function PoserQuestion() {
  const { fermer, toast } = useUI();
  const { compte } = useStore();
  const [pseudo, setPseudo] = useState(compte?.pseudo ?? '');
  const [q, setQ] = useState('');
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre="En direct · Débat Emploi des jeunes"
      surIcone="radio"
      titre="Poser une question"
      pied={<Bouton pleine icone="send" disabled={q.trim().length < 5} onClick={() => { fermer(); toast('Question envoyée au modérateur', 'send'); }}>Envoyer ma question</Bouton>}
    >
      <p className="feuille__texte">Un modérateur lit ta question avant qu’elle soit posée.</p>
      <Champ label="Pseudo (facultatif)" icone="user-round" placeholder="Anonyme" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={20} />
      <label className="zone-texte">
        <span className="champ__label">Ta question</span>
        <textarea rows={3} maxLength={280} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Écris ta question en une ou deux phrases…" />
        <span className="zone-texte__compte">{q.length} / 280 caractères</span>
      </label>
      <div className="regles">
        <p className="champ__label">Règles</p>
        <ul>
          <li><Icon name="check" size={16} /> Une question par personne</li>
          <li><Icon name="check" size={16} /> Pas d’attaque personnelle</li>
          <li><Icon name="check" size={16} /> Pas de données personnelles</li>
        </ul>
      </div>
      <p className="feuille__note"><Icon name="bell" size={16} /> Tu es prévenu·e si elle est posée en direct.</p>
    </Feuille>
  );
}

function DemanderParole() {
  const { fermer, toast } = useUI();
  const [etape, setEtape] = useState(0);
  const etapes = ['1 · Micro', '2 · Question', '3 · Attente'];
  const [q, setQ] = useState('Quelles aides pour un premier emploi en alternance ?');
  return (
    <Feuille
      ouvert
      onClose={fermer}
      surTitre="En direct"
      surIcone="hand"
      titre="Prendre la parole en direct"
      pied={
        etape < 2 ? (
          <Bouton pleine onClick={() => setEtape(etape + 1)}>{etape === 0 ? 'Continuer' : 'Envoyer au modérateur'}</Bouton>
        ) : (
          <Bouton variante="clair" pleine onClick={() => { fermer(); toast('Demande annulée', 'x'); }}>Annuler ma demande</Bouton>
        )
      }
    >
      <ol className="etapes-parole">
        {etapes.map((e, i) => (
          <li key={e} className={i <= etape ? 'actif' : undefined}>{e}</li>
        ))}
      </ol>
      {etape === 0 && (
        <div className="carte parole-micro">
          <Icon name="mic" size={22} />
          <div><strong>Micro détecté</strong><p>Niveau sonore correct</p></div>
          <span className="parole-micro__niveau" aria-hidden><i /><i /><i /><i /><i /></span>
        </div>
      )}
      {etape === 1 && (
        <label className="zone-texte">
          <span className="champ__label">Ta question, envoyée au modérateur</span>
          <textarea rows={3} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      )}
      {etape === 2 && (
        <div className="parole-attente">
          <span className="parole-attente__rang">3<sup>e</sup></span>
          <p><strong>3e dans la file</strong></p>
          <p>Environ 6 minutes d’attente</p>
          <p className="parole-attente__q">« {q} »</p>
        </div>
      )}
    </Feuille>
  );
}

function AutresCandidats({ d }: { d: Extract<Dialogue, { type: 'autres-candidats' }> }) {
  const { fermer } = useUI();
  const s = trouverSujet(d.theme, d.sujet);
  return (
    <Feuille ouvert onClose={fermer} surTitre={d.titre} titre={`Les ${d.ids.length} autres candidats`} pied={<Bouton pleine onClick={fermer}>Compris</Bouton>}>
      <ul className="autres">
        {d.ids.map((id) => {
          const c = CANDIDATS_PAR_ID[id as CandidatId];
          const p = s?.sujet.propositions[id as CandidatId];
          return (
            <li key={id}>
              <Link href={`/candidats/${id}`} onClick={fermer} className="autres__item">
                <Portrait src={c.photo} taille={40} />
                <span>
                  <strong>{nomComplet(c)}</strong>
                  <span className={p ? undefined : 'muet'}>{p ?? PAS_DE_PROPOSITION}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="feuille__note"><Icon name="shuffle" size={16} /> Ordre tiré au sort à chaque visite. Résumés tirés des programmes officiels.</p>
    </Feuille>
  );
}

function Dialogues() {
  const { dialogue } = useUI();
  if (!dialogue) return null;
  switch (dialogue.type) {
    case 'signaler-message':
    case 'signaler-erreur':
      return <Signaler d={dialogue} />;
    case 'reglages-lecture':
      return <ReglagesLecture />;
    case 'pseudo':
      return <Pseudo />;
    case 'supprimer-compte':
      return <SupprimerCompte />;
    case 'accessibilite':
      return <Accessibilite />;
    case 'demander-verif':
      return <DemanderVerif texte={dialogue.texte} />;
    case 'question':
      return <PoserQuestion />;
    case 'parole':
      return <DemanderParole />;
    case 'autres-candidats':
      return <AutresCandidats d={dialogue} />;
  }
}

/** The live debate keeps playing as audio only when you leave the live page. */
function MiniLecteur() {
  const { direct, setDirect } = useUI();
  const pathname = usePathname();
  const [pause, setPause] = useState(false);
  if (!direct || pathname.startsWith('/debats/direct')) return null;
  const parle = CANDIDATS_PAR_ID[DIRECT.parle];
  return (
    <div className="mini-lecteur" role="region" aria-label="Débat en direct, audio seul">
      <Link href="/debats/direct" className="mini-lecteur__lien">
        <span className="mini-lecteur__ondes" aria-hidden><Icon name="audio-lines" size={20} /></span>
        <span className="mini-lecteur__txt">
          <strong>{nomComplet(parle)} parle</strong>
          <span>Audio seul · {DIRECT.titre}</span>
        </span>
      </Link>
      <button type="button" className="mini-lecteur__btn" onClick={() => setPause(!pause)} aria-label={pause ? 'Reprendre le direct' : 'Mettre en pause'}>
        <Icon name={pause ? 'play' : 'pause'} size={20} />
      </button>
      <button type="button" className="mini-lecteur__btn" onClick={() => setDirect(false)} aria-label="Arrêter le direct">
        <Icon name="x" size={20} />
      </button>
    </div>
  );
}

export function Superpositions() {
  return (
    <>
      <MiniLecteur />
      <BulleGlossaire />
      <Dialogues />
      <Toasts />
    </>
  );
}
