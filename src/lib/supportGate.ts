// ─────────────────────────────────────────────────────────────────────────────
// Astrolia — porte de contribution (« support gate ») : logique PURE.
//
// Modèle (décision de Marilyne, 2026-12-04) : l'application est gratuite
// au début. Après un temps d'utilisation active cumulé (par compte), un
// message demande de contribuer au développement pour continuer — cette
// contribution est obligatoire pour continuer, une seule fois par
// compte : dès qu'elle est confirmée côté serveur, la porte ne se
// referme plus jamais.
//
// GARDE-FOU : la porte ne se ferme QUE si le paiement est réellement
// actif côté serveur (enabled === true, c'est-à-dire clé FedaPay
// présente). Sinon, aucun blocage : les utilisateurs ne doivent jamais
// être enfermés dehors sans moyen de payer.
//
// Ce module ne contient que des fonctions pures + la persistance du
// compteur dans le stockage local rattaché au compte, pour pouvoir être
// testé unitairement (compteur accéléré) hors du navigateur.
// ─────────────────────────────────────────────────────────────────────────────

/** Seuil d'usage actif cumulé avant la demande de contribution : 20 minutes. */
export const SUPPORT_THRESHOLD_SECONDS = 20 * 60;

/** Bornes techniques du montant libre (jamais affichées : depuis la décision du 2026-12-05, aucun prix n'est montré à l'utilisateur). */
export const SUPPORT_MIN_AMOUNT = 50;
export const SUPPORT_MAX_AMOUNT = 100000;

const STORAGE_PREFIX = 'astrolia_support_usage_v1';

export function supportUsageKey(userId: string): string {
  return `${STORAGE_PREFIX}:${userId}`;
}

/** Lit le compteur d'usage cumulé (secondes) du compte, 0 si absent/illisible. */
export function readSupportUsageSeconds(storage: Storage, userId: string): number {
  try {
    const raw = storage.getItem(supportUsageKey(userId));
    const value = raw ? Number(raw) : 0;
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

/** Persiste le compteur d'usage cumulé (secondes) du compte. */
export function writeSupportUsageSeconds(storage: Storage, userId: string, seconds: number): void {
  try {
    storage.setItem(supportUsageKey(userId), String(Math.max(0, Math.floor(seconds))));
  } catch {
    // Stockage indisponible : le compteur repartira de la dernière valeur connue.
  }
}

export interface SupportGateInputs {
  /** Compte réel connecté (ni visiteur, ni mode démo). */
  isAuthenticated: boolean;
  /** Secondes d'usage actif cumulé pour ce compte. */
  usageSeconds: number;
  /** Le paiement est réellement actif côté serveur (clé FedaPay présente). */
  paymentEnabled: boolean | null;
  /** Le compte a déjà contribué (confirmé côté serveur). */
  hasContributed: boolean | null;
}

/**
 * Décision unique de la porte : doit-on bloquer l'utilisation tant que la
 * contribution n'est pas faite ? Toutes les conditions sont nécessaires ;
 * le moindre doute (état serveur inconnu) = pas de blocage.
 */
export function shouldBlockForSupport(inputs: SupportGateInputs): boolean {
  if (!inputs.isAuthenticated) return false;
  if (inputs.hasContributed !== false) return false; // déjà contribué (ou inconnu) : jamais bloqué
  if (inputs.paymentEnabled !== true) return false; // garde-fou : pas de paiement actif = pas de blocage
  return inputs.usageSeconds >= SUPPORT_THRESHOLD_SECONDS;
}

/** Validation d'affichage du montant libre (le serveur revérifie toujours). */
export function isValidSupportAmount(amount: number): boolean {
  return (
    Number.isFinite(amount) &&
    Number.isInteger(amount) &&
    amount >= SUPPORT_MIN_AMOUNT &&
    amount <= SUPPORT_MAX_AMOUNT
  );
}
