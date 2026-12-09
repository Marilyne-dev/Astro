import type { User as SupabaseAuthUser } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { calculateAge, computeGamificationLevel, getZodiacSign } from '../utils/engines';
import { IMAGES } from '../data/images';
import {
  AcademicResult,
  AstroCompatibilityCheck,
  CognitiveResult,
  Community,
  CommunityMemberProfile,
  CommunityPost,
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
  ZodiacSignName,
} from '../types';

/**
 * Couche d’accès aux données RÉELLES Supabase (Phase 2).
 *
 * Principes :
 * - Chaque fonction est « best effort » : en cas d’erreur réseau/RLS, elle
 *   journalise un avertissement et renvoie une valeur de repli (null / [] /
 *   false) sans jamais faire planter l’interface. L’AppContext conserve alors
 *   son comportement local (mode démo ou cache localStorage).
 * - Les identifiants distants sont des UUID Supabase ; les identifiants de
 *   démonstration (« member-claire », « comm-gemeaux »…) restent locaux.
 */

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function warn(scope: string, error: unknown) {
  console.warn(`[ASTROLIA · Supabase] ${scope} :`, (error as { message?: string })?.message || error);
}

const DEFAULT_PRIVACY: PrivacySettings = {
  profilePublic: true,
  showBirthDate: false,
  showZodiac: true,
  showCity: true,
  showTestResults: true,
  allowMessagesFrom: 'friends_only',
};

/* ── Profils ───────────────────────────────────────────────────────────── */

interface ProfileRow {
  id: string;
  email: string;
  first_name: string;
  birth_date: string;
  zodiac_sign: string;
  city: string | null;
  bio: string | null;
  relationship_goal: string | null;
  interests: string[] | null;
  xp_points: number | null;
  privacy_settings: Record<string, unknown> | null;
  created_at: string;
}

function privacyFromRow(raw: Record<string, unknown> | null): PrivacySettings {
  if (!raw) return { ...DEFAULT_PRIVACY };
  return {
    profilePublic: raw.profile_public !== false,
    showBirthDate: raw.show_birth_date === true,
    showZodiac: raw.show_zodiac !== false,
    showCity: raw.show_city !== false,
    showTestResults: raw.show_test_results !== false,
    allowMessagesFrom: raw.allow_messages_from === 'everyone' ? 'everyone' : 'friends_only',
  };
}

function privacyToRow(privacy: PrivacySettings): Record<string, unknown> {
  return {
    profile_public: privacy.profilePublic,
    show_birth_date: privacy.showBirthDate,
    show_zodiac: privacy.showZodiac,
    show_city: privacy.showCity,
    show_test_results: privacy.showTestResults,
    allow_messages_from: privacy.allowMessagesFrom,
  };
}

export function mapProfileRow(
  row: ProfileRow,
  extras?: { joinedCommunityIds?: string[]; blockedUserIds?: string[] }
): UserProfile {
  const birthDate = row.birth_date || '2000-01-01';
  // Détails de naissance (heure, lieu, coordonnées) : la base n'a pas de
  // colonnes dédiées — ils sont conservés dans privacy_settings
  // (clé « birth_details »), écrits par updateRemoteProfile et relus ici.
  // Avant ce correctif (rapport v5, n°4), ils ne vivaient que dans le cache
  // local du navigateur : perdus au moindre changement d'appareil/onglet,
  // et jamais reportés dans le profil public.
  const birthDetails = (row.privacy_settings?.birth_details || null) as {
    time?: string;
    place_name?: string;
    latitude?: number;
    longitude?: number;
    utc_offset_minutes?: number;
  } | null;
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    birthDate,
    age: calculateAge(birthDate),
    // Source de vérité unique : le signe est TOUJOURS recalculé depuis la
    // date de naissance (la colonne zodiac_sign peut être restée figée sur
    // une valeur par défaut, ex. inscription Google sans date fournie).
    zodiacSign: getZodiacSign(birthDate),
    birthTime: birthDetails?.time || undefined,
    birthPlaceName: birthDetails?.place_name || undefined,
    birthLatitude:
      typeof birthDetails?.latitude === 'number' ? birthDetails.latitude : undefined,
    birthLongitude:
      typeof birthDetails?.longitude === 'number' ? birthDetails.longitude : undefined,
    birthUtcOffsetMinutes:
      typeof birthDetails?.utc_offset_minutes === 'number'
        ? birthDetails.utc_offset_minutes
        : undefined,
    city: row.city || '',
    bio: row.bio || '',
    relationshipGoal:
      row.relationship_goal === 'friendship' || row.relationship_goal === 'romance'
        ? row.relationship_goal
        : 'both',
    interests: row.interests || [],
    xp: row.xp_points ?? 50,
    unlockedBadgeCodes: [],
    joinedCommunityIds: extras?.joinedCommunityIds || [],
    blockedUserIds: extras?.blockedUserIds || [],
    privacy: privacyFromRow(row.privacy_settings),
    createdAt: row.created_at,
  };
}

/** Lit le profil de l’utilisateur connecté ; null si absent ou erreur. */
export async function fetchRemoteProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapProfileRow(data as ProfileRow) : null;
  } catch (e) {
    warn('fetchRemoteProfile', e);
    return null;
  }
}

/**
 * Garantit l’existence du profil : le trigger SQL le crée à l’inscription,
 * mais on complète ici les champs fournis à l’inscription (ville, objectif)
 * et on crée la ligne si le trigger n’a pas encore tourné.
 */
export async function ensureRemoteProfile(
  authUser: SupabaseAuthUser,
  localFallback: UserProfile
): Promise<UserProfile | null> {
  if (!supabase) return null;
  const existing = await fetchRemoteProfile(authUser.id);
  if (existing) {
    // Complète ville / objectif si le trigger les a laissés vides.
    if ((!existing.city && localFallback.city) || (!existing.bio && localFallback.bio)) {
      const merged = { ...existing, city: existing.city || localFallback.city };
      await updateRemoteProfile(merged);
      return merged;
    }
    return existing;
  }
  try {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: authUser.id,
          email: localFallback.email,
          first_name: localFallback.firstName,
          birth_date: localFallback.birthDate,
          zodiac_sign: localFallback.zodiacSign,
          city: localFallback.city,
          bio: localFallback.bio,
          relationship_goal: localFallback.relationshipGoal,
          interests: localFallback.interests,
          xp_points: localFallback.xp,
          privacy_settings: privacyToRow(localFallback.privacy),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return mapProfileRow(data as ProfileRow);
  } catch (e) {
    warn('ensureRemoteProfile', e);
    return null;
  }
}

