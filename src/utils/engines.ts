import {
  ACADEMIC_SUBJECTS,
  AdaptiveQuestion,
  BADGE_CATALOG,
  COGNITIVE_QUESTIONS,
  INITIAL_COMMUNITIES,
  PERSONALITY_QUESTIONS,
  PERSONALIZED_RESOURCES,
  PHILOSOPHICAL_QUOTES,
  ZODIAC_DETAILS,
} from '../data/catalog';
import {
  AcademicResult,
  AstroCompatibilityCheck,
  CareerMatch,
  CognitiveResult,
  Community,
  CommunityMemberProfile,
  PersonalityResult,
  QuoteReflectionResult,
  TraitScores,
  ZodiacSignName,
} from '../types';

export function getZodiacSign(birthDate: string): ZodiacSignName {
  const parts = birthDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return 'Gémeaux';
  }
  const [, month, day] = parts;
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Bélier';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taureau';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gémeaux';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Lion';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Vierge';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Balance';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpion';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittaire';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorne';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Verseau';
  return 'Poissons';
}

export function calculateAge(birthDate: string, referenceDate: Date = new Date('2026-11-02')): number {
  const parts = birthDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 25;
  const [year, month, day] = parts;
  let age = referenceDate.getFullYear() - year;
  const mDiff = referenceDate.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && referenceDate.getDate() < day)) {
    age -= 1;
  }
  return Math.max(16, Math.min(99, age));
}

export function getActiveAdaptiveQuestions(
  answers: Record<string, string | string[] | number>
): AdaptiveQuestion[] {
  return PERSONALITY_QUESTIONS.filter((q) => {
    if (!q.condition) return true;
    const parentAnswer = answers[q.condition.dependsOnQuestionId];
    if (!parentAnswer) return false;
    if (Array.isArray(parentAnswer)) {
      return q.condition.expectedValues.some((val) => parentAnswer.includes(val));
    }
    return q.condition.expectedValues.includes(String(parentAnswer));
  });
}

function clampPercent(val: number): number {
  return Math.max(35, Math.min(97, Math.round(val)));
}

