// ─────────────────────────────────────────────────────────────────────────────
// Astrolia — paiements FedaPay côté client.
// Le navigateur ne connaît JAMAIS la clé FedaPay : il appelle les fonctions
// serveur /api/fedapay/* avec le jeton de session Supabase de l'utilisateur.
// Le serveur crée la transaction, FedaPay héberge le paiement, puis le
// serveur confirme le déblocage (webhook + revérification via l'API).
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
  premium: boolean;
  payments: PaymentRecord[];
}

async function authHeaders(): Promise<Record<string, string> | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

/** État des déblocages du compte connecté (relu depuis le serveur). */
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
 * Démarre le paiement : renvoie l'URL de la page de paiement hébergée
 * par FedaPay vers laquelle rediriger l'utilisateur.
 */
export async function startPremiumCheckout(): Promise<{ payment_url?: string; already_unlocked?: boolean }> {
  const headers = await authHeaders();
  if (!headers) {
    throw new Error('Connectez-vous à votre compte pour débloquer le Premium.');
  }
  const response = await fetch('/api/fedapay/checkout', { method: 'POST', headers, body: JSON.stringify({}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
  }
  return data;
}
