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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (route === 'accueil' || route === 'auth') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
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
