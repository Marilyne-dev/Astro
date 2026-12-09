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

/**
 * Validation d’une date de naissance (correctif rapport v5, m1) : le
 * 28/05/0003 était accepté sans aucun avertissement et produisait un
 * thème natal absurde. Bornes réalistes désormais appliquées PARTOUT
 * (inscription, profil) : date réelle, pas dans le futur, âge entre
 * 16 et 100 ans. Renvoie un message d’erreur en français, ou null si
 * la date est valide.
 */
export function validateBirthDate(birthDate: string): string | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return 'Veuillez indiquer votre date de naissance complète (jour, mois et année).';
  }
  const [year, month, day] = birthDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return 'Cette date n’existe pas dans le calendrier. Vérifiez le jour et le mois saisis.';
  }
  const now = new Date();
  if (date.getTime() > now.getTime()) {
    return 'Votre date de naissance ne peut pas être dans le futur.';
  }
  let age = now.getFullYear() - year;
  const mDiff = now.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) age -= 1;
  if (age < 16) {
    return 'Astrolia est réservé aux personnes de 16 ans et plus : cette date donne un âge inférieur à 16 ans.';
  }
  if (age > 100) {
    return 'Cette date donne un âge supérieur à 100 ans : vérifiez l’année de naissance saisie.';
  }
  return null;
}

