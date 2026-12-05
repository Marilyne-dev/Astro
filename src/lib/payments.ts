// ─────────────────────────────────────────────────────────────────────────────
// Astrolia — contributions de soutien FedaPay côté client.
// Le navigateur ne connaît JAMAIS la clé FedaPay : il appelle les fonctions
// serveur /api/fedapay/* avec le jeton de session Supabase de l'utilisateur.
// Le montant est écrit librement par l'utilisateur (aucun prix n'est
// affiché — décision du 2026-12-05) et validé côté serveur. Le serveur
// crée la transaction, FedaPay
// héberge le paiement, puis le serveur confirme la contribution (webhook +
// revérification via l'API).
// ─────────────────────────────────────────────────────────────────────────────
import { supabase } from './supabase';

export interface PaymentRecord {
  id: string;
  item_key: string;
  amount: number;
  currency: string;
  status: 'pending' | 'approved' | 'declined' | 'canceled' | 'refunded' | string;
  paid_at: string | null;
  created_at: string;
}

export interface PaymentStatus {
  /** Le compte a déjà contribué (à ne plus jamais bloquer). */
  supporter: boolean;
  /** Alias historique de supporter. */
  premium: boolean;
  /** Le paiement est réellement actif côté serveur (clé FedaPay présente). */
  enabled: boolean;
  payments: PaymentRecord[];
}

async function authHeaders(): Promise<Record<string, string> | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

/** État de soutien du compte connecté (relu depuis le serveur). */
export async function fetchPremiumStatus(): Promise<PaymentStatus | null> {
  const headers = await authHeaders();
  if (!headers) return null;
  try {
    const response = await fetch('/api/fedapay/status', { headers });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Démarre une contribution du montant choisi : renvoie l'URL de la page
 * de paiement hébergée par FedaPay vers laquelle rediriger l'utilisateur.
 */
export async function startSupportCheckout(
  amount: number,
): Promise<{ payment_url?: string }> {
  const headers = await authHeaders();
  if (!headers) {
    throw new Error('Connectez-vous à votre compte pour contribuer.');
  }
  const response = await fetch('/api/fedapay/checkout', {
    method: 'POST',
    headers,
    body: JSON.stringify({ amount }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
  }
  return data;
}
