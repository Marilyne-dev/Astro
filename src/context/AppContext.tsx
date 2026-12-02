import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { User as SupabaseAuthUser } from '@supabase/supabase-js';
import {
  AcademicResult,
  AppRoute,
  AstroCompatibilityCheck,
  CognitiveResult,
  Community,
  CommunityMemberProfile,
  CommunityPost,
  ContactSubmission,
  Friendship,
  PersonalityResult,
  PrivacySettings,
  PrivateMessage,
  QuoteReflectionResult,
  TraitScores,
  UserNotification,
  UserProfile,
} from '../types';
import {
  INITIAL_COMMUNITIES,
  INITIAL_POSTS,
  SEED_MEMBERS,
} from '../data/catalog';
import {
  BADGE_CATALOG,
  calculateAge,
  getZodiacSign,
} from '../utils/engines';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  blockRemoteMember,
  createRemotePost,
  ensureRemoteProfile,
  fetchRemoteBlockedIds,
  fetchRemoteCommunities,
  fetchRemoteFriendships,
  fetchRemoteHistories,
  fetchRemoteMembers,
  fetchRemoteMembershipIds,
  fetchRemoteMessages,
  fetchRemoteNotifications,
  fetchRemotePosts,
  insertRemoteAcademicResult,
  insertRemoteAstroCheck,
  insertRemoteCognitiveResult,
  insertRemotePersonalityResult,
  insertRemoteQuoteResult,
  isUuid,
  joinRemoteCommunity,
  leaveRemoteCommunity,
  markRemoteNotificationsRead,
  reportRemoteMember,
  reportRemotePost,
  respondRemoteFriendRequest,
  sendRemoteFriendRequest,
  sendRemoteMessage,
  syncRemoteGamification,
  unblockRemoteMember,
  updateRemoteProfile,
} from '../lib/supabaseData';

const STORAGE_KEY = 'mon_profil_interieur_state_v1';

interface PersistedState {
  user: UserProfile | null;
  personalityHistory: PersonalityResult[];
  quoteHistory: QuoteReflectionResult[];
  academicHistory: AcademicResult[];
  cognitiveHistory: CognitiveResult[];
  astroChecks: AstroCompatibilityCheck[];
  communities: Community[];
  posts: CommunityPost[];
  friendships: Friendship[];
  messages: PrivateMessage[];
  notifications: UserNotification[];
  contactSubmissions: ContactSubmission[];
}

const DEFAULT_TRAITS: TraitScores = {
  creativity: 78,
  logic: 72,
  empathy: 84,
  leadership: 66,
  pragmatism: 70,
  organization: 68,
  spontaneity: 76,
};

function createAuthenticatedUser(authUser: SupabaseAuthUser): UserProfile {
  const metadata = authUser.user_metadata;
  const email = authUser.email ?? '';
  const metadataBirthDate = metadata.birth_date;
  const birthDate =
    typeof metadataBirthDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(metadataBirthDate)
      ? metadataBirthDate
      : '2000-01-01';
  const metadataName = metadata.first_name ?? metadata.full_name ?? metadata.name;
  const firstName =
    typeof metadataName === 'string' && metadataName.trim()
      ? metadataName.trim()
      : email.split('@')[0] || 'Utilisateur';
  const metadataGoal = metadata.relationship_goal;
  const relationshipGoal =
    metadataGoal === 'friendship' || metadataGoal === 'romance' || metadataGoal === 'both'
      ? metadataGoal
      : 'both';

  return {
    id: authUser.id,
    email,
    firstName,
    birthDate,
    age: calculateAge(birthDate),
    zodiacSign: getZodiacSign(birthDate),
    city: typeof metadata.city === 'string' ? metadata.city : '',
    bio: '',
    relationshipGoal,
    interests: [],
    xp: 60,
    unlockedBadgeCodes: ['profil_initie'],
    joinedCommunityIds: [],
    blockedUserIds: [],
    privacy: {
      profilePublic: true,
      showBirthDate: false,
      showZodiac: true,
      showCity: true,
      showTestResults: true,
      allowMessagesFrom: 'friends_only',
    },
    createdAt: authUser.created_at,
  };
}