export function evaluatePersonalityAssessment(
  answers: Record<string, string | string[] | number>
): PersonalityResult {
  const raw: TraitScores = {
    creativity: 48,
    logic: 48,
    empathy: 48,
    leadership: 46,
    pragmatism: 48,
    organization: 46,
    spontaneity: 48,
  };

  const activeQuestions = getActiveAdaptiveQuestions(answers);

  for (const q of activeQuestions) {
    const response = answers[q.id];
    if (response === undefined) continue;

    if (q.format === 'scale' && q.scaleWeights && typeof response === 'number') {
      // Scale 1..5 centered around 3
      const factor = (response - 2) / 3; // ranges from -0.33 to +1.0
      (Object.keys(q.scaleWeights) as (keyof TraitScores)[]).forEach((trait) => {
        raw[trait] += (q.scaleWeights![trait] || 0) * factor;
      });
    } else if (q.options) {
      const selectedValues = Array.isArray(response) ? response : [String(response)];
      for (const val of selectedValues) {
        const opt = q.options.find((o) => o.value === val);
        if (opt) {
          (Object.keys(opt.weights) as (keyof TraitScores)[]).forEach((trait) => {
            raw[trait] += opt.weights[trait] || 0;
          });
        }
      }
    }
  }

  const traits: TraitScores = {
    creativity: clampPercent(raw.creativity),
    logic: clampPercent(raw.logic),
    empathy: clampPercent(raw.empathy),
    leadership: clampPercent(raw.leadership),
    pragmatism: clampPercent(raw.pragmatism),
    organization: clampPercent(raw.organization),
    spontaneity: clampPercent(raw.spontaneity),
  };

  const sortedTraits = (Object.entries(traits) as [keyof TraitScores, number][]).sort(
    (a, b) => b[1] - a[1]
  );

  const top1 = sortedTraits[0][0];
  const top2 = sortedTraits[1][0];

  const traitNamesFr: Record<keyof TraitScores, string> = {
    creativity: 'Créativité',
    logic: 'Esprit logique',
    empathy: 'Empathie',
    leadership: 'Leadership fédérateur',
    pragmatism: 'Sens pragmatique',
    organization: 'Sens de l’organisation',
    spontaneity: 'Spontanéité adaptative',
  };

  let dominantArchetype = 'Explorateur Équilibré';
  let archetypeSummary =
    'Vous conjuguez sensibilité humaine et discernement structuré, capable de relier l’idée à sa réalisation concrète.';

  if (top1 === 'creativity' && (top2 === 'empathy' || top2 === 'spontaneity')) {
    dominantArchetype = 'Créatif Intuitif & Inspirant';
    archetypeSummary =
      'Votre imagination fertile s’appuie sur une écoute fine des émotions humaines. Vous excellez là où il faut inventer du sens et toucher les esprits.';
  } else if (top1 === 'logic' || top1 === 'organization') {
    dominantArchetype = 'Architecte Analytique & Stratège';
    archetypeSummary =
      'Vous clarifiez les situations complexes avec méthode et lucidité, tout en construisant des solutions durables et fiables.';
  } else if (top1 === 'empathy') {
    dominantArchetype = 'Médiateur Humaniste';
    archetypeSummary =
      'Votre intelligence relationnelle crée immédiatement un climat de confiance. Vous savez faire grandir les personnes et harmoniser les collectifs.';
  } else if (top1 === 'leadership' || top1 === 'pragmatism') {
    dominantArchetype = 'Bâtisseur d’Impact';
    archetypeSummary =
      'Orienté vers l’action juste, vous transformez rapidement une intention collective en résultats tangibles et fédérateurs.';
  }

  const careerCandidates: CareerMatch[] = [
    {
      domain: 'Communication, Édition & Direction Créative',
      roles: 'Auteur, Directeur artistique, Designer d’expérience, Médiateur culturel',
      score: clampPercent(traits.creativity * 0.55 + traits.empathy * 0.3 + traits.spontaneity * 0.15),
      rationale: 'Valorise votre expressivité originale et votre compréhension fine des publics.',
    },
    {
      domain: 'Accompagnement Humain, Psychologie & Pédagogie',
      roles: 'Psychologue, Coach d’orientation, Formateur, Responsable RSE',
      score: clampPercent(traits.empathy * 0.6 + traits.creativity * 0.2 + traits.leadership * 0.2),
      rationale: 'S’appuie sur votre écoute active et votre capacité naturelle à faire éclore les potentiels.',
    },
    {
      domain: 'Sciences, Ingénierie & Architecture de Systèmes',
      roles: 'Ingénieur R&D, Data Analyst, Architecte durable, Chercheur',
      score: clampPercent(traits.logic * 0.55 + traits.organization * 0.25 + traits.pragmatism * 0.2),
      rationale: 'Correspond à votre rigueur analytique et à votre goût pour la résolution méthodique.',
    },
    {
      domain: 'Pilotage de Projets & Entrepreneuriat à Impact',
      roles: 'Chef de produit, Fondateur de projet social, Consultant stratégie',
      score: clampPercent(traits.leadership * 0.45 + traits.pragmatism * 0.35 + traits.organization * 0.2),
      rationale: 'Combine votre vision mobilisatrice et votre pragmatisme opérationnel.',
    },
  ].sort((a, b) => b.score - a.score);

  const strengths = sortedTraits.slice(0, 3).map(([key, score]) => {
    return `${traitNamesFr[key]} affirmé (${score} %) — ressource clé dans vos choix quotidiens.`;
  });

  const growthAreas = sortedTraits
    .slice(-2)
    .reverse()
    .map(([key]) => {
      if (key === 'organization')
        return 'Structurer davantage vos priorités hebdomadaires pour protéger votre élan créatif.';
      if (key === 'spontaneity')
        return 'Laisser plus de place à l’imprévu et à l’expérimentation sans attendre que tout soit planifié.';
      if (key === 'pragmatism')
        return 'Ancrer vos inspirations dans de petites étapes concrètes dès les premières 48 heures.';
      if (key === 'empathy')
        return 'Prendre un temps d’écoute informel avant de passer directement à la résolution logique.';
      if (key === 'leadership')
        return 'Oser exprimer plus tôt votre vision personnelle au sein d’un collectif.';
      return `Cultiver progressivement votre ${traitNamesFr[key].toLowerCase()} par de petits défis réguliers.`;
    });

  const hobbyMap: Record<keyof TraitScores, string[]> = {
    creativity: ['Atelier d’écriture créative', 'Photographie documentaire', 'Aquarelle ou illustration'],
    logic: ['Échecs & jeux de stratégie', 'Astronomie d’observation', 'Modélisation & puzzles logiques'],
    empathy: ['Théâtre d’improvisation bienveillant', 'Bénévolat culturel ou mentorat', 'Cercles de lecture'],
    leadership: ['Animation de club thématique', 'Sports d’équipe ou randonnée guidée'],
    pragmatism: ['Artisanat du bois ou céramique', 'Permaculture & jardinage urbain'],
    organization: ['Bullet journal créatif', 'Planification d’itinéraires de voyage'],
    spontaneity: ['Voyages courts improvisés', 'Danse libre ou jam musicale'],
  };

  const suggestedHobbies = Array.from(
    new Set([...hobbyMap[top1], ...hobbyMap[top2]])
  ).slice(0, 4);

  return {
    id: `pers-${Date.now()}`,
    createdAt: new Date().toISOString(),
    traits,
    dominantArchetype,
    archetypeSummary,
    careerMatches: careerCandidates,
    strengths,
    growthAreas,
    suggestedHobbies,
  };
}

