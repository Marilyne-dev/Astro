import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Bell,
  BookOpen,
  Brain,
  Compass,
  Crown,
  GraduationCap,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Quote,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { IMAGES } from '../data/catalog';
import { AppRoute } from '../types';
import { useApp } from '../context/AppContext';
import { computeGamificationLevel } from '../utils/engines';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { CelestialCompassIllustration, MemberAvatar, SmartImage } from './VisualAssets';
import { AnimatedBarFill, EDITORIAL_EASE } from './MotionPrimitives';

interface NavGroup {
  label: string;
  items: {
    route: AppRoute;
    title: string;
    icon: React.FC<{ className?: string }>;
    iconColor: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Navigation',
    items: [
      { route: 'dashboard', title: 'Tableau de bord', icon: LayoutDashboard, iconColor: 'text-indigo-700' },
      { route: 'resultats', title: 'Mes résultats', icon: BookOpen, iconColor: 'text-teal-700' },
      { route: 'accueil', title: 'Page d’accueil', icon: Home, iconColor: 'text-amber-700' },
    ],
  },
  {
    label: 'Découverte de Soi',
    items: [
      { route: 'questionnaire', title: 'Questionnaire personnalité', icon: Compass, iconColor: 'text-rose-700' },
      { route: 'citations', title: 'Citations & Valeurs', icon: Quote, iconColor: 'text-amber-700' },
      { route: 'astrologie', title: 'Astrologie & Compatibilité', icon: Sparkles, iconColor: 'text-violet-700' },
      { route: 'scolaire', title: 'Orientation scolaire', icon: GraduationCap, iconColor: 'text-emerald-700' },
      { route: 'cognitif', title: 'Mini-tests cognitifs', icon: Brain, iconColor: 'text-sky-700' },
    ],
  },
  {
    label: 'Communautés & Liens',
    items: [
      { route: 'communautes', title: 'Communautés', icon: Users, iconColor: 'text-teal-700' },
      { route: 'rencontres', title: 'Compatibilités & Messages', icon: HeartHandshake, iconColor: 'text-rose-700' },
    ],
  },
  {
    label: 'Compte',
    items: [
      { route: 'tarifs', title: 'Aider l\'application', icon: Crown, iconColor: 'text-amber-700' },
      { route: 'profil', title: 'Profil & Confidentialité', icon: Settings, iconColor: 'text-slate-700' },
    ],
  },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  accueil: 'Accueil',
  auth: 'Connexion & Inscription',
  dashboard: 'Tableau de bord personnel',
  resultats: 'Mes résultats',
  introuvable: 'Page introuvable',
  questionnaire: 'Questionnaire adaptatif',
  citations: 'Citations & Valeurs',
  astrologie: 'Astrologie & Compatibilité',
  scolaire: 'Orientation scolaire',
  cognitif: 'Mini-tests cognitifs',
  communautes: 'Communautés & Cercles',
  rencontres: 'Affinités & Messagerie',
  tarifs: 'Aider l\'application',
  profil: 'Profil & Confidentialité',
  'mentions-legales': 'Mentions légales',
  cgu: 'Conditions d’utilisation',
  confidentialite: 'Politique de confidentialité',
};

const MOBILE_BOTTOM_TABS: {
  route: AppRoute;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  activeColor: string;
}[] = [
  { route: 'dashboard', shortLabel: 'Bilan', icon: LayoutDashboard, activeColor: 'text-indigo-700' },
  { route: 'questionnaire', shortLabel: 'Tests', icon: Compass, activeColor: 'text-rose-700' },
  { route: 'astrologie', shortLabel: 'Astro', icon: Sparkles, activeColor: 'text-amber-700' },
  { route: 'communautes', shortLabel: 'Cercles', icon: Users, activeColor: 'text-emerald-700' },
];

