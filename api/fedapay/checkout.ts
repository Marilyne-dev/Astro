// POST /api/fedapay/checkout — démarre le paiement du déblocage Premium
// (200 FCFA, montant imposé côté serveur). Crée la transaction chez
// FedaPay, enregistre le paiement (table public.payments, via service_role)
// et renvoie l'URL de la page de paiement hébergée par FedaPay.
// La clé secrète FedaPay ne quitte jamais le serveur.
import {
  PREMIUM_OFFER,
  bearerToken,
  createFedapayPaymentLink,
  fedapayKey,
  getSupabaseUser,
  supabaseRest,
} from './_lib.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Méthode non autorisée.' });
    return;
  }

  const token = bearerToken(req);
  const user = token ? await getSupabaseUser(token) : null;
  if (!user) {
    res.status(401).json({ message: 'Connectez-vous à votre compte pour débloquer le Premium.' });
    return;
  }

  try {
    // Déjà débloqué ?
    const existing = await supabaseRest(
      `payments?user_id=eq.${user.id}&item_key=eq.${PREMIUM_OFFER.item_key}&status=eq.approved&select=id&limit=1`,
    );
    if (Array.isArray(existing) && existing.length > 0) {
      res.status(200).json({ already_unlocked: true, message: 'Le Premium est déjà débloqué sur votre compte.' });
      return;
    }

    if (!fedapayKey()) {
      res.status(503).json({ message: "Le paiement en ligne n'est pas encore activé. Réessayez plus tard." });
      return;
    }

    // Paiement local en attente
    const rows = await supabaseRest('payments', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: user.id,
        item_key: PREMIUM_OFFER.item_key,
        amount: PREMIUM_OFFER.amount,
        currency: PREMIUM_OFFER.currency,
        status: 'pending',
      }),
    });
    const payment = Array.isArray(rows) ? rows[0] : rows;
    if (!payment?.id) throw new Error('Création du paiement local impossible');

    const parts = user.name.trim().split(/\s+/, 2);
    const link = await createFedapayPaymentLink({
      email: user.email,
      firstname: parts[0] || 'Client',
      lastname: parts[1] || parts[0] || 'Astrolia',
    });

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
