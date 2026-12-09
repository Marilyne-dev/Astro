export type ZodiacSignName =
  | 'Bélier'
  | 'Taureau'
  | 'Gémeaux'
  | 'Cancer'
  | 'Lion'
  | 'Vierge'
  | 'Balance'
  | 'Scorpion'
  | 'Sagittaire'
  | 'Capricorne'
  | 'Verseau'
  | 'Poissons';

export type AstroElement = 'Feu' | 'Terre' | 'Air' | 'Eau';

export interface ZodiacSignDetail {
  name: ZodiacSignName;
  symbol: string;
  element: AstroElement;
  dateRange: string;
  rulingPlanet: string;
  summary: string;
  strengths: string[];
  challenges: string[];
  personalizedAdvice: string;
  naturalMatches: ZodiacSignName[];
}

export interface PrivacySettings {
  profilePublic: boolean;
  showBirthDate: boolean;
  showZodiac: boolean;
  showCity: boolean;
  showTestResults: boolean;
  allowMessagesFrom: 'friends_only' | 'everyone';
}

export interface TraitScores {
  creativity: number;
  logic: number;
  empathy: number;
  leadership: number;
  pragmatism: number;
  organization: number;
  spontaneity: number;
}

export interface CareerMatch {
  domain: string;
  roles: string;
  score: number;
  rationale: string;
}

export interface PersonalityResult {
  id: string;
  createdAt: string;
  traits: TraitScores;
  dominantArchetype: string;
  archetypeSummary: string;
  careerMatches: CareerMatch[];
  strengths: string[];
  growthAreas: string[];
  suggestedHobbies: string[];
  /** Questionnaire par blocs : nombre de réponses ayant servi au calcul. */
  answeredCount?: number;
  /** Nombre total de questions du parcours (adaptatif) au moment du calcul. */
  questionsTotal?: number;
  /** Traits mesurés avec peu de réponses : pourcentage à confirmer. */
  lowCoverageTraits?: (keyof TraitScores)[];
  /** Traits qu’aucune réponse ne permettait de mesurer (valeur neutre affichée à titre interne uniquement). */
  unmeasuredTraits?: (keyof TraitScores)[];
}

/**
 * Brouillon du questionnaire de personnalité : réponses enregistrées au fur
 * et à mesure pour pouvoir reprendre après une interruption (point 2 des
 * retours utilisateurs du 2026-12-04). Stocké par identité (local) et, pour
 * un compte connecté, synchronisé côté serveur.
 */
export interface QuestionnaireDraft {
  answers: Record<string, string | string[] | number>;
  /** Bloc (groupe de 5 questions) à reprendre : on repart au début du bloc en cours. */
  blockIndex: number;
  updatedAt: string;
}

export interface QuoteReflectionResult {
  id: string;
  createdAt: string;
  selectedQuoteIds: string[];
  valueArchetype: string;
  summary: string;
  dimensions: {
    idealism: number;
    pragmatism: number;
    humanism: number;
    introspection: number;
  };
}

export interface AcademicResult {
  id: string;
  createdAt: string;
  grades: Record<string, string>;
  aptitudes: string[];
  orientations: {
    career: string;
    field: string;
    relevance: number;
    explanation: string;
  }[];
}

export interface CognitiveResult {
  id: string;
  createdAt: string;
  logicScore: number;
  verbalScore: number;
  spatialScore: number;
  overallScore: number;
  elapsedSeconds: number;
  profileLabel: string;
  summary: string;
}

