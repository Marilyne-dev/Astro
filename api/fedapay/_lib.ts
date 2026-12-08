// ─────────────────────────────────────────────────────────────────────────────
// Astrolia — helpers SERVEUR pour la contribution de soutien FedaPay
// (modèle décidé par Marilyne le 2026-12-04 : usage gratuit au début, puis
// après un temps d'utilisation cumulé, contribution OBLIGATOIRE pour
// continuer — montant écrit librement par l'utilisateur, sans aucun
// prix affiché (décision du 2026-12-05), borné techniquement côté
// serveur, demandée une seule fois par compte). Ce fichier vit dans
// /api : il n'est
// JAMAIS envoyé au navigateur. Les clés secrètes (FedaPay, Supabase
// service_role) ne sont lues que depuis les variables d'environnement
// Vercel.
//
// MODE TEST (sandbox) tant que FEDAPAY_ENVIRONMENT vaut 'sandbox' et que la
// clé est une clé sandbox (sk_sandbox_…) : aucun argent réel ne bouge.
//
// Flux FedaPay (docs.fedapay.com) : POST /transactions →
// POST /transactions/{id}/token → redirection vers l'URL de paiement
// hébergée → confirmation par webhook + revérification via
// GET /transactions/{id} (on ne croit jamais le statut venu de l'URL de
// retour ni du seul corps du webhook).
// ─────────────────────────────────────────────────────────────────────────────

export const SUPPORT_OFFER = {
  item_key: 'soutien',
  currency: 'XOF',
  // Montant LIBRE choisi par l'utilisateur, borné côté serveur :
  // jamais en dessous du minimum, jamais au-delà du plafond prudent.
  minAmount: 50,
  maxAmount: 100000,
  description: 'Astrolia — Contribution de soutien au développement',
};

/** Ancien modèle (déblocage fixe « premium ») : ces paiements comptent aussi comme soutien. */
export const LEGACY_PREMIUM_ITEM_KEY = 'premium';

/**
 * Valide un montant de contribution venu du client.
 * Accepte un nombre ou une chaîne numérique ; exige un entier dans
 * [minAmount, maxAmount]. Renvoie le montant entier, ou null si invalide.
 */
export function validateSupportAmount(raw: unknown): number | null {
  const value = typeof raw === 'string' ? Number(raw.trim()) : raw;
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (!Number.isInteger(value)) return null;
  if (value < SUPPORT_OFFER.minAmount || value > SUPPORT_OFFER.maxAmount) return null;
  return value;
}

function env(name: string): string | undefined {
  const value = (globalThis as any).process?.env?.[name];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function siteUrl(): string {
  return (env('APP_SITE_URL') || 'https://astro-seven-red.vercel.app').replace(/\/$/, '');
}

export function supabaseUrl(): string | undefined {
  return env('SUPABASE_URL') || env('VITE_SUPABASE_URL');
}

export function supabaseServiceKey(): string | undefined {
  return env('SUPABASE_SERVICE_ROLE_KEY');
}

/**
 * Clé anon (publique) du projet Supabase. Elle suffit comme « apikey » pour
 * l'endpoint d'authentification : ce qui prouve l'identité, c'est le jeton
 * d'accès de l'utilisateur passé en Bearer, pas la clé du projet.
 */
export function supabaseAnonKey(): string | undefined {
  return env('SUPABASE_ANON_KEY') || env('VITE_SUPABASE_ANON_KEY');
}

export function fedapayKey(): string | undefined {
  return env('FEDAPAY_SECRET_KEY');
}

export function fedapayBaseUrl(): string {
  return env('FEDAPAY_ENVIRONMENT') === 'live'
    ? 'https://api.fedapay.com/v1'
    : 'https://sandbox-api.fedapay.com/v1';
}

/** Recherche récursive d'une clé dans une réponse JSON (formes imbriquées type { "v1/transaction": { … } }). */
export function deepFind(data: any, keys: string[]): any {
  if (!data || typeof data !== 'object') return null;
  for (const key of keys) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') return data[key];
  }
  for (const value of Object.values(data)) {
    if (value && typeof value === 'object') {
      const found = deepFind(value, keys);
      if (found !== null) return found;
    }
  }
  return null;
}

async function fedapayFetch(path: string, init?: RequestInit): Promise<any> {
  const key = fedapayKey();
  if (!key) throw new Error('FEDAPAY_SECRET_KEY absente côté serveur');
  const response = await fetch(`${fedapayBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${key}`,
      ...(init?.headers || {}),
    },
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`FedaPay ${path} → HTTP ${response.status} : ${JSON.stringify(json)?.slice(0, 300)}`);
  }
  return json;
}

