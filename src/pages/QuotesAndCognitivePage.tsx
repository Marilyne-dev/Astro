import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Brain, CheckCircle2, Clock, Quote, RotateCcw } from 'lucide-react';
import { COGNITIVE_QUESTIONS, IMAGES, PHILOSOPHICAL_QUOTES } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { CognitiveResult, QuoteReflectionResult } from '../types';
import { evaluateCognitiveQuiz, evaluateQuoteChoices } from '../utils/engines';
import {
  BotanicalMindIllustration,
  SmartImage,
  SolarPrismIllustration,
} from '../components/VisualAssets';
import {
  AnimatedBarFill,
  EDITORIAL_EASE,
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

const QUOTE_DIMENSION_STYLES: Record<
  string,
  { idle: string; active: string; tagColor: string }
> = {
  idealism: {
    idle: 'border-amber-300/40 bg-amber-400/10 hover:bg-amber-400/10',
    active: 'border-amber-600 bg-gradient-to-br from-night-800/85 via-orange-50/80 to-night-900/90 shadow-xs',
    tagColor: 'text-amber-700',
  },
  pragmatism: {
    idle: 'border-emerald-300/40 bg-emerald-400/10 hover:bg-emerald-400/10',
    active: 'border-emerald-600 bg-gradient-to-br from-night-800/85 via-teal-50/80 to-night-900/90 shadow-xs',
    tagColor: 'text-emerald-700',
  },
  humanism: {
    idle: 'border-rose-300/40 bg-rose-400/10 hover:bg-rose-400/10',
    active: 'border-rose-600 bg-gradient-to-br from-night-800/85 via-pink-50/80 to-night-900/90 shadow-xs',
    tagColor: 'text-rose-700',
  },
  introspection: {
    idle: 'border-indigo-300/40 bg-indigo-400/10 hover:bg-indigo-400/10',
    active: 'border-indigo-700 bg-gradient-to-br from-night-800/85 via-violet-50/80 to-night-900/90 shadow-xs',
    tagColor: 'text-indigo-700',
  },
};

export const QuotesPage: React.FC = () => {
  const { saveQuoteResult, quoteHistory } = useApp();
  // Aucune citation PRÉ-SÉLECTIONNÉE (rapport v5, m17) : le choix doit
  // être entièrement celui de la personne, dès la première visite.
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, setResult] = useState<QuoteReflectionResult | null>(quoteHistory[0] || null);
  const [error, setError] = useState('');

  const toggleQuote = (id: string) => {
    setError('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAnalyze = () => {
    if (selectedIds.length === 0) {
      setError('Veuillez choisir au moins une citation qui résonne avec votre vision.');
      return;
    }
    const evaluated = evaluateQuoteChoices(selectedIds);
    saveQuoteResult(evaluated);
    setResult(evaluated);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-amber-300/40 bg-night-800/85 backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-rose-700">
                  Valeurs Profondes · Littérature &amp; Philosophie Illustrées
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Quelles pensées résonnent le plus avec votre vie intérieure ?
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Sélectionnez les citations qui vous touchent spontanément (idéalement 2 ou 3) pour
                  révéler votre boussole axiologique : rêveur visionnaire, pragmatique éclairé,
                  penseur humaniste ou observateur intérieur.
                </p>
              </div>
              <motion.div
                animate={{ rotate: [-3, 3, -3], y: [0, -3, 0] }}
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden shrink-0 sm:block"
              >
                <BotanicalMindIllustration className="h-16 w-16" />
              </motion.div>
            </div>
          </div>
          <div className="min-h-[190px] overflow-hidden border-t border-amber-300/40 lg:col-span-4 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.literaryAtelier}
              alt="Bureau d'écrivain ensoleillé avec carnet d'aquarelles botaniques et fleurs sauvages"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="border-t border-slate-900/10 p-5 sm:p-8">
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {PHILOSOPHICAL_QUOTES.map((q) => {
              const active = selectedIds.includes(q.id);
              const style = QUOTE_DIMENSION_STYLES[q.dimension] || QUOTE_DIMENSION_STYLES.idealism;
              return (
                <motion.button
                  key={q.id}
                  type="button"
                  variants={fadeUpItemVariants}
                  whileHover={{ y: -3, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                  whileTap={{ scale: 0.985 }}
                  aria-pressed={active}
                  onClick={() => toggleQuote(q.id)}
                  className={`flex flex-col justify-between rounded-xl border p-6 text-left transition-colors ${
                    active ? style.active : style.idle
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${style.tagColor}`}>{q.tag}</span>
                      <Quote
                        className={`h-4 w-4 ${active ? style.tagColor : 'text-slate-500'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-3 font-editorial text-base leading-relaxed text-slate-900">
                      {q.text}
                    </p>
                  </div>
                  <p className="mt-4 text-xs text-slate-700">
                    <span className="font-semibold">{q.author}</span> · <em>{q.work}</em>
                  </p>
                </motion.button>
              );
            })}
          </motion.div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="mt-4 text-xs font-medium text-red-300"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-900/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {selectedIds.length} citation(s) sélectionnée(s)
            </span>
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              onClick={handleAnalyze}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 via-rose-800 to-amber-700 px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap sm:w-auto"
            >
              Analyser mes valeurs profondes
            </motion.button>
          </div>
        </div>
      </motion.section>

      <AnimatePresence mode="wait">
        {result && (
          <motion.section
            key={result.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-night-800/85 via-night-800/80 to-night-900/90 p-7 sm:p-8"
          >
            <p className="text-xs font-semibold text-emerald-700">Analyse Axiologique Personnalisée</p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-slate-900">
              Profil dominant : {result.valueArchetype}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">{result.summary}</p>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Comment lire ces pourcentages : chaque valeur représente la part de VOS citations
              choisies qui la portent — par exemple 50 % d’Idéalisme signifie que la moitié de vos
              citations sélectionnées relèvent de cette valeur. Les quatre parts totalisent 100 %.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Idéalisme & Rêve',
                  val: result.dimensions.idealism,
                  card: 'border-amber-300/40 bg-amber-400/10',
                  bar: 'bg-gradient-to-r from-night-800/850 to-orange-500',
                },
                {
                  label: 'Pragmatisme & Cap',
                  val: result.dimensions.pragmatism,
                  card: 'border-emerald-300/40 bg-emerald-400/10',
                  bar: 'bg-gradient-to-r from-emerald-600 to-night-900/900',
                },
                {
                  label: 'Humanisme & Lien',
                  val: result.dimensions.humanism,
                  card: 'border-rose-300/40 bg-rose-400/10',
                  bar: 'bg-gradient-to-r from-rose-600 to-pink-500',
                },
                {
                  label: 'Introspection',
                  val: result.dimensions.introspection,
                  card: 'border-indigo-300/40 bg-indigo-400/10',
                  bar: 'bg-gradient-to-r from-indigo-700 to-night-900/900',
                },
              ].map((dim) => (
                <div key={dim.label} className={`rounded-xl border p-4 ${dim.card}`}>
                  <p className="text-xs font-medium text-slate-700">{dim.label}</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {dim.val} %
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-800/85">
                    <AnimatedBarFill percent={dim.val} className={dim.bar} />
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const CognitiveQuizPage: React.FC = () => {
  const { saveCognitiveResult } = useApp();
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<CognitiveResult | null>(null);

  useEffect(() => {
    if (result) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  const answeredCount = Object.keys(responses).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluated = evaluateCognitiveQuiz(responses, elapsedSeconds);
    saveCognitiveResult(evaluated);
    setResult(evaluated);
  };

  const handleReset = () => {
    setResponses({});
    setElapsedSeconds(0);
    setResult(null);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-sky-300/40 bg-gradient-to-r from-night-800/85 via-night-800/80 to-night-900/90"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-7 lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-semibold text-indigo-700">
                  Exploration Ludique Illustrée · Logique, Verbal &amp; Visuo-Spatial
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Mini-Tests d’Intelligence Ludiques
                </h1>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600">
                  Note importante : cet atelier chronométré offre un profil cognitif indicatif et
                  ludique pour stimuler votre curiosité ; il ne constitue pas un test psychométrique
                  clinique certifié.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-indigo-300/40 bg-night-800/85 px-4 py-2.5 font-mono text-sm font-bold text-indigo-800 tabular-nums shrink-0 shadow-xs">
                <Clock className="h-4 w-4 text-rose-600" aria-hidden="true" />
                <span>
                  {Math.floor(elapsedSeconds / 60)}m {String(elapsedSeconds % 60).padStart(2, '0')}s
                </span>
              </div>
            </div>
          </div>
          <div className="min-h-[175px] overflow-hidden border-t border-sky-300/40 lg:col-span-4 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.prismArt}
              alt="Illustration géométrique et prismes arc-en-ciel"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </motion.section>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.section
            key="cognitive-result"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="space-y-6 rounded-2xl border border-slate-900/10 bg-night-800/85 p-7 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Profil Cognitif Ludique · Réalisé en {result.elapsedSeconds}s
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl font-semibold text-slate-900">
                    {result.profileLabel} (Indice global {result.overallScore} / 100)
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">{result.summary}</p>
                </div>
              </div>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-900/15 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-night-700/60 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rejouer le quiz</span>
              </motion.button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: 'Agilité Logique',
                  score: result.logicScore,
                  card: 'border-indigo-300/40 bg-indigo-400/10',
                  bar: 'bg-gradient-to-r from-indigo-700 to-night-900/900',
                },
                {
                  label: 'Finesse Verbale',
                  score: result.verbalScore,
                  card: 'border-rose-300/40 bg-rose-400/10',
                  bar: 'bg-gradient-to-r from-rose-600 to-night-900/900',
                },
                {
                  label: 'Vision Spatio-Géométrique',
                  score: result.spatialScore,
                  card: 'border-emerald-300/40 bg-emerald-400/10',
                  bar: 'bg-gradient-to-r from-emerald-600 to-night-900/900',
                },
              ].map((item) => (
                <div key={item.label} className={`rounded-xl border p-5 ${item.card}`}>
                  <p className="text-xs font-medium text-slate-700">{item.label}</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {item.score} %
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-800/85">
                    <AnimatedBarFill percent={item.score} className={item.bar} />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-900/10 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">Corrigé détaillé des énigmes</h3>
              {COGNITIVE_QUESTIONS.map((q) => {
                const userPick = responses[q.id];
                const isRight = userPick === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 text-xs ${
                      isRight
                        ? 'border-emerald-300/40 bg-emerald-400/10'
                        : 'border-amber-300/40 bg-amber-400/10'
                    }`}
                  >
                    <p className="font-semibold text-slate-900">
                      {isRight ? '✓ Exact' : '○ À revoir'} · {q.prompt}
                    </p>
                    <p className="mt-1 text-slate-700">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </motion.section>
        ) : (
          <motion.form
            key="cognitive-form"
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {COGNITIVE_QUESTIONS.map((q, index) => {
              const domainAccent =
                q.domain === 'logic'
                  ? 'border-indigo-300/40 text-indigo-700'
                  : q.domain === 'verbal'
                  ? 'border-rose-300/40 text-rose-700'
                  : 'border-emerald-300/40 text-emerald-700';
              const tileColors = [
                'border-amber-300/40 bg-amber-400/10 text-amber-800',
                'border-rose-300/40 bg-rose-400/10 text-rose-800',
                'border-indigo-300/40 bg-indigo-400/10 text-indigo-800',
                'border-emerald-300/40 bg-emerald-400/10 text-emerald-800',
                'border-sky-300/40 bg-sky-400/10 text-sky-800',
              ];
              return (
                <motion.section
                  key={q.id}
                  variants={fadeUpItemVariants}
                  className={`rounded-2xl border bg-night-800/85 p-6 ${domainAccent.split(' ')[0]}`}
                >
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-semibold ${domainAccent.split(' ')[1]}`}>
                      Énigme {index + 1} · {q.domainLabel}
                    </p>
                    {index === 0 && <SolarPrismIllustration className="h-9 w-9" />}
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-slate-900">{q.prompt}</h2>

                  {q.visualPattern && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {q.visualPattern.map((sym, idx) => (
                        <motion.span
                          key={idx}
                          whileHover={{ y: -2, scale: 1.05 }}
                          transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-lg font-bold ${
                            tileColors[idx % tileColors.length]
                          }`}
                        >
                          {sym}
                        </motion.span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const chosen = responses[q.id] === opt.id;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                          onClick={() => setResponses((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            chosen
                              ? 'border-indigo-800 bg-gradient-to-r from-night-800/85 via-rose-50/60 to-night-900/90 font-semibold text-indigo-800'
                              : 'border-slate-900/10 bg-night-800/85 text-slate-800 hover:bg-night-700/60'
                          }`}
                        >
                          {opt.text}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.section>
              );
            })}

            <motion.div
              variants={fadeUpItemVariants}
              className="flex flex-col gap-3 rounded-2xl border border-indigo-300/40 bg-gradient-to-r from-night-800/85 via-night-800/80 to-night-900/90 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {answeredCount} / {COGNITIVE_QUESTIONS.length} énigmes répondues
              </span>
              <motion.button
                type="submit"
                disabled={answeredCount < COGNITIVE_QUESTIONS.length}
                whileHover={answeredCount >= COGNITIVE_QUESTIONS.length ? { scale: 1.02 } : undefined}
                whileTap={answeredCount >= COGNITIVE_QUESTIONS.length ? { scale: 0.98 } : undefined}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 transition-opacity whitespace-nowrap sm:w-auto"
              >
                <Brain className="h-4 w-4" aria-hidden="true" />
                <span>Calculer mon profil cognitif</span>
              </motion.button>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
