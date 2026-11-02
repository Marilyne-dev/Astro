import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GraduationCap, Heart, Sparkles, Users } from 'lucide-react';
import {
  ACADEMIC_SUBJECTS,
  GRADE_BRACKETS,
  IMAGES,
  ZODIAC_DETAILS,
} from '../data/catalog';
import { useApp } from '../context/AppContext';
import { AcademicResult, AstroCompatibilityCheck } from '../types';
import {
  computeAstroCompatibility,
  evaluateAcademicGrades,
  getZodiacSign,
} from '../utils/engines';
import {
  CelestialCompassIllustration,
  SmartImage,
  ZodiacElementCrest,
} from '../components/VisualAssets';
import {
  AnimatedBarFill,
  EDITORIAL_EASE,
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

const ELEMENT_BANNER_PALETTE: Record<string, string> = {
  Feu: 'from-amber-50/90 via-orange-50/60 to-rose-50/70 border-orange-200',
  Terre: 'from-emerald-50/90 via-teal-50/60 to-amber-50/60 border-emerald-200',
  Air: 'from-indigo-50/90 via-fuchsia-50/50 to-amber-50/60 border-indigo-200',
  Eau: 'from-sky-50/90 via-cyan-50/60 to-indigo-50/70 border-sky-200',
};

export const AstrologyPage: React.FC = () => {
  const { user, saveAstroCheck, astroChecks, navigate } = useApp();

  const [myBirthDate, setMyBirthDate] = useState(user?.birthDate || '1997-05-29');
  const [partnerName, setPartnerName] = useState('Thomas');
  const [partnerBirthDate, setPartnerBirthDate] = useState('1995-10-08');
  const [currentMatch, setCurrentMatch] = useState<AstroCompatibilityCheck | null>(
    astroChecks[0] || null
  );

  const activeSign = getZodiacSign(user?.birthDate || myBirthDate);
  const signDetail = ZODIAC_DETAILS[activeSign];
  const elementSurface =
    ELEMENT_BANNER_PALETTE[signDetail.element] || ELEMENT_BANNER_PALETTE.Air;

  const handleComputeMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerBirthDate) return;
    const computed = computeAstroCompatibility(
      user?.birthDate || myBirthDate,
      partnerBirthDate,
      partnerName
    );
    saveAstroCheck(computed);
    setCurrentMatch(computed);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Fresque Panoramique des 4 Éléments Animée */}
      <motion.div
        variants={fadeUpItemVariants}
        className="relative h-44 overflow-hidden rounded-2xl border border-amber-200/90 sm:h-56"
      >
        <motion.div
          animate={{ scale: [1.03, 1.09, 1.03], x: ['-1.2%', '1.2%', '-1.2%'] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full will-change-transform"
        >
          <SmartImage
            src={IMAGES.elementsFresco}
            alt="Fresque illustrée gouache et feuille d'or des quatre éléments Feu, Terre, Air et Eau"
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex flex-col justify-end p-5 text-white sm:p-8">
          <p className="text-xs font-semibold text-amber-200">
            Roue Céleste &amp; Quatre Éléments · Feu · Terre · Air · Eau
          </p>
          <h2 className="mt-1 font-editorial text-xl font-semibold sm:text-3xl">
            Astrologie Personnalisée &amp; Alchimie des Signes
          </h2>
        </div>
      </motion.div>

      {/* Thème Natal Automatique */}
      <motion.section
        variants={fadeUpItemVariants}
        className={`overflow-hidden rounded-2xl border bg-gradient-to-br ${elementSurface}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="p-5 sm:p-8 lg:col-span-7">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <ZodiacElementCrest element={signDetail.element} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-indigo-900">
                  Calcul Automatique par Date de Naissance
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Signe {signDetail.name} {signDetail.symbol} · Élément {signDetail.element}
                </h1>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {signDetail.dateRange} · Planète maîtresse : {signDetail.rulingPlanet}
                </p>
              </div>
            </div>

            {!user && (
              <div className="mt-4 max-w-xs">
                <label
                  htmlFor="guest-birthdate"
                  className="block text-xs font-semibold text-amber-950"
                >
                  Tester avec votre date de naissance :
                </label>
                <input
                  id="guest-birthdate"
                  type="date"
                  value={myBirthDate}
                  onChange={(e) => setMyBirthDate(e.target.value)}
                  className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-xs"
                />
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed text-slate-800">{signDetail.summary}</p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="rounded-xl border border-emerald-200 bg-white/90 p-4"
              >
                <p className="text-xs font-semibold text-emerald-950">Forces typiques</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {signDetail.strengths.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="rounded-xl border border-rose-200 bg-white/90 p-4"
              >
                <p className="text-xs font-semibold text-rose-950">Défis d’équilibre</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {signDetail.challenges.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </motion.div>
            </div>

            <div className="mt-5 rounded-xl border border-amber-300/80 bg-white/90 p-4">
              <p className="text-xs font-semibold text-amber-950">
                Conseil astrologique personnalisé
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {signDetail.personalizedAdvice}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={() => navigate('communautes')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap sm:w-auto"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rejoindre la Communauté des {signDetail.name}</span>
              </motion.button>
              <span className="text-xs font-medium text-slate-700">
                Affinités naturelles : {signDetail.naturalMatches.join(' · ')}
              </span>
            </div>
          </div>

          <div className="group min-h-[280px] overflow-hidden border-t border-stone-200/80 lg:col-span-5 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.astro}
              alt="Carte céleste dorée et sphère armillaire"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </motion.section>

      {/* Calculateur de Compatibilité Amoureuse & Amicale */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-rose-200/80 bg-white/92 p-5 backdrop-blur-xs sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-rose-800">Duo Astral &amp; Affinités</p>
            <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900 sm:text-2xl">
              Calculateur de Compatibilité Amoureuse &amp; Amicale
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Indiquez le prénom et la date de naissance d’un partenaire ou d’un ami pour analyser
              la dynamique entre vos deux signes.
            </p>
          </div>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="hidden shrink-0 sm:block"
          >
            <CelestialCompassIllustration className="h-16 w-16" />
          </motion.div>
        </div>

        <form
          onSubmit={handleComputeMatch}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-rose-200/90 bg-gradient-to-r from-rose-50/80 via-amber-50/70 to-indigo-50/70 p-4 sm:grid-cols-3 sm:items-end sm:p-5"
        >
          <div>
            <label
              htmlFor="partner-name"
              className="block text-xs font-semibold text-rose-950"
            >
              Prénom de la personne
            </label>
            <input
              id="partner-name"
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Ex. Thomas"
              className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="partner-birthdate"
              className="block text-xs font-semibold text-indigo-950"
            >
              Date de naissance complète
            </label>
            <input
              id="partner-birthdate"
              type="date"
              required
              value={partnerBirthDate}
              onChange={(e) => setPartnerBirthDate(e.target.value)}
              className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-700 via-pink-700 to-indigo-900 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Heart className="h-4 w-4 text-amber-200" aria-hidden="true" />
              <span>Analyser notre compatibilité</span>
            </motion.button>
          </div>
        </form>

        <AnimatePresence mode="wait">
          {currentMatch && (
            <motion.div
              key={currentMatch.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="mt-6 overflow-hidden rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50/40 via-white to-indigo-50/40"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="p-6 lg:col-span-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold text-rose-800">
                        {activeSign} × {currentMatch.partnerSign} ({currentMatch.partnerName})
                      </p>
                      <h3 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
                        {currentMatch.dynamicTitle}
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-5 sm:shrink-0">
                      <div className="rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2 sm:px-3.5">
                        <p className="text-[11px] font-medium text-rose-900">Harmonie Amoureuse</p>
                        <p className="font-mono text-xl font-bold text-rose-950 tabular-nums sm:text-2xl">
                          {currentMatch.romanticScore} %
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 sm:px-3.5">
                        <p className="text-[11px] font-medium text-emerald-900">Complicité Amicale</p>
                        <p className="font-mono text-xl font-bold text-emerald-950 tabular-nums sm:text-2xl">
                          {currentMatch.friendshipScore} %
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    {currentMatch.explanation}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-rose-100 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-emerald-900">Points d’harmonie</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {currentMatch.synergies.map((syn) => (
                          <li key={syn}>• {syn}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-amber-900">
                        Point d’attention constructif
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {currentMatch.watchouts.map((w) => (
                          <li key={w}>• {w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="min-h-[220px] overflow-hidden border-t border-rose-200/70 lg:col-span-4 lg:border-t-0 lg:border-l">
                  <SmartImage
                    src={IMAGES.harmonyDuo}
                    alt="Illustration gouache de deux profils en résonance astrale"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
};

export const AcademicOrientationPage: React.FC = () => {
  const { saveAcademicResult, academicHistory } = useApp();

  const [grades, setGrades] = useState<Record<string, string>>({
    mathematiques: 'Entre 12 et 15',
    francais: 'Entre 15 et 18',
    svt: 'Entre 15 et 18',
    physique_chimie: 'Entre 12 et 15',
    histoire_philo: 'Entre 15 et 18',
    arts_design: 'Entre 12 et 15',
    langues: 'Entre 12 et 15',
  });

  const [result, setResult] = useState<AcademicResult | null>(academicHistory[0] || null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluated = evaluateAcademicGrades(grades);
    saveAcademicResult(evaluated);
    setResult(evaluated);
  };

  const subjectCardColors = [
    'border-indigo-200/80 bg-indigo-50/40',
    'border-rose-200/80 bg-rose-50/40',
    'border-emerald-200/80 bg-emerald-50/40',
    'border-sky-200/80 bg-sky-50/40',
    'border-amber-200/80 bg-amber-50/40',
    'border-violet-200/80 bg-violet-50/40',
    'border-teal-200/80 bg-teal-50/40',
  ];

  const subjectFieldClasses = [
    'field-indigo',
    'field-rose',
    'field-emerald',
    'field-sky',
    'field-amber',
    'field-indigo',
    'field-emerald',
  ];

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-emerald-200/90 bg-white/92 backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  Performances Scolaires &amp; Orientations Académiques
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Révélez vos aptitudes académiques et pistes de métiers
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Indiquez vos tranches de notes habituelles dans chaque discipline : notre moteur
                  identifie vos pôles d’excellence et calcule le pourcentage de pertinence par
                  filière.
                </p>
              </div>
              <GraduationCap className="hidden h-10 w-10 shrink-0 text-emerald-700 sm:block" aria-hidden="true" />
            </div>
          </div>
          <div className="min-h-[190px] overflow-hidden border-t border-emerald-200/70 lg:col-span-4 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.academicStudio}
              alt="Solides géométriques colorés, compas en laiton, herbier et carnet d'études émeraude"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="border-t border-stone-100 p-5 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ACADEMIC_SUBJECTS.map((subj, idx) => (
              <motion.div
                key={subj.key}
                whileHover={{ y: -2, transition: { duration: 0.15, ease: EDITORIAL_EASE } }}
                className={`flex flex-col justify-between rounded-xl border p-4 sm:flex-row sm:items-center sm:gap-4 ${
                  subjectCardColors[idx % subjectCardColors.length]
                }`}
              >
                <label
                  htmlFor={`grade-${subj.key}`}
                  className="text-sm font-semibold text-slate-900"
                >
                  {subj.label}
                </label>
                <select
                  id={`grade-${subj.key}`}
                  value={grades[subj.key] || 'Entre 12 et 15'}
                  onChange={(e) =>
                    setGrades((prev) => ({ ...prev, [subj.key]: e.target.value }))
                  }
                  className={`${subjectFieldClasses[idx % subjectFieldClasses.length]} mt-2 w-full px-3.5 py-2.5 text-base font-semibold sm:mt-0 sm:w-48 sm:text-xs`}
                >
                  {GRADE_BRACKETS.map((bracket) => (
                    <option key={bracket} value={bracket}>
                      {bracket}
                    </option>
                  ))}
                </select>
              </motion.div>
            ))}
          </div>

          <div className="flex justify-end pt-3">
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 via-teal-800 to-indigo-900 px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-amber-200" aria-hidden="true" />
              <span>Analyser mes aptitudes &amp; orientations</span>
            </motion.button>
          </div>
        </form>
      </motion.section>

      <AnimatePresence mode="wait">
        {result && (
          <motion.section
            key={result.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-7 lg:col-span-5">
              <h2 className="font-editorial text-xl font-semibold text-emerald-950">
                Aptitudes Détectées
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-800">
                {result.aptitudes.map((apt, idx) => {
                  const aptColors = [
                    'border-emerald-200 bg-white',
                    'border-amber-200 bg-amber-50/50',
                    'border-indigo-200 bg-indigo-50/50',
                  ];
                  return (
                    <li
                      key={apt}
                      className={`rounded-xl border p-3.5 font-medium ${
                        aptColors[idx % aptColors.length]
                      }`}
                    >
                      {apt}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-7 lg:col-span-7">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Pistes d’Orientation Professionnelle &amp; Académique
              </h2>
              <div className="mt-5 space-y-4">
                {result.orientations.map((o, idx) => {
                  const barGrads = [
                    'bg-gradient-to-r from-emerald-600 to-teal-500',
                    'bg-gradient-to-r from-indigo-700 to-sky-500',
                    'bg-gradient-to-r from-rose-600 to-amber-500',
                    'bg-gradient-to-r from-violet-600 to-fuchsia-500',
                  ];
                  return (
                    <div
                      key={o.career}
                      className="border-b border-stone-100 pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{o.career}</p>
                        <span className="font-mono text-xs font-bold text-indigo-900 tabular-nums shrink-0">
                          Pertinence : {o.relevance} %
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-emerald-800">{o.field}</p>
                      <p className="mt-1 text-xs text-slate-600">{o.explanation}</p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-100">
                        <AnimatedBarFill
                          percent={o.relevance}
                          className={barGrads[idx % barGrads.length]}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