/** Met à jour la ligne profiles de l’utilisateur (best effort). */
export async function updateRemoteProfile(user: UserProfile): Promise<boolean> {
  if (!supabase || !isUuid(user.id)) return false;
  try {
    // Préserve les clés internes de privacy_settings que l’interface ne
    // connaît pas (ex. account_activated) au lieu de les écraser.
    let existingPrivacy: Record<string, unknown> = {};
    try {
      const { data } = await supabase
        .from('profiles')
        .select('privacy_settings')
        .eq('id', user.id)
        .maybeSingle();
      if (data?.privacy_settings) {
        existingPrivacy = data.privacy_settings as Record<string, unknown>;
      }
    } catch {
      // Lecture optionnelle.
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        first_name: user.firstName,
        birth_date: user.birthDate,
        zodiac_sign: user.zodiacSign,
        city: user.city,
        bio: user.bio,
        relationship_goal: user.relationshipGoal,
        interests: user.interests,
        privacy_settings: {
          ...existingPrivacy,
          ...privacyToRow(user.privacy),
          // Heure et lieu de naissance : reportés dans le profil serveur
          // (rapport v5, n°4). Sans colonnes dédiées en base, ils vivent
          // dans privacy_settings — fusionnés ici sans écraser les autres
          // clés internes, et relus par mapProfileRow à chaque chargement.
          ...(user.birthTime || user.birthPlaceName
            ? {
                birth_details: {
                  time: user.birthTime || '',
                  place_name: user.birthPlaceName || '',
                  latitude: user.birthLatitude ?? null,
                  longitude: user.birthLongitude ?? null,
                  utc_offset_minutes: user.birthUtcOffsetMinutes ?? null,
                },
              }
            : {}),
        },
      })
      .eq('id', user.id);
    if (error) throw error;
    return true;
  } catch (e) {
    warn('updateRemoteProfile', e);
    return false;
  }
}

/**
 * Marque le profil comme « compte activé » : la ligne profiles est créée
 * par le trigger dès l’inscription, AVANT même la confirmation de l’e-mail.
 * Ce marqueur (posé uniquement lors d’une vraie connexion réussie) permet
 * de ne jamais afficher dans Rencontres/Communautés un compte dont
 * l’e-mail n’a pas été confirmé (correctif B8 du 2026-12-04).
 */
export async function markRemoteProfileActivated(userId: string): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { data } = await supabase
      .from('profiles')
      .select('privacy_settings')
      .eq('id', userId)
      .maybeSingle();
    const current = (data?.privacy_settings as Record<string, unknown> | null) || {};
    if (current.account_activated === true) return;
    await supabase
      .from('profiles')
      .update({ privacy_settings: { ...current, account_activated: true } })
      .eq('id', userId);
  } catch (e) {
    warn('markRemoteProfileActivated', e);
  }
}

const QUESTIONNAIRE_DRAFT_KEY = 'questionnaire_draft';

async function readPrivacySettings(userId: string): Promise<Record<string, unknown>> {
  if (!supabase || !isUuid(userId)) return {};
  const { data } = await supabase
    .from('profiles')
    .select('privacy_settings')
    .eq('id', userId)
    .maybeSingle();
  return (data?.privacy_settings as Record<string, unknown> | null) || {};
}

/**
 * Brouillon du questionnaire (reprise après interruption) : conservé dans
 * profiles.privacy_settings, que updateRemoteProfile fusionne déjà sans
 * écraser les clés inconnues. Aucune table supplémentaire requise.
 */
export async function fetchRemoteQuestionnaireDraft(
  userId: string
): Promise<QuestionnaireDraft | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const settings = await readPrivacySettings(userId);
    const draft = settings[QUESTIONNAIRE_DRAFT_KEY] as QuestionnaireDraft | undefined;
    if (!draft || typeof draft !== 'object' || !draft.answers) return null;
    return {
      answers: draft.answers,
      blockIndex: typeof draft.blockIndex === 'number' ? draft.blockIndex : 0,
      updatedAt: typeof draft.updatedAt === 'string' ? draft.updatedAt : new Date(0).toISOString(),
    };
  } catch (e) {
    warn('fetchRemoteQuestionnaireDraft', e);
    return null;
  }
}

export async function saveRemoteQuestionnaireDraft(
  userId: string,
  draft: QuestionnaireDraft | null
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const current = await readPrivacySettings(userId);
    const next = { ...current };
    if (draft) {
      next[QUESTIONNAIRE_DRAFT_KEY] = draft;
    } else {
      delete next[QUESTIONNAIRE_DRAFT_KEY];
    }
    await supabase.from('profiles').update({ privacy_settings: next }).eq('id', userId);
  } catch (e) {
    warn('saveRemoteQuestionnaireDraft', e);
  }
}

/* ── Soutiens (likes) et blocages de membres de démonstration ──────────────
 * Correctif rapport v5, n°1 : les soutiens et certains blocages n'étaient
 * conservés que dans l'état local du navigateur — perdus à la reconnexion.
 * La base ne permet pas mieux sans nouvelle table ni policy (aucune policy
 * UPDATE sur community_posts : likes_count n'est pas modifiable par les
 * clients ; user_blocks.blocked_id est une clé étrangère UUID, donc les
 * membres de démonstration, aux identifiants non-UUID, n'y tiennent pas).
 * On conserve donc, dans profiles.privacy_settings (même mécanisme que le
 * brouillon du questionnaire) :
 * - « liked_post_ids » : les publications que CE compte soutient — le
 *   compteur affiché = compteur serveur + mon soutien ;
 * - « blocked_seed_ids » : les blocages visant des membres de démonstration.
 * Le serveur reste la source de vérité : ces listes sont relues à chaque
 * connexion et réécrites à chaque changement. */