export function evaluateQuoteChoices(selectedIds: string[]): QuoteReflectionResult {
  const counts = {
    idealism: 25,
    pragmatism: 25,
    humanism: 25,
    introspection: 25,
  };

  for (const id of selectedIds) {
    const found = PHILOSOPHICAL_QUOTES.find((q) => q.id === id);
    if (found) {
      counts[found.dimension] += 28;
    }
  }

  const normalized = {
    idealism: Math.min(96, counts.idealism),
    pragmatism: Math.min(96, counts.pragmatism),
    humanism: Math.min(96, counts.humanism),
    introspection: Math.min(96, counts.introspection),
  };

  const topDim = (Object.entries(normalized) as [keyof typeof normalized, number][]).sort(
    (a, b) => b[1] - a[1]
  )[0][0];

  const profileMap: Record<keyof typeof normalized, { title: string; summary: string }> = {
    idealism: {
      title: 'Rêveur Visionnaire',
      summary:
        'Vos choix révèlent une aspiration profonde au beau, à l’élévation poétique et à la capacité de transformer un idéal intérieur en projet de vie.',
    },
    pragmatism: {
      title: 'Pragmatique Éclairé',
      summary:
        'Vous accordez une haute valeur à la clarté du cap, à la maîtrise de soi et à la sagesse concrète qui transforme chaque journée en avancée réelle.',
    },
    humanism: {
      title: 'Penseur Humaniste',
      summary:
        'Votre boussole morale place la générosité présente, la justesse relationnelle et le lien humain authentique au cœur de toute réussite.',
    },
    introspection: {
      title: 'Observateur Intérieur',
      summary:
        'Vous privilégiez la lucidité intérieure, l’écoute subtile des symboles et la connaissance approfondie de soi avant tout jugement hâtif.',
    },
  };

  return {
    id: `quote-${Date.now()}`,
    createdAt: new Date().toISOString(),
    selectedQuoteIds: selectedIds,
    valueArchetype: profileMap[topDim].title,
    summary: profileMap[topDim].summary,
    dimensions: normalized,
  };
}

