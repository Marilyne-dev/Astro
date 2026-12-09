import {
  Community,
  CommunityMemberProfile,
  CommunityPost,
  TraitScores,
  ZodiacSignDetail,
  ZodiacSignName,
} from '../types';

// Les illustrations vivent dans ./images (références `new URL` résolues par
// Vite au build, chargeables par Node pour les tests). Import + réexport pour
// garder les imports existants (`IMAGES` depuis catalog) inchangés.
import { IMAGES } from './images';
export { IMAGES };

export const ZODIAC_DETAILS: Record<ZodiacSignName, ZodiacSignDetail> = {
  Bélier: {
    name: 'Bélier',
    symbol: '♈',
    element: 'Feu',
    dateRange: '21 mars – 19 avril',
    rulingPlanet: 'Mars',
    summary:
      'Énergie pionnière, directe et courageuse. Vous aimez initier des projets, relever des défis inédits et avancer avec franchise.',
    strengths: ['Audace décisionnelle', 'Franchise loyale', 'Capacité à mobiliser rapidement'],
    challenges: ['Impatience face aux routines lentes', 'Tendance à agir avant de consulter'],
    personalizedAdvice:
      'En tant que Bélier, canalisez votre élan initial en étapes partagées : votre enthousiasme fédère durablement lorsque vous laissez aux autres le temps de vous emboîter le pas.',
    naturalMatches: ['Lion', 'Sagittaire', 'Gémeaux', 'Verseau'],
  },
  Taureau: {
    name: 'Taureau',
    symbol: '♉',
    element: 'Terre',
    dateRange: '20 avril – 20 mai',
    rulingPlanet: 'Vénus',
    summary:
      'Force tranquille, sensibilité esthétique et constance remarquable. Vous bâtissez des relations et des projets durables ancrés dans le concret.',
    strengths: ['Fiabilité à toute épreuve', 'Sens aigu du beau et du confort', 'Persévérance méthodique'],
    challenges: ['Résistance aux changements brusques', 'Attachement parfois excessif aux habitudes'],
    personalizedAdvice:
      'En tant que Taureau, votre stabilité rassure profondément votre entourage. Autorisez-vous chaque mois une micro-exploration hors de votre zone habituelle.',
    naturalMatches: ['Vierge', 'Capricorne', 'Cancer', 'Poissons'],
  },
  Gémeaux: {
    name: 'Gémeaux',
    symbol: '♊',
    element: 'Air',
    dateRange: '21 mai – 20 juin',
    rulingPlanet: 'Mercure',
    summary:
      'Curiosité vive, agilité intellectuelle et talent naturel pour tisser des ponts entre des univers et des personnes très différents.',
    strengths: ['Éloquence et écoute active', 'Adaptabilité rapide', 'Esprit de synthèse créatif'],
    challenges: ['Dispersion entre trop de projets simultanés', 'Besoin constant de stimulation mentale'],
    personalizedAdvice:
      'En tant que Gémeaux, votre polyvalence est rare : choisissez deux fils conducteurs prioritaires pour transformer vos intuitions brillantes en réalisations abouties.',
    naturalMatches: ['Balance', 'Verseau', 'Bélier', 'Lion'],
  },
  Cancer: {
    name: 'Cancer',
    symbol: '♋',
    element: 'Eau',
    dateRange: '21 juin – 22 juillet',
    rulingPlanet: 'Lune',
    summary:
      'Intuition fine, mémoire affective profonde et sens protecteur. Vous percevez immédiatement les nuances émotionnelles d’un groupe.',
    strengths: ['Empathie authentique', 'Imagination fertile', 'Fidélité relationnelle'],
    challenges: ['Hypersensibilité aux critiques implicites', 'Repli protecteur en cas de tension'],
    personalizedAdvice:
      'En tant que Cancer, exprimer clairement vos besoins émotionnels évite les malentendus silencieux et renforce la confiance autour de vous.',
    naturalMatches: ['Scorpion', 'Poissons', 'Taureau', 'Vierge'],
  },
  Lion: {
    name: 'Lion',
    symbol: '♌',
    element: 'Feu',
    dateRange: '23 juillet – 22 août',
    rulingPlanet: 'Soleil',
    summary:
      'Chaleur humaine, générosité expressive et sens naturel de la mise en valeur collective. Vous inspirez confiance et ambition.',
    strengths: ['Charisme fédérateur', 'Générosité sincère', 'Vision ambitieuse et loyale'],
    challenges: ['Besoin élevé de reconnaissance', 'Difficulté à déléguer le premier rôle'],
    personalizedAdvice:
      'En tant que Lion, utilisez votre charisme pour mettre en lumière les talents discrets autour de vous, sans monopoliser toute l’attention.',
    naturalMatches: ['Bélier', 'Sagittaire', 'Gémeaux', 'Balance'],
  },
  Vierge: {
    name: 'Vierge',
    symbol: '♍',
    element: 'Terre',
    dateRange: '23 août – 22 septembre',
    rulingPlanet: 'Mercure',
    summary:
      'Esprit d’analyse affûté, rigueur bienveillante et désir sincère d’améliorer le quotidien par des solutions précises et utiles.',
    strengths: ['Sens de l’organisation', 'Discernement analytique', 'Dévouement discret et concret'],
    challenges: ['Auto-critique exigeante', 'Perfectionnisme ralentissant le passage à l’action'],
    personalizedAdvice:
      'En tant que Vierge, célébrez le progrès accompli, même imparfait, autant que la perfection finale : votre exigence gagnera en sérénité.',
    naturalMatches: ['Taureau', 'Capricorne', 'Cancer', 'Scorpion'],
  },
  Balance: {
    name: 'Balance',
    symbol: '♎',
    element: 'Air',
    dateRange: '23 septembre – 22 octobre',
    rulingPlanet: 'Vénus',
    summary:
      'Quête d’harmonie, diplomatie subtile et sens inné de la justice relationnelle. Vous excellez dans la médiation et l’esthétique.',
    strengths: ['Diplomatie nuancée', 'Sens de l’équité', 'Raffinement relationnel et artistique'],
    challenges: ['Hésitation prolongée devant les choix tranchés', 'Évitement du conflit nécessaire'],
    personalizedAdvice:
      'En tant que Balance, rappelez-vous qu’affirmer une préférence nette ne brise pas l’harmonie : cela rend vos relations plus vraies.',
    naturalMatches: ['Gémeaux', 'Verseau', 'Lion', 'Sagittaire'],
  },
  Scorpion: {
    name: 'Scorpion',
    symbol: '♏',
    element: 'Eau',
    dateRange: '23 octobre – 21 novembre',
    rulingPlanet: 'Pluton',
    summary:
      'Intensité lucide, profondeur psychologique et capacité rare de régénération. Vous allez droit à l’essentiel sans faux-semblants.',
    strengths: ['Lucidité stratégique', 'Loyauté absolue', 'Résilience dans les périodes complexes'],
    challenges: ['Méfiance initiale marquée', 'Tout-ou-rien émotionnel'],
    personalizedAdvice:
      'En tant que Scorpion, accorder votre confiance par étapes progressives vous permet d’allier profondeur relationnelle et apaisement intérieur.',
    naturalMatches: ['Cancer', 'Poissons', 'Vierge', 'Capricorne'],
  },
  Sagittaire: {
    name: 'Sagittaire',
    symbol: '♐',
    element: 'Feu',
    dateRange: '22 novembre – 21 décembre',
    rulingPlanet: 'Jupiter',
    summary:
      'Esprit d’exploration, optimisme philosophique et soif d’horizons larges. Vous reliez volontiers culture, sens et aventure.',
    strengths: ['Optimisme communicatif', 'Ouverture culturelle', 'Vision globale inspirante'],
    challenges: ['Franchise parfois abrupte', 'Impatience envers les détails administratifs'],
    personalizedAdvice:
      'En tant que Sagittaire, ancrez vos grandes visions dans un rituel hebdomadaire concret : vos rêves prendront racine beaucoup plus vite.',
    naturalMatches: ['Bélier', 'Lion', 'Balance', 'Verseau'],
  },
  Capricorne: {
    name: 'Capricorne',
    symbol: '♑',
    element: 'Terre',
    dateRange: '22 décembre – 19 janvier',
    rulingPlanet: 'Saturne',
    summary:
      'Architecture intérieure solide, sens des responsabilités et vision long terme. Vous avancez avec intégrité vers des sommets durables.',
    strengths: ['Maîtrise et sang-froid', 'Structuration long terme', 'Intégrité professionnelle'],
    challenges: ['Pudeur émotionnelle prononcée', 'Tendance au surmenage solitaire'],
    personalizedAdvice:
      'En tant que Capricorne, partager vos doutes avec un cercle choisi n’affaiblit jamais votre solidité : cela humanise votre leadership.',
    naturalMatches: ['Taureau', 'Vierge', 'Scorpion', 'Poissons'],
  },
  Verseau: {
    name: 'Verseau',
    symbol: '♒',
    element: 'Air',
    dateRange: '20 janvier – 18 février',
    rulingPlanet: 'Uranus',
    summary:
      'Indépendance d’esprit, inventivité sociale et regard tourné vers demain. Vous repensez les modèles établis avec originalité.',
    strengths: ['Pensée novatrice', 'Esprit collectif et humaniste', 'Indépendance intellectuelle'],
    challenges: ['Détachement émotionnel apparent', 'Allergie aux cadres trop rigides'],
    personalizedAdvice:
      'En tant que Verseau, reliez vos idées d’avant-garde aux émotions concrètes de vos interlocuteurs pour décupler leur impact.',
    naturalMatches: ['Gémeaux', 'Balance', 'Bélier', 'Sagittaire'],
  },
  Poissons: {
    name: 'Poissons',
    symbol: '♓',
    element: 'Eau',
    dateRange: '19 février – 20 mars',
    rulingPlanet: 'Neptune',
    summary:
      'Sensibilité poétique, écoute compassionnelle et inspiration intuitive. Vous captez l’atmosphère invisible des lieux et des êtres.',
    strengths: ['Créativité inspirée', 'Compassion profonde', 'Souplesse d’adaptation'],
    challenges: ['Perméabilité au stress ambiant', 'Flou dans la pose des limites personnelles'],
    personalizedAdvice:
      'En tant que Poissons, protégez des plages de calme quotidien pour recharger votre sensibilité et structurer vos élans créatifs.',
    naturalMatches: ['Cancer', 'Scorpion', 'Taureau', 'Capricorne'],
  },
};