const LIKED_POST_IDS_KEY = 'liked_post_ids';
const BLOCKED_SEED_IDS_KEY = 'blocked_seed_ids';

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export async function fetchRemotePrivacyExtras(
  userId: string
): Promise<{ likedPostIds: string[]; blockedSeedIds: string[] }> {
  if (!supabase || !isUuid(userId)) return { likedPostIds: [], blockedSeedIds: [] };
  try {
    const settings = await readPrivacySettings(userId);
    return {
      likedPostIds: stringArray(settings[LIKED_POST_IDS_KEY]),
      blockedSeedIds: stringArray(settings[BLOCKED_SEED_IDS_KEY]),
    };
  } catch (e) {
    warn('fetchRemotePrivacyExtras', e);
    return { likedPostIds: [], blockedSeedIds: [] };
  }
}

async function saveRemotePrivacyIdList(
  userId: string,
  key: string,
  ids: string[]
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const current = await readPrivacySettings(userId);
    const next = { ...current, [key]: Array.from(new Set(ids)) };
    const { error } = await supabase
      .from('profiles')
      .update({ privacy_settings: next })
      .eq('id', userId);
    if (error) throw error;
  } catch (e) {
    warn(`saveRemotePrivacyIdList.${key}`, e);
  }
}

export async function saveRemoteLikedPostIds(userId: string, ids: string[]): Promise<void> {
  await saveRemotePrivacyIdList(userId, LIKED_POST_IDS_KEY, ids);
}

export async function saveRemoteBlockedSeedIds(userId: string, ids: string[]): Promise<void> {
  await saveRemotePrivacyIdList(userId, BLOCKED_SEED_IDS_KEY, ids);
}

/** Lit uniquement les codes de badges enregistrés en base (aucune écriture). */
export async function fetchRemoteBadgeCodes(userId: string): Promise<string[] | null> {  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('user_badges')
      .select('badge_code')
      .eq('user_id', userId);
    if (error) throw error;
    return (data || []).map((r) => r.badge_code as string);
  } catch (e) {
    warn('fetchRemoteBadgeCodes', e);
    return null;
  }
}

/**
 * Synchronise XP, niveau et badges.
 *
 * XP MONOTONE (correctif rapport v5, n°1 : l'XP chutait de 670 à 60 après
 * reconnexion) : avant d'écrire, on RELIT la valeur serveur et on écrit le
 * maximum des deux. Un onglet ou un état local périmé ne peut donc plus
 * jamais écraser une progression déjà enregistrée — le serveur reste la
 * seule source de vérité, et l'XP ne peut que progresser. L'erreur de
 * l'UPDATE est aussi vérifiée (avant, un échec passait en silence).
 */
export async function syncRemoteGamification(user: UserProfile): Promise<number | null> {
  if (!supabase || !isUuid(user.id)) return null;
  let mergedXp: number | null = null;
  try {
    const { data: current } = await supabase
      .from('profiles')
      .select('xp_points')
      .eq('id', user.id)
      .maybeSingle();
    const serverXp = (current?.xp_points as number | null) ?? 0;
    mergedXp = Math.max(serverXp, user.xp);
    const { level } = computeGamificationLevel(mergedXp);
    const { error } = await supabase
      .from('profiles')
      .update({ xp_points: mergedXp, level })
      .eq('id', user.id);
    if (error) throw error;
  } catch (e) {
    warn('syncRemoteGamification.xp', e);
  }
  if (user.unlockedBadgeCodes.length > 0) {
    try {
      const rows = user.unlockedBadgeCodes.map((code) => ({
        user_id: user.id,
        badge_code: code,
      }));
      const { error } = await supabase
        .from('user_badges')
        .upsert(rows, { onConflict: 'user_id,badge_code', ignoreDuplicates: true });
      if (error) throw error;
    } catch (e) {
      warn('syncRemoteGamification.badges (catalogue badges à semer ?)', e);
    }
  }
  try {
    const { data } = await supabase
      .from('user_badges')
      .select('badge_code')
      .eq('user_id', user.id);
    if (data && data.length > 0) {
      user.unlockedBadgeCodes = Array.from(
        new Set([...user.unlockedBadgeCodes, ...data.map((r) => r.badge_code as string)])
      );
    }
  } catch {
    // Lecture des badges optionnelle.
  }
  return mergedXp;
}

/* ── Historique des résultats ──────────────────────────────────────────── */

export interface RemoteHistories {
  personalityHistory: PersonalityResult[];
  quoteHistory: QuoteReflectionResult[];
  academicHistory: AcademicResult[];
  cognitiveHistory: CognitiveResult[];
  astroChecks: AstroCompatibilityCheck[];
}

const EMPTY_HISTORIES: RemoteHistories = {
  personalityHistory: [],
  quoteHistory: [],
  academicHistory: [],
  cognitiveHistory: [],
  astroChecks: [],
};

