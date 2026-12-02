import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/catalog';
import { PersonalityResult } from '../types';
import {
  evaluatePersonalityAssessment,
  getActiveAdaptiveQuestions,
} from '../utils/engines';
import { SmartImage, SolarPrismIllustration } from '../components/VisualAssets';
import {
  AnimatedBarFill,
  EDITORIAL_EASE,
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

const TRAIT_BAR_COLORS = [
  '#e11d48',
  '#d97706',
  '#4f46e5',
  '#059669',
  '#0284c7',
  '#7c3aed',
  '#ea580c',
];

const SCALE_COLOR_STYLES: Record<number, { idle: string; active: string }> = {
  1: {
    idle: 'border-sky-300/40 bg-sky-400/10 text-sky-800 hover:bg-sky-400/15',
    active: 'border-sky-700 bg-sky-700 text-white shadow-xs',
  },
  2: {
    idle: 'border-teal-300/40 bg-teal-400/10 text-teal-800 hover:bg-teal-400/15',
    active: 'border-teal-700 bg-teal-700 text-white shadow-xs',
  },
  3: {
    idle: 'border-amber-300/40 bg-amber-400/10 text-amber-800 hover:bg-amber-400/15',
    active: 'border-amber-600 bg-amber-600 text-white shadow-xs',
  },
  4: {
    idle: 'border-rose-300/40 bg-rose-400/10 text-rose-800 hover:bg-rose-400/15',
    active: 'border-rose-700 bg-rose-700 text-white shadow-xs',
  },
  5: {
    idle: 'border-indigo-300/40 bg-indigo-400/10 text-indigo-800 hover:bg-indigo-400/15',
    active: 'border-indigo-900 bg-indigo-900 text-white shadow-xs',
  },
};

function playSynthesizedAtmosphere(mode: 'contemplative' | 'crystalline') {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  if (mode === 'contemplative') {
    const freqs = [261.63, 329.63, 392.0]; // C major warm chord
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.05);
    });
  } else {
    const notes = [392.0, 493.88, 587.33, 783.99]; // G major crystalline arpeggio
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.22;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }
}

