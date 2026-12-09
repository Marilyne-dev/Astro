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
  PostComment,
  PrivacySettings,
  PrivateMessage,
  QuestionnaireDraft,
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
  SIGN_COMMUNITY_PLURALS,
  validateBirthDate,
} from '../utils/engines';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  applyPostLikesData,
  blockRemoteMember,
  createRemotePost,
  createRemotePostComment,
  deleteRemoteAccount,
  ensureRemoteProfile,
  fetchRemoteBadgeCodes,
  fetchRemoteBlockedIds,
  fetchRemoteCommentCounts,
  fetchRemoteCommunities,
  fetchRemoteFriendships,
  fetchRemoteHistories,
  fetchRemoteMembers,
  fetchRemoteMembershipIds,
  fetchRemoteMessages,
  fetchRemoteNotifications,
  fetchRemoteOwnPosts,
  fetchRemotePostComments,
  fetchRemotePostLikes,
  fetchRemotePosts,
  fetchRemotePrivacyExtras,
  fetchRemoteQuestionnaireDraft,
  insertRemoteAcademicResult,
  insertRemoteAstroCheck,
  insertRemoteCognitiveResult,
  insertRemotePersonalityResult,
  insertRemoteQuoteResult,
  isUuid,
  joinRemoteCommunity,
  leaveRemoteCommunity,
  markRemoteConversationRead,
  markRemoteNotificationsRead,
  markRemoteProfileActivated,
  reportRemoteMember,
  reportRemotePost,
  respondRemoteFriendRequest,
  saveRemoteBlockedSeedIds,
  saveRemoteLikedPostIds,
  saveRemoteQuestionnaireDraft,
  sendRemoteFriendRequest,
  sendRemoteMessage,
  setRemotePostLike,
  syncRemoteGamification,
  unblockRemoteMember,
  updateRemoteProfile,
} from '../lib/supabaseData';
import { isEmailNotConfirmedError, translateAuthError } from '../lib/authErrors';

/* ── Persistance ISOLÉE par identité (correctifs B1/B8, 2026-12-04) ──────
   L’ancien cache unique « mon_profil_interieur_state_v1 » mélangeait le
   mode démo, le mode visiteur et les comptes réels : les données d’un mode
   (ou d’un autre compte) réapparaissaient dans le tableau de bord suivant.
   Chaque identité a désormais SA clé de stockage, et un changement de
   compte repart toujours des données de CE compte (cache propre, puis
   vérité serveur Supabase). */
const STORAGE_PREFIX = 'astrolia_state_v2';
const LAST_IDENTITY_KEY = 'astrolia_last_identity_v2';
const LEGACY_STORAGE_KEY = 'mon_profil_interieur_state_v1';

/** Identité de session : 'guest' (visiteur), 'demo' (Camille) ou un UUID de compte réel. */
type Identity = string;

function storageKeyFor(identity: Identity): string {
  return `${STORAGE_PREFIX}:${identity}`;
}

function loadCachedState(identity: Identity): PersistedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKeyFor(identity));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    // Caches créés avant l’ajout du brouillon : champ absent → null.
    if (parsed.questionnaireDraft === undefined) parsed.questionnaireDraft = null;
    return parsed;
  } catch {
    return null;
  }
}