export function calculateAge(birthDate: string, referenceDate: Date = new Date()): number {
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

const TRAIT_KEYS = [
  'creativity',
  'logic',
  'empathy',
  'leadership',
  'pragmatism',
  'organization',
  'spontaneity',
] as const;

/**
 * Évaluation du questionnaire de personnalité — REFONTE du 2026-12-04
 * (retours utilisateurs + point N5 du rapport externe).
 *
 * Ancien défaut : base fixe ~48 pour tous les traits + plancher de
 * saturation à 35 et plafond à 97 → presque tous les profils sortaient
 * entre 90 et 97 % partout, même avec des réponses contraires.
 *
 * Nouveau principe, honnête et vérifiable :
 * - chaque trait est noté UNIQUEMENT à partir des questions réellement
 *   répondues (le questionnaire fonctionne par blocs : on peut s’arrêter
 *   après un bloc et recevoir des résultats sur les réponses données) ;
 * - le pourcentage est la position des réponses entre le minimum et le
 *   maximum ATTEIGNABLES avec ces mêmes questions (échelles centrées :
 *   répondre « 3 » est neutre, « 1 » tire vers le bas autant que « 5 »
 *   tire vers le haut) → échelle réelle d’environ 6 à 94, jamais 97
 *   partout ;
 * - un trait touché par moins de 3 questions répondues est signalé
 *   « à confirmer » ; un trait qu’aucune réponse ne touche est déclaré
 *   NON MESURÉ plutôt que de recevoir un score inventé.
 */
export function evaluatePersonalityAssessment(
  answers: Record<string, string | string[] | number>
): PersonalityResult {
  interface TraitAcc {
    sum: number;
    min: number;
    max: number;
    sources: number;
  }
  const acc = Object.fromEntries(
    TRAIT_KEYS.map((t) => [t, { sum: 0, min: 0, max: 0, sources: 0 } as TraitAcc])
  ) as Record<keyof TraitScores, TraitAcc>;

  const activeQuestions = getActiveAdaptiveQuestions(answers);
  let answeredCount = 0;

  for (const q of activeQuestions) {
    const response = answers[q.id];
    if (response === undefined) continue;
    if (Array.isArray(response) && response.length === 0) continue;
    answeredCount += 1;

    if (q.format === 'scale' && q.scaleWeights && typeof response === 'number') {
      // Échelle 1..5 centrée sur 3 (neutre) : contribution symétrique.
      const centered = (response - 3) / 2; // -1 .. +1
      (Object.entries(q.scaleWeights) as [keyof TraitScores, number][]).forEach(([trait, w]) => {
        if (!w) return;
        acc[trait].sum += w * centered;
        acc[trait].min -= Math.abs(w);
        acc[trait].max += Math.abs(w);
        acc[trait].sources += 1;
      });
    } else if (q.options) {
      const selectedValues = Array.isArray(response) ? response : [String(response)];
      const isMultiple = q.format === 'multiple';
      for (const trait of TRAIT_KEYS) {
        const optionWeights = (q.options || []).map((o) => o.weights[trait] || 0);
        const chosen = selectedValues.reduce((total, val) => {
          const opt = q.options!.find((o) => o.value === val);
          return total + (opt?.weights[trait] || 0);
        }, 0);
        const maxPossible = isMultiple
          ? optionWeights.reduce((t, w) => t + Math.max(0, w), 0)
          : Math.max(0, ...optionWeights);
        const minPossible = isMultiple
          ? Math.min(0, ...optionWeights)
          : Math.min(0, ...optionWeights);
        if (maxPossible === minPossible) continue;
        acc[trait].sum += chosen;
        acc[trait].min += minPossible;
        acc[trait].max += maxPossible;
        acc[trait].sources += 1;
      }
    }
  }

  const traits = {} as TraitScores;
  const lowCoverageTraits: (keyof TraitScores)[] = [];
  const unmeasuredTraits: (keyof TraitScores)[] = [];

  for (const trait of TRAIT_KEYS) {
    const a = acc[trait];
    if (a.max <= a.min) {
      // Aucune réponse ne mesure ce trait : valeur neutre interne, mais
      // le résultat le déclare explicitement non mesuré.
      traits[trait] = 50;
      unmeasuredTraits.push(trait);
      continue;
    }
    const normalized = (a.sum - a.min) / (a.max - a.min);
    traits[trait] = Math.round(6 + normalized * 88);
    if (a.sources < 3) lowCoverageTraits.push(trait);
  }

  const measuredTraits = TRAIT_KEYS.filter((t) => !unmeasuredTraits.includes(t));
  const sortedTraits = (measuredTraits
    .map((t) => [t, traits[t]] as [keyof TraitScores, number])
    .sort((a, b) => b[1] - a[1]));

  const top1 = sortedTraits[0]?.[0] ?? 'creativity';
  const top2 = sortedTraits[1]?.[0] ?? 'empathy';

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

  const questionsTotal = activeQuestions.length;
  const isPartial = answeredCount < questionsTotal;
  if (isPartial) {
    archetypeSummary += ` (Résultat établi sur ${answeredCount} réponses : il s’affinera si vous terminez le questionnaire.)`;
  }

  // Scores de carrières : moyennes pondérées des traits MESURÉS uniquement
  // (poids renormalisés), sans plancher artificiel — ils héritent donc de
  // l’écart réel entre les traits.
  const careerScore = (parts: Partial<Record<keyof TraitScores, number>>): number => {
    let totalWeight = 0;
    let total = 0;
    for (const [trait, weight] of Object.entries(parts) as [keyof TraitScores, number][]) {
      if (unmeasuredTraits.includes(trait)) continue;
      totalWeight += weight;
      total += traits[trait] * weight;
    }
    if (totalWeight === 0) return 50;
    return Math.max(8, Math.min(96, Math.round(total / totalWeight)));
  };

  const careerCandidates: CareerMatch[] = [
    {
      domain: 'Communication, Édition & Direction Créative',
      roles: 'Auteur, Directeur artistique, Designer d’expérience, Médiateur culturel',
      score: careerScore({ creativity: 0.55, empathy: 0.3, spontaneity: 0.15 }),
      rationale: 'Valorise votre expressivité originale et votre compréhension fine des publics.',
    },
    {
      domain: 'Accompagnement Humain, Psychologie & Pédagogie',
      roles: 'Psychologue, Coach d’orientation, Formateur, Responsable RSE',
      score: careerScore({ empathy: 0.6, creativity: 0.2, leadership: 0.2 }),
      rationale: 'S’appuie sur votre écoute active et votre capacité naturelle à faire éclore les potentiels.',
    },
    {
      domain: 'Sciences, Ingénierie & Architecture de Systèmes',
      roles: 'Ingénieur R&D, Data Analyst, Architecte durable, Chercheur',
      score: careerScore({ logic: 0.55, organization: 0.25, pragmatism: 0.2 }),
      rationale: 'Correspond à votre rigueur analytique et à votre goût pour la résolution méthodique.',
    },
    {
      domain: 'Pilotage de Projets & Entrepreneuriat à Impact',
      roles: 'Chef de produit, Fondateur de projet social, Consultant stratégie',
      score: careerScore({ leadership: 0.45, pragmatism: 0.35, organization: 0.2 }),
      rationale: 'Combine votre vision mobilisatrice et votre pragmatisme opérationnel.',
    },
  ].sort((a, b) => b.score - a.score);

  // Forces : libellé honnête selon le niveau réel du trait ET son rang.
  // Correctif rapport v5 (NOUVEAU) : la branche « modéré » ajoutait
  // « c’est votre trait le plus marqué » aux TROIS premiers traits —
  // Leadership (50 %) et Spontanéité (36 %) étaient donc présentés comme
  // « le plus marqué » alors que l’Empathie culminait à 90 %. Seul le
  // premier trait peut recevoir cette mention.
  const strengths = sortedTraits.slice(0, 3).map(([key, score], rank) => {
    if (score >= 70) {
      return `${traitNamesFr[key]} affirmé (${score} %) — un vrai point fort sur lequel vous pouvez vous appuyer.`;
    }
    if (score >= 55) {
      return `${traitNamesFr[key]} bien présent (${score} %) — une ressource régulière dans vos choix quotidiens.`;
    }
    if (rank === 0) {
      return `${traitNamesFr[key]} modéré (${score} %) — c’est votre trait le plus marqué, sans être dominant : votre profil est plutôt équilibré.`;
    }
    return `${traitNamesFr[key]} modéré (${score} %) — présent mais sans dominer : votre profil est plutôt équilibré.`;
  });

  // Axes de progression : on dit aussi ce qui demandera PLUS d’efforts,
  // sans fard — c’est la nuance demandée par les utilisatrices.
  const growthAdvice: Partial<Record<keyof TraitScores, string>> = {
    organization: 'Structurer davantage vos priorités hebdomadaires pour protéger votre élan créatif.',
    spontaneity: 'Laisser plus de place à l’imprévu et à l’expérimentation sans attendre que tout soit planifié.',
    pragmatism: 'Ancrer vos inspirations dans de petites étapes concrètes dès les premières 48 heures.',
    empathy: 'Prendre un temps d’écoute informel avant de passer directement à la résolution logique.',
    leadership: 'Oser exprimer plus tôt votre vision personnelle au sein d’un collectif.',
  };
  const growthAreas = sortedTraits
    .slice(-2)
    .reverse()
    .map(([key, score]) => {
      const advice =
        growthAdvice[key] ||
        `Cultiver progressivement votre ${traitNamesFr[key].toLowerCase()} par de petits défis réguliers.`;
      if (score < 40) {
        return `${traitNamesFr[key]} n’est pas votre point fort pour le moment (${score} %) : les situations qui le demandent vous coûteront plus d’efforts qu’aux autres — c’est une piste de progression, pas un défaut. ${advice}`;
      }
      return `${traitNamesFr[key]} reste en retrait (${score} %) : il vous demandera un peu plus d’efforts que vos points forts. ${advice}`;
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
    answeredCount,
    questionsTotal,
    lowCoverageTraits,
    unmeasuredTraits,
  };
}

export function evaluateQuoteChoices(selectedIds: string[]): QuoteReflectionResult {
  // Pourcentages EXPLIQUÉS (correctif rapport v5, m5) : avant, chaque
  // dimension partait d’une base arbitraire de 25 et gagnait 28 points
  // par citation — d’où des 53 % / 53 % / 25 % / 25 % incompréhensibles.
  // Désormais, chaque pourcentage est la PART RÉELLE de vos citations
  // choisies qui portent cette valeur : les quatre parts totalisent
  // 100 %, et l’écran le dit explicitement.
  const counts = { idealism: 0, pragmatism: 0, humanism: 0, introspection: 0 };
  let total = 0;
  for (const id of selectedIds) {
    const found = PHILOSOPHICAL_QUOTES.find((q) => q.id === id);
    if (found) {
      counts[found.dimension] += 1;
      total += 1;
    }
  }
  const share = (n: number): number =>
    total === 0 ? 25 : Math.round((n / total) * 100);
  const normalized = {
    idealism: share(counts.idealism),
    pragmatism: share(counts.pragmatism),
    humanism: share(counts.humanism),
    introspection: share(counts.introspection),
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

// ─────────────────────────────────────────────────────────────────────────────
// Compatibilité entre deux signes — fonction UNIQUE, PURE et SYMÉTRIQUE
// (correction rapport v5, point n°5) : avant, la page Duo et la page
// Rencontres utilisaient deux calculs différents ; celui des Rencontres
// mélangeait les traits du dernier diagnostic (variables dans le temps) et
// le Duo ajoutait une nuance tirée des JOURS de naissance — d'où des scores
// différents selon la page, le compte et le moment, et asymétriques
// (A voyait X %, B voyait Y %). Désormais les deux pages appellent cette
// même fonction, qui ne dépend QUE de la paire de signes : mêmes entrées →
// mêmes scores, dans les deux sens, à tout moment.
// ─────────────────────────────────────────────────────────────────────────────

const SIGN_ORDER_LIST: ZodiacSignName[] = [
  'Bélier',
  'Taureau',
  'Gémeaux',
  'Cancer',
  'Lion',
  'Vierge',
  'Balance',
  'Scorpion',
  'Sagittaire',
  'Capricorne',
  'Verseau',
  'Poissons',
];

export function computeSignPairCompatibility(
  signA: ZodiacSignName,
  signB: ZodiacSignName
): { romanticScore: number; friendshipScore: number; elementHarmony: string } {
  const detailA = ZODIAC_DETAILS[signA];
  const detailB = ZODIAC_DETAILS[signB];
  const elementA = detailA.element;
  const elementB = detailB.element;

  let romanticBase: number;
  let friendshipBase: number;
  let elementHarmony: string;

  // Affinité « naturelle » des fiches signes, prise dans les DEUX sens
  // (fermeture symétrique) pour garantir l'égalité A→B = B→A.
  const naturalMatch =
    detailA.naturalMatches.includes(signB) || detailB.naturalMatches.includes(signA);

  if (signA === signB) {
    romanticBase = 88;
    friendshipBase = 91;
    elementHarmony = `Même signe (${signA}) : compréhension immédiate, valeurs et rythme de vie partagés — avec le risque de se renvoyer les mêmes angles morts.`;
  } else if (naturalMatch) {
    romanticBase = 90;
    friendshipBase = 88;
    elementHarmony = `Affinité naturelle reconnue entre ${signA} (${elementA}) et ${signB} (${elementB}) : les fiches des deux signes se désignent comme partenaires harmonieux.`;
  } else if (elementA === elementB) {
    romanticBase = 85;
    friendshipBase = 87;
    elementHarmony = `Même élément (${elementA}) : vous parlez la même langue intérieure, ce qui nourrit une complicité durable.`;
  } else if (
    (elementA === 'Feu' && elementB === 'Air') ||
    (elementA === 'Air' && elementB === 'Feu')
  ) {
    romanticBase = 87;
    friendshipBase = 84;
    elementHarmony = `Duo Feu + Air : l'air attise le feu — enthousiasme, projets et conversations qui ne s'essoufflent pas.`;
  } else if (
    (elementA === 'Terre' && elementB === 'Eau') ||
    (elementA === 'Eau' && elementB === 'Terre')
  ) {
    romanticBase = 86;
    friendshipBase = 85;
    elementHarmony = `Duo Terre + Eau : l'eau nourrit la terre — construction patiente, confiance et projets qui prennent racine.`;
  } else {
    romanticBase = 74;
    friendshipBase = 77;
    elementHarmony = `Éléments contrastés (${elementA} / ${elementB}) : une alliance qui demande des ajustements, mais qui peut devenir très complémentaire.`;
  }

  // Nuance déterministe calculée sur la PAIRE NON ORDONNÉE (somme des
  // positions des deux signes) : identique dans les deux sens, stable dans
  // le temps, et elle évite que toutes les paires d'une même catégorie
  // affichent exactement le même score.
  const idxA = SIGN_ORDER_LIST.indexOf(signA);
  const idxB = SIGN_ORDER_LIST.indexOf(signB);
  const nuance = (idxA + idxB) % 4; // 0 à 3

  return {
    romanticScore: Math.min(96, romanticBase + nuance),
    friendshipScore: Math.min(97, friendshipBase + nuance),
    elementHarmony,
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

  // Scores : fonction unique de la paire de signes (voir ci-dessus) —
  // déterministes, symétriques et identiques à ceux de la page Rencontres.
  const { romanticScore, friendshipScore, elementHarmony } = computeSignPairCompatibility(
    userSign,
    partnerSign
  );

  const elementPair = `${uDetail.element} & ${pDetail.element}`;
  const dynamicTitle =
    romanticScore >= 85
      ? `Synergie naturelle (${elementPair})`
      : `Complémentarité évolutive (${elementPair})`;

  const explanation =
    romanticScore >= 85
      ? `Entre ${userSign} (${uDetail.element}) et ${partnerSign} (${pDetail.element}), la circulation d’énergie est spontanée : vos rythmes se comprennent sans effort et nourrissent une complicité stimulante. ${elementHarmony}`
      : `L’alliance entre ${userSign} (${uDetail.element}) et ${partnerSign} (${pDetail.element}) repose sur l’enrichissement mutuel des différences : ce que l’un ne voit pas, l’autre l’éclaire avec justesse. ${elementHarmony}`;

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
  'Entre 8 et 10': 48,
  'Entre 10 et 12': 62,
  'Entre 12 et 15': 78,
  'Entre 15 et 18': 91,
  'Plus de 18': 98,
};

export function evaluateAcademicGrades(grades: Record<string, string>): AcademicResult {
  // Correctif rapport v5, N6 : une matière déclarée « Non suivi »
  // recevait quand même la note neutre de 50 et continuait d’alimenter
  // les pistes d’orientation — d’où une piste « Chimiste / Santé »
  // « s’appuyant sur vos résultats en SVT » proposée à quelqu’un qui
  // n’a JAMAIS suivi la SVT. Désormais, « Non suivi » EXCLUT la matière
  // du calcul : les scores sont des moyennes pondérées renormalisées
  // sur les seules matières suivies, et une piste dont AUCUNE matière
  // d’appui n’est suivie n’est plus proposée.
  const numOrNull = (key: string): number | null => {
    const raw = grades[key];
    if (raw === 'Non suivi') return null;
    return GRADE_NUMERIC[raw || 'Entre 10 et 12'] ?? 62;
  };

  /** Moyenne pondérée sur les matières SUIVIES uniquement (null si aucune). */
  const weighted = (parts: [string, number][]): number | null => {
    let totalWeight = 0;
    let total = 0;
    for (const [key, weight] of parts) {
      const value = numOrNull(key);
      if (value === null) continue;
      totalWeight += weight;
      total += value * weight;
    }
    if (totalWeight === 0) return null;
    return Math.round(total / totalWeight);
  };

  const sciScore = weighted([
    ['mathematiques', 0.4],
    ['svt', 0.3],
    ['physique_chimie', 0.3],
  ]);
  const litScore = weighted([
    ['francais', 0.45],
    ['histoire_philo', 0.35],
    ['langues', 0.2],
  ]);
  const artScore = weighted([
    ['arts_design', 0.6],
    ['francais', 0.2],
    ['histoire_philo', 0.2],
  ]);
  const bioChemScore = weighted([
    ['svt', 0.5],
    ['physique_chimie', 0.35],
    ['mathematiques', 0.15],
  ]);

  const aptitudes: string[] = [];
  if (sciScore !== null && sciScore >= 75) aptitudes.push('Très bonnes aptitudes scientifiques, quantitatives et logiques');
  if (bioChemScore !== null && bioChemScore >= 78) aptitudes.push('Forte sensibilité expérimentale aux sciences du vivant et de la matière');
  if (litScore !== null && litScore >= 74) aptitudes.push('Solide maîtrise rédactionnelle, esprit critique et synthèse humaniste');
  if (artScore !== null && artScore >= 74) aptitudes.push('Sensibilité esthétique, conception visuelle et expression singulière');
  const languesScore = numOrNull('langues');
  if (languesScore !== null && languesScore >= 78) aptitudes.push('Aisance interculturelle et communication multilingue');
  if (aptitudes.length === 0) {
    aptitudes.push('Profil polyvalent équilibré permettant de conjuguer pratique terrain et formation évolutive');
  }

  interface OrientationCandidate {
    career: string;
    field: string;
    relevance: number;
    explanation: string;
  }
  const orientations: OrientationCandidate[] = [];
  const addOrientation = (
    candidate: Omit<OrientationCandidate, 'relevance'> & { score: number | null }
  ) => {
    if (candidate.score === null) return;
    orientations.push({
      career: candidate.career,
      field: candidate.field,
      relevance: Math.min(96, candidate.score),
      explanation: candidate.explanation,
    });
  };

  addOrientation({
    career: 'Chimiste, Chercheur en Biotechnologies ou Santé',
    field: 'Sciences du Vivant & Laboratoire',
    score: bioChemScore,
    explanation:
      'S’appuie directement sur vos résultats dans les matières scientifiques que vous avez suivies (SVT, Physique-Chimie, Mathématiques).',
  });
  addOrientation({
    career: 'Ingénieur Systèmes, Data Science ou Architecture Technique',
    field: 'Mathématiques Appliquées & Ingénierie',
    score: weighted([
      ['mathematiques', 0.55],
      ['physique_chimie', 0.45],
    ]),
    explanation: 'Valorise votre rigueur mathématique et votre structuration analytique.',
  });
  addOrientation({
    career: 'Écrivain, Journaliste, Éditeur ou Juriste Sciences Humaines',
    field: 'Lettres, Philosophie & Médias',
    score: litScore,
    explanation: 'Met à profit vos performances en Français, Philosophie et argumentation.',
  });
  addOrientation({
    career: 'Architecte d’Intérieur, Designer Produit ou Directeur Artistique',
    field: 'Arts Appliqués & Conception',
    score: artScore,
    explanation: 'Combine sensibilité plastique, culture générale et projection spatiale.',
  });
  addOrientation({
    career: 'Diplomatie, Relations Internationales ou Conseil Interculturel',
    field: 'Langues & Sciences Sociales',
    score: weighted([
      ['langues', 0.55],
      ['histoire_philo', 0.45],
    ]),
    explanation: 'Exploite votre ouverture linguistique et votre compréhension géopolitique.',
  });
  orientations.sort((a, b) => b.relevance - a.relevance);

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
  // REFONTE du barème (2026-12-04) : avant, 2/2 bonnes réponses donnaient
  // 98/100 et 0 bonne réponse donnait déjà 12 — scores sans signification.
  // Désormais chaque domaine vaut le pourcentage RÉEL de bonnes réponses
  // et le score global est la moyenne des trois domaines. Le temps est
  // conservé à titre d’information mais ne gonfle plus la note.
  const domainTotals = { logic: 0, verbal: 0, spatial: 0 };
  const domainCorrect = { logic: 0, verbal: 0, spatial: 0 };

  for (const q of COGNITIVE_QUESTIONS) {
    domainTotals[q.domain] += 1;
    if (responses[q.id] === q.correctOptionId) {
      domainCorrect[q.domain] += 1;
    }
  }

  const domainPercent = (d: 'logic' | 'verbal' | 'spatial'): number =>
    domainTotals[d] > 0 ? Math.round((domainCorrect[d] / domainTotals[d]) * 100) : 0;

  const logicScore = domainPercent('logic');
  const verbalScore = domainPercent('verbal');
  const spatialScore = domainPercent('spatial');
  const overallScore = Math.round((logicScore + verbalScore + spatialScore) / 3);

  // Libellé DYNAMIQUE (correctif rapport v5, m4) : avant, « Dominante
  // Logico-Déductive » s’affichait dès que la logique égalait les autres
  // domaines — donc aussi à 0/100 partout. Désormais : aucune bonne
  // réponse ou égalité entre domaines = pas de dominante revendiquée.
  let profileLabel = 'Agilité Cognitive Polyvalente';
  if (overallScore === 0) {
    profileLabel = 'Profil à découvrir — aucune dominante pour le moment';
  } else if (logicScore > verbalScore && logicScore > spatialScore) {
    profileLabel = 'Dominante Logico-Déductive';
  } else if (verbalScore > logicScore && verbalScore > spatialScore) {
    profileLabel = 'Dominante Verbale & Conceptuelle';
  } else if (spatialScore > logicScore && spatialScore > verbalScore) {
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

  // Scores : MÊME fonction que la page Duo (computeSignPairCompatibility) —
  // ils ne dépendent que des deux signes. Les traits de personnalité ne
  // modifient PLUS les scores : ils changeaient à chaque diagnostic et
  // rendaient les pourcentages instables et asymétriques (rapport v5, n°5).
  void userTraits;
  const { romanticScore, friendshipScore } = computeSignPairCompatibility(
    userSign,
    candidate.zodiacSign
  );

  const normalizedUserInterests = userInterests.map((i) => i.toLowerCase());
  const sharedInterests = candidate.interests.filter((ci) =>
    normalizedUserInterests.some((ui) => ci.toLowerCase().includes(ui) || ui.includes(ci.toLowerCase()))
  );

  const reason = `Harmonie astrale ${userSign}–${candidate.zodiacSign} (${uDetail.element}/${cDetail.element}), calculée à partir de vos deux signes — le même score des deux côtés — et ${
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

/** Nom collectif correct de chaque signe (« Communauté des Vierges », etc.). */
export const SIGN_COMMUNITY_PLURALS: Record<ZodiacSignName, string> = {
  Bélier: 'Béliers',
  Taureau: 'Taureaux',
  Gémeaux: 'Gémeaux',
  Cancer: 'Cancers',
  Lion: 'Lions',
  Vierge: 'Vierges',
  Balance: 'Balances',
  Scorpion: 'Scorpions',
  Sagittaire: 'Sagittaires',
  Capricorne: 'Capricornes',
  Verseau: 'Verseaux',
  Poissons: 'Poissons',
};

export function getSuggestedCommunities(
  zodiacSign: ZodiacSignName,
  traits?: TraitScores
): { astroCommunity: Community | undefined; thematicCommunities: Community[] } {
  const astroCommunity = INITIAL_COMMUNITIES.find(
    (c) => c.category === 'astrology' && c.zodiacFilter === zodiacSign
  ) || {
    id: `comm-astro-${zodiacSign.toLowerCase()}`,
    slug: `communaute-${zodiacSign.toLowerCase()}`,
    name: `Communauté des ${SIGN_COMMUNITY_PLURALS[zodiacSign]}`,
    category: 'astrology',
    zodiacFilter: zodiacSign,
    description: `L’espace dédié aux natifs du signe ${zodiacSign} pour partager conseils, affinités et expériences.`,
    // Aucun compteur inventé (rapport v5, P1) : 0 = « pas encore de compteur
    // réel » ; les pages résolvent la vraie communauté du serveur et son
    // vrai nombre de membres quand elle existe.
    memberCount: 0,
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

/* ── Horoscope du jour (correctif rapport v5, M9) ───────────────────────
 * L’horoscope était annoncé mais introuvable. Il est désormais généré
 * CHAQUE JOUR, pour chaque signe, de façon DÉTERMINISTE : même signe +
 * même date = même texte (stable toute la journée, différent le
 * lendemain), construit à partir des caractéristiques RÉELLES du signe
 * (élément, forces, défis de sa fiche). C’est un contenu d’inspiration
 * ludique — l’interface le présente comme tel, sans prétention
 * prédictive. Aucune donnée externe, aucun hasard non reproductible. */

export interface DailyHoroscope {
  sign: ZodiacSignName;
  /** Date du jour au format YYYY-MM-DD. */
  dateKey: string;
  /** Titre court de la journée. */
  headline: string;
  /** Texte d’inspiration du jour (2 phrases). */
  text: string;
  /** Conseil pratique du jour. */
  advice: string;
  /** Énergie du jour, de 1 à 5. */
  energy: number;
  luckyNumber: number;
  luckyColor: string;
}

const HOROSCOPE_HEADLINES = [
  'Une journée pour avancer à votre rythme',
  'L’élan juste, au bon moment',
  'Clarifier avant d’agir',
  'Un jour pour relier et apaiser',
  'L’audace mesurée porte ses fruits',
  'Écouter, puis décider',
  'Le détail qui change tout',
  'Semer aujourd’hui, récolter bientôt',
];

const HOROSCOPE_OPENINGS = [
  'Votre élément {element} colore cette journée d’une énergie particulière',
  'La journée met en lumière ce qui fait votre force',
  'Un vent de {element} souffle sur vos projets aujourd’hui',
  'Votre signe trouve aujourd’hui un terrain d’expression favorable',
  'Les échanges du jour résonnent avec votre nature profonde',
  'Cette journée invite à conjuguer intuition et méthode',
];

const HOROSCOPE_ADVICES = [
  'Gardez 20 minutes pour vous recentrer avant vos rendez-vous importants.',
  'Notez vos idées par écrit : l’une d’elles mérite d’être creusée cette semaine.',
  'Dites non à une sollicitation secondaire pour protéger l’essentiel.',
  'Reprenez contact avec une personne dont le regard vous aide à avancer.',
  'Terminez une petite tâche en attente : l’élan suivra pour les grandes.',
  'Observez avant de répondre : une information utile arrive en fin de journée.',
  'Accordez-vous une vraie pause loin des écrans en milieu de journée.',
  'Formulez votre demande clairement : elle a de bonnes chances d’être entendue.',
];

const HOROSCOPE_COLORS = [
  'Doré doux',
  'Terracotta',
  'Bleu nuit',
  'Vert sauge',
  'Ivoire',
  'Bordeaux profond',
  'Turquoise pâle',
  'Lavande',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getDailyHoroscope(
  sign: ZodiacSignName,
  date: Date = new Date()
): DailyHoroscope {
  const detail = ZODIAC_DETAILS[sign];
  const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
  const seed = hashString(`${sign}|${dateKey}`);
  const pick = <T,>(arr: T[], salt: number): T => arr[(seed + salt * 7) % arr.length];

  const strength = detail.strengths[seed % detail.strengths.length];
  const challenge = detail.challenges[(seed >> 3) % detail.challenges.length];
  const opening = pick(HOROSCOPE_OPENINGS, 1).replace('{element}', detail.element);
  const text =
    `${opening}. Votre atout du jour : ${strength.toLowerCase()}. ` +
    `Restez attentive à ce point de vigilance : ${challenge.toLowerCase()} — le traverser avec calme fait partie de votre chemin du jour.`;

  return {
    sign,
    dateKey,
    headline: pick(HOROSCOPE_HEADLINES, 2),
    text,
    advice: pick(HOROSCOPE_ADVICES, 3),
    energy: 2 + (seed % 4), // 2 à 5 — jamais d’extrême artificiel
    luckyNumber: 1 + (seed % 31),
    luckyColor: pick(HOROSCOPE_COLORS, 4),
  };
}

export { BADGE_CATALOG };
