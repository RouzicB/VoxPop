'use client';
// Méthode: D15/M27 neutrality rules, M26 speaking time, M30 moderation charter, M31 accessibility & eco-design.
import { useEffect } from 'react';
import { Link } from '../components/Lien';
import { Icon, type IconName } from '../components/icons/Icon';
import { Bouton, Interrupteur, Portrait, Sources } from '../components/ui';
import { CadreCompte } from '../components/CadreCompte';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, useAncre } from '../lib/utils';
import { REGLES_PAROLE, SOURCE_PAROLE } from '../data/debats';
import { CANDIDATS, CANDIDATS_PAR_ID, nomComplet } from '../data/candidats';
import { CREDITS_PHOTOS } from '../data/credits';
import { MISE_A_JOUR } from '../data/themes';

const REGLES: { icone: IconName; teinte: string; texte: string }[] = [
  { icone: 'shuffle', teinte: 'petrole', texte: 'Ordre tiré au sort à chaque visite' },
  { icone: 'columns-2', teinte: 'sauge', texte: 'Même format et même place pour chaque candidat' },
  { icone: 'users', teinte: 'rose', texte: 'Tous les candidats invités à chaque débat' },
  { icone: 'timer', teinte: 'moutarde', texte: 'Temps de parole compté et publié' },
];