export interface AdaptiveQuestion {
  id: string;
  category: string;
  format: 'single' | 'multiple' | 'scale' | 'scenario' | 'multimedia_visual' | 'multimedia_audio';
  prompt: string;
  helperText?: string;
  imageUrl?: string;
  audioAtmosphere?: 'ocean_harbor' | 'forest_piano';
  condition?: {
    dependsOnQuestionId: string;
    expectedValues: string[];
  };
  options?: {
    value: string;
    label: string;
    weights: Partial<TraitScores>;
  }[];
  scaleWeights?: Partial<TraitScores>;
}

export const PERSONALITY_QUESTIONS: AdaptiveQuestion[] = [
  {
    id: 'q1_loisirs',
    category: 'Loisirs & Goûts Culturels',
    format: 'multiple',
    imageUrl: IMAGES.prismArt,
    prompt: 'Parmi ces univers culturels et loisirs, lesquels nourrissent le plus votre énergie au quotidien ?',
    helperText: 'Sélectionnez une ou plusieurs réponses (votre choix orientera certaines questions suivantes).',
    options: [
      {
        value: 'art_ecriture',
        label: 'Arts visuels, écriture créative, photographie ou musique',
        weights: { creativity: 22, spontaneity: 10, empathy: 6 },
      },
      {
        value: 'sciences_tech',
        label: 'Sciences, énigmes logiques, architecture ou technologies',
        weights: { logic: 22, organization: 10, pragmatism: 10 },
      },
      {
        value: 'humain_psycho',
        label: 'Psychologie, débats philosophiques, écoute et entraide',
        weights: { empathy: 22, creativity: 8, leadership: 6 },
      },
      {
        value: 'projets_terrain',
        label: 'Entrepreneuriat, sport collectif, organisation d’initiatives',
        weights: { leadership: 20, pragmatism: 14, spontaneity: 8 },
      },
    ],
  },
  // Parcours adaptatif Branche A : Art & Écriture
  {
    id: 'q2_adapt_art',
    category: 'Approfondissement · Expression Créative',
    format: 'single',
    imageUrl: IMAGES.literaryAtelier,
    prompt: 'Vous avez mentionné un attrait fort pour l’art ou l’écriture : comment naissent vos meilleures idées ?',
    helperText: 'Question adaptative activée par vos goûts artistiques.',
    condition: {
      dependsOnQuestionId: 'q1_loisirs',
      expectedValues: ['art_ecriture'],
    },
    options: [
      {
        value: 'intuition_libre',
        label: 'Par flash intuitif, en improvisant sans plan préétabli',
        weights: { creativity: 18, spontaneity: 18 },
      },
      {
        value: 'carnet_structure',
        label: 'En tenant un carnet structuré d’observations et de croquis',
        weights: { creativity: 14, organization: 16, logic: 6 },
      },
      {
        value: 'emotion_partagee',
        label: 'En cherchant à transmettre une émotion vécue à autrui',
        weights: { empathy: 18, creativity: 14 },
      },
    ],
  },
  // Parcours adaptatif Branche B : Sciences & Tech
  {
    id: 'q2_adapt_science',
    category: 'Approfondissement · Résolution & Systèmes',
    format: 'single',
    imageUrl: IMAGES.academicStudio,
    prompt: 'Face à un problème complexe inédit, quelle approche analytique privilégiez-vous spontanément ?',
    helperText: 'Question adaptative activée par votre intérêt scientifique et logique.',
    condition: {
      dependsOnQuestionId: 'q1_loisirs',
      expectedValues: ['sciences_tech'],
    },
    options: [
      {
        value: 'modelisation',
        label: 'Décomposer le problème en hypothèses vérifiables étape par étape',
        weights: { logic: 20, organization: 14 },
      },
      {
        value: 'prototype_rapide',
        label: 'Tester immédiatement un prototype concret pour observer le résultat réel',
        weights: { pragmatism: 20, spontaneity: 10, logic: 10 },
      },
    ],
  },
  {
    id: 'q3_multimedia_visuel',
    category: 'Immersion Multimédia · Réaction Visuelle',
    format: 'multimedia_visual',
    imageUrl: IMAGES.crossroads,
    prompt: 'Observez cette croisée des chemins au crépuscule. Où vos pas vous portent-ils instinctivement ce soir ?',
    helperText: 'Répondez selon votre premier ressenti visuel et émotionnel.',
    options: [
      {
        value: 'port_anime',
        label: 'Vers le village côtier illuminé : retrouver la chaleur des échanges, les récits et l’énergie collective',
        weights: { empathy: 15, spontaneity: 15, leadership: 12 },
      },
      {
        value: 'cabane_etoiles',
        label: 'Vers le refuge étoilé en altitude : contempler le ciel, réfléchir au calme et clarifier ma vision',
        weights: { creativity: 16, logic: 14, organization: 8 },
      },
      {
        value: 'bivouac_carrefour',
        label: 'J’installe ma lanterne au carrefour pour cartographier les deux sentiers et guider les prochains voyageurs',
        weights: { leadership: 16, pragmatism: 16, empathy: 10 },
      },
    ],
  },
  {
    id: 'q4_multimedia_audio',
    category: 'Immersion Multimédia · Résonance Sonore',
    format: 'multimedia_audio',
    audioAtmosphere: 'forest_piano',
    prompt: 'Écoutez les deux ambiances harmoniques ci-dessous. Laquelle apaise et stimule le mieux votre concentration ?',
    helperText: 'Cliquez sur un extrait sonore synthétisé pour l’écouter, puis choisissez votre préférence.',
    options: [
      {
        value: 'accord_ample',
        label: 'Harmonie contemplative lente (nappe chaude et résonance profonde)',
        weights: { creativity: 15, empathy: 15 },
      },
      {
        value: 'pulsation_claire',
        label: 'Arpège cristallin régulier (cadence claire, précise et structurante)',
        weights: { logic: 15, organization: 16, pragmatism: 10 },
      },
    ],
  },
  {
    id: 'q5_echelle_organisation',
    category: 'Habitudes Quotidiennes & Finances',
    format: 'scale',
    prompt: '« J’aime planifier mes semaines, mon budget et mes priorités avec des objectifs mesurables à l’avance. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { organization: 24, pragmatism: 16, logic: 10, spontaneity: -8 },
  },
  {
    id: 'q6_echelle_empathie',
    category: 'Amitié, Famille & Écoute',
    format: 'scale',
    prompt: '« Dans un groupe d’amis ou en famille, je ressens immédiatement quand quelqu’un cache une inquiétude. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { empathy: 26, creativity: 8 },
  },
  {
    id: 'q7_scenario_conflit',
    category: 'Mise en Situation · Gestion du Stress & Conflit',
    format: 'scenario',
    imageUrl: IMAGES.courtyardFriends,
    prompt:
      'Scénario : À 48h du lancement d’un projet collectif important, deux membres clés de votre équipe s’opposent vivement sur la direction à suivre. Quelle est votre réaction ?',
    options: [
      {
        value: 'mediation_ecoute',
        label: 'Je réunis chacun séparément avec calme pour reformuler leurs besoins et restaurer la confiance.',
        weights: { empathy: 22, leadership: 12 },
      },
      {
        value: 'arbitrage_donnees',
        label: 'Je pose les faits objectifs sur table et tranche vers l’option la plus réaliste dans le délai imparti.',
        weights: { logic: 18, pragmatism: 20, leadership: 16 },
      },
      {
        value: 'troisieme_voie',
        label: 'J’invente une troisième piste hybride qui fusionne l’audace créative des deux propositions.',
        weights: { creativity: 22, spontaneity: 14, leadership: 10 },
      },
    ],
  },
  {
    id: 'q8_ambitions_valeurs',
    category: 'Ambitions, Environnement & Rêves',
    format: 'single',
    imageUrl: IMAGES.elementsFresco,
    prompt: 'À horizon cinq ans, quelle réussite vous procurerait le plus grand sentiment d’accomplissement ?',
    options: [
      {
        value: 'oeuvre_originale',
        label: 'Avoir donné vie à une œuvre, une marque ou un concept original qui porte ma signature',
        weights: { creativity: 20, spontaneity: 14 },
      },
      {
        value: 'impact_humain',
        label: 'Accompagner concrètement le bien-être, l’éducation ou la transition écologique d’une communauté',
        weights: { empathy: 20, leadership: 12 },
      },
      {
        value: 'excellence_experte',
        label: 'Être reconnu pour ma maîtrise technique et diriger une organisation solide et pérenne',
        weights: { logic: 16, organization: 20, pragmatism: 18, leadership: 16 },
      },
    ],
  },
  // ── Extension Phase 2 : couverture complète des catégories du cahier des
  // charges (amour, travail, famille, stress, finances, valeurs, environnement…)
  {
    id: 'q9_amour_langage',
    category: 'Amour & Relations',
    format: 'single',
    prompt: 'Dans une relation amoureuse, qu’est-ce qui vous fait le plus vous sentir aimé(e) ?',
    options: [
      {
        value: 'paroles_valorisantes',
        label: 'Des paroles sincères, des encouragements et des mots doux au quotidien',
        weights: { empathy: 10, creativity: 6 },
      },
      {
        value: 'temps_qualite',
        label: 'Du temps de qualité vraiment partagé, sans écrans ni distractions',
        weights: { empathy: 14, spontaneity: 6 },
      },
      {
        value: 'gestes_concrets',
        label: 'Des gestes concrets : être aidé, soutenu et épaulé dans les faits',
        weights: { pragmatism: 14, organization: 6 },
      },
      {
        value: 'aventures_partagees',
        label: 'Des projets et des aventures vécus ensemble, qui font grandir le couple',
        weights: { spontaneity: 12, leadership: 6 },
      },
    ],
  },
  {
    id: 'q10_echelle_stress',
    category: 'Gestion du Stress',
    format: 'scale',
    prompt: '« Quand la pression monte, je garde mon calme et je découpe le problème en petites étapes gérables. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { organization: 18, pragmatism: 14, logic: 10, spontaneity: -6 },
  },
  {
    id: 'q11_scenario_argent',
    category: 'Mise en Situation · Finances',
    format: 'scenario',
    prompt:
      'Scénario : Vous recevez une somme inattendue équivalente à un mois de revenus. Quel est votre premier réflexe ?',
    options: [
      {
        value: 'epargner_securite',
        label: 'Je la mets de côté : constituer une épargne de sécurité avant tout',
        weights: { organization: 16, pragmatism: 14 },
      },
      {
        value: 'investir_projet',
        label: 'Je l’investis dans un projet ou une idée qui me tient à cœur',
        weights: { leadership: 12, pragmatism: 10, spontaneity: 4 },
      },
      {
        value: 'partager_plaisir',
        label: 'Je fais plaisir à mes proches et je m’offre un beau moment partagé',
        weights: { empathy: 12, spontaneity: 12 },
      },
      {
        value: 'se_former',
        label: 'Je finance une formation ou des livres pour progresser durablement',
        weights: { logic: 12, creativity: 8 },
      },
    ],
  },
  {
    id: 'q12_travail_equipe',
    category: 'Travail & Collaboration',
    format: 'single',
    prompt: 'Dans un travail d’équipe, quel rôle prenez-vous le plus naturellement ?',
    options: [
      {
        value: 'coordinateur',
        label: 'Le coordinateur : je distribue les rôles et je veille au cap collectif',
        weights: { leadership: 18, organization: 10 },
      },
      {
        value: 'generateur_idees',
        label: 'Le générateur d’idées : je propose des pistes originales et je stimule le groupe',
        weights: { creativity: 18, spontaneity: 8 },
      },
      {
        value: 'analyste',
        label: 'L’analyste : je vérifie les faits, les chiffres et la cohérence d’ensemble',
        weights: { logic: 18, organization: 8 },
      },
      {
        value: 'soutien_equipe',
        label: 'Le soutien : je m’assure que chacun va bien et que personne ne reste en retrait',
        weights: { empathy: 18, pragmatism: 6 },
      },
    ],
  },
  {
    id: 'q13_famille_traditions',
    category: 'Famille & Racines',
    format: 'single',
    prompt: 'Quel est votre rapport aux traditions et aux rendez-vous familiaux ?',
    options: [
      {
        value: 'pilier_traditions',
        label: 'Je suis un pilier : j’organise et je fais vivre ces moments précieux',
        weights: { empathy: 14, organization: 10 },
      },
      {
        value: 'reinventer_traditions',
        label: 'Je les réinvente : garder l’esprit, mais avec des formes nouvelles et créatives',
        weights: { creativity: 14, spontaneity: 10 },
      },
      {
        value: 'independant_bienveillant',
        label: 'Je tiens à mon indépendance, tout en restant présent quand c’est important',
        weights: { spontaneity: 10, pragmatism: 8 },
      },
      {
        value: 'mediateur_familial',
        label: 'Je joue souvent le médiateur qui apaise et reconnecte les générations',
        weights: { empathy: 12, leadership: 10 },
      },
    ],
  },
  {
    id: 'q14_echelle_finances',
    category: 'Finances & Sécurité',
    format: 'scale',
    prompt: '« Je préfère la sécurité d’une épargne régulière aux gains rapides mais incertains. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { pragmatism: 16, organization: 14, spontaneity: -8 },
  },
  {
    id: 'q15_amitie_qualites',
    category: 'Amitié & Liens Sociaux',
    format: 'single',
    prompt: 'En amitié, pour quelle qualité vous reconnaît-on le plus ?',
    options: [
      {
        value: 'ecoute_fidele',
        label: 'Mon écoute : je suis là, vraiment, quand un ami traverse une épreuve',
        weights: { empathy: 18 },
      },
      {
        value: 'fiabilite',
        label: 'Ma fiabilité : ma parole vaut engagement, je tiens mes promesses',
        weights: { organization: 12, pragmatism: 10 },
      },
      {
        value: 'energie_contagieuse',
        label: 'Mon énergie : je relance le groupe, j’improvise des sorties et des projets',
        weights: { spontaneity: 14, leadership: 8 },
      },
      {
        value: 'conseils_lucides',
        label: 'Mes conseils lucides : je dis les choses avec tact mais sans détour',
        weights: { logic: 14, empathy: 6 },
      },
    ],
  },
  {
    id: 'q16_scenario_echec',
    category: 'Mise en Situation · Résilience',
    format: 'scenario',
    prompt:
      'Scénario : Un projet qui vous tenait profondément à cœur échoue, et cet échec est visible par votre entourage. Quelle est votre réaction dominante ?',
    options: [
      {
        value: 'analyser_rebondir',
        label: 'J’analyse froidement les causes pour ne pas répéter les mêmes erreurs',
        weights: { logic: 16, organization: 10 },
      },
      {
        value: 'rebond_immediat',
        label: 'Je rebondis vite : un nouvel objectif, une nouvelle énergie, sans m’apitoyer',
        weights: { spontaneity: 14, leadership: 10 },
      },
      {
        value: 'soutien_proches',
        label: 'Je me ressource auprès de mes proches avant de décider de la suite',
        weights: { empathy: 14 },
      },
      {
        value: 'transformer_creation',
        label: 'Je transforme l’échec en matière créative : récit, œuvre ou nouveau concept',
        weights: { creativity: 16 },
      },
    ],
  },
  {
    id: 'q17_environnement_vie',
    category: 'Environnement & Cadre de Vie',
    format: 'single',
    prompt: 'Quel environnement de vie vous ressemble le plus ?',
    options: [
      {
        value: 'ville_culturelle',
        label: 'Une ville culturelle et vivante, pleine de rencontres et de stimulations',
        weights: { creativity: 12, spontaneity: 10 },
      },
      {
        value: 'nature_calme',
        label: 'Un cadre naturel et calme, où l’on construit sereinement et durablement',
        weights: { organization: 8, pragmatism: 8, empathy: 6 },
      },
      {
        value: 'communaute_chaleureuse',
        label: 'Un lieu où la communauté compte : voisins, associations, vie collective riche',
        weights: { empathy: 12, leadership: 6 },
      },
      {
        value: 'vie_nomade',
        label: 'Une vie nomade ou très mobile : changer d’horizon régulièrement me nourrit',
        weights: { spontaneity: 16, creativity: 8 },
      },
    ],
  },
  {
    id: 'q18_echelle_curiosite',
    category: 'Valeurs & Croyances',
    format: 'scale',
    prompt: '« Je remets volontiers mes certitudes en question quand un argument solide se présente. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { logic: 16, creativity: 10, spontaneity: 6 },
  },
  {
    id: 'q19_habitudes_matin',
    category: 'Habitudes Quotidiennes',
    format: 'single',
    prompt: 'À quoi ressemblent le plus souvent vos matins ?',
    options: [
      {
        value: 'rituel_planifie',
        label: 'Un rituel planifié : lever régulier, priorités notées, journée cadrée',
        weights: { organization: 18, pragmatism: 8 },
      },
      {
        value: 'elan_immediat',
        label: 'Un élan immédiat : je fonce sur ce qui m’enthousiasme dès le réveil',
        weights: { spontaneity: 16, leadership: 6 },
      },
      {
        value: 'douceur_lente',
        label: 'Une douceur lente : café, musique, temps pour soi avant le tourbillon',
        weights: { empathy: 10, creativity: 8 },
      },
      {
        value: 'selon_humeur',
        label: 'Variable : chaque matin suit l’humeur et l’inspiration du moment',
        weights: { spontaneity: 10, creativity: 10 },
      },
    ],
  },
  {
    id: 'q20_scenario_valeurs_travail',
    category: 'Mise en Situation · Travail & Valeurs',
    format: 'scenario',
    prompt:
      'Scénario : On vous propose un poste nettement mieux payé, mais dont les pratiques heurtent vos valeurs personnelles. Que faites-vous ?',
    options: [
      {
        value: 'accepter_securite',
        label: 'J’accepte : la sécurité financière de mes proches passe d’abord',
        weights: { pragmatism: 16, organization: 8 },
      },
      {
        value: 'refuser_valeurs',
        label: 'Je refuse : rester aligné avec mes valeurs n’a pas de prix',
        weights: { leadership: 10, empathy: 8 },
      },
      {
        value: 'negocier_hybride',
        label: 'Je négocie : un périmètre ou des conditions qui respectent mes limites',
        weights: { logic: 12, pragmatism: 10 },
      },
      {
        value: 'accepter_plan_sortie',
        label: 'J’accepte temporairement, avec un plan de sortie daté et préparé',
        weights: { organization: 12, logic: 10 },
      },
    ],
  },
  {
    id: 'q21_plaisirs_culturels',
    category: 'Loisirs & Ressourcement',
    format: 'multiple',
    prompt: 'Quels plaisirs culturels vous ressourcent le plus profondément ?',
    helperText: 'Sélectionnez une ou plusieurs réponses.',
    options: [
      {
        value: 'concerts_spectacles',
        label: 'Concerts, spectacles vivants et grandes émotions collectives',
        weights: { spontaneity: 10, empathy: 6 },
      },
      {
        value: 'lecture_ecriture',
        label: 'Lecture, écriture et mondes imaginaires',
        weights: { creativity: 12, logic: 6 },
      },
      {
        value: 'documentaires_debats',
        label: 'Documentaires, débats d’idées et conférences stimulantes',
        weights: { logic: 12, empathy: 6 },
      },
      {
        value: 'artisanat_cuisine',
        label: 'Artisanat, cuisine et création manuelle concrète',
        weights: { pragmatism: 12, creativity: 8 },
      },
    ],
  },
  {
    id: 'q22_echelle_emotions',
    category: 'Gestion du Stress & Émotions',
    format: 'scale',
    prompt: '« J’exprime facilement ce que je ressens, même quand c’est inconfortable. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { empathy: 14, spontaneity: 10, leadership: 8, organization: -4 },
  },
  {
    id: 'q23_scenario_desaccord_couple',
    category: 'Mise en Situation · Amour & Communication',
    format: 'scenario',
    prompt:
      'Scénario : Désaccord important avec votre partenaire (ou un proche très cher) sur une décision de vie. Quel est votre style spontané ?',
    options: [
      {
        value: 'dialogue_immediat',
        label: 'Dialogue immédiat : je propose qu’on en parle tout de suite, calmement',
        weights: { empathy: 14, leadership: 8 },
      },
      {
        value: 'recul_discussion',
        label: 'Un temps de recul pour réfléchir, puis une discussion structurée',
        weights: { organization: 12, logic: 10 },
      },
      {
        value: 'compromis_creatif',
        label: 'Je cherche un compromis créatif auquel aucun des deux n’avait pensé',
        weights: { creativity: 14, empathy: 8 },
      },
      {
        value: 'faits_trancher',
        label: 'Je laisse passer une nuit, puis je tranche à partir des faits concrets',
        weights: { logic: 12, pragmatism: 10 },
      },
    ],
  },
  {
    id: 'q24_prochain_pas',
    category: 'Ambitions & Rêves',
    format: 'single',
    prompt: 'Si tout était possible dès demain, quel serait votre prochain grand pas ?',
    options: [
      {
        value: 'creer_lancer',
        label: 'Créer et lancer enfin mon projet, mon œuvre ou mon entreprise',
        weights: { creativity: 16, leadership: 8 },
      },
      {
        value: 'apprendre_explorer',
        label: 'Apprendre et explorer : une formation, un voyage ou un domaine nouveau',
        weights: { logic: 10, spontaneity: 10 },
      },
      {
        value: 'fonder_transmettre',
        label: 'Fonder et transmettre : construire une famille, une équipe ou une relève',
        weights: { empathy: 14, leadership: 8 },
      },
      {
        value: 'securiser_stabiliser',
        label: 'Sécuriser et stabiliser : un cadre de vie solide et serein, durablement',
        weights: { organization: 14, pragmatism: 12 },
      },
    ],
  },
  {
    id: 'q25_echelle_sociabilite',
    category: 'Amitié, Famille & Vie Sociale',
    format: 'scale',
    prompt: '« Les grands rassemblements festifs me rechargent plus qu’ils ne me fatiguent. »',
    helperText: '1 = Pas du tout moi · 5 = Totalement moi',
    scaleWeights: { spontaneity: 16, leadership: 10, empathy: 6 },
  },
  // Parcours adaptatif Branche C : Écoute & Accompagnement (déclenchée par l’intérêt humain de la Q1)
  {
    id: 'q_adapt_ecoute',
    category: 'Approfondissement · Écoute & Accompagnement',
    format: 'single',
    prompt: 'Un ami traverse une période difficile. Quelle est votre façon la plus naturelle de l’aider ?',
    helperText: 'Question adaptative activée par votre sensibilité aux relations humaines.',
    condition: {
      dependsOnQuestionId: 'q1_loisirs',
      expectedValues: ['humain_psycho'],
    },
    options: [
      {
        value: 'ecoute_sans_juger',
        label: 'L’écouter longuement, sans juger ni interrompre, jusqu’à ce qu’il y voie plus clair',
        weights: { empathy: 18 },
      },
      {
        value: 'solutions_concretes',
        label: 'L’aider à poser le problème et à construire des solutions concrètes, étape par étape',
        weights: { pragmatism: 14, logic: 8 },
      },
      {
        value: 'presence_joyeuse',
        label: 'Être présent avec légèreté : le faire rire, bouger, changer d’air',
        weights: { spontaneity: 12, empathy: 8 },
      },
    ],
  },
  // Parcours adaptatif Branche D : Leadership & Initiatives (déclenchée par l’élan projets de la Q1)
  {
    id: 'q_adapt_leadership',
    category: 'Approfondissement · Leadership & Initiatives',
    format: 'single',
    prompt: 'Vous lancez une initiative collective qui vous tient à cœur. Quel est votre premier levier ?',
    helperText: 'Question adaptative activée par votre goût des projets et du terrain.',
    condition: {
      dependsOnQuestionId: 'q1_loisirs',
      expectedValues: ['projets_terrain'],
    },
    options: [
      {
        value: 'vision_inspirante',
        label: 'Une vision inspirante qui donne envie aux autres de s’engager',
        weights: { leadership: 16, creativity: 10 },
      },
      {
        value: 'plan_structure',
        label: 'Un plan structuré : objectifs, étapes, responsabilités et échéances clairs',
        weights: { organization: 16, logic: 8 },
      },
      {
        value: 'reseau_alliances',
        label: 'Un réseau d’alliances : rallier d’abord les bonnes personnes et partenaires',
        weights: { empathy: 10, leadership: 10 },
      },
    ],
  },
  // Parcours adaptatif Branche E : Vie Amoureuse (déclenchée par la Q9 sur le langage d’amour)
  {
    id: 'q_adapt_amour',
    category: 'Approfondissement · Vie Amoureuse',
    format: 'single',
    prompt: 'Dans une relation durable, qu’attendez-vous le plus profondément ?',
    helperText: 'Question adaptative activée par vos réponses sur l’amour et les relations.',
    condition: {
      dependsOnQuestionId: 'q9_amour_langage',
      expectedValues: [
        'paroles_valorisantes',
        'temps_qualite',
        'gestes_concrets',
        'aventures_partagees',
      ],
    },
    options: [
      {
        value: 'complicite_intellectuelle',
        label: 'Une complicité intellectuelle et créative qui ne s’essouffle jamais',
        weights: { logic: 10, creativity: 10 },
      },
      {
        value: 'securite_affective',
        label: 'Une sécurité affective : confiance, tendresse et présence constante',
        weights: { empathy: 14, organization: 6 },
      },
      {
        value: 'aventure_partagee',
        label: 'Une aventure partagée : projets, voyages et défis relevés à deux',
        weights: { spontaneity: 14 },
      },
      {
        value: 'projet_commun',
        label: 'Un projet commun qui grandit : foyer, entreprise ou œuvre construite ensemble',
        weights: { leadership: 10, pragmatism: 10 },
      },
    ],
  },
  // Parcours adaptatif Branche F : Gestion des Tensions (déclenchée par le style médiation de la Q7)
  {
    id: 'q_adapt_stress',
    category: 'Approfondissement · Gestion des Tensions',
    format: 'single',
    prompt: 'Après une journée particulièrement tendue, quelle est votre meilleure façon de décompresser ?',
    helperText: 'Question adaptative activée par votre style de médiation en situation de conflit.',
    condition: {
      dependsOnQuestionId: 'q7_scenario_conflit',
      expectedValues: ['mediation_ecoute'],
    },
    options: [
      {
        value: 'parler_proche',
        label: 'En parler à un proche de confiance jusqu’à retrouver mon calme',
        weights: { empathy: 14 },
      },
      {
        value: 'sport_mouvement',
        label: 'Bouger : sport, marche rapide ou danse, pour évacuer physiquement la tension',
        weights: { spontaneity: 10, pragmatism: 8 },
      },
      {
        value: 'solitude_creative',
        label: 'Un moment de solitude créative : écrire, dessiner, écouter de la musique',
        weights: { creativity: 12, logic: 6 },
      },
      {
        value: 'ranger_organiser',
        label: 'Ranger et organiser mon espace : l’ordre extérieur apaise mon esprit',
        weights: { organization: 14 },
      },
    ],
  },
];

