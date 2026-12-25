'use client';
// Méthode: D15/M27 neutrality rules, M26 fairness counter, M30 moderation charter, M31 accessibility & eco-design.
import { useEffect, useState } from 'react';
import { Link } from '../components/Lien';
import { Icon, type IconName } from '../components/icons/Icon';
import { Bandeau, Bouton, FilAriane, Interrupteur, Portrait, Segment } from '../components/ui';
import { Page } from '../components/layout/Layout';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { cx, useAncre, useTirage } from '../lib/utils';
import { EQUITE } from '../data/debats';
import { CANDIDATS_PAR_ID, nomComplet } from '../data/candidats';

const REGLES: { icone: IconName; teinte: string; texte: string }[] = [
  { icone: 'shuffle', teinte: 'petrole', texte: 'Ordre tiré au sort à chaque visite' },
  { icone: 'columns-2', teinte: 'sauge', texte: 'Même format et même place pour chaque candidat' },
  { icone: 'users', teinte: 'rose', texte: 'Tous les candidats invités à chaque débat' },
  { icone: 'timer', teinte: 'moutarde', texte: 'Temps de parole compté et publié' },
];

function Compteur({ max, complet }: { max?: number; complet?: boolean }) {
  const [vue, setVue] = useState<'temps' | 'invitations'>('temps');
  const { ordre: lignes, attente } = useTirage(EQUITE.temps, 'equite');
  const visibles = max ? lignes.slice(0, max) : lignes;
  const plafond = Math.max(...EQUITE.temps.map((l) => l.minutes));
  return (
    <div className="compteur-equite">
      <Segment
        label="Compteur d’équité"
        valeur={vue}
        onChange={setVue}
        options={[{ v: 'temps', label: 'Temps de parole', icone: 'timer' }, { v: 'invitations', label: 'Invitations', icone: 'users' }]}
      />
      <ul key={String(attente)} className={cx('barres-equite', attente)}>
        {visibles.map((l) => {
          const c = CANDIDATS_PAR_ID[l.candidat];
          return (
            <li key={l.candidat}>
              <Portrait src={c.photo} taille={28} />
              <span className="barres-equite__nom">{nomComplet(c)}</span>
              <strong>{vue === 'temps' ? `${l.minutes} min` : `${l.presences}/${l.invitations}`}</strong>
              <span className="barres-equite__barre" aria-hidden>
                <span style={{ width: `${vue === 'temps' ? (l.minutes / plafond) * 100 : (l.presences / l.invitations) * 100}%` }} />
              </span>
              {complet && vue === 'invitations' && (
                <span className="barres-equite__detail">Invité·e à {l.invitations} débats · présent·e à {l.presences}{l.presences < l.invitations ? ` · ${l.invitations - l.presences} refus` : ''}</span>
              )}
            </li>
          );
        })}
      </ul>
      {max && max < lignes.length && (
        <Link href="/methode/equite" className="lien-fleche">Voir les {lignes.length} candidats <Icon name="arrow-right" size={16} /></Link>
      )}
      <p className="note-tirage"><Icon name="info" size={14} /> {EQUITE.source}{max ? ' Ordre tiré au sort.' : ''}</p>
    </div>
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
              <h2><Icon name="users" size={20} /> Qui sommes-nous ?</h2>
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
          <section className="carte carte-pad encart-qui" id="voix">
            <h2><Icon name="headphones" size={20} /> Les voix des vidéos</h2>
            <p>
              Ce sont des voix de synthèse, créées avec Qwen3-TTS. La voix d’homme est adaptée d’un enregistrement du corpus{' '}
              <a href="https://openslr.org/146/" target="_blank" rel="noopener noreferrer">CML-TTS</a>, sous licence{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
            </p>
          </section>
          <ul className="carte liste-liens liste-liens--pastilles">
            <li><Link href="/methode/charte"><span className="pastille teinte-petrole"><Icon name="scroll-text" size={20} /></span> Charte de modération <Icon name="chevron-right" size={18} /></Link></li>
            <li><Link href="/methode/accessibilite"><span className="pastille teinte-sauge"><Icon name="leaf" size={20} /></span> Accessibilité et éco-conception <Icon name="chevron-right" size={18} /></Link></li>
            <li><Link href="/compte/donnees"><span className="pastille teinte-petrole"><Icon name="lock" size={20} /></span> Données personnelles <Icon name="chevron-right" size={18} /></Link></li>
          </ul>
        </div>
        <section className="carte carte-pad methode__equite" aria-labelledby="h-equite">
          <div className="entete-section">
            <h2 className="sous-titre" id="h-equite"><Icon name="chart-no-axes-column" size={20} /> Compteur d’équité</h2>
            <span className="etiquette">{EQUITE.debats} débats</span>
          </div>
          <Compteur max={4} />
        </section>
      </div>
    </Page>
  );
}

/* ---------- M26 · Équité ---------- */

export function Equite() {
  return (
    <Page className="equite" etroite>
      <FilAriane miettes={[{ label: 'Notre méthode', to: '/methode' }, { label: 'Compteur d’équité' }]} />
      <h1 className="titre-page">Qui a été invité, qui a parlé</h1>
      <p className="section-intro">Depuis le premier débat, mis à jour après chaque émission.</p>
      <div className="carte carte-pad">
        <div className="entete-section">
          <h2 className="sous-titre">Temps de parole cumulé</h2>
          <span className="etiquette">{EQUITE.debats} débats</span>
        </div>
        <Compteur complet />
      </div>
      <p className="note-tirage"><Icon name="shuffle" size={16} /> Ordre tiré au sort à chaque visite. Un refus d’invitation est affiché tel quel, sans commentaire.</p>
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
        <h2 className="sous-titre"><Icon name="shield-check" size={20} /> Qui modère ?</h2>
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
          <li><strong>21 octobre</strong> — Ajout de la règle sur les données personnelles.</li>
          <li><strong>2 octobre</strong> — Première version, publiée avant le premier débat.</li>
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
          <li><Icon name="captions" size={20} /> Sous-titres et transcriptions sur toutes les vidéos</li>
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
          <li><Icon name="circle-play" size={20} /> Pas de lecture automatique</li>
          <li className="ligne-reglage">
            <span><Icon name="moon" size={20} /> Thème sombre optionnel</span>
            <Interrupteur label="Thème sombre" actif={prefs.theme === 'sombre'} onChange={(v) => setPref('theme', v ? 'sombre' : 'clair')} />
          </li>
        </ul>
      </section>
    </Page>
  );
}
