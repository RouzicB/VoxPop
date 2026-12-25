// Spoken text and on-screen visual of every VoxPop video. One entry per scene: [text said, visual].
// The title scene (first) and the sources scene (last) are added by the renderer.
// Visuals:
//   ico(icon, label)            big icon and a short label
//   num(value, label)           big number
//   liste(...items)             items appearing one after the other
//   duel([icon, a], [icon, b])  two cards side by side
//   etape(n, icon, label)       numbered step
//   barres([label, %, text]…)   horizontal bars
//   photo(file, label)          photo from src/assets/img
const ico = (i, t) => ({ v: 'ico', i, t });
const num = (n, t) => ({ v: 'num', n, t });
const liste = (...l) => ({ v: 'liste', l });
const duel = (a, b) => ({ v: 'duel', a, b });
const etape = (n, i, t) => ({ v: 'etape', n, i, t });
const barres = (...l) => ({ v: 'barres', l });
const photo = (p, t) => ({ v: 'photo', p, t });

export const DECRYPTAGES = {
  'bases-du-scrutin': [
    ['L’élection présidentielle désigne la personne qui dirige l’État, pour cinq ans.'],
    ['Tu votes pour une personne, pas pour une liste. C’est le suffrage universel direct : chaque électeur compte pour une voix.', ico('vote', '1 électeur = 1 voix')],
    ['Il y a deux tours au maximum. Au premier, tous les candidats sont en lice. Un candidat qui dépasse la moitié des voix exprimées est élu tout de suite.', num('50 %', 'des voix exprimées à dépasser')],
    ['Sinon, les deux premiers s’affrontent deux semaines plus tard. Celui qui a le plus de voix gagne.', duel(['user-round', '1er du premier tour'], ['user-round', '2e du premier tour'])],
    ['Pour participer, il faut être français, avoir dix-huit ans et être inscrit sur les listes électorales.', liste('Être français·e', 'Avoir 18 ans', 'Être inscrit·e')],
    ['Dernière règle : un président ne peut pas faire plus de deux mandats de suite.', num('2', 'mandats de suite, au maximum')],
  ],
  'qui-peut-se-presenter': [
    ['Qui peut devenir candidat à la présidentielle ? Le Conseil constitutionnel vérifie plusieurs conditions.'],
    ['D’abord, il faut avoir la nationalité française, au moins dix-huit ans, et ne pas être privé de ses droits civiques.', liste('Nationalité française', '18 ans ou plus', 'Droits civiques')],
    ['Ensuite, il faut réunir cinq cents parrainages d’élus. Ce sont des maires, des députés, des sénateurs ou des conseillers départementaux et régionaux.', num('500', 'parrainages d’élus')],
    ['Ces signatures doivent venir d’au moins trente départements différents. Et un même département ne peut pas en fournir plus de cinquante.', duel(['map', '30 départements minimum'], ['users', '50 signatures maximum par département'])],
    ['Il faut aussi déclarer son patrimoine, c’est-à-dire ce que l’on possède. Cette déclaration est rendue publique avant le premier tour.', ico('wallet', 'Patrimoine déclaré et publié')],
    ['Enfin, le Conseil constitutionnel vérifie tout, puis publie la liste officielle des candidats.', ico('landmark', 'Liste officielle publiée')],
  ],
  'second-tour': [
    ['Comment marche le second tour ? On reprend depuis le début.'],
    ['Le premier tour départage tous les candidats. Pour gagner tout de suite, il faut plus de la moitié des voix exprimées.', num('50 %', 'des voix exprimées à dépasser')],
    ['Sous la Cinquième République, aucun candidat n’y est arrivé au suffrage universel direct. Il y a toujours eu un second tour.', num('0', 'victoire dès le premier tour')],
    ['Seuls les deux premiers restent. Ils s’affrontent deux semaines plus tard.', duel(['user-round', 'Finaliste 1'], ['user-round', 'Finaliste 2'])],
    ['Entre les deux tours, la campagne continue. C’est souvent le moment d’un grand débat télévisé.', photo('debat-emploi', 'Deux semaines de campagne')],
    ['Au second tour, celui qui a le plus de voix gagne. Les votes blancs sont comptés, mais pas dans les suffrages exprimés.', ico('vote', 'Le plus de voix l’emporte')],
  ],
  'vote-blanc': [
    ['Le vote blanc, est-ce que ça compte ? Oui, et non.'],
    ['Voter blanc, c’est mettre dans l’urne une enveloppe vide, ou un bulletin blanc, sans aucun nom.', ico('mail', 'Une enveloppe vide ou un papier blanc')],
    ['Depuis deux mille quatorze, les votes blancs sont comptés à part des votes nuls. Leur nombre est publié avec les résultats.', num('2014', 'Les blancs sont comptés à part')],
    ['Mais ils n’entrent pas dans les suffrages exprimés. Les pourcentages des candidats sont donc calculés sans eux.', duel(['circle-check', 'Compté'], ['circle-x', 'Pas dans les exprimés'])],
    ['À ne pas confondre avec le vote nul : un bulletin raturé, déchiré, ou avec un mot écrit dessus.', ico('file-text', 'Nul = bulletin abîmé ou annoté')],
    ['Et même si les votes blancs étaient très nombreux, l’élection ne serait pas annulée.', ico('scale', 'Il n’annule pas l’élection')],
  ],
  procuration: [
    ['Tu ne peux pas aller voter ? Une personne de confiance peut le faire à ta place. C’est la procuration.'],
    ['Première étape : fais ta demande en ligne, sur le site officiel Ma Procuration.', etape(1, 'smartphone', 'La demande sur maprocuration.gouv.fr')],
    ['Deuxième étape : va dans un commissariat ou une gendarmerie avec ta pièce d’identité, pour valider la demande. Si tu as une identité numérique certifiée France Identité, tu peux tout faire en ligne.', etape(2, 'shield-check', 'La validation, sur place ou en ligne')],
    ['Troisième étape : le jour du vote, la personne se rend dans ton bureau de vote, avec sa propre pièce d’identité.', etape(3, 'vote', 'Le vote, dans ton bureau à toi')],
    ['Elle peut être inscrite dans une autre commune que la tienne. Mais elle ne peut avoir qu’une seule procuration faite en France.', num('1', 'procuration par personne, en France')],
    ['Fais ta demande le plus tôt possible : il faut du temps pour qu’elle arrive à ta mairie.', ico('clock', 'N’attends pas la dernière semaine')],
  ],
  'conseil-constitutionnel': [
    ['Qui surveille l’élection présidentielle ? C’est le Conseil constitutionnel.'],
    ['Il compte neuf membres, nommés pour neuf ans.', num('9', 'membres, nommés pour 9 ans')],
    ['Avant le vote, il vérifie les parrainages et publie la liste des candidats.', ico('list-checks', 'Avant : la liste des candidats')],
    ['Le jour du vote, ses délégués passent dans des bureaux. Ils contrôlent que tout se déroule dans les règles.', ico('eye', 'Pendant : le contrôle des bureaux')],
    ['Ensuite, il examine les réclamations. En cas de problème grave, il peut annuler les résultats d’un bureau de vote.', ico('scan-search', 'Après : les réclamations')],
    ['Enfin, c’est lui qui proclame les résultats officiels.', ico('landmark', 'Il proclame les résultats')],
  ],
  'lire-les-resultats': [
    ['Un soir d’élection, les chiffres défilent. Voici comment les lire.'],
    ['Il y a trois nombres à connaître. Les inscrits sont toutes les personnes sur les listes électorales. Les votants sont celles qui ont voté. Les exprimés sont les votes pour un candidat.', barres(['Inscrits', 100, '1 000'], ['Votants', 75, '750'], ['Exprimés', 72, '720'])],
    ['L’abstention se calcule sur les inscrits. Dans notre exemple, deux cent cinquante personnes sur mille n’ont pas voté : vingt-cinq pour cent.', num('25 %', 'd’abstention dans notre exemple')],
    ['Le score d’un candidat se calcule sur les exprimés, sans les blancs ni les nuls.', ico('chart-no-axes-column', 'Score = voix ÷ exprimés')],
    ['Donc trente pour cent des exprimés, ce n’est pas trente pour cent des Français.', duel(['vote', '30 % des exprimés'], ['users', 'Pas 30 % des Français'])],
    ['À vingt heures, les médias annoncent des estimations. Les résultats définitifs arrivent plus tard.', ico('clock', '20 h : des estimations')],
  ],
  'apres-election': [
    ['L’élection est finie. Et maintenant, que se passe-t-il ?'],
    ['D’abord, le Conseil constitutionnel proclame les résultats. Puis vient la passation de pouvoir, au palais de l’Élysée.', ico('landmark', 'Résultats, puis passation')],
    ['Le président nomme ensuite un Premier ministre. Celui-ci propose les membres du gouvernement.', ico('users', 'Un nouveau gouvernement')],
    ['Des élections législatives peuvent suivre. Elles désignent les cinq cent soixante-dix-sept députés de l’Assemblée nationale.', num('577', 'députés à l’Assemblée')],
    ['Si une majorité de députés soutient le président, ses projets passent plus facilement. Sinon, il faut négocier, texte par texte.', duel(['circle-check', 'Majorité : plus simple'], ['messages-square', 'Sans majorité : négocier'])],
    ['Une promesse de campagne n’est donc pas automatique. Beaucoup de mesures doivent être votées au Parlement.', ico('scroll-text', 'Beaucoup de mesures = une loi')],
  ],
  'qui-fait-quoi': [
    ['Député, sénateur, ministre : qui fait quoi ?'],
    ['Les députés sont cinq cent soixante-dix-sept. Les électeurs les choisissent directement, pour cinq ans. Ils siègent à l’Assemblée nationale.', num('577', 'députés, élus directement')],
    ['Les sénateurs sont trois cent quarante-huit. Ils sont élus pour six ans, par de grands électeurs. Ils représentent les territoires.', num('348', 'sénateurs, élus par des élus')],
    ['Députés et sénateurs ont deux grandes missions : voter les lois et contrôler le gouvernement.', liste('Voter les lois', 'Contrôler le gouvernement')],
    ['Les ministres, eux, ne sont pas élus à ce poste : ils sont nommés. Chacun s’occupe d’un domaine, comme l’éducation ou la santé.', ico('briefcase', 'Un ministre = un domaine')],
    ['Le Premier ministre coordonne toute l’équipe et fait appliquer les lois.', ico('users', 'Le Premier ministre coordonne')],
  ],
  'naissance-loi': [
    ['Comment naît une loi ? On suit le texte, de l’idée au Journal officiel.'],
    ['Si l’idée vient du gouvernement, c’est un projet de loi. Si elle vient d’un parlementaire, c’est une proposition de loi.', duel(['briefcase', 'Gouvernement : projet'], ['user-round', 'Parlementaire : proposition'])],
    ['Le texte est d’abord étudié en commission. Puis il est débattu et modifié en séance, avec des amendements.', ico('square-pen', 'Débat et amendements')],
    ['Il passe d’une chambre à l’autre, entre l’Assemblée nationale et le Sénat. C’est la navette.', duel(['landmark', 'Assemblée nationale'], ['landmark', 'Sénat'])],
    ['Si les deux chambres ne sont pas d’accord, une commission cherche un compromis. En dernier recours, le gouvernement peut donner le dernier mot à l’Assemblée.', ico('messages-square', 'Chercher un compromis')],
    ['Enfin, le président de la République promulgue la loi, et elle est publiée au Journal officiel.', ico('scroll-text', 'Promulguée, puis publiée')],
  ],
  'role-senat': [
    ['À quoi sert le Sénat ?'],
    ['Il compte trois cent quarante-huit sénateurs et sénatrices, élus pour six ans. Tous les trois ans, la moitié des sièges est renouvelée.', num('348', 'sièges, renouvelés par moitié')],
    ['Tu ne votes pas directement pour eux. Ils sont choisis par de grands électeurs, surtout des élus des communes.', ico('users', 'Élus par de grands électeurs')],
    ['Le Sénat vote les lois, comme l’Assemblée nationale. Il représente aussi les communes, les départements et les régions.', liste('Voter les lois', 'Contrôler le gouvernement', 'Représenter les territoires')],
    ['En cas de désaccord sur une loi ordinaire, l’Assemblée peut avoir le dernier mot.', ico('scale', 'L’Assemblée peut trancher')],
    ['Mais le Sénat, lui, ne peut pas être dissous. Et si le président de la République quitte ses fonctions, c’est le président du Sénat qui assure l’intérim.', ico('shield', 'Il ne peut pas être dissous')],
  ],
  'president-premier-ministre': [
    ['À la tête du pays, ils sont deux. Qui décide de quoi ?'],
    ['Le président est élu par les Français, pour cinq ans. Le Premier ministre est nommé par le président.', duel(['vote', 'Président : élu'], ['user-round', 'Premier ministre : nommé'])],
    ['Le président fixe les grandes orientations. Il représente la France à l’étranger, et il est le chef des armées.', liste('Grandes orientations', 'Diplomatie', 'Chef des armées')],
    ['Le Premier ministre dirige l’action du gouvernement. Il fait appliquer les lois.', liste('Dirige le gouvernement', 'Fait appliquer les lois')],
    ['Le gouvernement doit rendre des comptes à l’Assemblée nationale. Les députés peuvent le renverser, avec une motion de censure.', ico('scale', 'La motion de censure')],
    ['De son côté, le président peut dissoudre l’Assemblée. Les électeurs votent alors pour de nouveaux députés.', ico('rotate-ccw', 'La dissolution')],
  ],
  cohabitation: [
    ['La cohabitation, c’est quand le président et le Premier ministre viennent de camps opposés.'],
    ['Ça arrive quand les électeurs envoient à l’Assemblée une majorité opposée au président. Il nomme alors un Premier ministre soutenu par cette majorité.', duel(['user-round', 'Un président'], ['users', 'Une majorité opposée'])],
    ['C’est arrivé trois fois sous la Cinquième République : en mille neuf cent quatre-vingt-six, en quatre-vingt-treize, et en quatre-vingt-dix-sept.', liste('1986 – 1988', '1993 – 1995', '1997 – 2002')],
    ['Pendant une cohabitation, le Premier ministre conduit la politique intérieure : l’économie, l’école, la santé.', ico('briefcase', 'Premier ministre : l’intérieur')],
    ['Le président garde ses pouvoirs propres, avec un rôle important dans la défense et la diplomatie.', ico('globe', 'Président : défense, diplomatie')],
  ],
  'union-europeenne': [
    ['L’Union européenne, c’est vingt-sept pays qui décident de certaines règles ensemble.'],
    ['Trois institutions fabriquent les lois européennes : la Commission, le Parlement et le Conseil.', liste('La Commission', 'Le Parlement', 'Le Conseil')],
    ['La Commission propose les textes. Elle compte un commissaire par pays.', ico('lightbulb', 'La Commission propose')],
    ['Le Parlement européen les vote. Les électeurs choisissent ses députés tous les cinq ans. La France en a quatre-vingt-un.', num('81', 'députés européens français')],
    ['Le Conseil de l’Union les vote aussi. Il réunit les ministres de chaque pays.', ico('users', 'Le Conseil : les ministres')],
    ['Erasmus, les frais de téléphone à l’étranger, la qualité de l’air : ces sujets se décident en partie au niveau européen.', liste('Erasmus', 'Téléphone à l’étranger', 'Qualité de l’air')],
  ],
  'inscription-listes': [
    ['Pour pouvoir voter, il faut être inscrit sur les listes électorales de ta commune.'],
    ['Si tu as fait ton recensement citoyen à seize ans, tu es normalement inscrit automatiquement à dix-huit ans.', num('18 ans', 'Inscription automatique')],
    ['Tu as déménagé ? L’inscription ne suit pas toute seule. Il faut la refaire dans ta nouvelle commune.', ico('map-pin', 'Nouvelle adresse = nouvelle inscription')],
    ['Ça se fait en ligne, sur le site Service Public, ou à la mairie. Prépare ta pièce d’identité et un justificatif de domicile.', liste('Pièce d’identité', 'Justificatif de domicile')],
    ['Attention à la date limite : c’est le sixième vendredi avant le scrutin.', ico('calendar', '6e vendredi avant le vote')],
    ['Tu as un doute ? Tu peux vérifier ta situation en ligne, gratuitement.', ico('scan-search', 'Vérifie ton inscription')],
  ],
  'jour-du-vote': [
    ['C’est ton premier vote ? Voici ce qui se passe, étape par étape.'],
    ['Va dans ton bureau de vote, indiqué sur ta carte électorale. Présente ta pièce d’identité. La carte électorale est utile, mais pas obligatoire.', etape(1, 'user-round', 'Présente ta pièce d’identité')],
    ['Prends une enveloppe et plusieurs bulletins, pour garder ton choix secret.', etape(2, 'file-text', 'Prends plusieurs bulletins')],
    ['Passe dans l’isoloir : c’est obligatoire. Glisse un seul bulletin dans l’enveloppe.', etape(3, 'lock', 'Passe par l’isoloir')],
    ['Devant l’urne, on vérifie ton nom. Tu déposes ton enveloppe, et on annonce : a voté !', etape(4, 'vote', 'Dépose ton enveloppe')],
    ['Pour finir, tu signes la liste d’émargement. C’est fait, tu as voté.', etape(5, 'square-pen', 'Signe la liste')],
  ],
  'voter-etudiant': [
    ['Tu étudies loin de chez toi ? Tu as deux solutions pour voter.'],
    ['Soit tu t’inscris dans ta ville d’études. Soit tu restes inscrit dans ta commune d’origine, et tu votes par procuration.', duel(['map-pin', 'M’inscrire ici'], ['users', 'Donner procuration'])],
    ['Pour changer de commune, fais ta demande en ligne, avec un justificatif de domicile. Si quelqu’un t’héberge, il te faudra une attestation de sa part.', ico('house', 'Un justificatif de domicile')],
    ['On ne peut être inscrit que dans une seule commune à la fois. La nouvelle inscription remplace l’ancienne.', num('1', 'seule commune d’inscription')],
    ['Pour la procuration, choisis une personne de confiance, qui pourra aller dans ton bureau de vote.', ico('user-round', 'Une personne de confiance')],
    ['Dans tous les cas, vérifie ton bureau de vote avant le jour J.', ico('scan-search', 'Vérifie ton bureau de vote')],
  ],
  'lire-programme': [
    ['Un programme peut dépasser cent pages. Voici comment le lire en cinq minutes.'],
    ['D’abord, choisis un sujet qui te concerne : le logement, les études, l’emploi. Va directement à ce chapitre.', liste('Logement', 'Études', 'Emploi')],
    ['Puis, sépare les objectifs des mesures. Aider les jeunes, c’est un objectif. Créer une aide précise, c’est une mesure.', duel(['lightbulb', 'Objectif : une intention'], ['list-checks', 'Mesure : une action'])],
    ['Pour chaque mesure, pose trois questions : qui est concerné, combien ça coûte, et quand ça commence.', liste('Pour qui ?', 'Combien ?', 'Quand ?')],
    ['Regarde aussi ce qui manque. Un sujet absent, c’est aussi une information.', ico('circle-help', 'Repère les absents')],
    ['Ensuite, compare le même sujet chez un autre candidat.', ico('scale', 'Compare le même sujet')],
  ],
  'chiffre-ou-pas': [
    ['Dans les programmes, certaines mesures sont chiffrées, d’autres non. Qu’est-ce que ça change ?'],
    ['Une mesure chiffrée annonce son coût, et parfois la façon de la payer : un impôt, une économie, ou de la dette.', liste('Un impôt', 'Une économie', 'De la dette')],
    ['Mais attention : ce chiffre vient souvent du candidat lui-même. C’est une estimation, pas une certitude.', ico('circle-alert', 'Une estimation, pas une certitude')],
    ['Pour vérifier, des organismes publics publient leurs propres analyses, comme la Cour des comptes.', ico('library', 'Des analyses indépendantes')],
    ['Et une mesure non chiffrée n’est pas forcément fausse. Il manque juste une information pour la juger.', duel(['circle-help', 'Non chiffré'], ['circle-x', 'Ne veut pas dire faux'])],
  ],
  'promesse-mesure': [
    ['Promesse, proposition, mesure : ces mots n’engagent pas tous de la même façon.'],
    ['Une promesse annonce une intention, souvent large. Par exemple : améliorer la vie des étudiants.', etape(1, 'quote', 'Promesse : une intention')],
    ['Une proposition est plus détaillée. Elle dit ce qui changerait, et pour qui.', etape(2, 'file-text', 'Proposition : une idée détaillée')],
    ['Une mesure se traduit par un texte officiel : une loi, un décret, ou une ligne dans le budget.', etape(3, 'scroll-text', 'Mesure : un texte officiel')],
    ['Pour une loi, le président ne décide pas seul. Le Parlement doit la voter.', ico('landmark', 'Une loi se vote au Parlement')],
    ['Alors, quand tu lis un programme, pose-toi la question : qui a le pouvoir de le faire ?', ico('circle-help', 'Qui peut le faire ?')],
  ],
  'comparer-sans-piege': [
    ['Comparer deux candidats, ça a l’air simple. Il y a pourtant quelques pièges.'],
    ['Premier piège : tout mélanger. Compare un sujet à la fois, avec la même question pour chacun.', etape(1, 'columns-2', 'Un sujet à la fois')],
    ['Deuxième piège : un chiffre donné sans aucune source. Tout seul, il ne prouve rien.', etape(2, 'library', 'Cherche la source')],
    ['Troisième piège : les durées. Un coût sur un an et un coût sur cinq ans ne se comparent pas directement.', barres(['Sur 1 an', 20, '1 Md€'], ['Sur 5 ans', 100, '5 Md€'])],
    ['Quatrième piège : l’ordre d’affichage. Le premier de la liste attire plus l’œil. C’est pour ça que VoxPop tire l’ordre au sort.', etape(4, 'shuffle', 'L’ordre est tiré au sort')],
  ],
  'fausse-info': [
    ['Une information te choque, et tout le monde la partage ? Prends trente secondes avant de la croire.'],
    ['Première question : qui parle ? Est-ce un média, un site officiel, ou un compte anonyme ?', etape(1, 'user-round', 'Qui parle ?')],
    ['Deuxième question : de quand date cette information ? Un vieux sujet circule souvent comme s’il était nouveau.', etape(2, 'calendar', 'De quand ça date ?')],
    ['Troisième question : qui d’autre en parle ? Si c’est vrai, d’autres sources sérieuses le disent aussi.', etape(3, 'newspaper', 'Qui d’autre en parle ?')],
    ['Méfie-toi aussi de tes émotions. La colère et la peur font partager plus vite.', ico('heart-pulse', 'Attention aux émotions')],
    ['Tu as un doute ? Ne partage pas, et vérifie d’abord.', ico('shield-check', 'Un doute ? Je ne partage pas')],
  ],
  'verifier-image': [
    ['Une photo peut être vraie, et raconter quand même une histoire fausse.'],
    ['Le piège le plus courant, c’est le contexte : une vraie image, mais prise ailleurs, ou des années plus tôt.', duel(['map-pin', 'Un autre lieu'], ['calendar', 'Une autre date'])],
    ['Pour vérifier, fais une recherche d’image inversée. Le moteur de recherche te montre où la photo est déjà apparue.', ico('scan-search', 'La recherche inversée')],
    ['Regarde la plus ancienne publication, et compare la légende.', ico('history', 'Remonte à l’origine')],
    ['Méfie-toi des recadrages, qui cachent une partie de la scène. Et des images créées par intelligence artificielle : observe les mains, les textes et les reflets.', liste('Les mains', 'Les textes', 'Les reflets')],
  ],
  sondages: [
    ['Les sondages sont partout. Mais qu’est-ce qu’ils disent vraiment ?'],
    ['Un institut interroge un échantillon, souvent autour de mille personnes, choisies pour ressembler à l’ensemble de la population.', num('≈ 1 000', 'personnes interrogées')],
    ['Le résultat a une marge d’erreur. Avec mille personnes, elle va jusqu’à environ trois points, en plus ou en moins.', num('± 3', 'points de marge d’erreur')],
    ['Donc si deux candidats sont à vingt-quatre et vingt-cinq pour cent, on ne peut pas dire qui est devant.', barres(['Candidat A', 72, '24 %'], ['Candidat B', 75, '25 %'])],
    ['Un sondage est une photo du moment, pas une prédiction.', ico('eye', 'Une photo, pas une prédiction')],
    ['En France, la Commission des sondages contrôle leur publication. Il est interdit d’en publier la veille et le jour du vote.', ico('shield-check', 'Interdits la veille et le jour J')],
  ],
  'financement-medias': [
    ['Qui paie l’information que tu lis ? La réponse aide à comprendre un média.'],
    ['Un média peut vivre de la publicité, des abonnements, d’aides publiques, ou de l’argent de ses propriétaires.', liste('Publicité', 'Abonnements', 'Aides publiques', 'Propriétaires')],
    ['Certains appartiennent à de grands groupes privés. D’autres sont indépendants, ou détenus par leurs journalistes.', duel(['briefcase', 'Groupe privé'], ['newspaper', 'Média indépendant'])],
    ['Le service public, comme France Télévisions ou Radio France, est surtout financé par l’État.', ico('radio', 'Service public : l’État')],
    ['Un propriétaire ne décide pas forcément du contenu. Mais c’est une information utile à connaître.', ico('lightbulb', 'Une info utile à connaître')],
    ['Où la trouver ? Dans les mentions légales, ou sur la page qui présente le média.', ico('info', 'Lis les mentions légales')],
  ],
  'pourquoi-sources': [
    ['Sur VoxPop, chaque contenu indique ses sources. Voici pourquoi.'],
    ['Une source, c’est le document d’où vient l’information : une loi, un rapport, ou un programme officiel.', liste('Une loi', 'Un rapport', 'Un programme officiel')],
    ['Elle te permet de vérifier par toi-même, sans nous croire sur parole.', ico('scan-search', 'Vérifie par toi-même')],
    ['Pour une vérification, il faut au moins deux sources officielles.', num('2', 'sources officielles minimum')],
    ['On peut se tromper. Si tu vois une erreur, utilise le bouton Signaler.', ico('flag', 'Une erreur ? Signale-la')],
  ],
};