export const QuestionnairePage: React.FC = () => {
  const { savePersonalityResult, navigate } = useApp();

  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({
    q1_loisirs: ['art_ecriture'],
    q5_echelle_organisation: 4,
    q6_echelle_empathie: 4,
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [completedResult, setCompletedResult] = useState<PersonalityResult | null>(null);
  const [playingMode, setPlayingMode] = useState<string | null>(null);

  const activeQuestions = getActiveAdaptiveQuestions(answers);
  const safeIndex = Math.min(stepIndex, activeQuestions.length - 1);
  const currentQ = activeQuestions[safeIndex];

  const isCurrentAnswered = (() => {
    const val = answers[currentQ.id];
    if (val === undefined) return false;
    if (Array.isArray(val)) return val.length > 0;
    return String(val).length > 0;
  })();

  const toggleMultipleOption = (qId: string, optionValue: string) => {
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      const next = existing.includes(optionValue)
        ? existing.filter((v) => v !== optionValue)
        : [...existing, optionValue];
      return { ...prev, [qId]: next };
    });
  };

  const setSingleAnswer = (qId: string, val: string | number) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleNext = () => {
    if (safeIndex < activeQuestions.length - 1) {
      setDirection(1);
      setStepIndex(safeIndex + 1);
    } else {
      const result = evaluatePersonalityAssessment(answers);
      savePersonalityResult(result);
      setCompletedResult(result);
    }
  };

  const handlePrev = () => {
    setDirection(-1);
    setStepIndex(Math.max(0, safeIndex - 1));
  };

  const handleRestart = () => {
    setCompletedResult(null);
    setDirection(1);
    setStepIndex(0);
  };

  if (completedResult) {
    const chartData = [
      { name: 'Créativité', pct: completedResult.traits.creativity },
      { name: 'Empathie', pct: completedResult.traits.empathy },
      { name: 'Logique', pct: completedResult.traits.logic },
      { name: 'Leadership', pct: completedResult.traits.leadership },
      { name: 'Pragmatisme', pct: completedResult.traits.pragmatism },
      { name: 'Organisation', pct: completedResult.traits.organization },
      { name: 'Spontanéité', pct: completedResult.traits.spontaneity },
    ];

    return (
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        <motion.div
          variants={fadeUpItemVariants}
          className="overflow-hidden rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-night-800/85 via-night-800/80 to-night-900/90"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Diagnostic sauvegardé dans votre historique · Badge « Expert en Soi » débloqué
                  </p>
                  <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                    {completedResult.dominantArchetype}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
                    {completedResult.archetypeSummary}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('dashboard')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap sm:w-auto"
                >
                  Ouvrir mon tableau de bord
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleRestart}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 whitespace-nowrap sm:w-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recommencer</span>
                </motion.button>
              </div>
            </div>
            <div className="min-h-[200px] overflow-hidden border-t border-emerald-300/40 lg:col-span-4 lg:border-t-0 lg:border-l">
              <SmartImage
                src={IMAGES.prismArt}
                alt="Illustration prisme coloré et spectre de personnalité"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </motion.div>

        {/* Trait Breakdown Bar Chart + Career Matches */}
        <motion.div variants={fadeUpItemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <section className="rounded-2xl border border-indigo-300/40 bg-night-800/85 p-5 backdrop-blur-xs sm:p-7 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Vos Traits de Personnalité (%)
              </h2>
              <motion.div
                animate={{ rotate: [-5, 5, -5], y: [0, -3, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              >
                <SolarPrismIllustration className="h-10 w-10 shrink-0" />
              </motion.div>
            </div>
            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 16, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tick={{ fill: '#1e293b', fontSize: 12, fontWeight: 500 }}
                  />
                  <Tooltip formatter={(val) => [`${val} %`, 'Importance']} />
                  <Bar
                    dataKey="pct"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                    isAnimationActive={false}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={TRAIT_BAR_COLORS[idx % TRAIT_BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-rose-300/40 bg-night-800/85 p-5 backdrop-blur-xs sm:p-7 lg:col-span-6">
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Orientations Carrière Compatibles
            </h2>
            <div className="mt-5 space-y-5">
              {completedResult.careerMatches.map((match, idx) => {
                const barColors = [
                  'bg-gradient-to-r from-rose-600 to-night-900/900',
                  'bg-gradient-to-r from-indigo-700 to-night-900/900',
                  'bg-gradient-to-r from-emerald-600 to-night-900/900',
                ];
                return (
                  <div key={match.domain}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{match.domain}</p>
                      <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums shrink-0">
                        Compatible à {match.score} %
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{match.roles}</p>
                    <p className="mt-1 text-xs text-slate-600">{match.rationale}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-700/60">
                      <AnimatedBarFill
                        percent={match.score}
                        className={barColors[idx % barColors.length]}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </motion.div>

        {/* Forces, Axes d'amélioration & Communautés */}
        <motion.div variants={fadeUpItemVariants} className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-night-800/85 to-white p-7">
            <h2 className="font-editorial text-xl font-semibold text-emerald-800">
              Vos Forces Principales
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-800">
              {completedResult.strengths.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-night-800/85 to-white p-7">
            <h2 className="font-editorial text-xl font-semibold text-amber-800">
              Pistes d’Équilibre &amp; Progression
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-800">
              {completedResult.growthAreas.map((g) => (
                <li key={g}>• {g}</li>
              ))}
            </ul>
            <div className="mt-5 border-t border-amber-300/40 pt-4">
              <button
                type="button"
                onClick={() => navigate('communautes')}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                Découvrir les communautés alignées avec ces résultats →
              </button>
            </div>
          </section>
        </motion.div>
      </motion.div>
    );
  }

  const progressPct = Math.round(((safeIndex + 1) / activeQuestions.length) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Progress Header */}
      <div className="rounded-2xl border border-amber-300/40 bg-gradient-to-r from-night-800/85 via-night-800/80 to-night-900/90 p-4 backdrop-blur-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
          <span className="text-rose-700">{currentQ.category}</span>
          <span className="font-mono text-indigo-800 tabular-nums">
            Question {safeIndex + 1} sur {activeQuestions.length}
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-night-700/60">
          <AnimatedBarFill
            percent={progressPct}
            className="bg-gradient-to-r from-indigo-700 via-rose-500 to-night-900/900"
          />
        </div>
        <AnimatePresence>
          {currentQ.condition && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>Parcours adaptatif : question personnalisée selon vos réponses précédentes</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Question Card with Smooth Step Transition & Illustrated Banner */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.section
          key={currentQ.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -16 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          className="overflow-hidden rounded-2xl border border-amber-300/40 bg-night-800/85 shadow-xs backdrop-blur-xs"
        >
          {/* Editorial Illustration Banner whenever currentQ.imageUrl is provided */}
          {currentQ.imageUrl && (
            <div className="relative h-44 w-full overflow-hidden border-b border-amber-300/40 sm:h-60">
              <SmartImage
                src={currentQ.imageUrl}
                alt={`Illustration pour la question : ${currentQ.category}`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
              <p className="absolute bottom-3 left-4 right-4 text-xs font-medium text-amber-800 sm:left-5">
                Exploration illustrée · {currentQ.category}
              </p>
            </div>
          )}

          <div className="p-5 sm:p-9">
            <h1 className="font-editorial text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">
              {currentQ.prompt}
            </h1>
            {currentQ.helperText && (
              <p className="mt-2 text-xs text-slate-600">{currentQ.helperText}</p>
            )}

            {/* Multimedia Audio Preview Controls */}
            {currentQ.format === 'multimedia_audio' && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setPlayingMode('contemplative');
                    playSynthesizedAtmosphere('contemplative');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-colors ${
                    playingMode === 'contemplative'
                      ? 'border-rose-600 bg-rose-400/10 text-rose-800'
                      : 'border-amber-300/40 bg-amber-400/10 text-slate-800 hover:bg-amber-400/15'
                  }`}
                >
                  <Volume2 className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  <span>Écouter l’Extrait A (Nappe contemplative)</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setPlayingMode('crystalline');
                    playSynthesizedAtmosphere('crystalline');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-colors ${
                    playingMode === 'crystalline'
                      ? 'border-indigo-700 bg-indigo-400/10 text-indigo-800'
                      : 'border-sky-300/40 bg-sky-400/10 text-slate-800 hover:bg-sky-400/15'
                  }`}
                >
                  <Volume2 className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                  <span>Écouter l’Extrait B (Arpège cristallin)</span>
                </motion.button>
              </div>
            )}

            {/* Answer Controls */}
            <div className="mt-6 space-y-3">
              {currentQ.format === 'scale' ? (
                <div className="pt-2">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const selected = answers[currentQ.id] === num;
                      const labels: Record<number, string> = {
                        1: 'Pas du tout',
                        2: 'Peu',
                        3: 'Nuancé',
                        4: 'Souvent',
                        5: 'Totalement',
                      };
                      const palette = SCALE_COLOR_STYLES[num];
                      return (
                        <motion.button
                          key={num}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                          onClick={() => setSingleAnswer(currentQ.id, num)}
                          className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl border p-3.5 text-center transition-colors sm:p-4 ${
                            num === 5 ? 'col-span-2 sm:col-span-1' : ''
                          } ${selected ? palette.active : palette.idle}`}
                        >
                          <span className="font-mono text-lg font-bold tabular-nums">{num}</span>
                          <span className="mt-1 text-xs font-semibold sm:text-[11px]">{labels[num]}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ) : currentQ.format === 'multiple' ? (
                currentQ.options?.map((opt) => {
                  const arr = Array.isArray(answers[currentQ.id])
                    ? (answers[currentQ.id] as string[])
                    : [];
                  const checked = arr.includes(opt.value);
                  return (
                    <motion.button
                      key={opt.value}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                      onClick={() => toggleMultipleOption(currentQ.id, opt.value)}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm transition-colors ${
                        checked
                          ? 'border-rose-500 bg-gradient-to-r from-night-800/85 via-amber-50/70 to-night-900/90 font-semibold text-slate-900'
                          : 'border-slate-900/10 bg-night-800/85 text-slate-800 hover:border-amber-300/40 hover:bg-amber-400/10'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`ml-3 font-mono text-xs shrink-0 ${
                          checked ? 'font-bold text-rose-700' : 'text-slate-500'
                        }`}
                      >
                        {checked ? 'Sélectionné ✓' : 'Choisir'}
                      </span>
                    </motion.button>
                  );
                })
              ) : (
                currentQ.options?.map((opt) => {
                  const selected = answers[currentQ.id] === opt.value;
                  return (
                    <motion.button
                      key={opt.value}
                      type="button"
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                      onClick={() => setSingleAnswer(currentQ.id, opt.value)}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm transition-colors ${
                        selected
                          ? 'border-indigo-700 bg-gradient-to-r from-night-800/85 via-rose-50/60 to-night-900/90 font-semibold text-indigo-800'
                          : 'border-slate-900/10 bg-night-800/85 text-slate-800 hover:border-indigo-300/40 hover:bg-indigo-400/10'
                      }`}
                    >
                      <span>{opt.label}</span>
                    </motion.button>
                  );
                })
              )}
            </div>

            {/* Navigation Footer */}
            <div className="mt-8 flex flex-col-reverse gap-2.5 border-t border-slate-900/10 pt-6 min-[430px]:flex-row min-[430px]:items-center min-[430px]:justify-between">
              <motion.button
                type="button"
                disabled={safeIndex === 0}
                whileHover={safeIndex > 0 ? { x: -2 } : undefined}
                whileTap={safeIndex > 0 ? { scale: 0.98 } : undefined}
                onClick={handlePrev}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 disabled:opacity-40 whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Précédent</span>
              </motion.button>

              <motion.button
                type="button"
                disabled={!isCurrentAnswered}
                whileHover={isCurrentAnswered ? { x: 2, scale: 1.01 } : undefined}
                whileTap={isCurrentAnswered ? { scale: 0.98 } : undefined}
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 transition-opacity whitespace-nowrap"
              >
                <span>
                  {safeIndex === activeQuestions.length - 1
                    ? 'Calculer mon diagnostic'
                    : 'Question suivante'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
};