export interface LiteraryQuote {
  id: string;
  text: string;
  author: string;
  work: string;
  dimension: 'idealism' | 'pragmatism' | 'humanism' | 'introspection';
  tag: string;
}

export const PHILOSOPHICAL_QUOTES: LiteraryQuote[] = [
  {
    id: 'q_saint_exupery',
    text: '« Fais de ta vie un rêve, et d’un rêve, une réalité. »',
    author: 'Antoine de Saint-Exupéry',
    work: 'Cahiers de jeunesse',
    dimension: 'idealism',
    tag: 'Vision & Rêve',
  },
  {
    id: 'q_seneque',
    text: '« Il n’est pas de vent favorable pour celui qui ne sait où il va. »',
    author: 'Sénèque',
    work: 'Lettres à Lucilius',
    dimension: 'pragmatism',
    tag: 'Cap & Action',
  },
  {
    id: 'q_camus',
    text: '« La vraie générosité envers l’avenir consiste à tout donner au présent. »',
    author: 'Albert Camus',
    work: 'L’Homme révolté',
    dimension: 'humanism',
    tag: 'Engagement Humain',
  },
  {
    id: 'q_jung',
    text: '« Qui regarde à l’extérieur rêve ; qui regarde à l’intérieur s’éveille. »',
    author: 'Carl Gustav Jung',
    work: 'Correspondance',
    dimension: 'introspection',
    tag: 'Connaissance de Soi',
  },
  {
    id: 'q_hugo',
    text: '« Il y a un spectacle plus grand que la mer, c’est le ciel ; il y a un spectacle plus grand que le ciel, c’est l’intérieur de l’âme. »',
    author: 'Victor Hugo',
    work: 'Les Misérables',
    dimension: 'idealism',
    tag: 'Profondeur Poétique',
  },
  {
    id: 'q_montaigne',
    text: '« Mon métier et mon art, c’est vivre avec justesse et mesure parmi les miens. »',
    author: 'Michel de Montaigne',
    work: 'Les Essais',
    dimension: 'humanism',
    tag: 'Sagesse Relationnelle',
  },
];