export async function fetchRemoteHistories(userId: string): Promise<RemoteHistories | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const [pers, quotes, acad, cog, astro] = await Promise.all([
      supabase.from('personality_assessments').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('quote_reflections').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('academic_orientations').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('cognitive_test_results').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('astro_compatibility_checks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    ]);
    if (pers.error) throw pers.error;

    return {
      personalityHistory: (pers.data || []).map((r) => {
        const raw = r.raw_answers as {
          archetypeSummary?: string;
          answeredCount?: number;
          questionsTotal?: number;
          lowCoverageTraits?: (keyof TraitScores)[];
          unmeasuredTraits?: (keyof TraitScores)[];
        } | null;
        return {
          id: r.id,
          createdAt: r.created_at,
          traits: r.traits as TraitScores,
          dominantArchetype: r.dominant_archetype,
          archetypeSummary: raw?.archetypeSummary || '',
          careerMatches: (r.career_matches as PersonalityResult['careerMatches']) || [],
          strengths: r.strengths || [],
          growthAreas: r.growth_areas || [],
          suggestedHobbies: r.suggested_hobbies || [],
          answeredCount: raw?.answeredCount,
          questionsTotal: raw?.questionsTotal,
          lowCoverageTraits: raw?.lowCoverageTraits || [],
          unmeasuredTraits: raw?.unmeasuredTraits || [],
        };
      }),
      quoteHistory: (quotes.data || []).map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        selectedQuoteIds: r.selected_quote_ids || [],
        valueArchetype: r.value_profile,
        summary: r.analysis_summary,
        dimensions: (r.value_breakdown as QuoteReflectionResult['dimensions']) || {
          idealism: 25,
          pragmatism: 25,
          humanism: 25,
          introspection: 25,
        },
      })),
      academicHistory: (acad.data || []).map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        grades: (r.subject_grades as Record<string, string>) || {},
        aptitudes: r.detected_aptitudes || [],
        orientations: ((r.career_paths as unknown[]) || []).map((o) => {
          const item = o as Record<string, unknown>;
          return {
            career: String(item.career || item.title || ''),
            field: String(item.field || ''),
            relevance: Number(item.relevance ?? item.score ?? 0),
            explanation: String(item.explanation || ''),
          };
        }),
      })),
      cognitiveHistory: (cog.data || []).map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        logicScore: r.logic_score,
        verbalScore: r.verbal_score,
        spatialScore: r.spatial_score,
        overallScore: Math.round((r.logic_score + r.verbal_score + r.spatial_score) / 3),
        elapsedSeconds: r.elapsed_seconds || 0,
        profileLabel: r.cognitive_tendency,
        summary:
          'Indice ludique et indicatif mettant en lumière vos réflexes naturels de raisonnement logique, verbal et spatial (outil d’exploration non médical).',
      })),
      astroChecks: (astro.data || []).map((r) => {
        const summary = String(r.dynamic_summary || '');
        const [title, ...rest] = summary.split(' — ');
        const explanationRaw = rest.join(' — ');
        // Le score d'amitié est stocké dans le résumé (« (Amitié : N %) »,
        // voir insertRemoteAstroCheck) : on le relit au lieu de recopier
        // le score d'amour sur les deux lignes (rapport v5, n°5 — avant,
        // l'historique affichait Amour = Amitié = harmony_score).
        const friendshipMatch = explanationRaw.match(/\(Amitié\s*:\s*(\d+)\s*%\)/);
        const friendshipScore = friendshipMatch
          ? Number(friendshipMatch[1])
          : (r.harmony_score as number);
        const explanation = explanationRaw.replace(/\s*\(Amitié\s*:\s*\d+\s*%\)\s*$/, '');
        return {
          id: r.id,
          createdAt: r.created_at,
          partnerName: r.partner_name,
          partnerBirthDate: r.partner_birth_date,
          partnerSign: r.partner_sign as ZodiacSignName,
          romanticScore: r.harmony_score,
          friendshipScore,
          dynamicTitle: title || 'Dynamique astrale',
          explanation,
          synergies: [],
          watchouts: [],
        };
      }),
    };
  } catch (e) {
    warn('fetchRemoteHistories', e);
    return null;
  }
}

export async function insertRemotePersonalityResult(
  userId: string,
  result: PersonalityResult
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { error } = await supabase.from('personality_assessments').insert({
      user_id: userId,
      traits: result.traits,
      career_matches: result.careerMatches,
      strengths: result.strengths,
      growth_areas: result.growthAreas,
      suggested_hobbies: result.suggestedHobbies,
      raw_answers: {
        archetypeSummary: result.archetypeSummary,
        answeredCount: result.answeredCount,
        questionsTotal: result.questionsTotal,
        lowCoverageTraits: result.lowCoverageTraits || [],
        unmeasuredTraits: result.unmeasuredTraits || [],
      },
      dominant_archetype: result.dominantArchetype,
    });
    if (error) throw error;
  } catch (e) {
    warn('insertRemotePersonalityResult', e);
  }
}

export async function insertRemoteQuoteResult(
  userId: string,
  result: QuoteReflectionResult
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { error } = await supabase.from('quote_reflections').insert({
      user_id: userId,
      selected_quote_ids: result.selectedQuoteIds,
      value_profile: result.valueArchetype,
      analysis_summary: result.summary,
      value_breakdown: result.dimensions,
    });
    if (error) throw error;
  } catch (e) {
    warn('insertRemoteQuoteResult', e);
  }
}

export async function insertRemoteAcademicResult(
  userId: string,
  result: AcademicResult
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { error } = await supabase.from('academic_orientations').insert({
      user_id: userId,
      subject_grades: result.grades,
      detected_aptitudes: result.aptitudes,
      career_paths: result.orientations,
    });
    if (error) throw error;
  } catch (e) {
    warn('insertRemoteAcademicResult', e);
  }
}

export async function insertRemoteCognitiveResult(
  userId: string,
  result: CognitiveResult
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { error } = await supabase.from('cognitive_test_results').insert({
      user_id: userId,
      logic_score: result.logicScore,
      verbal_score: result.verbalScore,
      spatial_score: result.spatialScore,
      elapsed_seconds: result.elapsedSeconds,
      cognitive_tendency: result.profileLabel,
    });
    if (error) throw error;
  } catch (e) {
    warn('insertRemoteCognitiveResult', e);
  }
}

export async function insertRemoteAstroCheck(
  userId: string,
  check: AstroCompatibilityCheck
): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    const { error } = await supabase.from('astro_compatibility_checks').insert({
      user_id: userId,
      partner_name: check.partnerName,
      partner_birth_date: check.partnerBirthDate,
      partner_sign: check.partnerSign,
      harmony_score: check.romanticScore,
      dynamic_summary: `${check.dynamicTitle} — ${check.explanation} (Amitié : ${check.friendshipScore} %)`,
    });
    if (error) throw error;
  } catch (e) {
    warn('insertRemoteAstroCheck', e);
  }
}

/* ── Notifications ─────────────────────────────────────────────────────── */

function targetPageFromLink(link: string | null): UserNotification['targetPage'] {
  if (!link) return 'dashboard';
  if (link.includes('communaut')) return 'communautes';
  if (link.includes('rencontr')) return 'rencontres';
  if (link.includes('astro')) return 'astrologie';
  if (link.includes('profil')) return 'profil';
  return 'dashboard';
}

