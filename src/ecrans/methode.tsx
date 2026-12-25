'use client';
// Méthode: D15/M27 neutrality rules, M26 speaking time, M30 moderation charter, M31 accessibility & eco-design.
import { useEffect } from 'react';
import { Link } from '../components/Lien';
import { Icon, type IconName } from '../components/icons/Icon';
import { Bandeau, Bouton, FilAriane, Interrupteur, Portrait, Sources } from '../components/ui';
import { Page } from '../components/layout/Layout';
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
    <Page className="methode">
      <Bandeau titre="Comment VoxPop reste neutre" intro="Les mêmes règles pour chaque candidat, et tu peux les vérifier." motif="lune" />
      <div className="methode__grille">
        <div className="methode__col">
          <section aria-labelledby="h-regles">
            <h2 className="titre-section" id="h-regles">Nos règles</h2>
            <ul className="carte liste-regles">
              {REGLES.map((r) => (
                <li key={r.texte}><span className={cx('pastille', `teinte-${r.teinte}`)}><Icon name={r.icone} size={20} /></span>{r.texte}</li>
              ))}
            </ul>
          </section>
          <div className="grille-2">
            <section className="carte carte-pad encart-qui">
              <h2><Icon name="users" size={20} /> Qui sommes-nous ?</h2>
              <p>Une association lancée par quatre personnes venues du journalisme, de l’éducation, de la com et du monde associatif.</p>
            </section>
            <section className="carte carte-pad encart-qui" id="financements">
              <h2><Icon name="hand-coins" size={20} /> Financements</h2>
              <p>Qui nous finance et combien : tout est ici. Aucun parti, aucun candidat.</p>
              <ul className="financements">
                <li><span>Fondations et bourses jeunesse</span><strong>58 %</strong></li>
                <li><span>Dons de particuliers</span><strong>27 %</strong></li>
                <li><span>Collectivités (appels à projets)</span><strong>15 %</strong></li>
              </ul>
            </section>
          </div>
          <section className="carte carte-pad encart-qui" id="propositions">
            <h2><Icon name="file-text" size={20} /> Les candidats et leurs propositions</h2>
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
          <ul className="carte liste-liens liste-liens--pastilles">
            <li><Link href="/methode/charte"><span className="pastille teinte-petrole"><Icon name="scroll-text" size={20} /></span> Charte de modération <Icon name="chevron-right" size={18} /></Link></li>
            <li><Link href="/methode/accessibilite"><span className="pastille teinte-sauge"><Icon name="leaf" size={20} /></span> Accessibilité et éco-conception <Icon name="chevron-right" size={18} /></Link></li>
            <li><Link href="/compte/donnees"><span className="pastille teinte-petrole"><Icon name="lock" size={20} /></span> Données personnelles <Icon name="chevron-right" size={18} /></Link></li>
          </ul>
        </div>
        <div className="methode__col">
          <section className="carte carte-pad methode__equite" aria-labelledby="h-equite">
            <div className="entete-section">
              <h2 className="sous-titre" id="h-equite"><Icon name="timer" size={20} /> Temps de parole</h2>
            </div>
            <p className="section-intro">À la télé et à la radio, les règles changent en trois étapes avant le vote.</p>
            <EtapesParole />
            <Link href="/methode/equite" className="lien-fleche">Lire les règles <Icon name="arrow-right" size={16} /></Link>
          </section>
          <section className="carte carte-pad encart-qui" id="photos">
            <h2><Icon name="user-round" size={20} /> Les photos des candidats</h2>
            <p>Elles viennent de Wikimedia Commons, sous licence libre. Nous les avons seulement recadrées, avec la même taille pour tous.</p>
            <ul className="credits-photos">
              {CREDITS_PHOTOS.map((c) => (
                <li key={c.candidat}>
                  <Portrait src={CANDIDATS_PAR_ID[c.candidat].photo} taille={32} />
                  <span>
                    <a href={c.page} target="_blank" rel="noopener noreferrer">{nomComplet(CANDIDATS_PAR_ID[c.candidat])}</a>, {c.annee}, par {c.auteur}. Licence <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer">{c.licence}</a>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="carte carte-pad encart-qui" id="voix">
            <h2><Icon name="headphones" size={20} /> Les voix des vidéos</h2>
            <p>
              Ce sont des voix de synthèse, créées avec Qwen3-TTS. La voix d’homme est adaptée d’un enregistrement du corpus{' '}
              <a href="https://openslr.org/146/" target="_blank" rel="noopener noreferrer">CML-TTS</a>, sous licence{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
            </p>
          </section>
        </div>
      </div>
    </Page>
  );
}

/* ---------- M26 · Équité ---------- */

export function Equite() {
  return (
    <Page className="equite" etroite>
      <FilAriane miettes={[{ label: 'Notre méthode', to: '/methode' }, { label: 'Temps de parole' }]} />
      <h1 className="titre-page">Qui parle, et combien de temps</h1>
      <p className="section-intro">Avant une présidentielle, l’Arcom vérifie que les chaînes de télé et de radio laissent une place à chaque candidat.</p>
      <section className="carte carte-pad" aria-labelledby="h-etapes">
        <h2 className="sous-titre" id="h-etapes">Trois étapes, de plus en plus strictes</h2>
        <EtapesParole />
      </section>
      <section className="carte carte-pad" aria-labelledby="h-chez-nous">
        <h2 className="sous-titre" id="h-chez-nous">Et sur VoxPop ?</h2>
        <p>Nos débats n’ont pas encore commencé. Pour chacun, tu verras ici qui a été invité, qui est venu et combien de temps chaque personne a parlé.</p>
      </section>
      <Sources titre="Source" texte={SOURCE_PAROLE.texte} url={SOURCE_PAROLE.url} />
      <p className="note-tirage"><Icon name="info" size={16} /> L’Arcom a publié ces règles avant que le premier tour soit avancé au 11 avril. Les dates exactes de chaque étape peuvent donc changer.</p>
    </Page>
  );
}

/* ---------- M30 · Charte ---------- */

export function Charte() {
  return (
    <Page className="charte" etroite>
      <FilAriane miettes={[{ label: 'Notre méthode', to: '/methode' }, { label: 'Charte de modération' }]} />
      <p className="surtitre">Charte de modération</p>
      <h1 className="titre-page">Débattre dans le respect</h1>
      <ol className="carte regles-charte">
        <li><span>1</span>On critique des idées, jamais des personnes</li>
        <li><span>2</span>Pas d’insulte, de harcèlement ou de discrimination</li>
        <li><span>3</span>On cite ses sources quand on affirme un fait</li>
        <li><span>4</span>Pas de données personnelles dans les messages</li>
      </ol>
      <section className="carte carte-pad">
        <h2 className="sous-titre"><Icon name="shield-check" size={20} /> Qui modère ?</h2>
        <p>Des modérateurs sont là pendant chaque direct et relisent les questions avant publication.</p>
      </section>
      <section aria-labelledby="h-sanctions">
        <h2 className="titre-section" id="h-sanctions">En cas de non-respect</h2>
        <ol className="sanctions">
          <li className="carte"><span className="pastille teinte-moutarde">1</span>Message masqué</li>
          <li className="carte"><span className="pastille teinte-rose">2</span>Avertissement</li>
          <li className="carte"><span className="pastille teinte-terracotta">3</span>Chat suspendu</li>
        </ol>
      </section>
      <details className="carte carte-pad historique">
        <summary><span><strong>Version du 21 octobre</strong><span>Historique des modifications</span></span><Icon name="chevron-down" size={18} /></summary>
        <ul>
          <li><strong>21 octobre :</strong> ajout de la règle sur les données personnelles.</li>
          <li><strong>2 octobre :</strong> première version, publiée avant le premier débat.</li>
        </ul>
      </details>
    </Page>
  );
}

/* ---------- M31 · Accessibilité et sobriété ---------- */

export function Accessibilite() {
  const { prefs, setPref } = useStore();
  const { ouvrir } = useUI();
  return (
    <Page className="accessibilite" etroite>
      <FilAriane miettes={[{ label: 'Notre méthode', to: '/methode' }, { label: 'Accessibilité et éco-conception' }]} />
      <h1 className="titre-page">Accessibilité et sobriété</h1>
      <section aria-labelledby="h-a11y">
        <h2 className="titre-section" id="h-a11y">Accessibilité</h2>
        <div className="carte carte-pad encart-audit">
          <span className="pastille teinte-moutarde"><Icon name="accessibility" size={20} /></span>
          <span><strong>Conformité RGAA : audit à venir</strong>La déclaration d’accessibilité sera publiée après l’audit.</span>
        </div>
        <ul className="carte liste-engagements">
          <li><Icon name="captions" size={20} /> Sous-titres sur toutes les vidéos, chapitres sur les décryptages</li>
          <li><Icon name="ear" size={20} /> Navigation au clavier et au lecteur d’écran</li>
          <li><Icon name="type" size={20} /> Texte agrandi et thème sombre dans les réglages</li>
        </ul>
        <Bouton variante="contour" icone="flag" onClick={() => ouvrir({ type: 'accessibilite' })}>Signaler un problème d’accessibilité</Bouton>
      </section>
      <section aria-labelledby="h-eco">
        <h2 className="titre-section" id="h-eco">Éco-conception</h2>
        <ul className="carte liste-engagements">
          <li><Icon name="headphones" size={20} /> Mode audio seul et qualité vidéo adaptative</li>
          <li><Icon name="timer" size={20} /> Vidéos de 90 s maximum, images compressées</li>
          <li><Icon name="circle-play" size={20} /> Pas de lecture automatique, sauf pour les shorts</li>
          <li className="ligne-reglage">
            <span><Icon name="moon" size={20} /> Thème sombre optionnel</span>
            <Interrupteur label="Thème sombre" actif={prefs.theme === 'sombre'} onChange={(v) => setPref('theme', v ? 'sombre' : 'clair')} />
          </li>
        </ul>
      </section>
    </Page>
  );
}