function EtapesParole() {
  return (
    <ol className="paliers">
      {REGLES_PAROLE.map((r, i) => (
        <li key={r.nom}>
          <span className="paliers__num" aria-hidden>{i + 1}</span>
          <div>
            <p className="paliers__quand">{r.periode}</p>
            <strong>{r.nom}</strong>
            <p>{r.texte}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Methode() {
  const ancre = useAncre();
  useEffect(() => {
    if (ancre) setTimeout(() => document.getElementById(ancre)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }, [ancre]);
  return (
    <CadreCompte page="methode" sujet="neutralite" titre="Comment VoxPop reste neutre">
      <section className="panneau__section" aria-labelledby="h-regles">
        <h2 id="h-regles">Nos règles</h2>
        <ul className="liste-regles">
          {REGLES.map((r) => (
            <li key={r.texte}><span className={cx('pastille', `teinte-${r.teinte}`)}><Icon name={r.icone} size={20} /></span>{r.texte}</li>
          ))}
        </ul>
      </section>

      <div className="panneau__section panneau__duo">
        <section>
          <h2>Qui sommes-nous ?</h2>
          <p>Une association lancée par quatre personnes venues du journalisme, de l’éducation, de la com et du monde associatif.</p>
        </section>
        <section id="financements">
          <h2>Financements</h2>
          <p>Qui nous finance et combien : tout est ici. Aucun parti, aucun candidat.</p>
          <ul className="financements">
            <li><span>Fondations et bourses jeunesse</span><strong>58 %</strong></li>
            <li><span>Dons de particuliers</span><strong>27 %</strong></li>
            <li><span>Collectivités (appels à projets)</span><strong>15 %</strong></li>
          </ul>
        </section>
      </div>

      <section className="panneau__section" aria-labelledby="h-equite">
        <h2 id="h-equite">Temps de parole</h2>
        <p>À la télé et à la radio, les règles changent en trois étapes avant le vote.</p>
        <EtapesParole />
        <Link href="/methode/equite" className="lien-fleche">Lire les règles <Icon name="arrow-right" size={16} /></Link>
      </section>

      <section className="panneau__section panneau__lecture-longue" id="propositions" aria-labelledby="h-propositions">
        <h2 id="h-propositions">Les candidats et leurs propositions</h2>
        <p>
          VoxPop présente les {CANDIDATS.length} candidats portés ou soutenus par les partis du site. D’autres personnes ont annoncé leur candidature : la liste officielle sera publiée par le Conseil constitutionnel, après la vérification des 500 parrainages.
        </p>
        <p>
          Chaque proposition est résumée en une phrase à partir d’un document du candidat ou de son parti, publié en 2024 ou après. Le lien vers ce document est sur la page de la proposition. Quand nous n’avons rien trouvé, nous l’écrivons. Les effets, avantages et limites sont rédigés par VoxPop, avec le même plan pour tous.
        </p>
        <p>
          Fiches relues le {MISE_A_JOUR}. Pour retrouver les documents, nous nous sommes aidés de <a href="https://programmes-2027.fr" target="_blank" rel="noopener noreferrer">programmes-2027.fr</a>.
        </p>
      </section>

      <section className="panneau__section" id="photos" aria-labelledby="h-photos">
        <h2 id="h-photos">Les photos des candidats</h2>
        <p>Elles viennent de Wikimedia Commons, sous licence libre. Nous les avons seulement recadrées, avec la même taille pour tous.</p>
        <ul className="credits-photos">
          {CREDITS_PHOTOS.map((c) => (
            <li key={c.candidat}>
              <Portrait src={CANDIDATS_PAR_ID[c.candidat].photo} taille={36} />
              <span>
                <a href={c.page} target="_blank" rel="noopener noreferrer">{nomComplet(CANDIDATS_PAR_ID[c.candidat])}</a>, {c.annee}, par {c.auteur}. Licence <a className={c.licence.startsWith('CC') ? 'insecable' : undefined} href={c.licenceUrl} target="_blank" rel="noopener noreferrer">{c.licence}</a>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panneau__section" id="voix" aria-labelledby="h-voix">
        <h2 id="h-voix">Les voix des vidéos</h2>
        <p>
          Ce sont des voix de synthèse, créées avec Qwen3-TTS. La voix d’homme est adaptée d’un enregistrement du corpus{' '}
          <a href="https://openslr.org/146/" target="_blank" rel="noopener noreferrer">CML-TTS</a>, sous licence{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
        </p>
      </section>

      <section className="panneau__section mobile-only" aria-label="À lire aussi">
        <ul className="liste-liens">
          <li><Link href="/methode/charte"><Icon name="scroll-text" size={20} /> Charte de modération <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/methode/accessibilite"><Icon name="leaf" size={20} /> Accessibilité et éco-conception <Icon name="chevron-right" size={18} /></Link></li>
          <li><Link href="/compte/donnees"><Icon name="lock" size={20} /> Données personnelles <Icon name="chevron-right" size={18} /></Link></li>
        </ul>
      </section>
    </CadreCompte>
  );
}

/* ---------- M26 · Équité ---------- */

export function Equite() {
  return (
    <CadreCompte page="methode" sujet="equite" titre="Qui parle, et combien de temps">
      <section className="panneau__section" aria-labelledby="h-etapes">
        <h2 id="h-etapes">Trois étapes, de plus en plus strictes</h2>
        <p>Avant une présidentielle, l’Arcom vérifie que les chaînes de télé et de radio laissent une place à chaque candidat.</p>
        <EtapesParole />
      </section>
      <section className="panneau__section" aria-labelledby="h-chez-nous">
        <h2 id="h-chez-nous">Et sur VoxPop ?</h2>
        <p>Nos débats n’ont pas encore commencé. Pour chacun, tu verras ici qui a été invité, qui est venu et combien de temps chaque personne a parlé.</p>
      </section>
      <section className="panneau__section" aria-label="Source">
        <Sources titre="Source" texte={SOURCE_PAROLE.texte} url={SOURCE_PAROLE.url} />
      </section>
      <p className="note-tirage panneau__note"><Icon name="info" size={16} /> L’Arcom a publié ces règles avant que le premier tour soit avancé au 11 avril. Les dates exactes de chaque étape peuvent donc changer.</p>
    </CadreCompte>
  );
}

/* ---------- M30 · Charte ---------- */

export function Charte() {
  return (
    <CadreCompte page="methode" sujet="charte" titre="Débattre dans le respect">
      <section className="panneau__section" aria-labelledby="h-quatre">
        <h2 id="h-quatre">Quatre règles pour tout le monde</h2>
        <ol className="liste-regles">
          <li><span className="pastille teinte-moutarde">1</span>On critique des idées, jamais des personnes</li>
          <li><span className="pastille teinte-moutarde">2</span>Pas d’insulte, de harcèlement ou de discrimination</li>
          <li><span className="pastille teinte-moutarde">3</span>On cite ses sources quand on affirme un fait</li>
          <li><span className="pastille teinte-moutarde">4</span>Pas de données personnelles dans les messages</li>
        </ol>
      </section>
      <div className="panneau__section panneau__duo">
        <section aria-labelledby="h-modere">
          <h2 id="h-modere">Qui modère ?</h2>
          <p>Des modérateurs sont là pendant chaque direct et relisent les questions avant publication.</p>
        </section>
        <section aria-labelledby="h-sanctions">
          <h2 id="h-sanctions">En cas de non-respect</h2>
          <ol className="sanctions">
            <li><span className="pastille teinte-moutarde">1</span>Message masqué</li>
            <li><span className="pastille teinte-rose">2</span>Avertissement</li>
            <li><span className="pastille teinte-terracotta">3</span>Chat suspendu</li>
          </ol>
        </section>
      </div>
      <details className="panneau__section historique">
        <summary><span><strong>Version du 21 octobre</strong><span>Historique des modifications</span></span><Icon name="chevron-down" size={18} /></summary>
        <ul>
          <li><strong>21 octobre :</strong> ajout de la règle sur les données personnelles.</li>
          <li><strong>2 octobre :</strong> première version, publiée avant le premier débat.</li>
        </ul>
      </details>
    </CadreCompte>
  );
}

/* ---------- M31 · Accessibilité et sobriété ---------- */

export function Accessibilite() {
  const { prefs, setPref } = useStore();
  const { ouvrir } = useUI();
  return (
    <CadreCompte
      page="methode"
      sujet="accessibilite"
      titre="Accessibilité et sobriété"
      action={<Bouton variante="contour" icone="flag" onClick={() => ouvrir({ type: 'accessibilite' })}>Signaler un problème</Bouton>}
    >
      <div className="panneau__section panneau__duo">
        <section aria-labelledby="h-a11y">
          <h2 id="h-a11y">Accessibilité</h2>
          <ul className="liste-engagements">
            <li><Icon name="captions" size={20} /> Sous-titres sur toutes les vidéos, chapitres sur les décryptages</li>
            <li><Icon name="ear" size={20} /> Navigation au clavier et au lecteur d’écran</li>
            <li><Icon name="type" size={20} /> <span>Texte agrandi et thème sombre dans <Link href="/compte">les préférences</Link></span></li>
          </ul>
        </section>
        <section aria-labelledby="h-eco">
          <h2 id="h-eco">Éco-conception</h2>
          <ul className="liste-engagements">
            <li><Icon name="headphones" size={20} /> Mode audio seul et qualité vidéo adaptative</li>
            <li><Icon name="timer" size={20} /> Vidéos de 90 s maximum, images compressées</li>
            <li><Icon name="circle-play" size={20} /> Pas de lecture automatique, sauf pour les shorts</li>
            <li className="ligne-reglage">
              <span><Icon name="moon" size={20} /> Thème sombre optionnel</span>
              <Interrupteur label="Thème sombre" actif={prefs.theme === 'sombre'} onChange={(v) => setPref('theme', v ? 'sombre' : 'clair')} />
            </li>
          </ul>
        </section>
      </div>
      <p className="note-tirage panneau__note"><Icon name="accessibility" size={16} /> Conformité RGAA : l’audit est à venir. La déclaration d’accessibilité sera publiée après.</p>
    </CadreCompte>
  );
}
