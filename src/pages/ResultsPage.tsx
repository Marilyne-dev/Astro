import React from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Compass,
  GraduationCap,
  HeartHandshake,
  Quote,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

/**
 * Page « Mes résultats » (rapport v5, m17) : le bouton « Voir mes
 * résultats » renvoyait au tableau de bord, sans page dédiée. Cette page
 * rassemble TOUS les diagnostics enregistrés du compte — dernier
 * résultat détaillé de chaque atelier + historique daté — avec, pour
 * chacun, le chemin pour le refaire.
 */
export const ResultsPage: React.FC = () => {
  const {
    user,
    navigate,
    personalityHistory,
    quoteHistory,
    academicHistory,
    cognitiveHistory,
    astroChecks,
  } = useApp();

  const latestPersonality = personalityHistory[0];
  const latestQuote = quoteHistory[0];
  const latestAcademic = academicHistory[0];
  const latestCognitive = cognitiveHistory[0];

  const hasAny =
    personalityHistory.length > 0 ||
    quoteHistory.length > 0 ||
    academicHistory.length > 0 ||
    cognitiveHistory.length > 0 ||
    astroChecks.length > 0;

  const traitLabels: Record<string, string> = {
    creativity: 'Créativité',
    logic: 'Esprit logique',
    empathy: 'Empathie',
    leadership: 'Leadership',
    pragmatism: 'Pragmatisme',
    organization: 'Organisation',
    spontaneity: 'Spontanéité',
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section variants={fadeUpItemVariants}>
        <p className="text-xs font-semibold text-rose-700">Tous vos diagnostics, au même endroit</p>
        <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
          Mes résultats {user ? `— ${user.firstName}` : ''}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
          Retrouvez ici le détail de chaque test passé sur Astrolia : personnalité, valeurs,
          orientation scolaire, mini-tests cognitifs et compatibilités astrales. Chaque résultat
          est daté et conservé dans votre historique.
        </p>
      </motion.section>

      {!hasAny ? (
        <motion.section
          variants={fadeUpItemVariants}
          className="rounded-2xl border border-dashed border-amber-300 bg-amber-400/10 p-8 text-center"
        >
          <Compass className="mx-auto h-8 w-8 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-800">
            Aucun résultat pour le moment
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Passez votre premier questionnaire de personnalité : vos résultats apparaîtront ici,
            détaillés et datés.
          </p>
          <button
            type="button"
            onClick={() => navigate('questionnaire')}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            Démarrer le questionnaire
          </button>
        </motion.section>
      ) : (
        <>
          {latestPersonality && (
            <motion.section
              variants={fadeUpItemVariants}
              className="rounded-2xl border border-indigo-200/80 bg-white/95 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                    <Compass className="h-4 w-4" aria-hidden="true" /> Questionnaire de personnalité
                  </p>
                  <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
                    {latestPersonality.dominantArchetype}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {new Date(latestPersonality.createdAt).toLocaleDateString('fr-FR')} ·{' '}
                    {latestPersonality.answeredCount ?? '—'} réponses ·{' '}
                    {personalityHistory.length} diagnostic(s) au total
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('questionnaire')}
                  className="rounded-lg border border-indigo-200 bg-indigo-400/10 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-400/15"
                >
                  Refaire le test
                </button>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
                {latestPersonality.archetypeSummary}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {(Object.entries(latestPersonality.traits) as [string, number][]).map(
                  ([key, value]) => (
                    <div key={key} className="rounded-xl border border-slate-900/10 bg-night-700/40 p-3">
                      <p className="text-[11px] font-medium text-slate-600">
                        {traitLabels[key] || key}
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                        {value} %
                      </p>
                    </div>
                  )
                )}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Vos forces</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    {latestPersonality.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Vos pistes de progression</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    {latestPersonality.growthAreas.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-5 border-t border-slate-900/10 pt-4">
                <h3 className="text-sm font-semibold text-slate-900">Carrières suggérées</h3>
                <div className="mt-2 space-y-2">
                  {latestPersonality.careerMatches.map((c) => (
                    <p key={c.domain} className="text-xs leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">{c.domain}</span> — {c.roles}{' '}
                      <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                        ({c.score} %)
                      </span>
                    </p>
                  ))}
                </div>
              </div>
            </motion.section>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {latestQuote && (
              <motion.section
                variants={fadeUpItemVariants}
                className="rounded-2xl border border-amber-200/80 bg-white/95 p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                      <Quote className="h-4 w-4" aria-hidden="true" /> Citations &amp; valeurs
                    </p>
                    <h2 className="mt-1 font-editorial text-lg font-semibold text-slate-900">
                      {latestQuote.valueArchetype}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(latestQuote.createdAt).toLocaleDateString('fr-FR')} ·{' '}
                      {latestQuote.selectedQuoteIds.length} citations choisies
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('citations')}
                    className="rounded-lg border border-amber-300 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/15"
                  >
                    Refaire
                  </button>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-700">{latestQuote.summary}</p>
                <p className="mt-3 text-[11px] text-slate-500">
                  Répartition de vos citations choisies par valeur (total : 100 %) :
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                  <span>Idéalisme : <strong className="tabular-nums">{latestQuote.dimensions.idealism} %</strong></span>
                  <span>Pragmatisme : <strong className="tabular-nums">{latestQuote.dimensions.pragmatism} %</strong></span>
                  <span>Humanisme : <strong className="tabular-nums">{latestQuote.dimensions.humanism} %</strong></span>
                  <span>Introspection : <strong className="tabular-nums">{latestQuote.dimensions.introspection} %</strong></span>
                </div>
              </motion.section>
            )}

            {latestCognitive && (
              <motion.section
                variants={fadeUpItemVariants}
                className="rounded-2xl border border-sky-200/80 bg-white/95 p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                      <Brain className="h-4 w-4" aria-hidden="true" /> Mini-test cognitif
                    </p>
                    <h2 className="mt-1 font-editorial text-lg font-semibold text-slate-900">
                      {latestCognitive.profileLabel}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(latestCognitive.createdAt).toLocaleDateString('fr-FR')} · réalisé en{' '}
                      {latestCognitive.elapsedSeconds} s
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('cognitif')}
                    className="rounded-lg border border-sky-300 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-400/15"
                  >
                    Rejouer
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-slate-900/10 bg-night-700/40 p-3">
                    <p className="text-[11px] text-slate-600">Logique</p>
                    <p className="font-mono text-base font-bold tabular-nums">{latestCognitive.logicScore} %</p>
                  </div>
                  <div className="rounded-xl border border-slate-900/10 bg-night-700/40 p-3">
                    <p className="text-[11px] text-slate-600">Verbal</p>
                    <p className="font-mono text-base font-bold tabular-nums">{latestCognitive.verbalScore} %</p>
                  </div>
                  <div className="rounded-xl border border-slate-900/10 bg-night-700/40 p-3">
                    <p className="text-[11px] text-slate-600">Spatial</p>
                    <p className="font-mono text-base font-bold tabular-nums">{latestCognitive.spatialScore} %</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-600">
                  Indice global :{' '}
                  <strong className="tabular-nums">{latestCognitive.overallScore} / 100</strong> —
                  pourcentage réel de bonnes réponses, à titre ludique et indicatif.
                </p>
              </motion.section>
            )}
          </div>

          {latestAcademic && (
            <motion.section
              variants={fadeUpItemVariants}
              className="rounded-2xl border border-emerald-200/80 bg-white/95 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" /> Orientation scolaire
                  </p>
                  <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
                    Vos pistes d’orientation
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {new Date(latestAcademic.createdAt).toLocaleDateString('fr-FR')} · pertinence
                    estimée à partir de vos notes déclarées dans les matières suivies concernées
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('scolaire')}
                  className="rounded-lg border border-emerald-300 bg-emerald-400/10 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-400/15"
                >
                  Refaire le bilan
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {latestAcademic.orientations.map((o) => (
                  <div key={o.career} className="rounded-xl border border-slate-900/10 bg-night-700/40 p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{o.career}</p>
                      <span className="font-mono text-xs font-bold text-emerald-800 tabular-nums">
                        {o.relevance} %
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {o.field} — {o.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {astroChecks.length > 0 && (
            <motion.section
              variants={fadeUpItemVariants}
              className="rounded-2xl border border-indigo-200/80 bg-white/95 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" /> Compatibilités astrales
                  vérifiées
                </p>
                <button
                  type="button"
                  onClick={() => navigate('astrologie')}
                  className="rounded-lg border border-indigo-200 bg-indigo-400/10 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-400/15"
                >
                  Nouveau duo
                </button>
              </div>
              <ul className="mt-4 divide-y divide-slate-900/5">
                {astroChecks.map((check) => (
                  <li key={check.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="inline-flex items-center gap-2 text-sm text-slate-800">
                      <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      Duo avec <strong>{check.partnerName}</strong> ({check.partnerSign})
                    </span>
                    <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      Amour {check.romanticScore} % · Amitié {check.friendshipScore} % ·{' '}
                      {new Date(check.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}
        </>
      )}
    </motion.div>
  );
};