export const GRADE_BRACKETS = [
  'Non suivi',
  'Entre 8 et 10',
  'Entre 10 et 12',
  'Entre 12 et 15',
  'Entre 15 et 18',
  'Plus de 18',
] as const;

export const ACADEMIC_SUBJECTS = [
  { key: 'mathematiques', label: 'Mathématiques & Logique' },
  { key: 'francais', label: 'Français & Littérature' },
  { key: 'svt', label: 'Sciences de la Vie et de la Terre (SVT)' },
  { key: 'physique_chimie', label: 'Physique-Chimie & Sciences de l’Ingénieur' },
  { key: 'histoire_philo', label: 'Histoire-Géographie & Philosophie' },
  { key: 'arts_design', label: 'Arts Plastiques, Musique & Design' },
  { key: 'langues', label: 'Langues Vivantes & Communication' },
];

export interface CognitiveQuestion {
  id: string;
  domain: 'logic' | 'verbal' | 'spatial';
  domainLabel: string;
  prompt: string;
  visualPattern?: string[];
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export const COGNITIVE_QUESTIONS: CognitiveQuestion[] = [
  {
    id: 'cog_1',
    domain: 'logic',
    domainLabel: 'Raisonnement Logique',
    prompt: 'Quelle valeur complète logiquement la suite : 3  ·  7  ·  15  ·  31  ·  ?',
    options: [
      { id: 'a', text: '47' },
      { id: 'b', text: '63' },
      { id: 'c', text: '59' },
      { id: 'd', text: '64' },
    ],
    correctOptionId: 'b',
    explanation: 'Chaque terme est multiplié par 2 puis augmenté de 1 : (31 × 2) + 1 = 63.',
  },
  {
    id: 'cog_2',
    domain: 'logic',
    domainLabel: 'Déduction Syllogistique',
    prompt:
      'Tous les membres du cercle Orion aiment l’astronomie. Certains musiciens sont membres du cercle Orion. Peut-on affirmer avec certitude que certains musiciens aiment l’astronomie ?',
    options: [
      { id: 'a', text: 'Oui, avec certitude' },
      { id: 'b', text: 'Non, impossible à déduire' },
      { id: 'c', text: 'Seulement si tous les musiciens sont astronomes' },
    ],
    correctOptionId: 'a',
    explanation: 'Les musiciens appartenant au cercle Orion héritent nécessairement de la propriété du cercle.',
  },
  {
    id: 'cog_3',
    domain: 'verbal',
    domainLabel: 'Analogie Verbale & Nuance',
    prompt: '« Boussole » est à « Orientation » ce que « Écoute » est à :',
    options: [
      { id: 'a', text: 'Bruit' },
      { id: 'b', text: 'Compréhension' },
      { id: 'c', text: 'Discours' },
      { id: 'd', text: 'Silence' },
    ],
    correctOptionId: 'b',
    explanation: 'La boussole est l’instrument qui permet l’orientation ; l’écoute est l’instrument qui permet la compréhension.',
  },
  {
    id: 'cog_4',
    domain: 'verbal',
    domainLabel: 'Précision Lexicale',
    prompt: 'Quel adjectif qualifie une personne qui agit avec un sens pratique concret et réaliste ?',
    options: [
      { id: 'a', text: 'Chimérique' },
      { id: 'b', text: 'Équanime' },
      { id: 'c', text: 'Pragmatique' },
      { id: 'd', text: 'Véhémente' },
    ],
    correctOptionId: 'c',
    explanation: 'Pragmatique désigne ce qui privilégie l’action concrète et l’adaptation au réel.',
  },
  {
    id: 'cog_5',
    domain: 'spatial',
    domainLabel: 'Rotation Visuo-Spatiale',
    prompt: 'Observez la séquence géométrique : [ ▲ Haut ] → [ ▶ Droite ] → [ ▼ Bas ] → ? Quelle orientation vient ensuite ?',
    visualPattern: ['▲', '▶', '▼', '?'],
    options: [
      { id: 'a', text: '◀ Gauche (rotation horaire de 90°)' },
      { id: 'b', text: '▲ Haut (symétrie verticale)' },
      { id: 'c', text: '▶ Droite (répétition)' },
    ],
    correctOptionId: 'a',
    explanation: 'La figure pivote de 90° dans le sens des aiguilles d’une montre à chaque étape.',
  },
  {
    id: 'cog_6',
    domain: 'spatial',
    domainLabel: 'Projection dans l’Espace',
    prompt:
      'Un cube en bois est peint en bleu sur toutes ses faces extérieures, puis découpé en 27 petits cubes identiques (grille 3×3×3). Combien de petits cubes n’ont AUCUNE face bleue ?',
    options: [
      { id: 'a', text: '0 cube' },
      { id: 'b', text: '1 seul cube (celui au centre exact)' },
      { id: 'c', text: '3 cubes' },
      { id: 'd', text: '6 cubes' },
    ],
    correctOptionId: 'b',
    explanation: 'Seul le cube central intérieur (1×1×1) ne touche aucune des 6 faces extérieures.',
  },
];

export interface BadgeCatalogItem {
  code: string;
  title: string;
  description: string;
  xpReward: number;
}

export const BADGE_CATALOG: BadgeCatalogItem[] = [
  {
    code: 'profil_initie',
    title: 'Éveil Astral',
    description: 'Compte créé avec calcul de votre thème natal et ouverture de votre espace personnel.',
    xpReward: 50,
  },
  {
    code: 'expert_en_soi',
    title: 'Expert en Soi',
    description: 'Questionnaire psychométrique adaptatif complété avec analyse des traits et carrières.',
    xpReward: 120,
  },
  {
    code: 'philosophe_citations',
    title: 'Âme Littéraire',
    description: 'Exploration de vos valeurs profondes à travers le choix de citations philosophiques.',
    xpReward: 70,
  },
  {
    code: 'boussole_academique',
    title: 'Boussole Académique',
    description: 'Diagnostic d’aptitudes scolaires et pistes d’orientation professionnelle complété.',
    xpReward: 90,
  },
  {
    code: 'esprit_vif',
    title: 'Esprit Vif',
    description: 'Mini-test cognitif ludique (logique, verbal, visuo-spatial) terminé.',
    xpReward: 90,
  },
  {
    code: 'connecteur_astral',
    title: 'Connecteur Astral',
    description: 'Adhésion active à une communauté et publication d’un premier partage bienveillant.',
    xpReward: 100,
  },
];

export interface PersonalizedResource {
  id: string;
  title: string;
  type: 'Article' | 'Podcast' | 'Livre' | 'Atelier Pratique';
  targetTrait: keyof TraitScores;
  duration: string;
  summary: string;
  /**
   * Contenu RÉELLEMENT lisible dans l’application (correctif rapport v5,
   * M10) : avant, les ressources de la « Bibliothèque Personnalisée »
   * n’étaient que des titres non cliquables. Chaque ressource contient
   * désormais un vrai texte complet, ouvrable dans le lecteur intégré.
   * Pour les podcasts, ce sont les notes d’épisode détaillées.
   */
  content: string[];
}

export const PERSONALIZED_RESOURCES: PersonalizedResource[] = [
  {
    id: 'res_crea_1',
    title: 'Cultiver ses rituels créatifs sans attendre l’inspiration',
    type: 'Article',
    targetTrait: 'creativity',
    duration: 'Lecture 6 min',
    summary: 'Comment structurer un carnet d’idées quotidien pour transformer vos intuitions en projets concrets.',
    content: [
      'L’inspiration n’est pas un rendez-vous que l’on attend : c’est un terrain que l’on prépare. Les créateurs qui produisent régulièrement — écrivains, illustrateurs, designers — partagent presque tous le même secret, sans glamour : un rituel quotidien, court et non négociable, qui met l’esprit en état de recevoir les idées au lieu de les poursuivre.',
      'Le premier outil est le carnet d’idées, papier ou numérique. Dix minutes chaque matin, avant les écrans : notez trois choses — un fragment de rêve ou d’image de la nuit, une observation de la veille, une question qui vous trotte dans la tête. Ne jugez rien, ne relisez pas. Ce dépôt quotidien crée un stock de matière première dans lequel vos projets futurs viendront puiser, souvent des semaines plus tard.',
      'Le deuxième rituel est la contrainte choisie. Une page par jour, un croquis par jour, une photo par jour : la régularité bat l’intensité. Les jours « sans inspiration » sont précisément ceux où le rituel sert le plus : il prouve à votre cerveau que créer est une habitude, pas une performance. Autorisez-vous des productions médiocres ; elles sont le prix des bonnes.',
      'Enfin, prévoyez un moment hebdomadaire de récolte : relisez votre carnet, surlignez ce qui vous émeut encore, et choisissez UNE piste à transformer en petit projet concret sous 14 jours. La créativité ne manque presque jamais d’idées ; elle manque de passages à l’acte. Ce rituel simple — déposer, contraindre, récolter — suffit à inverser la situation en un mois.',
    ],
  },
  {
    id: 'res_crea_2',
    title: 'Les Voix de l’Atelier — Épisode 14 : L’audace artistique',
    type: 'Podcast',
    targetTrait: 'creativity',
    duration: 'Écoute 28 min',
    summary: 'Rencontres avec des auteurs, illustrateurs et designers qui ont apprivoisé le doute créatif.',
    content: [
      'Notes d’épisode — Dans ce quatorzième épisode, trois créateurs racontent le moment où ils ont cessé d’attendre d’être « prêts » : une autrice qui a envoyé son manuscrit après sept ans de tiroir, un illustrateur qui expose pour la première fois à 40 ans, une designer qui a quitté un poste stable pour ouvrir son atelier.',
      'Fil conducteur de leurs récits : le doute n’a jamais disparu. Ce qui a changé, c’est la relation au doute. Tous décrivent la même bascule — traiter le doute comme une information (« ce projet compte pour moi ») plutôt que comme un verdict (« je ne suis pas légitime »).',
      'Points clés à retenir : 1) L’audace artistique est rarement un grand saut : c’est une suite de micro-actes publics (montrer un brouillon, demander un avis, postuler à un appel). 2) L’entourage compte plus que le talent au départ : un cercle de pairs bienveillants multiplie les passages à l’acte. 3) Le refus et la critique font partie du parcours de tous les invités ; aucun ne les décrit comme un échec, mais comme des données pour ajuster.',
      'Exercice proposé en fin d’épisode : choisissez une œuvre terminée mais jamais montrée, et envoyez-la cette semaine à une personne de confiance, avec une seule question : « Qu’est-ce qui te touche le plus là-dedans ? » Puis écoutez la réponse sans vous justifier.',
    ],
  },
  {
    id: 'res_emp_1',
    title: 'Écoute profonde et justesse émotionnelle sans s’épuiser',
    type: 'Livre',
    targetTrait: 'empathy',
    duration: 'Synthèse 8 min',
    summary: 'Les clés psychologiques pour préserver son énergie tout en cultivant des liens authentiques.',
    content: [
      'Synthèse de lecture — Les personnes très empathiques décrivent souvent le même paradoxe : leur qualité d’écoute attire les confidences, mais cette disponibilité permanente finit par les épuiser. Ce livre propose une distinction essentielle entre l’empathie « éponge », qui absorbe tout, et l’empathie « témoin », qui accueille sans porter à la place de l’autre.',
      'Premier principe : écouter n’est pas résoudre. La plupart des personnes qui se confient cherchent d’abord à être entendues, pas à recevoir une solution. Reformuler (« si je comprends bien, ce qui te pèse le plus, c’est… ») et valider l’émotion suffit dans la grande majorité des cas — et préserve votre énergie.',
      'Deuxième principe : les limites sont une forme de respect, pour soi comme pour l’autre. Dire « je t’écoute volontiers, et j’ai besoin qu’on s’arrête à 21 h » n’abîme pas le lien ; au contraire, une écoute choisie et bornée est plus présente qu’une écoute subie et débordée. Le livre propose des formulations concrètes, testées en thérapie familiale.',
      'Troisième principe : se ressourcer n’est pas un luxe. Les « aidants naturels » ont besoin de leurs propres espaces d’écoute — ami, journal, professionnel — sous peine de voir leur empathie se transformer en irritabilité ou en retrait. La justesse émotionnelle commence par cette honnêteté envers ses propres signaux de fatigue.',
    ],
  },
  {
    id: 'res_log_1',
    title: 'Penser en systèmes : clarifier les décisions complexes',
    type: 'Article',
    targetTrait: 'logic',
    duration: 'Lecture 7 min',
    summary: 'Modèles mentaux issus des sciences cognitives pour arbitrer sereinement sous incertitude.',
    content: [
      'Face à une décision complexe — changer de poste, lancer un projet, déménager — notre esprit a tendance à tout traiter en même temps, ce qui produit confusion et rumination. La pensée en systèmes propose l’inverse : découper, cartographier, puis décider par étapes réversibles.',
      'Commencez par distinguer les faits des interprétations. Listez sur deux colonnes ce qui est certain (dates, chiffres, engagements écrits) et ce qui est supposé (intentions prêtées aux autres, scénarios redoutés). La plupart des décisions « impossibles » deviennent traitables quand la colonne des faits est isolée : elle est presque toujours plus courte qu’on ne l’imaginait.',
      'Ensuite, identifiez les boucles : qu’est-ce qui renforce quoi ? Un exemple classique : plus un projet tarde, plus la pression monte, plus la qualité baisse, plus il tarde. Nommer la boucle permet de trouver le point de levier — souvent une petite action qui casse le cercle, plutôt qu’un effort héroïque partout à la fois.',
      'Enfin, classez vos options selon leur réversibilité. Une décision réversible (tester un format, essayer un outil) mérite d’être prise vite et corrigée en route ; une décision irréversible (signer, annoncer publiquement) mérite du temps et un avis extérieur. Cette seule grille — faits / boucles / réversibilité — transforme la plupart des arbitrages anxieux en plans d’action sereins.',
    ],
  },
  {
    id: 'res_lead_1',
    title: 'Le leadership calme : fédérer sans imposer',
    type: 'Podcast',
    targetTrait: 'leadership',
    duration: 'Écoute 22 min',
    summary: 'Pourquoi l’exemplarité et la clarté de vision surpassent l’autorité verticale.',
    content: [
      'Notes d’épisode — Cet épisode démonte une idée reçue : les groupes ne suivent pas durablement les personnes qui parlent le plus fort, mais celles dont la direction est lisible et le comportement prévisible. Trois dirigeants d’équipes de tailles très différentes décrivent leurs pratiques communes.',
      'Premier point clé : la clarté avant la motivation. Un objectif formulé en une phrase, répété sans lassitude, vaut mieux que dix discours d’encouragement. Les équipes pardonnent les erreurs de cap ; elles ne pardonnent pas le flou permanent sur ce qui compte vraiment.',
      'Deuxième point clé : l’exemplarité silencieuse. Arriver préparé, tenir ses délais annoncés, reconnaître ses erreurs devant le groupe : ces signaux faibles construisent une autorité qui n’a pas besoin de s’imposer. À l’inverse, chaque passe-droit personnel détruit en un jour ce que des semaines de discours ont bâti.',
      'Troisième point clé : distribuer la parole. Les invités décrivent des rituels simples — tour de table chronométré, décision écrite avant discussion, droit explicite de contester le cap une fois par mois — qui transforment des réunions subies en intelligence collective réelle.',
    ],
  },
  {
    id: 'res_org_1',
    title: 'Architecture d’une semaine sereine et productive',
    type: 'Atelier Pratique',
    targetTrait: 'organization',
    duration: 'Guide 10 min',
    summary: 'Concevoir un rythme hebdomadaire qui protège vos heures de haute concentration.',
    content: [
      'Guide pratique — Cet atelier propose de concevoir votre semaine comme un architecte conçoit un plan : d’abord les murs porteurs (vos rendez-vous incompressibles et vos temps de concentration), ensuite seulement les cloisons (les tâches flexibles). Temps de réalisation : 10 minutes, chaque dimanche ou lundi matin.',
      'Étape 1 — Posez vos blocs de concentration. Identifiez vos deux ou trois créneaux naturels de haute énergie (pour beaucoup : le matin). Réservez-y des blocs de 60 à 90 minutes, sans réunion ni messagerie, dédiés à UNE tâche importante. Ces blocs sont sacrés : on ne les déplace qu’en cas d’urgence réelle.',
      'Étape 2 — Regroupez le « petit administratif ». E-mails, messages, paperasse : deux fenêtres dédiées par jour suffisent dans la plupart des métiers. Hors de ces fenêtres, fermez les onglets concernés. Le gain n’est pas seulement du temps : c’est la disparition des micro-interruptions qui fragmentent l’attention.',
      'Étape 3 — Prévoyez l’imprévu. Laissez 20 % de votre semaine volontairement vide. Un agenda saturé à 100 % transforme le moindre retard en catastrophe en chaîne ; un agenda avec des marges absorbe les aléas sans stress. Terminez par une revue de 15 minutes en fin de semaine : ce qui a fonctionné, ce qui déborde, un seul ajustement pour la semaine suivante.',
    ],
  },
  {
    id: 'res_prag_1',
    title: 'Du rêve au prototype en 14 jours',
    type: 'Atelier Pratique',
    targetTrait: 'pragmatism',
    duration: 'Guide 9 min',
    summary: 'Méthode pragmatique pour tester une piste de reconversion ou un projet personnel à petite échelle.',
    content: [
      'Guide pratique — Vous avez une idée de projet ou de reconversion qui revient sans cesse, mais l’ampleur de la tâche vous paralyse ? Cette méthode la transforme en un test de 14 jours, petit, daté et réversible — conçu pour produire de l’information réelle plutôt que des plans parfaits.',
      'Jours 1 à 3 — Définir le test. Formulez votre hypothèse en une phrase : « Je veux vérifier que [public précis] a besoin de [offre précise] et serait prêt à [action mesurable]. » Puis définissez la plus petite version testable : un échantillon, une page de présentation, trois entretiens, un atelier pilote. Si le test demande plus de 14 jours, il est trop gros : réduisez-le.',
      'Jours 4 à 10 — Exécuter et observer. Parlez à de vraies personnes concernées (cinq conversations valent mieux que cinquante questionnaires abstraits). Notez leurs mots exacts, leurs hésitations, ce qui les fait réagir. Résistez à l’envie de « vendre » votre idée : vous êtes là pour apprendre, pas pour convaincre.',
      'Jours 11 à 14 — Décider. Trois issues possibles, toutes honorables : continuer (les signaux sont là), pivoter (le besoin existe mais sous une autre forme), ou arrêter (vous avez économisé des mois d’effort dans le vide). Dans les trois cas, vous aurez remplacé des mois de doute par deux semaines de réponses — c’est exactement cela, le pragmatisme.',
    ],
  },
];

export const INITIAL_COMMUNITIES: Community[] = [
  {
    id: 'comm-gemeaux',
    slug: 'communaute-gemeaux',
    name: 'Communauté des Gémeaux',
    category: 'astrology',
    zodiacFilter: 'Gémeaux',
    description: 'Le salon des esprits vifs, curieux et amoureux des conversations à mille facettes.',
    memberCount: 342,
    coverImage: IMAGES.elementsFresco,
  },
  {
    id: 'comm-lion',
    slug: 'communaute-lion',
    name: 'Communauté des Lions',
    category: 'astrology',
    zodiacFilter: 'Lion',
    description: 'Partage d’inspirations solaires, projets ambitieux et bienveillance chaleureuse.',
    memberCount: 289,
    coverImage: IMAGES.courtyardFriends,
  },
  {
    id: 'comm-balance',
    slug: 'communaute-balance',
    name: 'Communauté des Balances',
    category: 'astrology',
    zodiacFilter: 'Balance',
    description: 'Esthétique, équilibre relationnel, art de vivre et dialogues nuancés.',
    memberCount: 315,
    coverImage: IMAGES.harmonyDuo,
  },
  {
    id: 'comm-scorpion',
    slug: 'communaute-scorpion',
    name: 'Communauté des Scorpions',
    category: 'astrology',
    zodiacFilter: 'Scorpion',
    description: 'Introspection authentique, psychologie des profondeurs et transformations de vie.',
    memberCount: 274,
    coverImage: IMAGES.astro,
  },
  {
    id: 'comm-poissons',
    slug: 'communaute-poissons',
    name: 'Communauté des Poissons',
    category: 'astrology',
    zodiacFilter: 'Poissons',
    description: 'Intuition, poésie, arts sensibles et écoute empathique entre âmes rêveuses.',
    memberCount: 256,
    coverImage: IMAGES.prismArt,
  },
  {
    id: 'comm-ecrivains',
    slug: 'ecrivains-en-herbe',
    name: 'Écrivains en Herbe & Créatifs',
    category: 'interest',
    relatedTrait: 'creativity',
    description: 'Pour celles et ceux dont le profil révèle une forte sensibilité littéraire, visuelle ou musicale.',
    memberCount: 468,
    coverImage: IMAGES.literaryAtelier,
  },
  {
    id: 'comm-innovateurs',
    slug: 'esprits-innovateurs',
    name: 'Esprits Innovateurs & Sciences',
    category: 'career',
    relatedTrait: 'logic',
    description: 'Échanges autour des sciences, de l’architecture de projets et des métiers d’avenir.',
    memberCount: 391,
    coverImage: IMAGES.academicStudio,
  },
  {
    id: 'comm-ecoute-humaine',
    slug: 'cercle-ecoute-empathie',
    name: 'Cercle Écoute & Relations Humaines',
    category: 'interest',
    relatedTrait: 'empathy',
    description: 'Développement personnel, psychologie positive, accompagnement et entraide bienveillante.',
    memberCount: 512,
    coverImage: IMAGES.courtyardFriends,
  },
];

export const INITIAL_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    communityId: 'comm-gemeaux',
    authorId: 'member-claire',
    authorName: 'Claire Moreau',
    authorSign: 'Gémeaux',
    topicTag: 'Vie quotidienne',
    content:
      'Bonjour à tous ! En tant que Gémeaux ascendant Vierge, j’avais toujours trois carnets commencés en même temps. Depuis le test de personnalité ici, j’ai mis en place un rituel de 20 minutes chaque matin dédié à un seul projet d’écriture : résultat, j’ai terminé ma première nouvelle hier soir !',
    imageUrl: IMAGES.literaryAtelier,
    likesCount: 18,
    createdAt: 'Il y a 2 heures',
  },
  {
    id: 'post-2',
    communityId: 'comm-ecrivains',
    authorId: 'member-thomas',
    authorName: 'Thomas Delacroix',
    authorSign: 'Balance',
    topicTag: 'Atelier Écriture',
    content:
      'Quelle citation littéraire vous accompagne dans les périodes de transition ? De mon côté, celle de Camus sur la générosité envers le présent m’a beaucoup éclairé lors de ma reconversion vers l’édition.',
    imageUrl: IMAGES.prismArt,
    likesCount: 24,
    createdAt: 'Il y a 5 heures',
  },
  {
    id: 'post-3',
    communityId: 'comm-ecoute-humaine',
    authorId: 'member-ines',
    authorName: 'Inès Benali',
    authorSign: 'Poissons',
    topicTag: 'Entraide & Écoute',
    content:
      'Ravie de rejoindre ce cercle ! Mon diagnostic met en avant 89 % d’empathie et une forte affinité avec les métiers du conseil humain. Au plaisir d’échanger avec celles et ceux qui travaillent dans l’accompagnement ou la médiation.',
    imageUrl: IMAGES.courtyardFriends,
    likesCount: 31,
    createdAt: 'Hier à 19:15',
  },
  {
    id: 'post-4',
    communityId: 'comm-innovateurs',
    authorId: 'member-lucas',
    authorName: 'Lucas Garnier',
    authorSign: 'Verseau',
    topicTag: 'Orientation & Tech',
    content:
      'Le croisement entre mes notes scientifiques passées et le questionnaire psychométrique m’a suggéré l’architecture durable et le design de systèmes écologiques (87 % de compatibilité). Qui ici évolue dans la transition environnementale ?',
    imageUrl: IMAGES.academicStudio,
    likesCount: 15,
    createdAt: 'Hier à 14:40',
  },
];