export async function fetchRemoteNotifications(
  userId: string
): Promise<UserNotification[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) throw error;
    return (data || []).map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      targetPage: targetPageFromLink(r.action_link),
      isRead: r.is_read,
      createdAt: new Date(r.created_at).toLocaleString('fr-FR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
  } catch (e) {
    warn('fetchRemoteNotifications', e);
    return null;
  }
}

export async function markRemoteNotificationsRead(userId: string): Promise<void> {
  if (!supabase || !isUuid(userId)) return;
  try {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId);
  } catch (e) {
    warn('markRemoteNotificationsRead', e);
  }
}

/* ── Communautés, posts, membres ───────────────────────────────────────── */

const COVER_BY_SLUG: Record<string, string> = {
  'communaute-gemeaux': IMAGES.elementsFresco,
  'communaute-lion': IMAGES.courtyardFriends,
  'communaute-balance': IMAGES.harmonyDuo,
  'communaute-scorpion': IMAGES.astro,
  'communaute-poissons': IMAGES.prismArt,
  // Cercles créés par le pack SQL v5-suite (N7) : couvertures alignées
  // sur le catalogue local pour un affichage cohérent dès leur arrivée.
  'communaute-belier': IMAGES.hero,
  'communaute-taureau': IMAGES.bgFresco,
  'communaute-cancer': IMAGES.community,
  'communaute-vierge': IMAGES.compass,
  'communaute-sagittaire': IMAGES.crossroads,
  'communaute-capricorne': IMAGES.academicStudio,
  'communaute-verseau': IMAGES.bgMobileTapestry,
  'ecrivains-en-herbe': IMAGES.literaryAtelier,
  'esprits-innovateurs': IMAGES.academicStudio,
  'cercle-ecoute-empathie': IMAGES.courtyardFriends,
};

export async function fetchRemoteCommunities(): Promise<Community[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('communities').select('*').order('name');
    if (error) throw error;
    if (!data || data.length === 0) return [];
    const counts = new Map<string, number>();
    try {
      const { data: memberRows } = await supabase
        .from('community_members')
        .select('community_id');
      (memberRows || []).forEach((r) =>
        counts.set(r.community_id, (counts.get(r.community_id) || 0) + 1)
      );
    } catch {
      // Comptages optionnels.
    }
    return data.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: r.category as Community['category'],
      zodiacFilter: (r.zodiac_filter as ZodiacSignName) || undefined,
      relatedTrait: (r.related_trait as Community['relatedTrait']) || undefined,
      description: r.description,
      memberCount: counts.get(r.id) || 0,
      coverImage: COVER_BY_SLUG[r.slug] || IMAGES.elementsFresco,
    }));
  } catch (e) {
    warn('fetchRemoteCommunities', e);
    return null;
  }
}

export async function fetchRemoteMembershipIds(userId: string): Promise<string[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('user_id', userId);
    if (error) throw error;
    return (data || []).map((r) => r.community_id as string);
  } catch (e) {
    warn('fetchRemoteMembershipIds', e);
    return null;
  }
}

export async function joinRemoteCommunity(communityId: string, userId: string): Promise<boolean> {
  if (!supabase || !isUuid(communityId) || !isUuid(userId)) return false;
  try {
    const { error } = await supabase
      .from('community_members')
      .upsert(
        { community_id: communityId, user_id: userId },
        { onConflict: 'community_id,user_id', ignoreDuplicates: true }
      );
    if (error) throw error;
    return true;
  } catch (e) {
    warn('joinRemoteCommunity', e);
    return false;
  }
}

export async function leaveRemoteCommunity(communityId: string, userId: string): Promise<boolean> {
  if (!supabase || !isUuid(communityId) || !isUuid(userId)) return false;
  try {
    const { error } = await supabase
      .from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId);
    if (error) throw error;
    return true;
  } catch (e) {
    warn('leaveRemoteCommunity', e);
    return false;
  }
}

function formatPostDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface PostRow {
  id: string;
  community_id: string;
  author_id: string;
  content: string;
  topic_tag: string | null;
  image_url: string | null;
  likes_count: number | null;
  created_at: string;
}

async function mapPostRows(
  rows: PostRow[],
  likedPostIds?: Set<string>
): Promise<CommunityPost[]> {
  const authorIds = Array.from(new Set(rows.map((r) => r.author_id as string)));
  const authors = new Map<string, { name: string; sign: ZodiacSignName }>();
  if (authorIds.length > 0 && supabase) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, birth_date')
      .in('id', authorIds);
    (profiles || []).forEach((p) =>
      authors.set(p.id, {
        name: p.first_name,
        // Signe recalculé depuis la date de naissance (source de vérité),
        // pas la colonne zodiac_sign qui peut être périmée.
        sign: p.birth_date ? getZodiacSign(p.birth_date as string) : 'Gémeaux',
      })
    );
  }
  return rows.map((r) => {
    const likedByMe = likedPostIds?.has(r.id) ?? false;
    return {
      id: r.id,
      communityId: r.community_id,
      authorId: r.author_id,
      authorName: authors.get(r.author_id)?.name || 'Membre ASTROLIA',
      authorSign: authors.get(r.author_id)?.sign || 'Gémeaux',
      content: r.content,
      topicTag: r.topic_tag || 'Partage',
      imageUrl: r.image_url || undefined,
      // Le compteur serveur ne peut pas être incrémenté par les clients
      // (aucune policy UPDATE) : on ajoute MON soutien, persisté dans mon
      // profil, pour que le total affiché reste vrai et stable pour moi.
      likesCount: (r.likes_count || 0) + (likedByMe ? 1 : 0),
      likedByMe,
      createdAt: formatPostDate(r.created_at),
    };
  });
}

export async function fetchRemotePosts(
  communityIds: string[],
  likedPostIds?: string[]
): Promise<CommunityPost[] | null> {
  if (!supabase || communityIds.length === 0) return [];
  try {
    const { data, error } = await supabase
      .from('community_posts')
      .select('*')
      .in('community_id', communityIds)
      .order('created_at', { ascending: false })
      .limit(120);
    if (error) throw error;
    return mapPostRows((data || []) as PostRow[], likedPostIds ? new Set(likedPostIds) : undefined);
  } catch (e) {
    warn('fetchRemotePosts', e);
    return null;
  }
}