export function computeAstroCompatibility(
  userBirthDate: string,
  partnerBirthDate: string,
  partnerName: string = 'Partenaire'
): AstroCompatibilityCheck {
  const userSign = getZodiacSign(userBirthDate);
  const partnerSign = getZodiacSign(partnerBirthDate);
  const uDetail = ZODIAC_DETAILS[userSign];
  const pDetail = ZODIAC_DETAILS[partnerSign];

  let baseScore = 68;
  if (uDetail.naturalMatches.includes(partnerSign)) {
    baseScore = 89;
  } else if (uDetail.element === pDetail.element) {
    baseScore = 84;
  } else if (
    (uDetail.element === 'Feu' && pDetail.element === 'Air') ||
    (uDetail.element === 'Air' && pDetail.element === 'Feu') ||
    (uDetail.element === 'Terre' && pDetail.element === 'Eau') ||
    (uDetail.element === 'Eau' && pDetail.element === 'Terre')
  ) {
    baseScore = 86;
  } else {
    baseScore = 73;
  }

  // Deterministic nuance from birth days
  const dayOffset = ((Number(userBirthDate.slice(-2)) || 10) + (Number(partnerBirthDate.slice(-2)) || 12)) % 7;
  const romanticScore = Math.min(97, baseScore + dayOffset);
  const friendshipScore = Math.min(98, baseScore + ((dayOffset + 3) % 8));

  const elementPair = `${uDetail.element} & ${pDetail.element}`;
  const dynamicTitle =
    romanticScore >= 85
      ? `Synergie naturelle (${elementPair})`
      : `Complémentarité évolutive (${elementPair})`;

  const explanation =
    romanticScore >= 85
      ? `Entre ${userSign} (${uDetail.element}) et ${partnerSign} (${pDetail.element}), la circulation d’énergie est spontanée : vos rythmes se comprennent sans effort et nourrissent une complicité stimulante.`
      : `L’alliance entre ${userSign} (${uDetail.element}) et ${partnerSign} (${pDetail.element}) repose sur l’enrichissement mutuel des différences : ce que l’un ne voit pas, l’autre l’éclaire avec justesse.`;

  return {
    id: `astro-${Date.now()}`,
    createdAt: new Date().toISOString(),
    partnerName: partnerName.trim() || 'Partenaire',
    partnerBirthDate,
    partnerSign,
    romanticScore,
    friendshipScore,
    dynamicTitle,
    explanation,
    synergies: [
      `Alliance entre ${uDetail.strengths[0].toLowerCase()} (${userSign}) et ${pDetail.strengths[0].toLowerCase()} (${partnerSign}).`,
      'Capacité commune à construire un dialogue sincère et respectueux.',
    ],
    watchouts: [
      `Veiller à équilibrer ${uDetail.challenges[0].toLowerCase()} face à ${pDetail.challenges[0].toLowerCase()}.`,
    ],
  };
}

const GRADE_NUMERIC: Record<string, number> = {
  'Non suivi': 50,
  'Entre 8 et 10': 48,
  'Entre 10 et 12': 62,
  'Entre 12 et 15': 78,
  'Entre 15 et 18': 91,
  'Plus de 18': 98,
};