/** Crée la transaction FedaPay et renvoie { id, url } du lien de paiement hébergé. */
export async function createFedapayPaymentLink(
  customer: {
    email: string;
    firstname: string;
    lastname: string;
  },
  amount: number,
): Promise<{ id: string; url: string }> {
  const created = await fedapayFetch('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      description: SUPPORT_OFFER.description,
      amount,
      currency: { iso: SUPPORT_OFFER.currency },
      callback_url: `${siteUrl()}/`,
      customer,
    }),
  });
  const transactionId = deepFind(created, ['id']);
  if (!transactionId) throw new Error('Réponse FedaPay sans identifiant de transaction');

  const token = await fedapayFetch(`/transactions/${transactionId}/token`, { method: 'POST' });
  const url = deepFind(token, ['url']);
  if (!url) throw new Error('Réponse FedaPay sans lien de paiement');
  return { id: String(transactionId), url };
}

/** Relit l'état RÉEL d'une transaction directement chez FedaPay. */
export async function retrieveFedapayTransaction(
  transactionId: string,
): Promise<{ status: string; amount: number | null } | null> {
  try {
    const json = await fedapayFetch(`/transactions/${transactionId}`, { method: 'GET' });
    const status = deepFind(json, ['status']);
    if (!status) return null;
    const amount = deepFind(json, ['amount']);
    return { status: String(status), amount: amount !== null ? Number(amount) : null };
  } catch {
    return null;
  }
}

/**
 * Vérifie l'utilisateur Supabase à partir de son jeton d'accès (Authorization: Bearer …).
 *
 * Correctif rapport v5, n°2 : cette fonction exigeait la clé service_role
 * comme « apikey ». Or cette variable n'est pas présente dans
 * l'environnement Vercel du projet → elle renvoyait null pour TOUT le
 * monde, et des utilisatrices bien connectées recevaient « Connectez-vous
 * à votre compte pour contribuer ». La vérification d'un jeton utilisateur
 * n'a pas besoin de la clé service : la clé ANON (publique, déjà présente
 * dans l'environnement pour le bundle client) suffit comme apikey,
 * l'identité étant prouvée par le jeton Bearer de l'utilisateur, validé
 * par le serveur d'authentification Supabase. La clé service reste
 * utilisée quand elle existe (comportement inchangé) et reste requise
 * pour les écritures PostgREST serveur (supabaseRest).
 */
export async function getSupabaseUser(accessToken: string): Promise<{ id: string; email: string; name: string } | null> {
  const url = supabaseUrl();
  const key = supabaseServiceKey() || supabaseAnonKey();
  if (!url || !key || !accessToken) return null;
  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) return null;
    const user = await response.json();
    if (!user?.id) return null;
    const name =
      user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Client';
    return { id: user.id, email: user.email || '', name };
  } catch {
    return null;
  }
}

/** Appel PostgREST avec la clé service_role (contourne la RLS : réservé au serveur). */
export async function supabaseRest(path: string, init?: RequestInit): Promise<any> {
  const url = supabaseUrl();
  const key = supabaseServiceKey();
  if (!url || !key) throw new Error('Supabase non configuré côté serveur (SUPABASE_SERVICE_ROLE_KEY absente)');
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(init?.headers || {}),
    },
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Supabase REST ${path} → HTTP ${response.status} : ${text.slice(0, 300)}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

/**
 * Vérifie la signature d'un webhook FedaPay (en-tête X-FEDAPAY-SIGNATURE,
 * schéma « t=<horodatage>,v1=<hmac> » des bibliothèques officielles).
 * Sans secret configuré, renvoie true : la protection repose alors
 * entièrement sur la revérification via l'API FedaPay.
 */
export async function verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): Promise<boolean> {
  const secret = env('FEDAPAY_WEBHOOK_SECRET');
  if (!secret) return true;
  if (!signatureHeader) return false;
  let timestamp: string | null = null;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(',')) {
    const [k, v] = part.trim().split('=', 2);
    if (k === 't') timestamp = v;
    if (k === 'v1') signatures.push(v);
  }
  if (!timestamp || signatures.length === 0) return false;
  const crypto = await import('node:crypto');
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  return signatures.some((sig) => {
    try {
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    } catch {
      return false;
    }
  });
}

/** Extrait le jeton Bearer d'une requête. */
export function bearerToken(req: any): string | null {
  const header = req?.headers?.authorization || req?.headers?.Authorization;
  if (typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}