export interface AstroCompatibilityCheck {
  id: string;
  createdAt: string;
  partnerName: string;
  partnerBirthDate: string;
  partnerSign: ZodiacSignName;
  romanticScore: number;
  friendshipScore: number;
  dynamicTitle: string;
  explanation: string;
  synergies: string[];
  watchouts: string[];
}

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  targetPage: AppRoute;
  isRead: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  birthDate: string; // YYYY-MM-DD
  /** Heure de naissance locale "HH:MM" (optionnel, pour le thème natal complet). */
  birthTime?: string;
  /** Lieu de naissance (optionnel, pour le thème natal complet). */
  birthPlaceName?: string;
  birthLatitude?: number;
  birthLongitude?: number;
  /** Décalage UTC du lieu de naissance, en minutes. */
  birthUtcOffsetMinutes?: number;
  /**
   * Faux quand la date de naissance n’a jamais été réellement fournie
   * (ex. inscription via Google : la date affichée est alors la valeur
   * par défaut 2000-01-01 et le signe correspondant est provisoire).
   */
  birthDateProvided?: boolean;
  age: number;
  zodiacSign: ZodiacSignName;
  city: string;
  bio: string;
  relationshipGoal: 'friendship' | 'romance' | 'both';
  interests: string[];
  xp: number;
  unlockedBadgeCodes: string[];
  joinedCommunityIds: string[];
  blockedUserIds: string[];
  privacy: PrivacySettings;
  createdAt: string;
}

export interface Community {
  id: string;
  slug: string;
  name: string;
  category: 'astrology' | 'interest' | 'career';
  zodiacFilter?: ZodiacSignName;
  relatedTrait?: keyof TraitScores;
  description: string;
  memberCount: number;
  coverImage: string;
}

export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  authorSign: ZodiacSignName;
  content: string;
  topicTag: string;
  imageUrl?: string;
  likesCount: number;
  likedByMe?: boolean;
  isReported?: boolean;
  createdAt: string;
  /** Nombre de commentaires connus (chargés ou comptés côté serveur). */
  commentsCount?: number;
}

/** Commentaire sous une publication de communauté (rapport v5, M6). */
export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorSign: ZodiacSignName;
  content: string;
  createdAt: string;
}

export interface CommunityMemberProfile {
  id: string;
  firstName: string;
  age: number;
  birthDate: string;
  zodiacSign: ZodiacSignName;
  city: string;
  bio: string;
  relationshipGoal: 'friendship' | 'romance' | 'both';
  interests: string[];
  traits: TraitScores;
  valueArchetype: string;
  allowMessagesFrom: 'friends_only' | 'everyone';
}

export interface Friendship {
  id: string;
  memberId: string;
  intent: 'friendship' | 'romance';
  status: 'pending_sent' | 'pending_received' | 'accepted';
  updatedAt: string;
}

export interface PrivateMessage {
  id: string;
  memberId: string;
  sender: 'me' | 'them';
  content: string;
  createdAt: string;
  /** Horodatage ISO brut (tri et calcul des non-lus, M8). */
  createdAtIso?: string;
  /** Pour les messages reçus : lu ou non (centre de notifications, M8). */
  isRead?: boolean;
}

export interface ContactSubmission {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type AppRoute =
  | 'accueil'
  | 'auth'
  | 'dashboard'
  | 'resultats'
  | 'questionnaire'
  | 'citations'
  | 'astrologie'
  | 'scolaire'
  | 'cognitif'
  | 'communautes'
  | 'rencontres'
  | 'tarifs'
  | 'profil'
  | 'mentions-legales'
  | 'cgu'
  | 'confidentialite'
  | 'introuvable';

/* ── Thème natal complet (Phase 2) ─────────────────────────────────────── */

export type PlanetKey =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn';

export interface PlanetPlacement {
  key: PlanetKey;
  label: string;
  glyph: string;
  /** Longitude écliptique géocentrique, 0–360°. */
  longitude: number;
  sign: ZodiacSignName;
  /** Degré dans le signe, 0–30 (décimal). */
  degreeInSign: number;
  /** Maison (système de maisons égales à partir de l’ascendant), 1–12. */
  house: number;
  retrograde: boolean;
  interpretation: string;
}

export interface NatalHouse {
  house: number;
  /** Longitude de la cuspide (maisons égales), 0–360°. */
  longitude: number;
  sign: ZodiacSignName;
  theme: string;
}

export interface NatalChart {
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  utcOffsetMinutes: number;
  sunSign: ZodiacSignName;
  moonSign: ZodiacSignName;
  ascendantSign: ZodiacSignName;
  ascendantLongitude: number;
  midheavenLongitude: number;
  midheavenSign: ZodiacSignName;
  planets: PlanetPlacement[];
  houses: NatalHouse[];
  ascendantInterpretation: string;
  moonInterpretation: string;
}