export function evaluateAcademicGrades(grades: Record<string, string>): AcademicResult {
  const num = (key: string) => GRADE_NUMERIC[grades[key] || 'Entre 10 et 12'] ?? 62;

  const sciScore = Math.round(num('mathematiques') * 0.4 + num('svt') * 0.3 + num('physique_chimie') * 0.3);
  const litScore = Math.round(num('francais') * 0.45 + num('histoire_philo') * 0.35 + num('langues') * 0.2);
  const artScore = Math.round(num('arts_design') * 0.6 + num('francais') * 0.2 + num('histoire_philo') * 0.2);
  const bioChemScore = Math.round(num('svt') * 0.5 + num('physique_chimie') * 0.35 + num('mathematiques') * 0.15);

  const aptitudes: string[] = [];
  if (sciScore >= 75) aptitudes.push('Très bonnes aptitudes scientifiques, quantitatives et logiques');
  if (bioChemScore >= 78) aptitudes.push('Forte sensibilité expérimentale aux sciences du vivant et de la matière');
  if (litScore >= 74) aptitudes.push('Solide maîtrise rédactionnelle, esprit critique et synthèse humaniste');
  if (artScore >= 74) aptitudes.push('Sensibilité esthétique, conception visuelle et expression singulière');
  if (num('langues') >= 78) aptitudes.push('Aisance interculturelle et communication multilingue');
  if (aptitudes.length === 0) {
    aptitudes.push('Profil polyvalent équilibré permettant de conjuguer pratique terrain et formation évolutive');
  }

  const orientations = [
    {
      career: 'Chimiste, Chercheur en Biotechnologies ou Santé',
      field: 'Sciences du Vivant & Laboratoire',
      relevance: Math.min(96, bioChemScore),
      explanation: 'S’appuie directement sur vos résultats en SVT et Physique-Chimie.',
    },
    {
      career: 'Ingénieur Systèmes, Data Science ou Architecture Technique',
      field: 'Mathématiques Appliquées & Ingénierie',
      relevance: Math.min(96, Math.round(num('mathematiques') * 0.55 + num('physique_chimie') * 0.45)),
      explanation: 'Valorise votre rigueur mathématique et votre structuration analytique.',
    },
    {
      career: 'Écrivain, Journaliste, Éditeur ou Juriste Sciences Humaines',
      field: 'Lettres, Philosophie & Médias',
      relevance: Math.min(96, litScore),
      explanation: 'Met à profit vos performances en Français, Philosophie et argumentation.',
    },
    {
      career: 'Architecte d’Intérieur, Designer Produit ou Directeur Artistique',
      field: 'Arts Appliqués & Conception',
      relevance: Math.min(96, artScore),
      explanation: 'Combine sensibilité plastique, culture générale et projection spatiale.',
    },
    {
      career: 'Diplomatie, Relations Internationales ou Conseil Interculturel',
      field: 'Langues & Sciences Sociales',
      relevance: Math.min(96, Math.round(num('langues') * 0.55 + num('histoire_philo') * 0.45)),
      explanation: 'Exploite votre ouverture linguistique et votre compréhension géopolitique.',
    },
  ].sort((a, b) => b.relevance - a.relevance);

  // Ensure all known subjects are normalized in saved snapshot
  const normalizedGrades: Record<string, string> = {};
  for (const subj of ACADEMIC_SUBJECTS) {
    normalizedGrades[subj.key] = grades[subj.key] || 'Entre 10 et 12';
  }

  return {
    id: `acad-${Date.now()}`,
    createdAt: new Date().toISOString(),
    grades: normalizedGrades,
    aptitudes,
    orientations,
  };
}

export function evaluateCognitiveQuiz(
  responses: Record<string, string>,
  elapsedSeconds: number
): CognitiveResult {
  let logicCorrect = 0;
  let verbalCorrect = 0;
  let spatialCorrect = 0;

  for (const q of COGNITIVE_QUESTIONS) {
    if (responses[q.id] === q.correctOptionId) {
      if (q.domain === 'logic') logicCorrect += 1;
      if (q.domain === 'verbal') verbalCorrect += 1;
      if (q.domain === 'spatial') spatialCorrect += 1;
    }
  }

  const speedBonus = elapsedSeconds > 0 && elapsedSeconds <= 75 ? 8 : elapsedSeconds <= 140 ? 4 : 0;

  const logicScore = Math.min(98, Math.round((logicCorrect / 2) * 88 + speedBonus + 4));
  const verbalScore = Math.min(98, Math.round((verbalCorrect / 2) * 88 + speedBonus + 4));
  const spatialScore = Math.min(98, Math.round((spatialCorrect / 2) * 88 + speedBonus + 4));
  const overallScore = Math.round((logicScore + verbalScore + spatialScore) / 3);

  let profileLabel = 'Agilité Cognitive Polyvalente';
  if (logicScore >= verbalScore && logicScore >= spatialScore) {
    profileLabel = 'Dominante Logico-Déductive';
  } else if (verbalScore >= logicScore && verbalScore >= spatialScore) {
    profileLabel = 'Dominante Verbale & Conceptuelle';
  } else {
    profileLabel = 'Dominante Visuo-Spatiale & Intuitive';
  }

  return {
    id: `cog-${Date.now()}`,
    createdAt: new Date().toISOString(),
    logicScore,
    verbalScore,
    spatialScore,
    overallScore,
    elapsedSeconds,
    profileLabel,
    summary:
      'Indice ludique et indicatif mettant en lumière vos réflexes naturels de raisonnement logique, verbal et spatial (outil d’exploration non médical).',
  };
}

