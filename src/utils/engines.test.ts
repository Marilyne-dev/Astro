import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAge,
  computeAstroCompatibility,
  computeGamificationLevel,
  computeMemberCompatibility,
  computeSignPairCompatibility,
  evaluateAcademicGrades,
  evaluateCognitiveQuiz,
  evaluatePersonalityAssessment,
  evaluateQuoteChoices,
  getActiveAdaptiveQuestions,
  getZodiacSign,
} from './engines';
import { SEED_MEMBERS, ZODIAC_DETAILS } from '../data/catalog';
import type { ZodiacSignName } from '../types';

test('getZodiacSign accurately computes French zodiac signs across boundary dates', () => {
  assert.equal(getZodiacSign('1996-05-28'), 'Gémeaux');
  assert.equal(getZodiacSign('1994-10-12'), 'Balance');
  assert.equal(getZodiacSign('1998-08-05'), 'Lion');
  assert.equal(getZodiacSign('2000-01-04'), 'Capricorne');
  assert.equal(getZodiacSign('1999-03-01'), 'Poissons');
});

test('calculateAge computes accurate age relative to reference date', () => {
  const ref = new Date('2026-11-02');
  assert.equal(calculateAge('1996-05-28', ref), 30);
  assert.equal(calculateAge('1996-12-15', ref), 29);
});

test('getActiveAdaptiveQuestions activates art & science branches dynamically', () => {
  const baseOnly = getActiveAdaptiveQuestions({ q1_loisirs: ['humain_psycho'] });
  assert.equal(
    baseOnly.some((q) => q.id === 'q2_adapt_art'),
    false
  );

  const withArtAndScience = getActiveAdaptiveQuestions({
    q1_loisirs: ['art_ecriture', 'sciences_tech'],
  });
  assert.equal(
    withArtAndScience.some((q) => q.id === 'q2_adapt_art'),
    true
  );
  assert.equal(
    withArtAndScience.some((q) => q.id === 'q2_adapt_science'),
    true
  );
});

test('evaluatePersonalityAssessment produces valid percentages, careers, and hobbies', () => {
  const result = evaluatePersonalityAssessment({
    q1_loisirs: ['art_ecriture'],
    q2_adapt_art: 'intuition_libre',
    q3_multimedia_visuel: 'cabane_etoiles',
    q4_multimedia_audio: 'accord_ample',
    q5_echelle_organisation: 3,
    q6_echelle_empathie: 5,
    q7_scenario_conflit: 'troisieme_voie',
    q8_ambitions_valeurs: 'oeuvre_originale',
  });

  assert.ok(result.traits.creativity >= 80, 'Creativity should be high for creative choices');
  assert.ok(result.careerMatches.length === 4);
  assert.ok(result.suggestedHobbies.length >= 2);
});

test('evaluateQuoteChoices identifies deep value archetype', () => {
  const res = evaluateQuoteChoices(['q_camus', 'q_montaigne']);
  assert.equal(res.valueArchetype, 'Penseur Humaniste');
  assert.ok(res.dimensions.humanism > res.dimensions.pragmatism);
});

test('computeAstroCompatibility rewards natural elemental harmony', () => {
  const highMatch = computeAstroCompatibility('1996-05-28', '1995-10-08', 'Thomas'); // Gémeaux + Balance
  assert.equal(highMatch.partnerSign, 'Balance');
  assert.ok(highMatch.romanticScore >= 85);
});

test('evaluateAcademicGrades maps strong science grades to scientific aptitudes & careers', () => {
  const acad = evaluateAcademicGrades({
    mathematiques: 'Entre 15 et 18',
    svt: 'Plus de 18',
    physique_chimie: 'Entre 15 et 18',
    francais: 'Entre 10 et 12',
  });
  assert.ok(acad.aptitudes.some((a) => a.includes('scientifiques')));
  assert.ok(acad.orientations[0].relevance >= 85);
});

test('evaluateCognitiveQuiz scores correct logic, verbal, and spatial answers', () => {
  const perfect = evaluateCognitiveQuiz(
    {
      cog_1: 'b',
      cog_2: 'a',
      cog_3: 'b',
      cog_4: 'c',
      cog_5: 'a',
      cog_6: 'b',
    },
    55
  );
  assert.ok(perfect.overallScore >= 90);
});

test('evaluateCognitiveQuiz gives honest percentages (no inflated floor or 98 cap)', () => {
  const allWrong = evaluateCognitiveQuiz(
    { cog_1: 'x', cog_2: 'x', cog_3: 'x', cog_4: 'x', cog_5: 'x', cog_6: 'x' },
    55
  );
  assert.equal(allWrong.overallScore, 0);
  assert.equal(allWrong.logicScore, 0);

  const perfect = evaluateCognitiveQuiz(
    { cog_1: 'b', cog_2: 'a', cog_3: 'b', cog_4: 'c', cog_5: 'a', cog_6: 'b' },
    55
  );
  assert.equal(perfect.overallScore, 100);

  const logicOnly = evaluateCognitiveQuiz(
    { cog_1: 'b', cog_2: 'a', cog_3: 'x', cog_4: 'x', cog_5: 'x', cog_6: 'x' },
    55
  );
  assert.equal(logicOnly.logicScore, 100);
  assert.equal(logicOnly.verbalScore, 0);
  assert.equal(logicOnly.overallScore, 33);
});