export const WorkspaceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    route,
    navigate,
    signOut,
    loginDemo,
    friendships,
    notifications,
    messages,
    members,
    conversationReadAt,
    markNotificationsRead,
    markConversationRead,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Badge « demandes d’amis reçues » sur l’entrée Rencontres : le
  // destinataire voit enfin, depuis n’importe quelle page, qu’une
  // demande l’attend (avec le nombre).
  const pendingFriendRequests = friendships.filter(
    (f) => f.status === 'pending_received'
  ).length;

  /* ── Centre de notifications (rapport v5, M8) ────────────────────────
     Avant : une seule bannière sur le tableau de bord affichait la
     première notification non lue ; ni demandes d’amis ni messages non
     lus n’avaient de vue d’ensemble. Le centre (cloche dans l’en-tête)
     rassemble désormais : les notifications du compte (serveur), les
     demandes d’amis en attente et les messages privés non lus, par
     conversation. */
  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const unreadByMember = new Map<string, number>();
  for (const m of messages) {
    if (m.sender !== 'them') continue;
    if (m.isRead === true) continue;
    const readAt = conversationReadAt[m.memberId];
    if (m.createdAtIso && readAt && readAt >= m.createdAtIso) continue;
    unreadByMember.set(m.memberId, (unreadByMember.get(m.memberId) || 0) + 1);
  }
  const unreadMessagesTotal = Array.from(unreadByMember.values()).reduce((a, b) => a + b, 0);
  const notifBadge =
    unreadNotifications.length + (pendingFriendRequests > 0 ? 1 : 0) + unreadMessagesTotal;

  const memberName = (memberId: string): string =>
    members.find((m) => m.id === memberId)?.firstName || 'Un membre';

  const handleMarkAllRead = () => {
    markNotificationsRead();
    unreadByMember.forEach((_count, memberId) => markConversationRead(memberId));
  };

  const gamif = computeGamificationLevel(user?.xp || 50);

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-900 lg:flex">
      {/* Moving Illustrated & Image Background */}
      <AnimatedBackdrop variant="workspace" />

      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col lg:border-r lg:border-amber-200/80 lg:bg-white/95">
        <div className="flex items-center justify-between border-b border-amber-200/70 bg-gradient-to-r from-amber-400/10 via-rose-400/10 to-indigo-400/10 px-6 py-4">
          <button
            type="button"
            onClick={() => handleNav('accueil')}
            className="font-editorial text-lg font-bold tracking-tight bg-gradient-to-r from-amber-600 via-gold-500 to-amber-600 bg-clip-text text-transparent whitespace-nowrap"
          >
            ASTROLIA
          </button>
          <CelestialCompassIllustration className="h-7 w-7 shrink-0" />
        </div>

        {/* Colorful User Summary */}
        <div className="border-b border-amber-200/70 bg-gradient-to-br from-indigo-400/10 via-rose-400/10 to-amber-400/10 px-6 py-4">
          {user ? (
            <div>
              <div className="flex items-center gap-3">
                <MemberAvatar name={user.firstName} sign={user.zodiacSign} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{user.firstName}</p>
                  <p className="truncate text-xs text-indigo-700/85">
                    {user.zodiacSign} · Niv. <span className="tabular-nums">{gamif.level}</span>
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-700 tabular-nums">
                  <span>{gamif.levelTitle}</span>
                  <span className="text-rose-700 font-semibold">{user.xp} XP</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/95 border border-amber-200/80">
                  <AnimatedBarFill
                    percent={gamif.progressPercent}
                    className="bg-gradient-to-r from-indigo-600 via-rose-500 to-amber-500"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-700">Mode visiteur libre</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="rounded-md bg-gradient-to-r from-indigo-800 to-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                >
                  S’inscrire
                </button>
                <button
                  type="button"
                  onClick={loginDemo}
                  className="rounded-md border border-amber-300 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-amber-400/10 whitespace-nowrap"
                >
                  Profil démo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Nav Groups with Colorful Icons & Animated Active Highlight */}
        <nav aria-label="Menu des fonctionnalités" className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-2.5 text-[11px] font-semibold text-slate-500">{group.label}</p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.route;
                  return (
                    <li key={item.route} className="relative">
                      {active && (
                        <motion.div
                          layoutId="sidebar-active-bg"
                          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                          className="absolute inset-0 rounded-lg border border-indigo-200/80 bg-gradient-to-r from-indigo-400/10 via-rose-400/10 to-amber-400/10"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleNav(item.route)}
                        className={`relative z-10 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'text-indigo-800 font-semibold'
                            : 'text-slate-700 hover:bg-amber-400/10 hover:text-slate-900'
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${item.iconColor}`} aria-hidden="true" />
                        <span className="truncate">{item.title}</span>
                        {item.route === 'rencontres' && pendingFriendRequests > 0 && (
                          <span
                            className="ml-auto inline-flex min-w-[22px] shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums"
                            aria-label={`${pendingFriendRequests} demande(s) d’ami en attente`}
                          >
                            {pendingFriendRequests}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {user && (
          <div className="border-t border-amber-200/70 p-4">
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-rose-400/10 hover:text-rose-700 transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Se déconnecter</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Compact Top App Bar (<= 50px on mobile to respect 15% aggregate sticky cap with bottom bar) */}
        <header className="sticky top-0 z-20 flex h-[50px] sm:h-auto items-center justify-between gap-2.5 border-b border-amber-200/80 bg-white/95 px-3.5 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Ouvrir le menu de navigation"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-white/95 text-slate-800 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleNav('accueil')}
                className="hidden sm:inline text-indigo-700 hover:text-rose-700 font-medium whitespace-nowrap"
              >
                ASTROLIA
              </button>
              <span aria-hidden="true" className="hidden sm:inline text-amber-500">/</span>
              <span className="truncate text-sm font-semibold text-slate-900">
                {ROUTE_TITLES[route]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Centre de notifications (M8) */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Centre de notifications${notifBadge > 0 ? ` (${notifBadge} non lue(s))` : ''}`}
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-amber-300 bg-white/95 text-slate-800 hover:bg-amber-400/10"
              >
                <Bell className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                {notifBadge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {notifBadge}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      aria-hidden="true"
                      onClick={() => setNotifOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                      className="absolute right-0 z-40 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xl"
                      role="dialog"
                      aria-label="Centre de notifications"
                    >
                      <div className="flex items-center justify-between border-b border-amber-100 px-4 py-3">
                        <p className="text-sm font-semibold text-slate-900">Notifications</p>
                        {(unreadNotifications.length > 0 || unreadMessagesTotal > 0) && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-indigo-700 hover:underline"
                          >
                            Tout marquer comme lu
                          </button>
                        )}
                      </div>
                      <div className="max-h-[60vh] overflow-y-auto">
                        {pendingFriendRequests > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              handleNav('rencontres');
                            }}
                            className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-amber-400/10"
                          >
                            <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                            <span>
                              <span className="block text-xs font-semibold text-slate-900">
                                {pendingFriendRequests} demande(s) d’ami en attente
                              </span>
                              <span className="block text-xs text-slate-600">
                                Répondez depuis la page Compatibilités &amp; Messages.
                              </span>
                            </span>
                          </button>
                        )}
                        {Array.from(unreadByMember.entries()).map(([memberId, count]) => (
                          <button
                            key={memberId}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              handleNav('rencontres');
                            }}
                            className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-amber-400/10"
                          >
                            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
                            <span>
                              <span className="block text-xs font-semibold text-slate-900">
                                {count} message(s) non lu(s) de {memberName(memberId)}
                              </span>
                              <span className="block text-xs text-slate-600">
                                Ouvrez la conversation pour répondre.
                              </span>
                            </span>
                          </button>
                        ))}
                        {notifications.length === 0 &&
                        pendingFriendRequests === 0 &&
                        unreadMessagesTotal === 0 ? (
                          <p className="px-4 py-6 text-center text-xs text-slate-500">
                            Aucune notification pour le moment.
                          </p>
                        ) : (
                          notifications.slice(0, 12).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                handleNav(n.targetPage);
                              }}
                              className={`block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-amber-400/10 ${
                                n.isRead ? 'opacity-70' : ''
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                                {!n.isRead && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-rose-600" aria-label="Non lue" />
                                )}
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                                {n.body}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-slate-400">{n.createdAt}</span>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            {route !== 'questionnaire' ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleNav('questionnaire')}
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-800 via-violet-700 to-rose-700 px-3 sm:px-3.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden min-[420px]:inline">Passer le test complet</span>
                <span className="min-[420px]:hidden">Test complet</span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleNav('resultats')}
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-amber-300 bg-white/95 px-3 sm:px-3.5 text-xs font-semibold text-slate-900 hover:bg-amber-400/10 transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5 text-indigo-700 shrink-0" aria-hidden="true" />
                <span className="hidden min-[400px]:inline">Voir mes résultats</span>
                <span className="min-[400px]:hidden">Bilan</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Animated Mobile Drawer with Illustrated Fresco Header */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu mobile">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
                onClick={() => setMobileOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={{ x: -300, opacity: 0.85 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -300, opacity: 0 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="relative z-10 flex w-80 max-w-[86vw] flex-col overflow-hidden bg-white shadow-xl"
              >
                {/* Illustrated Drawer Banner */}
                <div className="relative h-28 w-full shrink-0 overflow-hidden border-b border-amber-200">
                  <SmartImage
                    src={IMAGES.bgFresco}
                    alt="Fresque illustrée botanique et céleste"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/80 via-rose-950/60 to-amber-900/45" />
                  <div className="absolute inset-0 flex items-center justify-between px-4 text-white">
                    <div>
                      <span className="font-editorial text-base font-bold">
                        ASTROLIA
                      </span>
                      {user && (
                        <p className="mt-0.5 text-xs text-amber-200">
                          {user.firstName} · {user.zodiacSign} · {user.xp} XP
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Fermer le menu"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <nav className="flex-1 space-y-5 overflow-y-auto p-4">
                  {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                      <p className="px-2 text-[11px] font-semibold text-slate-500">{group.label}</p>
                      <ul className="mt-1.5 space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = route === item.route;
                          return (
                            <li key={item.route}>
                              <button
                                type="button"
                                onClick={() => handleNav(item.route)}
                                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${
                                  active
                                    ? 'border border-amber-300/80 bg-gradient-to-r from-indigo-400/10 via-rose-400/10 to-amber-400/10 font-semibold text-indigo-800'
                                    : 'text-slate-700 hover:bg-amber-400/10'
                                }`}
                              >
                                <Icon className={`h-4 w-4 shrink-0 ${item.iconColor}`} aria-hidden="true" />
                                <span className="truncate">{item.title}</span>
                                {item.route === 'rencontres' && pendingFriendRequests > 0 && (
                                  <span
                                    className="ml-auto inline-flex min-w-[22px] shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums"
                                    aria-label={`${pendingFriendRequests} demande(s) d’ami en attente`}
                                  >
                                    {pendingFriendRequests}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </nav>

                <div className="border-t border-amber-200 bg-amber-400/10 p-3">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        signOut();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white/95 px-3 py-2 text-xs font-semibold text-rose-700"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Se déconnecter</span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleNav('auth')}
                        className="min-h-[44px] rounded-xl bg-gradient-to-r from-indigo-800 to-rose-700 px-3 py-2 text-xs font-semibold text-white"
                      >
                        Connexion
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          loginDemo();
                        }}
                        className="min-h-[44px] rounded-xl border border-amber-300 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-900"
                      >
                        Profil démo
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Animated Workspace Route Content (pb-24 on mobile leaves clear room above bottom tab bar) */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-8 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Pied de page légal (liens aussi présents sur l'accueil et à l'inscription) */}
        <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6 lg:pb-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-amber-200/70 pt-4 text-xs font-medium text-slate-600">
            <span>ASTROLIA — découverte de soi, astrologie &amp; communautés</span>
            <span className="ml-auto flex flex-wrap gap-x-4 gap-y-1">
              <button type="button" onClick={() => handleNav('mentions-legales')} className="hover:text-indigo-700">
                Mentions légales
              </button>
              <button type="button" onClick={() => handleNav('cgu')} className="hover:text-indigo-700">
                Conditions d’utilisation
              </button>
              <button type="button" onClick={() => handleNav('confidentialite')} className="hover:text-indigo-700">
                Politique de confidentialité
              </button>
            </span>
          </div>
        </footer>

        {/* Mobile Thumb-Zone Bottom Tab Bar (56px height; 50px + 56px = 106px <= 15% of 812px/844px viewport) */}
        <nav
          aria-label="Navigation rapide mobile"
          className="fixed right-0 bottom-0 left-0 z-30 border-t border-amber-200/90 bg-white/95 pb-safe lg:hidden"
        >
          <div className="grid h-14 grid-cols-5 items-center px-1">
            {MOBILE_BOTTOM_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = route === tab.route;
              return (
                <button
                  key={tab.route}
                  type="button"
                  onClick={() => handleNav(tab.route)}
                  className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-lg px-1 py-1 transition-colors ${
                    active ? `${tab.activeColor} font-bold` : 'text-slate-600'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-bottom-active"
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="absolute inset-x-1.5 inset-y-1 rounded-lg bg-amber-400/15"
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="relative z-10 mt-0.5 text-[10px] leading-none whitespace-nowrap">
                    {tab.shortLabel}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Plus d'ateliers et menu complet"
              className="flex min-h-[44px] flex-col items-center justify-center rounded-lg px-1 py-1 text-slate-600"
            >
              <Menu className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              <span className="mt-0.5 text-[10px] font-medium leading-none whitespace-nowrap">
                Ateliers
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