export function computeMemberCompatibility(
  userSign: ZodiacSignName,
  userTraits: TraitScores,
  userInterests: string[],
  candidate: CommunityMemberProfile
): {
  friendshipScore: number;
  romanticScore: number;
  sharedInterests: string[];
  reason: string;
} {
  const uDetail = ZODIAC_DETAILS[userSign];
  const cDetail = ZODIAC_DETAILS[candidate.zodiacSign];

  let astroScore = 72;
  if (uDetail.naturalMatches.includes(candidate.zodiacSign)) astroScore = 92;
  else if (uDetail.element === cDetail.element) astroScore = 86;

  const traitKeys = Object.keys(userTraits) as (keyof TraitScores)[];
  const avgDiff =
    traitKeys.reduce((acc, key) => acc + Math.abs(userTraits[key] - candidate.traits[key]), 0) /
    traitKeys.length;
  const traitHarmony = Math.max(60, Math.round(96 - avgDiff * 0.9));

  const normalizedUserInterests = userInterests.map((i) => i.toLowerCase());
  const sharedInterests = candidate.interests.filter((ci) =>
    normalizedUserInterests.some((ui) => ci.toLowerCase().includes(ui) || ui.includes(ci.toLowerCase()))
  );
  const interestBoost = Math.min(10, sharedInterests.length * 4);

  const friendshipScore = Math.min(98, Math.round(traitHarmony * 0.55 + astroScore * 0.35 + 8 + interestBoost * 0.4));
  const romanticScore = Math.min(98, Math.round(astroScore * 0.5 + traitHarmony * 0.4 + 8 + interestBoost * 0.4));

  const reason = `Harmonie astrale ${userSign}–${candidate.zodiacSign} (${uDetail.element}/${cDetail.element}) renforcée par une proximité sur vos traits dominants et ${
    sharedInterests.length > 0
      ? `un intérêt partagé pour ${sharedInterests.join(', ')}`
      : `une belle complémentarité avec son profil ${candidate.valueArchetype}`
  }.`;

  return {
    friendshipScore,
    romanticScore,
    sharedInterests,
    reason,
  };
}

export function getSuggestedCommunities(
  zodiacSign: ZodiacSignName,
  traits?: TraitScores
): { astroCommunity: Community | undefined; thematicCommunities: Community[] } {
  const astroCommunity = INITIAL_COMMUNITIES.find(
    (c) => c.category === 'astrology' && c.zodiacFilter === zodiacSign
  ) || {
    id: `comm-astro-${zodiacSign.toLowerCase()}`,
    slug: `communaute-${zodiacSign.toLowerCase()}`,
    name: `Communauté des ${zodiacSign}`,
    category: 'astrology',
    zodiacFilter: zodiacSign,
    description: `L’espace dédié aux natifs du signe ${zodiacSign} pour partager conseils, affinités et expériences.`,
    memberCount: 240,
    coverImage: INITIAL_COMMUNITIES[0].coverImage,
  };

  const thematicCommunities = INITIAL_COMMUNITIES.filter((c) => c.category !== 'astrology').sort(
    (a, b) => {
      if (!traits) return 0;
      const scoreA = a.relatedTrait ? traits[a.relatedTrait] : 50;
      const scoreB = b.relatedTrait ? traits[b.relatedTrait] : 50;
      return scoreB - scoreA;
    }
  );

  return { astroCommunity, thematicCommunities };
}

export function computeGamificationLevel(xp: number): {
  level: number;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  unlockedDeepInsights: boolean;
} {
  const step = 150;
  const level = Math.max(1, Math.floor(xp / step) + 1);
  const currentLevelXp = xp % step;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / step) * 100));

  const titles = [
    'Initié Intérieur',
    'Explorateur Conscient',
    'Éclaireur des Affinités',
    'Cartographe de l’Âme',
    'Sage Astral & Humain',
  ];
  const levelTitle = titles[Math.min(titles.length - 1, level - 1)];

  return {
    level,
    levelTitle,
    currentLevelXp,
    nextLevelXp: step,
    progressPercent,
    unlockedDeepInsights: level >= 2 || xp >= 150,
  };
}

export function getPersonalizedResourcesForTraits(traits: TraitScores) {
  const rankedTraits = (Object.entries(traits) as [keyof TraitScores, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);

  return [...PERSONALIZED_RESOURCES].sort(
    (a, b) => rankedTraits.indexOf(a.targetTrait) - rankedTraits.indexOf(b.targetTrait)
  );
}

export { BADGE_CATALOG };
