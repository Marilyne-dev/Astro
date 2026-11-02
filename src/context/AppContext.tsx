import React, { createContext, useContext, useEffect, useState } from 'react';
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
  updateProfile: (updates: Partial<Pick<UserProfile, 'firstName' | 'birthDate' | 'city' | 'bio' | 'relationshipGoal' | 'interests'>>) => void;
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

  useEffect(() => {
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) return;
      setState((prev) => ({ ...prev, user: createAuthenticatedUser(session.user) }));
      setRoute('dashboard');
    });

    return () => subscription.unsubscribe();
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
    setState((prev) => ({ ...prev, user: null }));
    navigate('accueil');
  };

  const updateProfile: AppContextValue['updateProfile'] = (updates) => {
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
  };

  const updatePrivacy: AppContextValue['updatePrivacy'] = (privacy) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: { ...prev.user, privacy },
      };
    });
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
  };

  const saveAstroCheck = (check: AstroCompatibilityCheck) => {
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, xp: prev.user.xp + 20 } : null,
      astroChecks: [check, ...prev.astroChecks],
    }));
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
  };

  const leaveCommunity = (communityId: string) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          joinedCommunityIds: prev.user.joinedCommunityIds.filter((id) => id !== communityId),
        },
      };
    });
  };

  const createCommunityPost: AppContextValue['createCommunityPost'] = (
    communityId,
    content,
    topicTag,
    withImage
  ) => {
    if (!content.trim()) return;
    setState((prev) => {
      const authorName = prev.user ? prev.user.firstName : 'Visiteur';
      const authorSign = prev.user ? prev.user.zodiacSign : 'Gémeaux';
      const newPost: CommunityPost = {
        id: `post-${Date.now()}`,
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

  const reportPost = (postId: string, _reason: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => (p.id === postId ? { ...p, isReported: true } : p)),
    }));
  };

  const sendFriendRequest: AppContextValue['sendFriendRequest'] = (memberId, intent) => {
    setState((prev) => {
      const existing = prev.friendships.find((f) => f.memberId === memberId);
      if (existing) return prev;
      const created: Friendship = {
        id: `fr-${Date.now()}`,
        memberId,
        intent,
        status: 'accepted', // Acceptation fluide pour démonstration immédiate de la messagerie privée
        updatedAt: 'À l’instant',
      };
      return {
        ...prev,
        user: prev.user ? { ...prev.user, xp: prev.user.xp + 25 } : null,
        friendships: [created, ...prev.friendships],
      };
    });
  };

  const acceptFriendRequest = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      friendships: prev.friendships.map((f) =>
        f.memberId === memberId ? { ...f, status: 'accepted', updatedAt: 'À l’instant' } : f
      ),
    }));
  };

  const sendPrivateMessage: AppContextValue['sendPrivateMessage'] = (memberId, content) => {
    if (!content.trim()) {
      return { ok: false, error: 'Votre message ne peut pas être vide.' };
    }
    const target = SEED_MEMBERS.find((m) => m.id === memberId);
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

    const msg: PrivateMessage = {
      id: `msg-${Date.now()}`,
      memberId,
      sender: 'me',
      content: content.trim(),
      createdAt: 'À l’instant',
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));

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
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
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

  const visibleMembers = SEED_MEMBERS.filter(
    (m) => !state.user?.blockedUserIds.includes(m.id)
  );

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