export const SEED_MEMBERS: CommunityMemberProfile[] = [
  {
    id: 'member-claire',
    firstName: 'Claire',
    age: 28,
    birthDate: '1998-06-04',
    zodiacSign: 'Gémeaux',
    city: 'Lyon',
    bio: 'Passionnée de littérature contemporaine, de photographie argentique et de longues balades urbaines. J’aime les discussions sincères autour d’un thé.',
    relationshipGoal: 'both',
    interests: ['Écriture', 'Photographie', 'Psychologie', 'Voyages en train'],
    traits: {
      creativity: 86,
      logic: 72,
      empathy: 84,
      leadership: 65,
      pragmatism: 68,
      organization: 70,
      spontaneity: 82,
    },
    valueArchetype: 'Rêveur Visionnaire',
    allowMessagesFrom: 'everyone',
  },
  {
    id: 'member-thomas',
    firstName: 'Thomas',
    age: 31,
    birthDate: '1995-10-08',
    zodiacSign: 'Balance',
    city: 'Bordeaux',
    bio: 'Éditeur indépendant et amateur de jazz acoustique. Je cherche autant des amitiés intellectuelles durables qu’une belle complicité amoureuse.',
    relationshipGoal: 'romance',
    interests: ['Édition', 'Musique Jazz', 'Architecture', 'Philosophie'],
    traits: {
      creativity: 82,
      logic: 76,
      empathy: 88,
      leadership: 70,
      pragmatism: 74,
      organization: 78,
      spontaneity: 69,
    },
    valueArchetype: 'Penseur Humaniste',
    allowMessagesFrom: 'friends_only',
  },
  {
    id: 'member-ines',
    firstName: 'Inès',
    age: 26,
    birthDate: '2000-03-03',
    zodiacSign: 'Poissons',
    city: 'Nantes',
    bio: 'Psychologue du travail en début de parcours, amoureuse des ateliers d’aquarelle et des jardins botaniques.',
    relationshipGoal: 'friendship',
    interests: ['Aquarelle', 'Botanique', 'Écoute active', 'Podcasts culturels'],
    traits: {
      creativity: 89,
      logic: 68,
      empathy: 92,
      leadership: 62,
      pragmatism: 66,
      organization: 74,
      spontaneity: 77,
    },
    valueArchetype: 'Penseur Humaniste',
    allowMessagesFrom: 'everyone',
  },
  {
    id: 'member-lucas',
    firstName: 'Lucas',
    age: 29,
    birthDate: '1997-02-02',
    zodiacSign: 'Verseau',
    city: 'Paris',
    bio: 'Ingénieur en éco-conception, curieux d’astronomie et de jeux de logique. Toujours partant pour refaire le monde autour d’une exposition scientifique.',
    relationshipGoal: 'both',
    interests: ['Astronomie', 'Écologie', 'Énigmes logiques', 'Randonnée'],
    traits: {
      creativity: 79,
      logic: 91,
      empathy: 75,
      leadership: 78,
      pragmatism: 84,
      organization: 82,
      spontaneity: 72,
    },
    valueArchetype: 'Pragmatique Éclairé',
    allowMessagesFrom: 'everyone',
  },
  {
    id: 'member-salome',
    firstName: 'Salomé',
    age: 30,
    birthDate: '1996-08-11',
    zodiacSign: 'Lion',
    city: 'Toulouse',
    bio: 'Architecte d’intérieur et passionnée de théâtre d’improvisation. J’adore réunir des personnalités complémentaires autour de projets créatifs.',
    relationshipGoal: 'both',
    interests: ['Design', 'Théâtre', 'Gastronomie', 'Entrepreneuriat'],
    traits: {
      creativity: 85,
      logic: 73,
      empathy: 80,
      leadership: 90,
      pragmatism: 79,
      organization: 76,
      spontaneity: 86,
    },
    valueArchetype: 'Bâtisseur Créatif',
    allowMessagesFrom: 'friends_only',
  },
  {
    id: 'member-antoine',
    firstName: 'Antoine',
    age: 33,
    birthDate: '1993-05-06',
    zodiacSign: 'Taureau',
    city: 'Annecy',
    bio: 'Artisan ébéniste et lecteur assidu d’histoire des sciences. J’apprécie le calme des montagnes, la sincérité et les liens construits avec patience.',
    relationshipGoal: 'romance',
    interests: ['Artisanat', 'Montagne', 'Histoire', 'Cuisine de saison'],
    traits: {
      creativity: 77,
      logic: 80,
      empathy: 83,
      leadership: 71,
      pragmatism: 90,
      organization: 88,
      spontaneity: 58,
    },
    valueArchetype: 'Pragmatique Éclairé',
    allowMessagesFrom: 'everyone',
  },
];

