/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { QuestionnairePage } from './pages/QuestionnairePage';
import { CognitiveQuizPage, QuotesPage } from './pages/QuotesAndCognitivePage';
import { AcademicOrientationPage, AstrologyPage } from './pages/AstroAndAcademicPage';
import { CommunitiesPage, MatchesAndMessagesPage } from './pages/CommunitiesAndMatchesPage';
import { ProfilePrivacyPage, SupabaseSqlPage } from './pages/ProfileAndSqlPage';
import { EDITORIAL_EASE } from './components/MotionPrimitives';

const AppRouter: React.FC = () => {
  const { route } = useApp();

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
    <WorkspaceLayout>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'questionnaire' && <QuestionnairePage />}
      {route === 'citations' && <QuotesPage />}
      {route === 'astrologie' && <AstrologyPage />}
      {route === 'scolaire' && <AcademicOrientationPage />}
      {route === 'cognitif' && <CognitiveQuizPage />}
      {route === 'communautes' && <CommunitiesPage />}
      {route === 'rencontres' && <MatchesAndMessagesPage />}
      {route === 'profil' && <ProfilePrivacyPage />}
      {route === 'supabase-sql' && <SupabaseSqlPage />}
    </WorkspaceLayout>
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