function createDemoUser(): UserProfile {
  const birthDate = '1997-05-29';
  const sign = getZodiacSign(birthDate);
  return {
    id: 'demo-user-camille',
    email: 'camille.laurent@exemple.fr',
    firstName: 'Camille',
    birthDate,
    age: calculateAge(birthDate),
    zodiacSign: sign,
    city: 'Lyon',
    bio: 'Passionnée de psychologie humaine, de carnets de voyage et d’astronomie.',
    relationshipGoal: 'both',
    interests: ['Écriture', 'Psychologie', 'Photographie', 'Astronomie'],
    xp: 170,
    unlockedBadgeCodes: ['profil_initie', 'expert_en_soi'],
    joinedCommunityIds: ['comm-gemeaux', 'comm-ecrivains'],
    blockedUserIds: [],
    privacy: {
      profilePublic: true,
      showBirthDate: false,
      showZodiac: true,
      showCity: true,
      showTestResults: true,
      allowMessagesFrom: 'friends_only',
    },
    createdAt: new Date().toISOString(),
  };
}

function buildInitialState(autostartDemo: boolean): PersistedState {
  const demoUser = autostartDemo ? createDemoUser() : null;
  return {
    user: demoUser,
    personalityHistory: autostartDemo
      ? [
          {
            id: 'pers-seed-1',
            createdAt: '2026-10-18T10:30:00.000Z',
            traits: DEFAULT_TRAITS,
            dominantArchetype: 'Créatif Intuitif & Inspirant',
            archetypeSummary:
              'Votre imagination fertile s’appuie sur une écoute fine des émotions humaines. Vous excellez là où il faut inventer du sens et relier les personnes.',
            careerMatches: [
              {
                domain: 'Communication, Édition & Direction Créative',
                roles: 'Auteur, Directeur artistique, Médiateur culturel',
                score: 84,
                rationale: 'Valorise votre expressivité originale et votre compréhension fine des publics.',
              },
              {
                domain: 'Accompagnement Humain, Psychologie & Pédagogie',
                roles: 'Psychologue, Coach d’orientation, Formateur',
                score: 82,
                rationale: 'S’appuie sur votre écoute active et votre bienveillance.',
              },
            ],
            strengths: [
              'Empathie affirmée (84 %) — ressource clé dans vos choix quotidiens.',
              'Créativité affirmée (78 %) — regard singulier et inspirant.',
              'Spontanéité adaptative (76 %) — souplesse face au renouveau.',
            ],
            growthAreas: [
              'Structurer davantage vos priorités hebdomadaires pour protéger votre élan créatif.',
              'Oser exprimer plus tôt votre vision personnelle au sein d’un collectif.',
            ],
            suggestedHobbies: [
              'Atelier d’écriture créative',
              'Photographie documentaire',
              'Cercles de lecture',
              'Théâtre d’improvisation bienveillant',
            ],
          },
        ]
      : [],
    quoteHistory: [],
    academicHistory: [],
    cognitiveHistory: [],
    astroChecks: [],
    communities: INITIAL_COMMUNITIES,
    posts: INITIAL_POSTS,
    friendships: [
      {
        id: 'fr-init-1',
        memberId: 'member-claire',
        intent: 'friendship',
        status: 'accepted',
        updatedAt: 'Hier',
      },
    ],
    messages: [
      {
        id: 'msg-init-1',
        memberId: 'member-claire',
        sender: 'them',
        content:
          'Bonjour ! J’ai vu que nous partagions le signe des Gémeaux et le goût de l’écriture. Au plaisir d’échanger sur nos lectures du moment !',
        createdAt: 'Hier à 18:20',
      },
    ],
    notifications: demoUser
      ? [
          {
            id: 'notif-astro-welcome',
            title: `Invitation · Communauté des ${demoUser.zodiacSign}`,
            body: `Votre date de naissance correspond au signe ${demoUser.zodiacSign}. Échangez avec les membres natifs de votre constellation !`,
            targetPage: 'communautes',
            isRead: false,
            createdAt: 'À l’instant',
          },
        ]
      : [],
    contactSubmissions: [],
  };
}

