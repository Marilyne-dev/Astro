/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { SupportGate } from './components/SupportGate';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { EDITORIAL_EASE } from './components/MotionPrimitives';

// Découpage du bundle (Phase 2) : les pages de l’espace connecté sont
// chargées à la demande, l’accueil et l’authentification restent immédiats.
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const QuestionnairePage = lazy(() =>
  import('./pages/QuestionnairePage').then((m) => ({ default: m.QuestionnairePage }))
);
const QuotesPage = lazy(() =>
  import('./pages/QuotesAndCognitivePage').then((m) => ({ default: m.QuotesPage }))
);
const CognitiveQuizPage = lazy(() =>
  import('./pages/QuotesAndCognitivePage').then((m) => ({ default: m.CognitiveQuizPage }))
);
const AstrologyPage = lazy(() =>
  import('./pages/AstroAndAcademicPage').then((m) => ({ default: m.AstrologyPage }))
);
const AcademicOrientationPage = lazy(() =>
  import('./pages/AstroAndAcademicPage').then((m) => ({ default: m.AcademicOrientationPage }))
);
const CommunitiesPage = lazy(() =>
  import('./pages/CommunitiesAndMatchesPage').then((m) => ({ default: m.CommunitiesPage }))
);
const MatchesAndMessagesPage = lazy(() =>
  import('./pages/CommunitiesAndMatchesPage').then((m) => ({
    default: m.MatchesAndMessagesPage,
  }))
);
const ProfilePrivacyPage = lazy(() =>
  import('./pages/ProfileAndSqlPage').then((m) => ({ default: m.ProfilePrivacyPage }))
);
const ResultsPage = lazy(() =>
  import('./pages/ResultsPage').then((m) => ({ default: m.ResultsPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const MentionsLegalesPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.MentionsLegalesPage }))
);
const CguPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CguPage }))
);
const ConfidentialitePage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.ConfidentialitePage }))
);

const PageLoadingFallback: React.FC = () => (
  <div
    className="flex min-h-[40vh] items-center justify-center"
    role="status"
    aria-label="Chargement de la page"
  >
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
      className="h-10 w-10 rounded-full border-2 border-amber-300/25 border-t-gold-300"
    />
  </div>
);

/**
 * Page 404 EN FRANÇAIS (rapport v5, m11) : toute URL inconnue affichait
 * la 404 brute de l’hébergeur, en anglais. L’application sert désormais
 * sa propre page introuvable, dans sa langue et son design.
 */
const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="rounded-2xl border border-amber-200/90 bg-white/95 p-8 text-center sm:p-12">
      <p className="font-editorial text-5xl font-bold text-indigo-900">404</p>
      <h1 className="mt-3 font-editorial text-2xl font-semibold text-slate-900">
        Cette page n’existe pas (ou plus)
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        L’adresse demandée ne correspond à aucune page d’Astrolia. Vérifiez le lien, ou
        revenez à l’accueil pour retrouver votre chemin parmi les étoiles.
      </p>
      <button
        type="button"
        onClick={() => navigate('accueil')}
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95"
      >
        Retour à l’accueil
      </button>
    </div>
  );
};

const AppRouter: React.FC = () => {
  const { route, navigate } = useApp();

  // Retour depuis la page de paiement FedaPay : FedaPay redirige vers le
  // site avec ?id=<transaction>&status=<statut>. On mémorise le retour, on
  // nettoie l'URL et on ouvre la page Soutenir, qui revérifie l'état réel
  // côté serveur (le statut dans l'URL n'est jamais cru sur parole).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const returnId = params.get('id');
    const returnStatus = params.get('status');
    if (returnId && returnStatus) {
      try {
        sessionStorage.setItem('astrolia_payment_return', JSON.stringify({ id: returnId, status: returnStatus }));
      } catch { /* stockage indisponible */ }
      window.history.replaceState({}, '', window.location.pathname);
      navigate('tarifs');
      return;
    }
    // Pages légales accessibles par URL directe (liens externes, moteurs
    // de recherche) : /mentions-legales, /cgu, /confidentialite servent
    // l'application (réécriture Vercel) et ouvrent la bonne page.
    const path = window.location.pathname.replace(/\/+$/, '');
    if (path === '/mentions-legales') navigate('mentions-legales');
    else if (path === '/cgu') navigate('cgu');
    else if (path === '/confidentialite') navigate('confidentialite');
    else if (path !== '' && path !== '/') navigate('introuvable');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Préchargement des pages de l’espace connecté pendant les temps
  // morts du navigateur (rapport v5, M4) : le premier clic sur
  // « Communautés », « Rencontres » ou « Profil » n’attend plus le
  // téléchargement du code de la page (« Chargement de la page » ~10 s
  // sur connexion lente).
  useEffect(() => {
    const prefetch = () => {
      void import('./pages/DashboardPage');
      void import('./pages/QuestionnairePage');
      void import('./pages/CommunitiesAndMatchesPage');
      void import('./pages/ProfileAndSqlPage');
      void import('./pages/ResultsPage');
      void import('./pages/QuotesAndCognitivePage');
      void import('./pages/AstroAndAcademicPage');
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(prefetch, { timeout: 3500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  if (route === 'accueil' || route === 'auth') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
        >
          {route === 'accueil' ? <LandingPage /> : <AuthPage />}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <>
      <WorkspaceLayout>
        <Suspense fallback={<PageLoadingFallback />}>
          {route === 'dashboard' && <DashboardPage />}
          {route === 'resultats' && <ResultsPage />}
          {route === 'introuvable' && <NotFoundPage />}
          {route === 'questionnaire' && <QuestionnairePage />}
          {route === 'citations' && <QuotesPage />}
          {route === 'astrologie' && <AstrologyPage />}
          {route === 'scolaire' && <AcademicOrientationPage />}
          {route === 'cognitif' && <CognitiveQuizPage />}
          {route === 'communautes' && <CommunitiesPage />}
          {route === 'rencontres' && <MatchesAndMessagesPage />}
          {route === 'tarifs' && <PricingPage />}
          {route === 'profil' && <ProfilePrivacyPage />}
          {route === 'mentions-legales' && <MentionsLegalesPage />}
          {route === 'cgu' && <CguPage />}
          {route === 'confidentialite' && <ConfidentialitePage />}
        </Suspense>
      </WorkspaceLayout>
      <SupportGate />
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </MotionConfig>
  );
}