/**
 * Toutes les publications D’UN auteur, toutes communautés confondues —
 * source de la section « Mes publications » du profil (comme sur
 * Facebook : on retrouve sur son profil tout ce qu’on a posté).
 */
export async function fetchRemoteOwnPosts(
  userId: string,
  likedPostIds?: string[]
): Promise<CommunityPost[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('community_posts')
      .select('*')
      .eq('author_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return mapPostRows((data || []) as PostRow[], likedPostIds ? new Set(likedPostIds) : undefined);
  } catch (e) {
    warn('fetchRemoteOwnPosts', e);
    return null;
  }
}

export async function createRemotePost(
  communityId: string,
  author: UserProfile,
  content: string,
  topicTag: string,
  imageUrl?: string
): Promise<CommunityPost | null> {
  if (!supabase || !isUuid(communityId) || !isUuid(author.id)) return null;
  try {
    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        community_id: communityId,
        author_id: author.id,
        content,
        topic_tag: topicTag,
        image_url: imageUrl || '',
      })
      .select('*')
      .single();
    if (error) throw error;
    return {
      id: data.id,
      communityId: data.community_id,
      authorId: data.author_id,
      authorName: author.firstName,
      authorSign: author.zodiacSign,
      content: data.content,
      topicTag: data.topic_tag || 'Partage',
      imageUrl: data.image_url || undefined,
      likesCount: data.likes_count || 0,
      likedByMe: false,
      createdAt: formatPostDate(data.created_at),
    };
  } catch (e) {
    warn('createRemotePost', e);
    return null;
  }
}

/* ── Commentaires & soutiens « réels » (rapport v5, M6 + compteur m3) ────
 * Ces fonctions utilisent deux tables dédiées — post_comments et
 * post_likes — créées par le pack SQL `supabase/v5_suite.sql` (à exécuter
 * une fois dans l’éditeur SQL du projet Supabase). Tant que le pack n’a
 * pas été exécuté, les appels échouent avec « table absente » : les
 * fonctions renvoient alors 'unavailable' et l’interface se replie
 * proprement (commentaires annoncés en cours d’activation ; soutiens
 * conservés dans le profil, comme depuis le correctif P0). Dès le pack
 * exécuté, tout s’active SANS nouveau déploiement :
 * - les commentaires deviennent visibles par tous les comptes ;
 * - le compteur de soutiens devient GLOBAL (le même pour tout le
 *   monde) : compteur historique du post + lignes post_likes. */

export type RemoteAvailability = 'unavailable';

function isMissingTableError(error: unknown): boolean {
  const e = error as { code?: string; message?: string } | null;
  if (!e) return false;
  return (
    e.code === 'PGRST205' ||
    e.code === '42P01' ||
    /could not find the table|relation .* does not exist/i.test(e.message || '')
  );
}

interface CommentRow {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

async function mapCommentRows(rows: CommentRow[]): Promise<PostComment[]> {
  const authorIds = Array.from(new Set(rows.map((r) => r.author_id)));
  const authors = new Map<string, { name: string; sign: ZodiacSignName }>();
  if (authorIds.length > 0 && supabase) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, birth_date')
      .in('id', authorIds);
    (profiles || []).forEach((p) =>
      authors.set(p.id, {
        name: p.first_name,
        sign: p.birth_date ? getZodiacSign(p.birth_date as string) : 'Gémeaux',
      })
    );
  }
  return rows.map((r) => ({
    id: r.id,
    postId: r.post_id,
    authorId: r.author_id,
    authorName: authors.get(r.author_id)?.name || 'Membre ASTROLIA',
    authorSign: authors.get(r.author_id)?.sign || 'Gémeaux',
    content: r.content,
    createdAt: formatPostDate(r.created_at),
  }));
}

/** Commentaires d’une publication, du plus ancien au plus récent. */
export async function fetchRemotePostComments(
  postId: string
): Promise<PostComment[] | RemoteAvailability | null> {
  if (!supabase || !isUuid(postId)) return null;
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .limit(200);
    if (error) throw error;
    return mapCommentRows((data || []) as CommentRow[]);
  } catch (e) {
    if (isMissingTableError(e)) return 'unavailable';
    warn('fetchRemotePostComments', e);
    return null;
  }
}

/** Nombre de commentaires par publication (pour les pastilles des murs). */
export async function fetchRemoteCommentCounts(
  postIds: string[]
): Promise<Map<string, number> | RemoteAvailability | null> {
  if (!supabase || postIds.length === 0) return new Map();
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .select('post_id')
      .in('post_id', postIds)
      .limit(2000);
    if (error) throw error;
    const counts = new Map<string, number>();
    (data || []).forEach((r) => {
      const id = (r as { post_id: string }).post_id;
      counts.set(id, (counts.get(id) || 0) + 1);
    });
    return counts;
  } catch (e) {
    if (isMissingTableError(e)) return 'unavailable';
    warn('fetchRemoteCommentCounts', e);
    return null;
  }
}

export async function createRemotePostComment(
  postId: string,
  author: UserProfile,
  content: string
): Promise<PostComment | RemoteAvailability | null> {
  if (!supabase || !isUuid(postId) || !isUuid(author.id)) return null;
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .insert({ post_id: postId, author_id: author.id, content })
      .select('*')
      .single();
    if (error) throw error;
    return {
      id: data.id,
      postId: data.post_id,
      authorId: data.author_id,
      authorName: author.firstName,
      authorSign: author.zodiacSign,
      content: data.content,
      createdAt: formatPostDate(data.created_at),
    };
  } catch (e) {
    if (isMissingTableError(e)) return 'unavailable';
    warn('createRemotePostComment', e);
    return null;
  }
}

export interface RemotePostLikesData {
  /** Nombre de soutiens enregistrés dans post_likes, par publication. */
  counts: Map<string, number>;
  /** Publications soutenues par le compte courant (dans post_likes). */
  myLikes: Set<string>;
}