interface AppContextValue extends PersistedState {
  route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  members: CommunityMemberProfile[];
  latestTraits: TraitScores;
  signUp: (payload: {
    firstName: string;
    email: string;
    password: string;
    birthDate: string;
    city: string;
    relationshipGoal: 'friendship' | 'romance' | 'both';
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signInWithSocialProvider: (provider: 'google' | 'facebook') => Promise<{ ok: boolean; message?: string }>;
  loginDemo: () => void;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'firstName' | 'birthDate' | 'birthTime' | 'birthPlaceName' | 'birthLatitude' | 'birthLongitude' | 'birthUtcOffsetMinutes' | 'city' | 'bio' | 'relationshipGoal' | 'interests'>>) => void;
  updatePrivacy: (privacy: PrivacySettings) => void;
  savePersonalityResult: (result: PersonalityResult) => void;
  saveQuoteResult: (result: QuoteReflectionResult) => void;
  saveAcademicResult: (result: AcademicResult) => void;
  saveCognitiveResult: (result: CognitiveResult) => void;
  saveAstroCheck: (check: AstroCompatibilityCheck) => void;
  joinCommunity: (community: Community) => void;
  leaveCommunity: (communityId: string) => void;
  createCommunityPost: (communityId: string, content: string, topicTag: string, withImage?: string) => void;
  toggleLikePost: (postId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  sendFriendRequest: (memberId: string, intent: 'friendship' | 'romance') => void;
  acceptFriendRequest: (memberId: string) => void;
  declineFriendRequest: (memberId: string) => void;
  reportMember: (memberId: string, reason: string) => void;
  sendPrivateMessage: (memberId: string, content: string) => { ok: boolean; error?: string };
  blockMember: (memberId: string) => void;
  unblockMember: (memberId: string) => void;
  markNotificationsRead: () => void;
  submitContactForm: (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const autostart = params?.get('autostart') === '1';

  const [state, setState] = useState<PersistedState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          if (autostart && !parsed.user) {
            return buildInitialState(true);
          }
          return parsed;
        }
      } catch {
        // Fallback to clean initial state
      }
    }
    return buildInitialState(autostart);
  });

  const [route, setRoute] = useState<AppRoute>(() => {
    if (autostart) return 'dashboard';
    return 'accueil';
  });

  /* ── Phase 2 : données réelles Supabase ────────────────────────────────
     authUserIdRef : id du compte Supabase connecté (null en mode démo).
     remoteMembers : vrais profils publics lus dans Supabase (null = repli
     sur les membres de démonstration quand aucun compte n’est connecté). */
  const authUserIdRef = useRef<string | null>(null);
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;
  const [remoteMembers, setRemoteMembers] = useState<CommunityMemberProfile[] | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    const loadRemoteData = async (authUser: SupabaseAuthUser) => {
      const fallback = createAuthenticatedUser(authUser);
      const profile = (await ensureRemoteProfile(authUser, fallback)) || fallback;
      if (cancelled) return;

      const [
        histories,
        remoteNotifications,
        membershipIds,
        blockedIds,
        remoteFriendships,
        remoteMessages,
        members,
        remoteCommunities,
      ] = await Promise.all([
        fetchRemoteHistories(authUser.id),
        fetchRemoteNotifications(authUser.id),
        fetchRemoteMembershipIds(authUser.id),
        fetchRemoteBlockedIds(authUser.id),
        fetchRemoteFriendships(authUser.id),
        fetchRemoteMessages(authUser.id),
        fetchRemoteMembers(authUser.id),
        fetchRemoteCommunities(),
      ]);
      if (cancelled) return;

      const useRemoteCommunities = Boolean(remoteCommunities && remoteCommunities.length > 0);
      const remotePosts = useRemoteCommunities
        ? await fetchRemotePosts((remoteCommunities || []).map((c) => c.id))
        : null;
      if (cancelled) return;

      // Badges déjà débloqués côté base (best effort, fusionnés ensuite).
      const gamifiedProfile = { ...profile };
      await syncRemoteGamification(gamifiedProfile);
      if (cancelled) return;

      setRemoteMembers(members);
      setState((prev) => {
        // Ne jamais écraser une autre session déjà affichée.
        if (prev.user && prev.user.id !== authUser.id && prev.user.id !== 'demo-user-camille') {
          return prev;
        }
        return {
          ...prev,
          user: {
            ...profile,
            // Heure/lieu de naissance : conservés localement (pas de colonnes
            // dédiées en base pour l’instant — voir le SQL Phase 2 fourni).
            birthTime: prev.user?.birthTime,
            birthPlaceName: prev.user?.birthPlaceName,
            birthLatitude: prev.user?.birthLatitude,
            birthLongitude: prev.user?.birthLongitude,
            birthUtcOffsetMinutes: prev.user?.birthUtcOffsetMinutes,
            unlockedBadgeCodes: Array.from(
              new Set([...profile.unlockedBadgeCodes, ...gamifiedProfile.unlockedBadgeCodes])
            ),
            joinedCommunityIds: membershipIds ?? profile.joinedCommunityIds,
            blockedUserIds: blockedIds ?? profile.blockedUserIds,
          },
          personalityHistory: histories?.personalityHistory ?? prev.personalityHistory,
          quoteHistory: histories?.quoteHistory ?? prev.quoteHistory,
          academicHistory: histories?.academicHistory ?? prev.academicHistory,
          cognitiveHistory: histories?.cognitiveHistory ?? prev.cognitiveHistory,
          astroChecks: histories?.astroChecks ?? prev.astroChecks,
          notifications: remoteNotifications ?? prev.notifications,
          communities: useRemoteCommunities ? remoteCommunities! : prev.communities,
          posts: remotePosts ?? prev.posts,
          friendships: remoteFriendships ?? prev.friendships,
          messages: remoteMessages ?? prev.messages,
        };
      });
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        authUserIdRef.current = null;
        setRemoteMembers(null);
        return;
      }
      authUserIdRef.current = session.user.id;
      // Affichage immédiat depuis les métadonnées, puis enrichissement distant.
      setState((prev) =>
        prev.user?.id === session.user.id
          ? prev
          : { ...prev, user: createAuthenticatedUser(session.user) }
      );
      setRoute('dashboard');
      void loadRemoteData(session.user);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const awardBadge = (
    prevUser: UserProfile,
    badgeCode: string
  ): { xp: number; unlockedBadgeCodes: string[] } => {
    if (prevUser.unlockedBadgeCodes.includes(badgeCode)) {
      return { xp: prevUser.xp + 25, unlockedBadgeCodes: prevUser.unlockedBadgeCodes };
    }
    const badge = BADGE_CATALOG.find((b) => b.code === badgeCode);
    const reward = badge ? badge.xpReward : 50;
    return {
      xp: prevUser.xp + reward,
      unlockedBadgeCodes: [...prevUser.unlockedBadgeCodes, badgeCode],
    };
  };

  const signUp: AppContextValue['signUp'] = async ({
    firstName,
    email,
    password,
    birthDate,
    city,
    relationshipGoal,
  }) => {
    if (firstName.trim().length < 2) {
      return { ok: false, error: 'Veuillez indiquer un prénom d’au moins 2 caractères.' };
    }
    if (!email.includes('@')) {
      return { ok: false, error: 'Veuillez saisir une adresse e-mail valide.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
    }
    if (!birthDate) {
      return {
        ok: false,
        error: 'Votre date de naissance complète est indispensable au calcul astrologique.',
      };
    }

    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error:
          'Supabase n’est pas connecté. Configurez l’URL et la clé publique de votre propre projet dans .env, puis redémarrez Vite.',
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          birth_date: birthDate,
          city: city.trim(),
          relationship_goal: relationshipGoal,
        },
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data.session || !data.user) {
      return {
        ok: true,
        message: 'Compte créé. Consultez votre boîte e-mail pour confirmer votre inscription.',
      };
    }

    const authenticatedUser = createAuthenticatedUser(data.user);
    setState((prev) => ({ ...prev, user: authenticatedUser }));
    navigate('dashboard');
    return { ok: true };
  };

  const signIn: AppContextValue['signIn'] = async (email, password) => {
    if (!email.includes('@') || password.length < 4) {
      return { ok: false, error: 'Veuillez renseigner un e-mail et un mot de passe valides.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error:
          'Supabase n’est pas connecté. Configurez l’URL et la clé publique de votre propre projet dans .env, puis redémarrez Vite.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    if (data.user) {
      setState((prev) => ({ ...prev, user: createAuthenticatedUser(data.user) }));
    }

    navigate('dashboard');
    return { ok: true };
  };

  const signInWithSocialProvider: AppContextValue['signInWithSocialProvider'] = async (provider) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message:
          'Supabase n’est pas connecté. Configurez d’abord votre projet Supabase dans .env.',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  };

  const loginDemo = () => {
    const seeded = buildInitialState(true);
    setState((prev) => ({
      ...seeded,
      contactSubmissions: prev.contactSubmissions,
    }));
    navigate('dashboard');
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    authUserIdRef.current = null;
    setRemoteMembers(null);
    setState((prev) => ({ ...prev, user: null }));
    navigate('accueil');
  };

  const updateProfile: AppContextValue['updateProfile'] = (updates) => {
    const current = stateRef.current.user;
    setState((prev) => {
      if (!prev.user) return prev;
      const nextBirth = updates.birthDate || prev.user.birthDate;
      const nextSign = getZodiacSign(nextBirth);
      const nextAge = calculateAge(nextBirth);
      return {
        ...prev,
        user: {
          ...prev.user,
          ...updates,
          birthDate: nextBirth,
          zodiacSign: nextSign,
          age: nextAge,
        },
      };
    });
    // Synchronisation distante (best effort) pour les comptes réels.
    if (current && authUserIdRef.current === current.id) {
      const nextBirth = updates.birthDate || current.birthDate;
      void updateRemoteProfile({
        ...current,
        ...updates,
        birthDate: nextBirth,
        zodiacSign: getZodiacSign(nextBirth),
        age: calculateAge(nextBirth),
      });
    }
  };

  const updatePrivacy: AppContextValue['updatePrivacy'] = (privacy) => {
    const current = stateRef.current.user;
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: { ...prev.user, privacy },
      };
    });
    if (current && authUserIdRef.current === current.id) {
      void updateRemoteProfile({ ...current, privacy });
    }
  };

  /** Pousse XP + badges vers Supabase après une sauvegarde locale. */
  const pushGamificationSoon = () => {
    if (!authUserIdRef.current) return;
    setTimeout(() => {
      const latest = stateRef.current.user;
      if (latest && latest.id === authUserIdRef.current) {
        void syncRemoteGamification({ ...latest });
      }
    }, 0);
  };

  const savePersonalityResult = (result: PersonalityResult) => {
    setState((prev) => {
      const updatedUser = prev.user
        ? { ...prev.user, ...awardBadge(prev.user, 'expert_en_soi') }
        : null;
      return {
        ...prev,
        user: updatedUser,
        personalityHistory: [result, ...prev.personalityHistory],
      };
    });
    const uid = authUserIdRef.current;
    if (uid) {
      void insertRemotePersonalityResult(uid, result);
      pushGamificationSoon();
    }
  };

  const saveQuoteResult = (result: QuoteReflectionResult) => {
    setState((prev) => {
      const updatedUser = prev.user
        ? { ...prev.user, ...awardBadge(prev.user, 'philosophe_citations') }
        : null;
      return {
        ...prev,
        user: updatedUser,
        quoteHistory: [result, ...prev.quoteHistory],
      };
    });
    const uid = authUserIdRef.current;
    if (uid) {
      void insertRemoteQuoteResult(uid, result);
      pushGamificationSoon();
    }
  };

  const saveAcademicResult = (result: AcademicResult) => {
    setState((prev) => {
      const updatedUser = prev.user
        ? { ...prev.user, ...awardBadge(prev.user, 'boussole_academique') }
        : null;
      return {
        ...prev,
        user: updatedUser,
        academicHistory: [result, ...prev.academicHistory],
      };
    });
    const uid = authUserIdRef.current;
    if (uid) {
      void insertRemoteAcademicResult(uid, result);
      pushGamificationSoon();
    }
  };

  const saveCognitiveResult = (result: CognitiveResult) => {
    setState((prev) => {
      const updatedUser = prev.user
        ? { ...prev.user, ...awardBadge(prev.user, 'esprit_vif') }
        : null;
      return {
        ...prev,
        user: updatedUser,
        cognitiveHistory: [result, ...prev.cognitiveHistory],
      };
    });
    const uid = authUserIdRef.current;
    if (uid) {
      void insertRemoteCognitiveResult(uid, result);
      pushGamificationSoon();
    }
  };

  const saveAstroCheck = (check: AstroCompatibilityCheck) => {
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, xp: prev.user.xp + 20 } : null,
      astroChecks: [check, ...prev.astroChecks],
    }));
    const uid = authUserIdRef.current;
    if (uid) {
      void insertRemoteAstroCheck(uid, check);
      pushGamificationSoon();
    }
  };

  const joinCommunity = (community: Community) => {
    setState((prev) => {
      const existsInList = prev.communities.some((c) => c.id === community.id);
      const nextCommunities = existsInList
        ? prev.communities.map((c) =>
            c.id === community.id ? { ...c, memberCount: c.memberCount + 1 } : c
          )
        : [{ ...community, memberCount: community.memberCount + 1 }, ...prev.communities];

      if (!prev.user) return { ...prev, communities: nextCommunities };
      if (prev.user.joinedCommunityIds.includes(community.id)) {
        return { ...prev, communities: nextCommunities };
      }

      return {
        ...prev,
        communities: nextCommunities,
        user: {
          ...prev.user,
          xp: prev.user.xp + 30,
          joinedCommunityIds: [...prev.user.joinedCommunityIds, community.id],
        },
      };
    });
    const uid = authUserIdRef.current;
    if (uid && isUuid(community.id)) {
      void joinRemoteCommunity(community.id, uid);
      pushGamificationSoon();
    }
  };

  const leaveCommunity = (communityId: string) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        communities: prev.communities.map((c) =>
          c.id === communityId ? { ...c, memberCount: Math.max(0, c.memberCount - 1) } : c
        ),
        user: {
          ...prev.user,
          joinedCommunityIds: prev.user.joinedCommunityIds.filter((id) => id !== communityId),
        },
      };
    });
    const uid = authUserIdRef.current;
    if (uid && isUuid(communityId)) {
      void leaveRemoteCommunity(communityId, uid);
    }
  };

  const createCommunityPost: AppContextValue['createCommunityPost'] = (
    communityId,
    content,
    topicTag,
    withImage
  ) => {
    if (!content.trim()) return;
    const tempId = `post-${Date.now()}`;
    const author = stateRef.current.user;
    setState((prev) => {
      const authorName = prev.user ? prev.user.firstName : 'Visiteur';
      const authorSign = prev.user ? prev.user.zodiacSign : 'Gémeaux';
      const newPost: CommunityPost = {
        id: tempId,
        communityId,
        authorId: prev.user?.id || 'guest',
        authorName,
        authorSign,
        content: content.trim(),
        topicTag,
        imageUrl: withImage || undefined,
        likesCount: 1,
        likedByMe: true,
        createdAt: 'À l’instant',
      };

      const updatedUser = prev.user
        ? { ...prev.user, ...awardBadge(prev.user, 'connecteur_astral') }
        : null;

      return {
        ...prev,
        user: updatedUser,
        posts: [newPost, ...prev.posts],
      };
    });

    // Publication réelle dans Supabase pour les communautés distantes,
    // puis remplacement du post optimiste par la ligne renvoyée.
    const uid = authUserIdRef.current;
    if (uid && author && isUuid(communityId)) {
      void createRemotePost(communityId, author, content.trim(), topicTag, withImage).then(
        (remotePost) => {
          if (remotePost) {
            setState((prev) => ({
              ...prev,
              posts: prev.posts.map((p) => (p.id === tempId ? remotePost : p)),
            }));
          }
          pushGamificationSoon();
        }
      );
    }
  };

  const toggleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likesCount: Math.max(0, p.likesCount + (liked ? 1 : -1)),
        };
      }),
    }));
  };

  const reportPost = (postId: string, reason: string) => {
    const post = stateRef.current.posts.find((p) => p.id === postId);
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => (p.id === postId ? { ...p, isReported: true } : p)),
    }));
    // Signalement réel : écrit dans moderation_reports pour les comptes connectés.
    const uid = authUserIdRef.current;
    if (uid && post) {
      void reportRemotePost(uid, post, reason);
    }
  };

  const reportMember = (memberId: string, reason: string) => {
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void reportRemoteMember(uid, memberId, reason);
    }
  };

  const sendFriendRequest: AppContextValue['sendFriendRequest'] = (memberId, intent) => {
    const tempId = `fr-${Date.now()}`;
    setState((prev) => {
      const existing = prev.friendships.find((f) => f.memberId === memberId);
      if (existing) return prev;
      const created: Friendship = {
        id: tempId,
        memberId,
        intent,
        // Phase 2 : demande RÉELLE en attente (l’acceptation automatique de
        // démonstration a été supprimée, comme demandé).
        status: 'pending_sent',
        updatedAt: 'À l’instant',
      };
      return {
        ...prev,
        user: prev.user ? { ...prev.user, xp: prev.user.xp + 25 } : null,
        friendships: [created, ...prev.friendships],
      };
    });
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void sendRemoteFriendRequest(uid, memberId, intent).then((remote) => {
        if (remote) {
          setState((prev) => ({
            ...prev,
            friendships: prev.friendships.map((f) => (f.id === tempId ? remote : f)),
          }));
        }
        pushGamificationSoon();
      });
    }
  };

  const acceptFriendRequest = (memberId: string) => {
    const friendship = stateRef.current.friendships.find((f) => f.memberId === memberId);
    setState((prev) => ({
      ...prev,
      friendships: prev.friendships.map((f) =>
        f.memberId === memberId ? { ...f, status: 'accepted', updatedAt: 'À l’instant' } : f
      ),
    }));
    if (friendship && isUuid(friendship.id)) {
      void respondRemoteFriendRequest(friendship.id, true);
    }
  };

  const declineFriendRequest = (memberId: string) => {
    const friendship = stateRef.current.friendships.find((f) => f.memberId === memberId);
    setState((prev) => ({
      ...prev,
      friendships: prev.friendships.filter((f) => f.memberId !== memberId),
    }));
    if (friendship && isUuid(friendship.id)) {
      void respondRemoteFriendRequest(friendship.id, false);
    }
  };

  const sendPrivateMessage: AppContextValue['sendPrivateMessage'] = (memberId, content) => {
    if (!content.trim()) {
      return { ok: false, error: 'Votre message ne peut pas être vide.' };
    }
    const target =
      SEED_MEMBERS.find((m) => m.id === memberId) ||
      remoteMembers?.find((m) => m.id === memberId);
    const friendship = state.friendships.find((f) => f.memberId === memberId);
    const isBlocked = state.user?.blockedUserIds.includes(memberId);

    if (isBlocked) {
      return { ok: false, error: 'Vous avez bloqué ce membre.' };
    }
    if (
      target?.allowMessagesFrom === 'friends_only' &&
      friendship?.status !== 'accepted'
    ) {
      return {
        ok: false,
        error: 'Ce membre accepte uniquement les messages de ses amis connectés. Envoyez d’abord une demande d’ami.',
      };
    }

    const tempId = `msg-${Date.now()}`;
    const msg: PrivateMessage = {
      id: tempId,
      memberId,
      sender: 'me',
      content: content.trim(),
      createdAt: 'À l’instant',
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));

    // Envoi réel pour les membres distants ; en cas de refus RLS, le message
    // optimiste est retiré et une notification prévient l’utilisateur.
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void sendRemoteMessage(uid, memberId, content.trim()).then((remote) => {
        if (remote) {
          setState((prev) => ({
            ...prev,
            messages: prev.messages.map((m) => (m.id === tempId ? remote : m)),
          }));
        } else {
          setState((prev) => ({
            ...prev,
            messages: prev.messages.filter((m) => m.id !== tempId),
            notifications: [
              {
                id: `notif-msg-fail-${Date.now()}`,
                title: 'Message non délivré',
                body: 'Le message n’a pas pu être transmis (règles de confidentialité du destinataire).',
                targetPage: 'rencontres' as AppRoute,
                isRead: false,
                createdAt: 'À l’instant',
              },
              ...prev.notifications,
            ],
          }));
        }
      });
    }

    return { ok: true };
  };

  const blockMember = (memberId: string) => {
    setState((prev) => {
      if (!prev.user) return prev;
      if (prev.user.blockedUserIds.includes(memberId)) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          blockedUserIds: [...prev.user.blockedUserIds, memberId],
        },
      };
    });
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void blockRemoteMember(uid, memberId);
    }
  };

  const unblockMember = (memberId: string) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          blockedUserIds: prev.user.blockedUserIds.filter((id) => id !== memberId),
        },
      };
    });
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void unblockRemoteMember(uid, memberId);
    }
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    const uid = authUserIdRef.current;
    if (uid) {
      void markRemoteNotificationsRead(uid);
    }
  };

  const submitContactForm: AppContextValue['submitContactForm'] = async (data) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('contact_messages').insert({
        full_name: data.fullName,
        email: data.email,
        subject: data.subject,
        message: data.message,
      });
    }
    setState((prev) => ({
      ...prev,
      contactSubmissions: [
        {
          ...data,
          id: `contact-${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.contactSubmissions,
      ],
    }));
  };

  const latestTraits =
    state.personalityHistory.length > 0 ? state.personalityHistory[0].traits : DEFAULT_TRAITS;

  // Comptes réels connectés : vrais profils Supabase, complétés par les
  // membres de démonstration (la communauté de départ reste toujours
  // visible, sinon un compte réel seul n'aurait personne à qui écrire).
  // Sinon (démo/invité) : membres de démonstration, comme avant.
  const visibleMembers = (
    remoteMembers
      ? [
          ...remoteMembers,
          ...SEED_MEMBERS.filter((s) => !remoteMembers.some((r) => r.id === s.id)),
        ]
      : SEED_MEMBERS
  ).filter((m) => !state.user?.blockedUserIds.includes(m.id));

  return (
    <AppContext.Provider
      value={{
        ...state,
        route,
        navigate,
        members: visibleMembers,
        latestTraits,
        signUp,
        signIn,
        signInWithSocialProvider,
        loginDemo,
        signOut,
        updateProfile,
        updatePrivacy,
        savePersonalityResult,
        saveQuoteResult,
        saveAcademicResult,
        saveCognitiveResult,
        saveAstroCheck,
        joinCommunity,
        leaveCommunity,
        createCommunityPost,
        toggleLikePost,
        reportPost,
        sendFriendRequest,
        acceptFriendRequest,
        declineFriendRequest,
        reportMember,
        sendPrivateMessage,
        blockMember,
        unblockMember,
        markNotificationsRead,
        submitContactForm,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