/** Retire de l’URL les jetons de session après confirmation/récupération (B8). */
function cleanAuthParamsFromUrl() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    let changed = false;
    if (url.hash && /access_token|refresh_token|token_type|expires_in/.test(url.hash)) {
      url.hash = '';
      changed = true;
    }
    for (const key of ['code', 'token', 'type', 'error', 'error_description']) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      window.history.replaceState({}, '', url.toString());
    }
  } catch {
    // URL illisible : rien à nettoyer.
  }
}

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
  /** Brouillon du questionnaire en cours (reprise après interruption). */
  questionnaireDraft: QuestionnaireDraft | null;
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
  const birthDateProvided =
    typeof metadataBirthDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(metadataBirthDate);
  const birthDate = birthDateProvided ? (metadataBirthDate as string) : '2000-01-01';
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
    // Faux si la date vient de la valeur par défaut (inscription Google) :
    // le signe affiché est alors provisoire et l’app invite à la compléter.
    birthDateProvided,
    age: calculateAge(birthDate),
    zodiacSign: getZodiacSign(birthDate),
    city: typeof metadata.city === 'string' ? metadata.city : '',
    bio: '',
    relationshipGoal,
    interests: [],
    // XP de bienvenue : 50, comme la valeur par défaut de la base et la
    // récompense du badge « profil_initie » (50). Avant, ce repli affichait
    // 60 pendant que le serveur enregistrait 50 — l'écart systématique
    // « 60 à la confirmation, 50 au tableau de bord » du rapport v5 (n°1).
    xp: 50,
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
    birthDateProvided: true,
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
            title: `Invitation · Communauté des ${SIGN_COMMUNITY_PLURALS[demoUser.zodiacSign]}`,
            body: `Votre date de naissance correspond au signe ${demoUser.zodiacSign}. Échangez avec les membres natifs de votre constellation !`,
            targetPage: 'communautes',
            isRead: false,
            createdAt: 'À l’instant',
          },
        ]
      : [],
    contactSubmissions: [],
    questionnaireDraft: null,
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
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string; needsConfirmation?: boolean }>;
  signInWithSocialProvider: (provider: 'google' | 'facebook') => Promise<{ ok: boolean; message?: string }>;
  /** Vrai uniquement pour un compte réel connecté (ni visiteur, ni démo). */
  isAuthenticated: boolean;
  /** Parcours « Mot de passe oublié » (B4) : envoi de l’e-mail de réinitialisation. */
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string; message?: string }>;
  /** Renvoi de l’e-mail de confirmation d’inscription (B4). */
  resendConfirmation: (email: string) => Promise<{ ok: boolean; error?: string; message?: string }>;
  /** Vrai après un clic sur le lien de réinitialisation reçu par e-mail. */
  passwordRecovery: boolean;
  /** Définit un nouveau mot de passe pendant le parcours de récupération. */
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  clearPasswordRecovery: () => void;
  loginDemo: () => void;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'firstName' | 'birthDate' | 'birthTime' | 'birthPlaceName' | 'birthLatitude' | 'birthLongitude' | 'birthUtcOffsetMinutes' | 'city' | 'bio' | 'relationshipGoal' | 'interests'>>) => void;
  updatePrivacy: (privacy: PrivacySettings) => void;
  savePersonalityResult: (result: PersonalityResult) => void;
  /** Enregistre la progression du questionnaire (reprise possible après interruption). */
  saveQuestionnaireDraft: (draft: QuestionnaireDraft) => void;
  /** Efface le brouillon du questionnaire (terminé ou recommencé à zéro). */
  clearQuestionnaireDraft: () => void;
  saveQuoteResult: (result: QuoteReflectionResult) => void;
  saveAcademicResult: (result: AcademicResult) => void;
  saveCognitiveResult: (result: CognitiveResult) => void;
  saveAstroCheck: (check: AstroCompatibilityCheck) => void;
  joinCommunity: (community: Community) => void;
  leaveCommunity: (communityId: string) => void;
  createCommunityPost: (communityId: string, content: string, topicTag: string, withImage?: string) => void;
  toggleLikePost: (postId: string) => void;
  /** Commentaires chargés, par publication (rapport v5, M6). */
  postComments: Record<string, PostComment[]>;
  /** Vrai tant que la table des commentaires n’est pas activée côté serveur. */
  commentsUnavailable: boolean;
  /** Charge (ou recharge) les commentaires d’une publication. */
  loadPostComments: (postId: string) => Promise<void>;
  /** Publie un commentaire sous une publication. */
  addPostComment: (postId: string, content: string) => Promise<{ ok: boolean; error?: string }>;
  /** Dernière lecture de chaque conversation (ISO), par membre — suivi des non-lus (M8). */
  conversationReadAt: Record<string, string>;
  /** Marque la conversation avec un membre comme lue. */
  markConversationRead: (memberId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  sendFriendRequest: (memberId: string, intent: 'friendship' | 'romance') => void;
  acceptFriendRequest: (memberId: string) => void;
  declineFriendRequest: (memberId: string) => void;
  /** Recharge amitiés, messages, membres et notifications depuis le serveur (ouverture de la page Rencontres). */
  refreshSocialData: () => Promise<void>;
  /** Toutes les publications du compte connecté, toutes communautés confondues (section « Mes publications » du profil). */
  fetchOwnPosts: () => Promise<CommunityPost[]>;
  reportMember: (memberId: string, reason: string) => void;
  sendPrivateMessage: (memberId: string, content: string) => { ok: boolean; error?: string };
  blockMember: (memberId: string) => void;
  unblockMember: (memberId: string) => void;
  markNotificationsRead: () => void;
  submitContactForm: (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => Promise<void>;
  /** Gestion du compte (rapport v5, M15) : nouveau mot de passe, sans passer par « mot de passe oublié ». */
  changeAccountPassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  /** Gestion du compte (M15) : demande de changement d’e-mail (confirmation envoyée à la nouvelle adresse). */
  changeAccountEmail: (newEmail: string) => Promise<{ ok: boolean; error?: string; message?: string }>;
  /** Gestion du compte (M15) : export complet des données du compte (objet JSON téléchargeable). */
  exportMyData: () => Promise<Record<string, unknown> | null>;
  /** Gestion du compte (M15) : suppression définitive du compte (confirmation forte côté page Profil). */
  deleteMyAccount: () => Promise<{ ok: boolean; error?: string }>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const autostart = params?.get('autostart') === '1';

  /* Démarrage : on repart du cache de la DERNIÈRE identité connue (chaque
     identité a son propre cache, voir plus haut). L’ancien cache partagé
     est supprimé pour couper définitivement la fuite démo ↔ réel (B8). */
  const bootRef = useRef<{ identity: Identity; state: PersistedState } | null>(null);
  if (bootRef.current === null) {
    let identity: Identity = 'guest';
    let initial: PersistedState | null = null;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Nettoyage best effort.
      }
      if (autostart) {
        identity = 'demo';
      } else {
        try {
          const last = window.localStorage.getItem(LAST_IDENTITY_KEY);
          if (last) identity = last;
        } catch {
          // Lecture best effort.
        }
        initial = loadCachedState(identity);
      }
    }
    bootRef.current = {
      identity,
      state: initial ?? buildInitialState(identity === 'demo'),
    };
  }

  const [state, setState] = useState<PersistedState>(bootRef.current.state);
  const identityRef = useRef<Identity>(bootRef.current.identity);

  const [route, setRoute] = useState<AppRoute>(() => {
    if (autostart) return 'dashboard';
    return 'accueil';
  });

  /* ── Phase 2 : données réelles Supabase ────────────────────────────────
     authUserIdRef : id du compte Supabase connecté (null en mode démo).
     remoteReadyRef : id du compte dont le profil SERVEUR a été lu pendant
     cette session. Tant qu’il n’est pas posé, aucune écriture de
     gamification (XP/badges) n’est envoyée : c’est ce garde-fou qui empêche
     l’écrasement de l’XP réel par la valeur provisoire d’affichage (le
     rapport avait mesuré une chute de 465 à 60 XP — bloqueur B1).
     remoteMembers : vrais profils publics lus dans Supabase (null = repli
     sur les membres de démonstration quand aucun compte n’est connecté). */
  const authUserIdRef = useRef<string | null>(null);
  const remoteReadyRef = useRef<string | null>(null);
  // Publications soutenues par le compte connecté, relues du serveur à la
  // connexion (persistées dans son profil — voir supabaseData).
  const likedPostIdsRef = useRef<Set<string>>(new Set());
  // Table post_likes disponible côté serveur (pack v5_suite.sql exécuté) :
  // les soutiens passent alors par la table dédiée et le compteur devient
  // global. Sinon, repli sur la liste persistée dans le profil.
  const postLikesAvailableRef = useRef<boolean>(false);
  // Commentaires des publications (M6) : état séparé, non persisté dans
  // le cache local (toujours relus du serveur à l’ouverture d’un fil).
  const [postComments, setPostComments] = useState<Record<string, PostComment[]>>({});
  const [commentsUnavailable, setCommentsUnavailable] = useState(false);
  // Suivi de lecture des conversations (M8) : la base n’a pas de colonne
  // « lu » sur les messages — on conserve donc, PAR IDENTITÉ et sur cet
  // appareil, l’horodatage de dernière lecture de chaque conversation.
  const CONVERSATION_READ_KEY = 'astrolia_conversation_read_v1';
  const [conversationReadMap, setConversationReadMap] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      return JSON.parse(window.localStorage.getItem(CONVERSATION_READ_KEY) || '{}') as Record<
        string,
        string
      >;
    } catch {
      return {};
    }
  });
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;
  const [remoteMembers, setRemoteMembers] = useState<CommunityMemberProfile[] | null>(null);
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  /** Bascule l’état courant vers une autre identité (cache propre à chacune). */
  const switchIdentity = (next: Identity) => {
    if (identityRef.current === next) return;
    identityRef.current = next;
    remoteReadyRef.current = null;
    likedPostIdsRef.current = new Set();
    postLikesAvailableRef.current = false;
    setPostComments({});
    setCommentsUnavailable(false);
    const cached = loadCachedState(next);
    setState(cached ?? buildInitialState(next === 'demo'));
  };

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    const loadRemoteData = async (authUser: SupabaseAuthUser) => {
      const fallback = createAuthenticatedUser(authUser);
      const metadataProvided = Boolean(fallback.birthDateProvided);
      // Le profil SERVEUR est la source de vérité (B1). S’il est illisible,
      // on conserve le cache PROPRE à ce compte — jamais celui d’un autre.
      const remoteProfile = await ensureRemoteProfile(authUser, fallback);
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
        badgeCodes,
        remoteDraft,
        privacyExtras,
      ] = await Promise.all([
        fetchRemoteHistories(authUser.id),
        fetchRemoteNotifications(authUser.id),
        fetchRemoteMembershipIds(authUser.id),
        fetchRemoteBlockedIds(authUser.id),
        fetchRemoteFriendships(authUser.id),
        fetchRemoteMessages(authUser.id),
        fetchRemoteMembers(authUser.id),
        fetchRemoteCommunities(),
        fetchRemoteBadgeCodes(authUser.id),
        fetchRemoteQuestionnaireDraft(authUser.id),
        fetchRemotePrivacyExtras(authUser.id),
      ]);
      if (cancelled) return;

      // Soutiens persistés de CE compte (relus du serveur) : ils pilotent
      // l'affichage « soutenu par moi » et le +1 de compteur des posts.
      likedPostIdsRef.current = new Set(privacyExtras.likedPostIds);

      const useRemoteCommunities = Boolean(remoteCommunities && remoteCommunities.length > 0);
      let remotePosts = useRemoteCommunities
        ? await fetchRemotePosts(
            (remoteCommunities || []).map((c) => c.id),
            privacyExtras.likedPostIds
          )
        : null;
      if (cancelled) return;

      // Soutiens « réels » et compteurs de commentaires (rapport v5, M6 +
      // m3) : si les tables post_likes / post_comments existent (pack
      // v5_suite.sql), les compteurs deviennent GLOBAUX — identiques pour
      // tous les comptes — et les soutiens hérités (liste du profil) sont
      // migrés une fois dans post_likes. Sinon, comportement P0 conservé.
      if (remotePosts && remotePosts.length > 0) {
        const postIds = remotePosts.map((p) => p.id).filter(isUuid);
        if (postIds.length > 0) {
          const likesData = await fetchRemotePostLikes(postIds, authUser.id);
          if (cancelled) return;
          if (likesData && likesData !== 'unavailable') {
            postLikesAvailableRef.current = true;
            remotePosts = applyPostLikesData(
              remotePosts,
              likesData,
              new Set(privacyExtras.likedPostIds)
            );
            const toMigrate = privacyExtras.likedPostIds.filter(
              (id) => isUuid(id) && postIds.includes(id) && !likesData.myLikes.has(id)
            );
            if (toMigrate.length > 0) {
              void (async () => {
                for (const id of toMigrate) {
                  await setRemotePostLike(authUser.id, id, true);
                }
                await saveRemoteLikedPostIds(authUser.id, []);
                likedPostIdsRef.current = new Set();
              })();
            }
          }
          const commentCounts = await fetchRemoteCommentCounts(postIds);
          if (cancelled) return;
          if (commentCounts && commentCounts !== 'unavailable') {
            remotePosts = remotePosts.map((p) => ({
              ...p,
              commentsCount: commentCounts.get(p.id) || 0,
            }));
          } else if (commentCounts === 'unavailable') {
            setCommentsUnavailable(true);
          }
        }
      }

      // Le compte a prouvé son e-mail en se connectant : on le marque
      // « activé » pour qu’il devienne visible des autres membres (B8).
      void markRemoteProfileActivated(authUser.id);
      // À partir d’ici seulement, les écritures de gamification sont sûres.
      if (remoteProfile) {
        remoteReadyRef.current = authUser.id;
      }

      setRemoteMembers(members);
      setState((prev) => {
        const ownCacheUser = prev.user && prev.user.id === authUser.id ? prev.user : null;
        const baseUser = remoteProfile ?? ownCacheUser ?? fallback;
        const birthDateProvided =
          metadataProvided ||
          baseUser.birthDate !== '2000-01-01' ||
          Boolean(ownCacheUser?.birthDateProvided);
        return {
          ...prev,
          user: {
            ...baseUser,
            // Heure/lieu de naissance : le SERVEUR d'abord (ils y sont
            // conservés dans le profil depuis le correctif du rapport v5,
            // n°4) ; le cache propre à ce compte ne sert que de repli si
            // le serveur n'a encore rien.
            birthTime: baseUser.birthTime ?? ownCacheUser?.birthTime,
            birthPlaceName: baseUser.birthPlaceName ?? ownCacheUser?.birthPlaceName,
            birthLatitude: baseUser.birthLatitude ?? ownCacheUser?.birthLatitude,
            birthLongitude: baseUser.birthLongitude ?? ownCacheUser?.birthLongitude,
            birthUtcOffsetMinutes:
              baseUser.birthUtcOffsetMinutes ?? ownCacheUser?.birthUtcOffsetMinutes,
            birthDateProvided,
            // Le signe est toujours recalculé depuis la date de naissance.
            zodiacSign: getZodiacSign(baseUser.birthDate),
            age: calculateAge(baseUser.birthDate),
            unlockedBadgeCodes: Array.from(
              new Set([
                ...baseUser.unlockedBadgeCodes,
                ...(badgeCodes ?? ownCacheUser?.unlockedBadgeCodes ?? []),
              ])
            ),
            joinedCommunityIds: membershipIds ?? baseUser.joinedCommunityIds,
            // Blocages : union des blocages serveur (comptes réels), des
            // blocages de membres de démonstration persistés dans le
            // profil, et des blocages locaux de démonstration pas encore
            // remontés — avant, le chargement REMPLAÇAIT la liste par la
            // seule liste serveur et les blocages de démonstration
            // disparaissaient à chaque reconnexion (rapport v5, n°1).
            blockedUserIds: Array.from(
              new Set([
                ...(blockedIds ?? baseUser.blockedUserIds),
                ...privacyExtras.blockedSeedIds,
                ...(ownCacheUser?.blockedUserIds ?? []).filter((id) => !isUuid(id)),
              ])
            ),
          },
          personalityHistory: histories?.personalityHistory ?? prev.personalityHistory,
          quoteHistory: histories?.quoteHistory ?? prev.quoteHistory,
          academicHistory: histories?.academicHistory ?? prev.academicHistory,
          cognitiveHistory: histories?.cognitiveHistory ?? prev.cognitiveHistory,
          astroChecks: histories?.astroChecks ?? prev.astroChecks,
          notifications: remoteNotifications ?? prev.notifications,
          communities: useRemoteCommunities ? remoteCommunities! : prev.communities,
          // Le serveur fait foi pour les publications, MAIS une publication
          // du compte courant pas encore confirmée côté serveur (envoi en
          // cours ou échec d’insertion) ne doit JAMAIS disparaître en
          // silence : on la conserve devant, en attendant sa confirmation.
          posts: remotePosts
            ? [
                ...prev.posts.filter(
                  (p) =>
                    p.authorId === authUser.id &&
                    !remotePosts.some(
                      (rp) =>
                        rp.id === p.id ||
                        (rp.communityId === p.communityId && rp.content === p.content)
                    )
                ),
                ...remotePosts.map((rp) => {
                  const local = prev.posts.find((p) => p.id === rp.id);
                  return local?.isReported ? { ...rp, isReported: true } : rp;
                }),
              ]
            : prev.posts,
          // Amitiés et messages : FUSION, pas remplacement (rapport v5,
          // n°1) — le remplacement pur effaçait à la reconnexion les
          // échanges avec les membres de démonstration (locaux par nature)
          // et les éléments pas encore confirmés par le serveur. Même
          // règle que refreshSocialData.
          friendships: remoteFriendships
            ? [
                ...prev.friendships.filter(
                  (f) =>
                    !isUuid(f.id) &&
                    !remoteFriendships.some((rf) => rf.memberId === f.memberId)
                ),
                ...remoteFriendships,
              ]
            : prev.friendships,
          messages: remoteMessages
            ? [
                ...remoteMessages,
                ...prev.messages.filter(
                  (m) =>
                    !isUuid(m.id) &&
                    !remoteMessages.some(
                      (rm) => rm.memberId === m.memberId && rm.content === m.content
                    )
                ),
              ]
            : prev.messages,
          // Brouillon du questionnaire : on garde la version la plus
          // récente entre le serveur et le cache propre à ce compte —
          // la reprise doit fonctionner même après un changement
          // d’appareil, sans jamais importer le brouillon d’un autre mode.
          questionnaireDraft: (() => {
            const local = prev.questionnaireDraft;
            if (!remoteDraft) return local;
            if (!local) return remoteDraft;
            return new Date(remoteDraft.updatedAt).getTime() >=
              new Date(local.updatedAt).getTime()
              ? remoteDraft
              : local;
          })(),
        };
      });

      // Resynchronisation des publications locales non confirmées : un
      // post créé sur cet appareil mais jamais arrivé sur le serveur
      // (échec d’insertion passé) est renvoyé maintenant, adhésion
      // d’abord, puis remplacé par sa version serveur. C’est ce qui rend
      // vraie la promesse « il réessaiera à la prochaine connexion ».
      if (remoteProfile && remotePosts) {
        const pendingLocalPosts = stateRef.current.posts.filter(
          (p) =>
            p.authorId === authUser.id &&
            !isUuid(p.id) &&
            isUuid(p.communityId) &&
            !remotePosts.some(
              (rp) =>
                rp.id === p.id ||
                (rp.communityId === p.communityId && rp.content === p.content)
            )
        );
        for (const pending of pendingLocalPosts) {
          if (cancelled) return;
          await joinRemoteCommunity(pending.communityId, authUser.id);
          const saved = await createRemotePost(
            pending.communityId,
            remoteProfile,
            pending.content,
            pending.topicTag,
            pending.imageUrl
          );
          if (saved) {
            setState((prev) => ({
              ...prev,
              posts: prev.posts.map((p) => (p.id === pending.id ? saved : p)),
            }));
          }
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // La session est déjà extraite par supabase-js : on peut retirer les
      // jetons visibles dans l’URL (confirmation d’e-mail, récupération).
      cleanAuthParamsFromUrl();

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
        setRoute('auth');
      }

      if (!session?.user) {
        authUserIdRef.current = null;
        setAuthUid(null);
        setRemoteMembers(null);
        // Une exploration visiteur/démo en cours n’est pas interrompue ;
        // seule la fin d’une session RÉELLE ramène à l’état visiteur propre.
        if (identityRef.current !== 'guest' && identityRef.current !== 'demo') {
          switchIdentity('guest');
          setRoute('accueil');
        }
        return;
      }

      const uid = session.user.id;
      authUserIdRef.current = uid;
      setAuthUid(uid);
      if (identityRef.current !== uid) {
        // Nouveau compte sur cet appareil : on repart de SON cache (ou d’un
        // état vierge), jamais des données du mode ou du compte précédent.
        switchIdentity(uid);
        setState((prev) =>
          prev.user?.id === uid
            ? prev
            : { ...prev, user: createAuthenticatedUser(session.user) }
        );
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        // Uniquement à l’arrivée d’une session — surtout pas lors d’un
        // simple rafraîchissement de jeton, qui ramènerait l’utilisatrice
        // au tableau de bord en pleine navigation.
        setRoute('dashboard');
      }
      if (
        event === 'SIGNED_IN' ||
        event === 'INITIAL_SESSION' ||
        event === 'PASSWORD_RECOVERY' ||
        event === 'USER_UPDATED'
      ) {
        void loadRemoteData(session.user);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeyFor(identityRef.current), JSON.stringify(state));
      window.localStorage.setItem(LAST_IDENTITY_KEY, identityRef.current);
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
    // Bornes réalistes (rapport v5, m1) : le 28/05/0003 était accepté.
    const birthDateError = validateBirthDate(birthDate);
    if (birthDateError) {
      return { ok: false, error: birthDateError };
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
      return { ok: false, error: translateAuthError(error.message) };
    }
    if (!data.session || !data.user) {
      return {
        ok: true,
        message:
          'Compte créé. Consultez votre boîte e-mail pour confirmer votre inscription, puis connectez-vous.',
      };
    }

    // La session est ouverte : l’événement d’authentification bascule
    // l’identité et charge les données serveur de ce nouveau compte.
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

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return {
        ok: false,
        error: translateAuthError(error.message),
        needsConfirmation: isEmailNotConfirmedError(error.message),
      };
    }

    // L’événement d’authentification bascule l’identité et charge les
    // données serveur ; on navigue dès maintenant vers le tableau de bord.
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
    if (error) return { ok: false, message: translateAuthError(error.message) };
    return { ok: true };
  };

  const resetPassword: AppContextValue['resetPassword'] = async (email) => {
    if (!email.includes('@')) {
      return { ok: false, error: 'Veuillez saisir une adresse e-mail valide.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase n’est pas connecté. Réessayez plus tard.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    return {
      ok: true,
      message:
        'E-mail envoyé. Ouvrez le lien reçu pour choisir un nouveau mot de passe (pensez à vérifier vos courriers indésirables).',
    };
  };

  const resendConfirmation: AppContextValue['resendConfirmation'] = async (email) => {
    if (!email.includes('@')) {
      return { ok: false, error: 'Veuillez saisir une adresse e-mail valide.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase n’est pas connecté. Réessayez plus tard.' };
    }
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    return {
      ok: true,
      message: 'E-mail de confirmation renvoyé. Consultez votre boîte e-mail.',
    };
  };

  const updatePassword: AppContextValue['updatePassword'] = async (newPassword) => {
    if (newPassword.length < 6) {
      return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase n’est pas connecté. Réessayez plus tard.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    setPasswordRecovery(false);
    return { ok: true };
  };

  const clearPasswordRecovery = () => setPasswordRecovery(false);

  const loginDemo = () => {
    // Le mode démo a son identité et son cache propres : il ne touche
    // jamais aux données d’un compte réel (et inversement).
    identityRef.current = 'demo';
    remoteReadyRef.current = null;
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
    remoteReadyRef.current = null;
    setAuthUid(null);
    setRemoteMembers(null);
    // Retour à un état visiteur PROPRE : rien du compte qui vient de se
    // déconnecter ne reste affiché (les données restent dans son cache
    // personnel et dans Supabase, retrouvées à sa prochaine connexion).
    switchIdentity('guest');
    setState(buildInitialState(false));
    navigate('accueil');
  };

  const updateProfile: AppContextValue['updateProfile'] = (updates) => {
    const current = stateRef.current.user;
    // Garde-fou date de naissance (rapport v5, m1) : une date hors bornes
    // (année 0003, âge < 16 ans…) n’est jamais appliquée — ni à l’écran,
    // ni côté serveur. La page Profil affiche le message d’erreur.
    if (updates.birthDate && validateBirthDate(updates.birthDate) !== null) {
      updates = { ...updates, birthDate: undefined };
    }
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
          // Dès que la personne saisit elle-même sa date, elle devient la
          // référence (fin du signe « provisoire » des inscriptions Google).
          birthDateProvided: updates.birthDate ? true : prev.user.birthDateProvided,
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

  /**
   * Pousse XP + badges vers Supabase après une sauvegarde locale.
   * Garde-fou B1 : tant que le profil serveur du compte n’a pas été lu
   * pendant cette session, on n’écrit RIEN — sinon la valeur provisoire
   * d’affichage (60 XP) écraserait l’XP réel enregistré en base.
   */
  const pushGamificationSoon = () => {
    const uid = authUserIdRef.current;
    if (!uid || remoteReadyRef.current !== uid) return;
    setTimeout(() => {
      const latest = stateRef.current.user;
      if (latest && latest.id === uid && remoteReadyRef.current === uid) {
        void syncRemoteGamification({ ...latest }).then((mergedXp) => {
          // La synchronisation relit le serveur et ne retient que le
          // maximum : si l'état local était périmé (onglet ancien), on
          // réaligne l'affichage sur la valeur serveur retenue.
          if (mergedXp !== null) {
            setState((prev) =>
              prev.user && prev.user.id === uid && prev.user.xp !== mergedXp
                ? { ...prev, user: { ...prev.user, xp: mergedXp } }
                : prev
            );
          }
        });
      }
    }, 0);
  };

  /**
   * Porte d’authentification (B7) : publier, écrire en privé, signaler ou
   * demander en ami exige un compte réel identifié. En mode visiteur ou
   * démo, la découverte reste libre en LECTURE, mais ces actions sont
   * bloquées avec une explication — plus aucune action publique sous
   * l’identité de démonstration « Camille ».
   */
  const requireRealAccount = (actionLabel: string): boolean => {
    if (authUserIdRef.current) return true;
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-auth-required-${Date.now()}`,
          title: 'Compte gratuit nécessaire',
          body: `Créez un compte gratuit (ou connectez-vous) pour ${actionLabel}. En mode découverte, la consultation reste libre, mais les actions publiques sont réservées aux membres identifiés.`,
          targetPage: 'dashboard' as AppRoute,
          isRead: false,
          createdAt: 'À l’instant',
        },
        ...prev.notifications,
      ],
    }));
    return false;
  };

  /* ── Brouillon du questionnaire : reprise après interruption ──────────
     Chaque réponse est enregistrée localement (cache isolé par identité)
     et, pour un compte réel, synchronisée côté serveur avec un envoi
     groupé (au plus un toutes les ~2,5 s) pour ne pas saturer le réseau. */
  const draftPushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftPendingRef = useRef<QuestionnaireDraft | null | undefined>(undefined);

  const flushDraftPush = () => {
    draftPushTimerRef.current = null;
    const pending = draftPendingRef.current;
    draftPendingRef.current = undefined;
    const uid = authUserIdRef.current;
    if (uid && pending !== undefined) {
      void saveRemoteQuestionnaireDraft(uid, pending);
    }
  };

  const scheduleDraftPush = (draft: QuestionnaireDraft | null) => {
    draftPendingRef.current = draft;
    if (draftPushTimerRef.current) return;
    draftPushTimerRef.current = setTimeout(flushDraftPush, 2500);
  };

  const saveQuestionnaireDraft = (draft: QuestionnaireDraft) => {
    setState((prev) => ({ ...prev, questionnaireDraft: draft }));
    if (authUserIdRef.current) scheduleDraftPush(draft);
  };

  const clearQuestionnaireDraft = () => {
    setState((prev) => ({ ...prev, questionnaireDraft: null }));
    if (authUserIdRef.current) scheduleDraftPush(null);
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
      // Le compteur de membres ne bouge que lors d’une VRAIE nouvelle
      // adhésion : avant, chaque clic sur « Ouvrir le mur » (qui appelle
      // aussi joinCommunity) gonflait le compteur d’un membre fantôme.
      const alreadyMember = prev.user
        ? prev.user.joinedCommunityIds.includes(community.id)
        : false;
      const existsInList = prev.communities.some((c) => c.id === community.id);
      const nextCommunities = existsInList
        ? prev.communities.map((c) =>
            c.id === community.id && !alreadyMember
              ? { ...c, memberCount: c.memberCount + 1 }
              : c
          )
        : [{ ...community, memberCount: community.memberCount + (alreadyMember ? 0 : 1) }, ...prev.communities];

      if (!prev.user) return { ...prev, communities: nextCommunities };
      if (alreadyMember) {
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
    if (!requireRealAccount('publier dans les communautés')) return;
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
        // Une publication naît à 0 soutien, non soutenue par son auteur
        // (rapport v5, m18) : avant, le post optimiste affichait « 1
        // Soutien » puis la ligne serveur le ramenait à 0 — d'où des
        // compteurs différents d'un compte à l'autre. Le soutien est
        // désormais un geste explicite, persisté (voir toggleLikePost).
        likesCount: 0,
        likedByMe: false,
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
    // ORDRE OBLIGATOIRE : la politique de sécurité de la table
    // community_posts n’autorise l’insertion qu’aux MEMBRES inscrits de
    // la communauté. Avant, l’adhésion distante partait en tâche de fond
    // et la publication arrivait souvent AVANT elle : le serveur la
    // refusait, le post restait local… puis disparaissait au rechargement
    // suivant. On attend donc l’adhésion, PUIS on publie.
    const uid = authUserIdRef.current;
    if (uid && author && isUuid(communityId)) {
      void (async () => {
        const isMemberRemote =
          stateRef.current.user?.joinedCommunityIds.includes(communityId) ?? false;
        if (!isMemberRemote) {
          await joinRemoteCommunity(communityId, uid);
          setState((prev) => {
            if (!prev.user || prev.user.joinedCommunityIds.includes(communityId)) {
              return prev;
            }
            return {
              ...prev,
              user: {
                ...prev.user,
                joinedCommunityIds: [...prev.user.joinedCommunityIds, communityId],
              },
            };
          });
        }
        const remotePost = await createRemotePost(
          communityId,
          author,
          content.trim(),
          topicTag,
          withImage
        );
        if (remotePost) {
          setState((prev) => ({
            ...prev,
            posts: prev.posts.map((p) => (p.id === tempId ? remotePost : p)),
          }));
          pushGamificationSoon();
        } else {
          // Échec d’enregistrement serveur : le post reste visible dans
          // l’application (il n’est pas supprimé en silence) et une
          // notification explique honnêtement la situation.
          setState((prev) => ({
            ...prev,
            notifications: [
              {
                id: `notif-post-fail-${Date.now()}`,
                title: 'Publication gardée sur cet appareil',
                body: 'Votre message est visible dans la communauté sur cet appareil, mais son enregistrement sur le serveur a échoué. Il réessaiera de se synchroniser à votre prochaine connexion.',
                targetPage: 'communautes' as AppRoute,
                isRead: false,
                createdAt: 'À l’instant',
              },
              ...prev.notifications,
            ],
          }));
        }
      })();
    }
    // Badge « Connecteur Astral » (rapport v5, NOUVEAU) : la
    // synchronisation de gamification part dans TOUS les cas pour un
    // compte réel — avant, elle n’était déclenchée qu’après
    // l’enregistrement serveur réussi d’une publication dans une
    // communauté UUID : publier dans un cercle sans ligne serveur
    // (par exemple les signes manquants du point N7) débloquait le badge
    // à l’écran… puis le perdait à la reconnexion.
    if (uid) pushGamificationSoon();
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
    // Persistance du soutien. Deux régimes :
    // - table post_likes disponible (pack v5_suite.sql) : le soutien est
    //   écrit dans la table dédiée — le compteur devient GLOBAL, le même
    //   pour tous les comptes (c’est le correctif du « 1 chez Diane,
    //   0 chez Carole », rapport v5 m3/m18) ;
    // - sinon, repli P0 : la liste de MES soutiens est enregistrée dans
    //   mon profil serveur et relue à la connexion — le soutien survit
    //   à la déconnexion pour MOI, sans être visible des autres.
    // Seules les publications distantes (UUID) sont concernées ; les
    // publications de démonstration restent locales par nature.
    const uid = authUserIdRef.current;
    if (uid && isUuid(postId)) {
      const currentPost = stateRef.current.posts.find((p) => p.id === postId);
      const nowLiked = currentPost
        ? !currentPost.likedByMe
        : !likedPostIdsRef.current.has(postId);
      if (postLikesAvailableRef.current) {
        void setRemotePostLike(uid, postId, nowLiked).then((res) => {
          if (res === 'unavailable') {
            postLikesAvailableRef.current = false;
          }
        });
      } else {
        if (nowLiked) {
          likedPostIdsRef.current.add(postId);
        } else {
          likedPostIdsRef.current.delete(postId);
        }
        void saveRemoteLikedPostIds(uid, Array.from(likedPostIdsRef.current));
      }
    }
  };

  const reportPost = (postId: string, reason: string) => {
    if (!requireRealAccount('signaler une publication')) return;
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
    if (!requireRealAccount('signaler un membre')) return;
    const uid = authUserIdRef.current;
    if (uid && isUuid(memberId)) {
      void reportRemoteMember(uid, memberId, reason);
    }
  };

  const sendFriendRequest: AppContextValue['sendFriendRequest'] = (memberId, intent) => {
    if (!requireRealAccount('envoyer une demande d’ami')) return;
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
    if (!authUserIdRef.current) {
      return {
        ok: false,
        error:
          'Créez un compte gratuit (ou connectez-vous) pour envoyer des messages privés : le mode découverte est en lecture seule.',
      };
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
    } else if (uid) {
      // Membre de démonstration (identifiant non-UUID) : la table
      // user_blocks ne peut pas le référencer — le blocage est persisté
      // dans le profil serveur pour survivre à la reconnexion (v5, n°1).
      // (stateRef reflète encore l'état d'avant ce blocage : on ajoute
      // explicitement l'identifiant visé.)
      const seedIds = (stateRef.current.user?.blockedUserIds || []).filter(
        (id) => !isUuid(id)
      );
      void saveRemoteBlockedSeedIds(uid, [...seedIds, memberId]);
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
    } else if (uid) {
      // Déblocage d'un membre de démonstration : même persistance que le
      // blocage (stateRef reflète encore l'état d'avant ce déblocage : on
      // retire explicitement l'identifiant visé).
      const seedIds = (stateRef.current.user?.blockedUserIds || []).filter(
        (id) => !isUuid(id) && id !== memberId
      );
      void saveRemoteBlockedSeedIds(uid, seedIds);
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

  /* ── Commentaires des publications (rapport v5, M6) ────────────────── */

  const loadPostComments: AppContextValue['loadPostComments'] = async (postId) => {
    if (!isUuid(postId)) {
      // Publication de démonstration : aucun commentaire serveur possible.
      setPostComments((prev) => (prev[postId] ? prev : { ...prev, [postId]: [] }));
      return;
    }
    const remote = await fetchRemotePostComments(postId);
    if (remote === 'unavailable') {
      setCommentsUnavailable(true);
      setPostComments((prev) => (prev[postId] ? prev : { ...prev, [postId]: [] }));
      return;
    }
    if (remote) {
      setCommentsUnavailable(false);
      setPostComments((prev) => ({ ...prev, [postId]: remote }));
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, commentsCount: remote.length } : p
        ),
      }));
    }
  };

  const addPostComment: AppContextValue['addPostComment'] = async (postId, content) => {
    const text = content.trim();
    if (!text) return { ok: false, error: 'Votre commentaire ne peut pas être vide.' };
    if (!requireRealAccount('commenter une publication')) {
      return {
        ok: false,
        error: 'Créez un compte gratuit (ou connectez-vous) pour commenter.',
      };
    }
    const author = stateRef.current.user;
    if (!author) return { ok: false, error: 'Compte introuvable.' };
    if (!isUuid(postId)) {
      // Mode démonstration : commentaire local, visible sur cet appareil.
      const local: PostComment = {
        id: `comment-${Date.now()}`,
        postId,
        authorId: author.id,
        authorName: author.firstName,
        authorSign: author.zodiacSign,
        content: text,
        createdAt: 'À l’instant',
      };
      setPostComments((prev) => ({ ...prev, [postId]: [...(prev[postId] || []), local] }));
      return { ok: true };
    }
    const remote = await createRemotePostComment(postId, author, text);
    if (remote === 'unavailable') {
      setCommentsUnavailable(true);
      return {
        ok: false,
        error:
          'Les commentaires sont en cours d’activation sur le serveur : réessayez très bientôt.',
      };
    }
    if (!remote) {
      return {
        ok: false,
        error: 'Le commentaire n’a pas pu être enregistré. Vérifiez votre connexion, puis réessayez.',
      };
    }
    setPostComments((prev) => ({ ...prev, [postId]: [...(prev[postId] || []), remote] }));
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
      ),
    }));
    return { ok: true };
  };

  /* ── Lecture des conversations (rapport v5, M8) ────────────────────── */

  const markConversationRead = (memberId: string) => {
    const key = `${identityRef.current}:${memberId}`;
    const nowIso = new Date().toISOString();
    setConversationReadMap((prev) => {
      const next = { ...prev, [key]: nowIso };
      try {
        window.localStorage.setItem(CONVERSATION_READ_KEY, JSON.stringify(next));
      } catch {
        // Stockage indisponible : le suivi reste en mémoire pour la session.
      }
      return next;
    });
    const uid = authUserIdRef.current;
    if (uid) void markRemoteConversationRead(uid, memberId);
  };

  /** Vue de la carte de lecture limitée à l’identité courante. */
  const conversationReadAt: Record<string, string> = Object.fromEntries(
    Object.entries(conversationReadMap)
      .filter(([key]) => key.startsWith(`${identityRef.current}:`))
      .map(([key, value]) => [key.slice(identityRef.current.length + 1), value])
  );

  /* ── Gestion du compte (rapport v5, M15) ───────────────────────────── */

  const changeAccountPassword: AppContextValue['changeAccountPassword'] = async (
    newPassword
  ) => {
    if (!authUserIdRef.current) {
      return { ok: false, error: 'Connectez-vous à votre compte pour changer le mot de passe.' };
    }
    return updatePassword(newPassword);
  };

  const changeAccountEmail: AppContextValue['changeAccountEmail'] = async (newEmail) => {
    const email = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Veuillez saisir une adresse e-mail valide.' };
    }
    if (!authUserIdRef.current || !supabase) {
      return { ok: false, error: 'Connectez-vous à votre compte pour changer d’e-mail.' };
    }
    if (stateRef.current.user && email.toLowerCase() === stateRef.current.user.email.toLowerCase()) {
      return { ok: false, error: 'Cette adresse est déjà celle de votre compte.' };
    }
    const { error } = await supabase.auth.updateUser({ email });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    return {
      ok: true,
      message:
        'Demande enregistrée : un e-mail de confirmation vient d’être envoyé à la nouvelle adresse. Le changement sera effectif après votre clic sur le lien reçu.',
    };
  };

  const exportMyData: AppContextValue['exportMyData'] = async () => {
    const current = stateRef.current;
    const me = current.user;
    if (!me) return null;
    const ownPosts = await fetchOwnPosts();
    return {
      exporte_le: new Date().toISOString(),
      application: 'ASTROLIA — Mon Profil Intérieur & Communautés',
      compte: {
        prenom: me.firstName,
        email: me.email,
        date_de_naissance: me.birthDate,
        heure_de_naissance: me.birthTime || null,
        lieu_de_naissance: me.birthPlaceName || null,
        signe: me.zodiacSign,
        ville: me.city,
        presentation: me.bio,
        objectif_relationnel: me.relationshipGoal,
        centres_interet: me.interests,
        xp: me.xp,
        badges: me.unlockedBadgeCodes,
        compte_cree_le: me.createdAt || null,
      },
      resultats_personnalite: current.personalityHistory,
      resultats_citations: current.quoteHistory,
      resultats_orientation: current.academicHistory,
      resultats_cognitifs: current.cognitiveHistory,
      compatibilites_astrales: current.astroChecks,
      communautes_rejointes: me.joinedCommunityIds,
      mes_publications: ownPosts,
      amities: current.friendships,
      messages_prives: current.messages,
      notifications: current.notifications,
    };
  };

  const deleteMyAccount: AppContextValue['deleteMyAccount'] = async () => {
    if (!authUserIdRef.current) {
      return {
        ok: false,
        error: 'La suppression définitive concerne les comptes réels connectés.',
      };
    }
    const res = await deleteRemoteAccount();
    if (res === 'ok') {
      await signOut();
      return { ok: true };
    }
    if (res === 'unavailable') {
      return {
        ok: false,
        error:
          'La suppression automatique n’est pas encore activée côté serveur. En attendant, écrivez-nous via le formulaire de contact de l’accueil : votre compte et vos données seront supprimés manuellement.',
      };
    }
    return {
      ok: false,
      error: 'La suppression a échoué. Vérifiez votre connexion, puis réessayez.',
    };
  };

  /**
   * Recharge la vie sociale du compte depuis le serveur : amitiés (donc
   * les demandes d’amis REÇUES), messages, membres et notifications.
   * Avant, ces données n’étaient lues qu’à la connexion : une demande
   * envoyée pendant que le destinataire était déjà connecté restait
   * invisible jusqu’à sa reconnexion. La page Rencontres appelle ce
   * rafraîchissement à chaque ouverture.
   */
  const refreshSocialData: AppContextValue['refreshSocialData'] = async () => {
    const uid = authUserIdRef.current;
    if (!uid) return;
    const [remoteFriendships, remoteMessages, members, remoteNotifications] =
      await Promise.all([
        fetchRemoteFriendships(uid),
        fetchRemoteMessages(uid),
        fetchRemoteMembers(uid),
        fetchRemoteNotifications(uid),
      ]);
    if (members) setRemoteMembers(members);
    setState((prev) => ({
      ...prev,
      friendships: remoteFriendships
        ? [
            // Demandes locales pas encore confirmées par le serveur.
            ...prev.friendships.filter(
              (f) =>
                !isUuid(f.id) &&
                !remoteFriendships.some((rf) => rf.memberId === f.memberId)
            ),
            ...remoteFriendships,
          ]
        : prev.friendships,
      messages: remoteMessages
        ? [
            ...remoteMessages,
            // Messages optimistes pas encore confirmés par le serveur.
            ...prev.messages.filter(
              (m) =>
                !isUuid(m.id) &&
                !remoteMessages.some(
                  (rm) => rm.memberId === m.memberId && rm.content === m.content
                )
            ),
          ]
        : prev.messages,
      notifications: remoteNotifications ?? prev.notifications,
    }));
  };

  /**
   * Toutes les publications du compte connecté (section « Mes
   * publications » du profil) : lecture serveur dédiée, toutes
   * communautés confondues ; repli sur l’état local (démo/visiteur).
   */
  const fetchOwnPosts: AppContextValue['fetchOwnPosts'] = async () => {
    const uid = authUserIdRef.current;
    if (uid) {
      const remote = await fetchRemoteOwnPosts(uid, Array.from(likedPostIdsRef.current));
      if (remote) return remote;
    }
    const me = stateRef.current.user;
    if (!me) return [];
    return stateRef.current.posts.filter((p) => p.authorId === me.id);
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
        isAuthenticated: authUid !== null,
        resetPassword,
        resendConfirmation,
        passwordRecovery,
        updatePassword,
        clearPasswordRecovery,
        loginDemo,
        signOut,
        updateProfile,
        updatePrivacy,
        savePersonalityResult,
        saveQuestionnaireDraft,
        clearQuestionnaireDraft,
        saveQuoteResult,
        saveAcademicResult,
        saveCognitiveResult,
        saveAstroCheck,
        joinCommunity,
        leaveCommunity,
        createCommunityPost,
        toggleLikePost,
        postComments,
        commentsUnavailable,
        loadPostComments,
        addPostComment,
        conversationReadAt,
        markConversationRead,
        reportPost,
        sendFriendRequest,
        acceptFriendRequest,
        declineFriendRequest,
        refreshSocialData,
        fetchOwnPosts,
        reportMember,
        sendPrivateMessage,
        blockMember,
        unblockMember,
        markNotificationsRead,
        submitContactForm,
        changeAccountPassword,
        changeAccountEmail,
        exportMyData,
        deleteMyAccount,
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