export async function fetchRemotePostLikes(
  postIds: string[],
  userId: string
): Promise<RemotePostLikesData | RemoteAvailability | null> {
  if (!supabase || postIds.length === 0) return { counts: new Map(), myLikes: new Set() };
  try {
    const { data, error } = await supabase
      .from('post_likes')
      .select('post_id, user_id')
      .in('post_id', postIds)
      .limit(5000);
    if (error) throw error;
    const counts = new Map<string, number>();
    const myLikes = new Set<string>();
    (data || []).forEach((r) => {
      const row = r as { post_id: string; user_id: string };
      counts.set(row.post_id, (counts.get(row.post_id) || 0) + 1);
      if (row.user_id === userId) myLikes.add(row.post_id);
    });
    return { counts, myLikes };
  } catch (e) {
    if (isMissingTableError(e)) return 'unavailable';
    warn('fetchRemotePostLikes', e);
    return null;
  }
}

export async function setRemotePostLike(
  userId: string,
  postId: string,
  liked: boolean
): Promise<boolean | RemoteAvailability> {
  if (!supabase || !isUuid(userId) || !isUuid(postId)) return false;
  try {
    if (liked) {
      const { error } = await supabase
        .from('post_likes')
        .upsert({ user_id: userId, post_id: postId }, { onConflict: 'user_id,post_id', ignoreDuplicates: true });
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('post_likes')
        .delete()
        .eq('user_id', userId)
        .eq('post_id', postId);
      if (error) throw error;
    }
    return true;
  } catch (e) {
    if (isMissingTableError(e)) return 'unavailable';
    warn('setRemotePostLike', e);
    return false;
  }
}

/**
 * Fusionne les soutiens post_likes dans des publications déjà mappées
 * (dont le compteur affiché vaut « base serveur + mon soutien hérité »).
 * Après fusion, le compteur devient le total GLOBAL : base serveur +
 * soutiens post_likes (+ mon soutien hérité pas encore migré).
 */
export function applyPostLikesData(
  posts: CommunityPost[],
  data: RemotePostLikesData,
  legacyLikedIds: Set<string>
): CommunityPost[] {
  return posts.map((p) => {
    const legacy = legacyLikedIds.has(p.id);
    const base = p.likesCount - (p.likedByMe && legacy ? 1 : 0);
    const inTable = data.myLikes.has(p.id);
    return {
      ...p,
      likesCount: base + (data.counts.get(p.id) || 0) + (legacy && !inTable ? 1 : 0),
      likedByMe: inTable || legacy,
    };
  });
}

/**
 * Suppression du compte par l’utilisatrice elle-même (rapport v5, M15) :
 * appelle la fonction SQL `delete_my_account()` (SECURITY DEFINER, créée
 * par le pack v5_suite.sql) qui supprime le compte d’authentification —
 * les données liées partent en cascade. Sans le pack, renvoie
 * 'unavailable' et l’interface l’explique honnêtement.
 */
export async function deleteRemoteAccount(): Promise<'ok' | 'unavailable' | 'error'> {
  if (!supabase) return 'error';
  try {
    const { error } = await supabase.rpc('delete_my_account');
    if (!error) return 'ok';
    if (
      (error as { code?: string }).code === 'PGRST202' ||
      /could not find the function|function .* does not exist/i.test(error.message || '')
    ) {
      return 'unavailable';
    }
    warn('deleteRemoteAccount', error);
    return 'error';
  } catch (e) {
    warn('deleteRemoteAccount', e);
    return 'error';
  }
}

/**
 * Marque comme lus les messages reçus d’un membre : renseigne la
 * colonne read_at de private_messages (best effort — en cas d’échec,
 * le suivi de lecture côté appareil prend le relais).
 */
export async function markRemoteConversationRead(
  userId: string,
  memberId: string
): Promise<void> {
  if (!supabase || !isUuid(userId) || !isUuid(memberId)) return;
  try {
    await supabase
      .from('private_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('sender_id', memberId)
      .eq('receiver_id', userId)
      .is('read_at', null);
  } catch {
    // Réseau ou policy : le repli local prend le relais.
  }
}

export async function reportRemotePost(
  reporterId: string,
  post: CommunityPost,
  reason: string
): Promise<boolean> {
  if (!supabase || !isUuid(reporterId)) return false;
  try {
    const { error } = await supabase.from('moderation_reports').insert({
      reporter_id: reporterId,
      target_user_id: isUuid(post.authorId) ? post.authorId : null,
      target_post_id: isUuid(post.id) ? post.id : null,
      reason,
    });
    if (error) throw error;
    return true;
  } catch (e) {
    warn('reportRemotePost', e);
    return false;
  }
}

export async function reportRemoteMember(
  reporterId: string,
  targetUserId: string,
  reason: string
): Promise<boolean> {
  if (!supabase || !isUuid(reporterId) || !isUuid(targetUserId)) return false;
  try {
    const { error } = await supabase.from('moderation_reports').insert({
      reporter_id: reporterId,
      target_user_id: targetUserId,
      reason,
    });
    if (error) throw error;
    return true;
  } catch (e) {
    warn('reportRemoteMember', e);
    return false;
  }
}

/* ── Membres réels, amitiés, blocages, messages ────────────────────────── */

const NEUTRAL_TRAITS: TraitScores = {
  creativity: 65,
  logic: 65,
  empathy: 65,
  leadership: 65,
  pragmatism: 65,
  organization: 65,
  spontaneity: 65,
};

export async function fetchRemoteMembers(currentUserId: string): Promise<CommunityMemberProfile[] | null> {
  if (!supabase || !isUuid(currentUserId)) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', currentUserId)
      .limit(100);
    if (error) throw error;
    // B8 : seuls les comptes réellement activés (connexion réussie après
    // confirmation de l’e-mail) sont proposés aux autres membres. Les
    // lignes créées par le trigger pour des inscriptions jamais confirmées
    // n’ont pas le marqueur account_activated et restent invisibles.
    const rows = ((data || []) as ProfileRow[]).filter(
      (r) =>
        (r.privacy_settings as Record<string, unknown> | null)?.account_activated === true
    );

    // Enrichissement : derniers traits de personnalité partagés (si RLS l’autorise).
    const traitsByUser = new Map<string, TraitScores>();
    if (rows.length > 0) {
      try {
        const { data: assessments } = await supabase
          .from('personality_assessments')
          .select('user_id, traits, created_at')
          .in('user_id', rows.map((r) => r.id))
          .order('created_at', { ascending: false });
        (assessments || []).forEach((a) => {
          if (!traitsByUser.has(a.user_id)) {
            traitsByUser.set(a.user_id, a.traits as TraitScores);
          }
        });
      } catch {
        // Traits optionnels.
      }
    }

    return rows.map((row) => {
      const profile = mapProfileRow(row);
      return {
        id: row.id,
        firstName: profile.firstName,
        age: profile.age,
        birthDate: profile.birthDate,
        zodiacSign: profile.zodiacSign,
        city: profile.city,
        bio: profile.bio,
        relationshipGoal: profile.relationshipGoal,
        interests: profile.interests,
        traits: traitsByUser.get(row.id) || { ...NEUTRAL_TRAITS },
        valueArchetype: 'Profil ASTROLIA',
        allowMessagesFrom: profile.privacy.allowMessagesFrom,
      };
    });
  } catch (e) {
    warn('fetchRemoteMembers', e);
    return null;
  }
}