export const SHORTS = {
  'vote-blanc': [
    ['Le vote blanc, est-ce que ça compte ?'],
    ['Oui : depuis deux mille quatorze, les bulletins blancs sont comptés à part, et leur nombre est publié.', num('2014', 'Comptés à part')],
    ['Mais non, ils n’entrent pas dans les suffrages exprimés. Le score des candidats est calculé sans eux.', duel(['circle-check', 'Compté'], ['circle-x', 'Pas exprimé'])],
    ['Donc même avec beaucoup de votes blancs, l’élection n’est pas annulée.', ico('scale', 'Il n’annule rien')],
    ['Et ce n’est pas un vote nul. Un bulletin nul, c’est un bulletin déchiré, raturé ou annoté.', ico('file-text', 'Blanc ≠ nul')],
  ],
  procuration: [
    ['Absent le jour du vote ? Fais une procuration, en trois étapes.'],
    ['Étape un : fais ta demande sur le site Ma Procuration.', etape(1, 'smartphone', 'La demande en ligne')],
    ['Étape deux : valide-la au commissariat ou à la gendarmerie, avec ta pièce d’identité. Avec une identité numérique certifiée, tu n’as pas besoin de te déplacer.', etape(2, 'shield-check', 'La validation')],
    ['Étape trois : le jour J, la personne que tu as choisie vote à ta place, dans ton bureau de vote.', etape(3, 'vote', 'Elle vote pour toi')],
    ['N’attends pas la dernière semaine : la demande doit arriver à temps à ta mairie.', ico('clock', 'Fais-le tôt')],
  ],
  'depute-ou-senateur': [
    ['Quelle est la différence entre un député et un sénateur ?'],
    ['Les députés siègent à l’Assemblée nationale. Tu votes directement pour eux, tous les cinq ans.', num('577', 'députés')],
    ['Les sénateurs siègent au Sénat, pour six ans. Ils sont élus par de grands électeurs, surtout des élus locaux.', num('348', 'sénateurs')],
    ['Leur point commun : ils votent les lois et contrôlent le gouvernement.', liste('Voter la loi', 'Contrôler')],
    ['Et s’ils ne sont pas d’accord sur une loi ordinaire, l’Assemblée peut avoir le dernier mot.', ico('scale', 'L’Assemblée tranche')],
  ],
  'encadrement-loyers': [
    ['Dans certaines villes, un loyer ne peut pas dépasser un plafond. C’est l’encadrement des loyers.'],
    ['Un loyer de référence est fixé selon le quartier, le nombre de pièces, l’époque de construction, et si c’est meublé ou non.', liste('Le quartier', 'Les pièces', 'L’époque', 'Meublé ou non')],
    ['Le propriétaire peut demander jusqu’à vingt pour cent de plus que cette référence. Au-delà, il doit justifier un complément de loyer.', num('+ 20 %', 'au maximum')],
    ['C’est le cas par exemple à Paris, à Lille, à Lyon ou à Montpellier.', liste('Paris', 'Lille', 'Lyon', 'Montpellier')],
    ['Ton loyer te paraît trop haut ? Vérifie avec le simulateur de ta ville, puis écris à ton propriétaire.', ico('scan-search', 'Vérifie ton loyer')],
  ],
  'qui-peut-voter': [
    ['Qui peut voter à l’élection présidentielle ?'],
    ['Il faut d’abord avoir la nationalité française.', etape(1, 'user-round', 'Être français·e')],
    ['Il faut aussi avoir dix-huit ans, au plus tard la veille du vote.', etape(2, 'calendar', 'Avoir 18 ans')],
    ['Et être inscrit sur les listes électorales. Si tu as fait ton recensement citoyen, c’est en principe automatique à dix-huit ans.', etape(3, 'list-checks', 'Être inscrit·e')],
    ['Les citoyens européens qui vivent en France votent aux élections municipales et européennes, mais pas à la présidentielle.', ico('globe', 'Européens : pas à celle-ci')],
  ],
  'climat-programmes': [
    ['Le climat dans les programmes : où trouver les propositions ?'],
    ['Elles ne sont pas toutes dans le chapitre écologie. Regarde aussi l’énergie, les transports, le logement et l’agriculture.', liste('Énergie', 'Transports', 'Logement', 'Agriculture')],
    ['Pour chaque mesure, cherche trois choses : l’objectif, la date et le financement.', liste('Objectif', 'Date', 'Financement')],
    ['Puis compare la même question chez tous les candidats.', ico('scale', 'La même question pour tous')],
    ['Sur VoxPop, quatre sujets climat sont à comparer, avec douze candidats, dans un ordre tiré au sort.', num('4', 'sujets climat à comparer')],
  ],
  bourses: [
    ['Les bourses étudiantes : est-ce que tu y as droit ?'],
    ['La bourse sur critères sociaux dépend surtout des revenus de tes parents. On regarde aussi le nombre d’enfants à charge, et la distance entre chez toi et tes études.', liste('Les revenus', 'Les enfants à charge', 'La distance')],
    ['Il y a huit échelons. Ils vont de zéro bis à sept. Plus l’échelon est haut, plus la bourse est élevée.', num('8', 'échelons, de 0 bis à 7')],
    ['La demande se fait en ligne, sur le site Mes Services Étudiant. C’est le dossier social étudiant.', ico('smartphone', 'messervices.etudiant.gouv.fr')],
    ['Il faut la refaire chaque année, au printemps, avant la rentrée.', ico('calendar', 'Chaque année, au printemps')],
  ],
  parrainages: [
    ['Pourquoi faut-il cinq cents parrainages pour être candidat ?'],
    ['Le but, c’est de vérifier que la candidature est sérieuse, et soutenue dans plusieurs régions du pays.', num('500', 'signatures d’élus')],
    ['Qui peut signer ? Des maires, des députés, des sénateurs, des conseillers départementaux ou régionaux.', liste('Maires', 'Parlementaires', 'Élus locaux')],
    ['Les signatures doivent venir d’au moins trente départements, avec cinquante au maximum par département.', num('30', 'départements minimum')],
    ['Chaque élu ne peut parrainer qu’un seul candidat. Et son nom est rendu public.', ico('eye', 'Un seul choix, public')],
  ],
  'qui-compte-les-voix': [
    ['Qui compte les voix, le soir de l’élection ? Peut-être toi.'],
    ['Le dépouillement commence dès la fermeture du bureau de vote. Il est public : tout électeur peut y assister.', ico('eye', 'Ouvert à tous')],
    ['On vérifie d’abord que le nombre d’enveloppes correspond au nombre de signatures.', ico('list-checks', 'Enveloppes = signatures')],
    ['Ensuite, des électeurs volontaires ouvrent les enveloppes et lisent les bulletins à voix haute. On les appelle les scrutateurs.', num('4', 'scrutateurs par table, au moins')],
    ['Le résultat est écrit dans un procès-verbal, puis annoncé et affiché. Pour participer, il suffit de le demander à ton bureau de vote.', ico('hand', 'Propose-toi !')],
  ],
};
