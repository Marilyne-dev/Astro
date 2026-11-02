import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAge,
  computeAstroCompatibility,
  computeGamificationLevel,
  computeMemberCompatibility,
  evaluateAcademicGrades,
  evaluateCognitiveQuiz,
  evaluatePersonalityAssessment,
  evaluateQuoteChoices,
  getActiveAdaptiveQuestions,
  getZodiacSign,
} from './engines';
import { SEED_MEMBERS } from '../data/catalog';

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
