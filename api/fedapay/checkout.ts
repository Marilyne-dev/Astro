// POST /api/fedapay/checkout — démarre une contribution de soutien.
// Le montant est écrit librement par l'utilisateur (aucun prix affiché
// côté interface), mais il est VALIDÉ côté serveur : entier dans les
// bornes techniques, sinon refus — avec un message neutre qui ne montre
// aucun chiffre (décision de Marilyne, 2026-12-05).
// La contribution est enregistrée (table public.payments, item_key
// « soutien », via service_role) et le serveur renvoie l'URL de la page de
// paiement hébergée par FedaPay. La clé secrète FedaPay ne quitte jamais
// le serveur.
import {
  SUPPORT_OFFER,
  bearerToken,
  createFedapayPaymentLink,
  fedapayKey,
  getSupabaseUser,
  supabaseRest,
  validateSupportAmount,
} from './_lib.js';

/** Corps de requête : JSON déjà parsé par Vercel, ou chaîne à parser. */
function readBody(req: any): any {
  const body = req?.body;
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Méthode non autorisée.' });
    return;
  }

  const token = bearerToken(req);
  const user = token ? await getSupabaseUser(token) : null;
  if (!user) {
    res.status(401).json({ message: 'Connectez-vous à votre compte pour contribuer.' });
    return;
  }

  // Montant libre, mais borné techniquement : c'est le serveur qui
  // décide ce qui est acceptable — jamais de montant nul, négatif ou
  // déraisonnable. Le message de refus ne montre aucun chiffre.
  const amount = validateSupportAmount(readBody(req)?.amount);
  if (amount === null) {
    res.status(400).json({
      message: 'Ce montant ne peut pas être traité par le paiement Mobile Money. Essayez un autre montant.',
    });
    return;
  }

  try {
    if (!fedapayKey()) {
      res.status(503).json({ message: "Le paiement en ligne n'est pas encore activé. Réessayez plus tard." });
      return;
    }

    // Contribution locale en attente (chaque contribution est un nouveau
    // paiement : on peut contribuer plusieurs fois si on le souhaite).
    const rows = await supabaseRest('payments', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: user.id,
        item_key: SUPPORT_OFFER.item_key,
        amount,
        currency: SUPPORT_OFFER.currency,
        status: 'pending',
      }),
    });
    const payment = Array.isArray(rows) ? rows[0] : rows;
    if (!payment?.id) throw new Error('Création du paiement local impossible');

    const parts = user.name.trim().split(/\s+/, 2);
    const link = await createFedapayPaymentLink(
      {
        email: user.email,
        firstname: parts[0] || 'Client',
        lastname: parts[1] || parts[0] || 'Astrolia',
      },
      amount,
    );

    await supabaseRest(`payments?id=eq.${payment.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ fedapay_transaction_id: link.id, updated_at: new Date().toISOString() }),
    });

    res.status(200).json({ payment_url: link.url, payment_id: payment.id });
  } catch (error: any) {
    console.error('FedaPay checkout Astrolia :', error?.message || error);
    res.status(502).json({
      message: "Le paiement n'a pas pu démarrer. Aucun montant n'a été débité. Réessayez dans un instant.",
    });
  }
}