export const LANDING_TESTIMONIALS = [
  {
    id: 'testi-1',
    name: 'Éléonore Marchand',
    sign: 'Vierge' as ZodiacSignName,
    role: 'Architecte paysagiste · 29 ans',
    location: 'Lyon · Signe Vierge',
    image: IMAGES.academicStudio,
    imageAlt: 'Atelier de conception paysagère et scientifique lumineux',
    surfaceClass: 'border-emerald-200/90 bg-gradient-to-b from-emerald-400/10 via-white to-teal-400/10',
    quote:
      'Avant d’utiliser ASTROLIA, j’hésitais entre poursuivre en bureau d’études pur ou créer mon atelier de conseil écologique. Le croisement entre mes notes scientifiques passées et mon score de 84 % en créativité m’a aidée à lancer mon activité hybride en 4 mois, tout en rencontrant deux associées dans la communauté Esprits Innovateurs.',
  },
  {
    id: 'testi-2',
    name: 'Mehdi Benkacem',
    sign: 'Gémeaux' as ZodiacSignName,
    role: 'Médiateur culturel · 32 ans',
    location: 'Bordeaux · Signe Gémeaux',
    image: IMAGES.literaryAtelier,
    imageAlt: 'Bureau littéraire fleuri avec aquarelles botaniques et carnets',
    surfaceClass: 'border-amber-200/90 bg-gradient-to-b from-amber-400/10 via-white to-orange-400/10',
    quote:
      'Contrairement aux tests figés, les questions s’adaptent vraiment à nos réponses et l’analyse des citations littéraires tombe d’une justesse rare. J’ai rejoint la Communauté des Gémeaux dès mon inscription et noué trois amitiés solides dans ma ville sans aucune pression superficielle.',
  },
  {
    id: 'testi-3',
    name: 'Chloé & Julien Vasseur',
    sign: 'Balance' as ZodiacSignName,
    role: 'Rencontrés via Compatibilité Amoureuse · 88 % d’harmonie',
    location: 'Nantes · Balance & Lion',
    image: IMAGES.harmonyDuo,
    imageAlt: 'Illustration artistique en gouache de deux profils harmonieux entourés de constellations',
    surfaceClass: 'border-rose-200/90 bg-gradient-to-b from-rose-400/10 via-white to-indigo-400/10',
    quote:
      'La fiche de compatibilité ne se contente pas d’un chiffre : elle expliquait comment le besoin d’harmonie de la Balance et l’élan solaire du Lion se complètent au quotidien. Dix mois plus tard, cette lecture fine de nos valeurs communes reste notre meilleur point d’ancrage.',
  },
];