export async function fetchRemoteFriendships(userId: string): Promise<Friendship[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('friendships')
      .select('*')
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return (data || [])
      .filter((r) => r.status !== 'declined')
      .map((r) => {
        const iAmRequester = r.requester_id === userId;
        const memberId = iAmRequester ? r.addressee_id : r.requester_id;
        const status: Friendship['status'] =
          r.status === 'accepted'
            ? 'accepted'
            : iAmRequester
              ? 'pending_sent'
              : 'pending_received';
        return {
          id: r.id,
          memberId,
          intent: (r.intent as Friendship['intent']) || 'friendship',
          status,
          updatedAt: formatPostDate(r.updated_at || r.created_at),
        };
      });
  } catch (e) {
    warn('fetchRemoteFriendships', e);
    return null;
  }
}

export async function sendRemoteFriendRequest(
  userId: string,
  memberId: string,
  intent: 'friendship' | 'romance'
): Promise<Friendship | null> {
  if (!supabase || !isUuid(userId) || !isUuid(memberId)) return null;
  try {
    const { data, error } = await supabase
      .from('friendships')
      .insert({ requester_id: userId, addressee_id: memberId, intent, status: 'pending' })
      .select('*')
      .single();
    if (error) throw error;
    return {
      id: data.id,
      memberId,
      intent,
      status: 'pending_sent',
      updatedAt: formatPostDate(data.updated_at || data.created_at),
    };
  } catch (e) {
    warn('sendRemoteFriendRequest', e);
    return null;
  }
}

export async function respondRemoteFriendRequest(
  friendshipId: string,
  accept: boolean
): Promise<boolean> {
  if (!supabase || !isUuid(friendshipId)) return false;
  try {
    const { error } = await supabase
      .from('friendships')
      .update({ status: accept ? 'accepted' : 'declined', updated_at: new Date().toISOString() })
      .eq('id', friendshipId);
    if (error) throw error;
    return true;
  } catch (e) {
    warn('respondRemoteFriendRequest', e);
    return false;
  }
}

export async function fetchRemoteBlockedIds(userId: string): Promise<string[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('user_blocks')
      .select('blocked_id')
      .eq('blocker_id', userId);
    if (error) throw error;
    return (data || []).map((r) => r.blocked_id as string);
  } catch (e) {
    warn('fetchRemoteBlockedIds', e);
    return null;
  }
}

export async function blockRemoteMember(userId: string, memberId: string): Promise<boolean> {
  if (!supabase || !isUuid(userId) || !isUuid(memberId)) return false;
  try {
    const { error } = await supabase
      .from('user_blocks')
      .upsert(
        { blocker_id: userId, blocked_id: memberId },
        { onConflict: 'blocker_id,blocked_id', ignoreDuplicates: true }
      );
    if (error) throw error;
    return true;
  } catch (e) {
    warn('blockRemoteMember', e);
    return false;
  }
}

export async function unblockRemoteMember(userId: string, memberId: string): Promise<boolean> {
  if (!supabase || !isUuid(userId) || !isUuid(memberId)) return false;
  try {
    const { error } = await supabase
      .from('user_blocks')
      .delete()
      .eq('blocker_id', userId)
      .eq('blocked_id', memberId);
    if (error) throw error;
    return true;
  } catch (e) {
    warn('unblockRemoteMember', e);
    return false;
  }
}

export async function fetchRemoteMessages(userId: string): Promise<PrivateMessage[] | null> {
  if (!supabase || !isUuid(userId)) return null;
  try {
    const { data, error } = await supabase
      .from('private_messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: true })
      .limit(400);
    if (error) throw error;
    return (data || []).map((r) => {
      const mine = r.sender_id === userId;
      return {
        id: r.id,
        memberId: mine ? r.receiver_id : r.sender_id,
        sender: mine ? ('me' as const) : ('them' as const),
        content: r.content,
        createdAt: formatPostDate(r.created_at),
        createdAtIso: r.created_at as string,
        // Suivi de lecture serveur : la table utilise la colonne
        // read_at (horodatage de lecture), pas un booléen.
        isRead: mine ? true : r.read_at != null,
      };
    });
  } catch (e) {
    warn('fetchRemoteMessages', e);
    return null;
  }
}

export async function sendRemoteMessage(
  userId: string,
  memberId: string,
  content: string
): Promise<PrivateMessage | null> {
  if (!supabase || !isUuid(userId) || !isUuid(memberId)) return null;
  try {
    const { data, error } = await supabase
      .from('private_messages')
      .insert({ sender_id: userId, receiver_id: memberId, content })
      .select('*')
      .single();
    if (error) throw error;
    return {
      id: data.id,
      memberId,
      sender: 'me',
      content: data.content,
      createdAt: formatPostDate(data.created_at),
      createdAtIso: data.created_at as string,
      isRead: true,
    };
  } catch (e) {
    warn('sendRemoteMessage', e);
    return null;
  }
}

export { EMPTY_HISTORIES };