test('evaluatePersonalityAssessment scores a single block honestly (partial results)', () => {
  // Exactement le premier bloc de 5 questions du parcours (q1 + branche art).
  const result = evaluatePersonalityAssessment({
    q1_loisirs: ['art_ecriture'],
    q2_adapt_art: 'intuition_libre',
    q3_multimedia_visuel: 'cabane_etoiles',
    q4_multimedia_audio: 'accord_ample',
    q5_echelle_organisation: 5,
  });
  assert.equal(result.answeredCount, 5);
  assert.ok((result.questionsTotal || 0) > 20, 'le parcours complet compte plus de 20 questions');
  assert.ok(result.traits.creativity >= 70, 'réponses très créatives → créativité élevée');
  assert.ok(result.traits.organization >= 50, 'échelle organisation au maximum → trait bien présent malgré des choix d’images artistiques');
  for (const value of Object.values(result.traits)) {
    assert.ok(value >= 6 && value <= 94, `aucun trait saturé à 97 (reçu ${value})`);
  }
  // Le leadership n’est touché que par 2 questions du premier bloc : le
  // résultat doit le signaler « à confirmer » au lieu de présenter son
  // faible score comme une mesure solide.
  assert.ok(
    result.lowCoverageTraits?.includes('leadership'),
    'le leadership doit être signalé « à confirmer » après un seul bloc'
  );
});

test('evaluatePersonalityAssessment differentiates opposite profiles', () => {
  const creative = evaluatePersonalityAssessment({
    q1_loisirs: ['art_ecriture'],
    q2_adapt_art: 'intuition_libre',
    q3_multimedia_visuel: 'cabane_etoiles',
    q4_multimedia_audio: 'accord_ample',
    q5_echelle_organisation: 3,
    q6_echelle_empathie: 5,
    q7_scenario_conflit: 'troisieme_voie',
    q8_ambitions_valeurs: 'oeuvre_originale',
  });
  const analytical = evaluatePersonalityAssessment({
    q1_loisirs: ['sciences_tech'],
    q3_multimedia_visuel: 'cabane_etoiles',
    q4_multimedia_audio: 'pulsation_claire',
    q5_echelle_organisation: 5,
    q6_echelle_empathie: 1,
    q7_scenario_conflit: 'arbitrage_donnees',
    q8_ambitions_valeurs: 'excellence_experte',
  });
  assert.ok(
    analytical.traits.logic > creative.traits.logic + 15,
    `logique : analytique ${analytical.traits.logic} vs créatif ${creative.traits.logic}`
  );
  assert.ok(
    creative.traits.creativity > analytical.traits.creativity + 15,
    `créativité : créatif ${creative.traits.creativity} vs analytique ${analytical.traits.creativity}`
  );
  assert.ok(
    analytical.traits.empathy < creative.traits.empathy,
    'échelle empathie à 1 → empathie plus faible qu’à 5'
  );
});

test('evaluatePersonalityAssessment keeps neutral scale answers at the midpoint', () => {
  const result = evaluatePersonalityAssessment({
    q5_echelle_organisation: 3,
    q6_echelle_empathie: 3,
  });
  assert.equal(result.traits.organization, 50);
  assert.equal(result.traits.empathy, 50);
});

test('computeMemberCompatibility & computeGamificationLevel work deterministically', () => {
  const match = computeMemberCompatibility(
    'Gémeaux',
    {
      creativity: 85,
      logic: 74,
      empathy: 86,
      leadership: 68,
      pragmatism: 70,
      organization: 72,
      spontaneity: 80,
    },
    ['Écriture', 'Photographie'],
    SEED_MEMBERS[0]
  );
  assert.ok(match.friendshipScore >= 80);
  assert.ok(match.sharedInterests.includes('Écriture'));

  const gamif = computeGamificationLevel(180);
  assert.equal(gamif.level, 2);
  assert.equal(gamif.unlockedDeepInsights, true);
});

test('computeSignPairCompatibility est symétrique et stable pour les 144 paires (rapport v5, n°5)', () => {
  const signs = Object.keys(ZODIAC_DETAILS) as ZodiacSignName[];
  assert.equal(signs.length, 12);
  for (const a of signs) {
    for (const b of signs) {
      const ab = computeSignPairCompatibility(a, b);
      const ba = computeSignPairCompatibility(b, a);
      assert.equal(ab.romanticScore, ba.romanticScore, `Amour asymétrique ${a}/${b}`);
      assert.equal(ab.friendshipScore, ba.friendshipScore, `Amitié asymétrique ${a}/${b}`);
      // Déterminisme : deux appels identiques donnent le même résultat.
      assert.deepEqual(computeSignPairCompatibility(a, b), ab);
    }
  }
});

test('computeAstroCompatibility ne dépend plus des jours de naissance, seulement des signes', () => {
  // Même paire de signes (Gémeaux/Balance), jours différents → mêmes scores.
  const first = computeAstroCompatibility('1996-05-28', '1995-10-08', 'Thomas');
  const second = computeAstroCompatibility('1990-06-15', '1992-10-20', 'Autre');
  assert.equal(first.partnerSign, 'Balance');
  assert.equal(second.partnerSign, 'Balance');
  assert.equal(first.romanticScore, second.romanticScore);
  assert.equal(first.friendshipScore, second.friendshipScore);
});
