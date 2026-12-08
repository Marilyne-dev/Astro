// GET /api/fedapay/status — état de soutien du compte connecté.
// Resynchronise au passage les paiements encore « pending » en relisant
// leur état réel chez FedaPay (filet de sécurité si un webhook a été
// manqué). Le statut est en base : il se retrouve après reconnexion.
//
// Réponse :
//  - enabled  : le paiement est-il réellement actif côté serveur (clé
//    FedaPay présente) ? Le blocage « contribution » de l'interface ne
//    doit s'activer QUE si enabled vaut true — sinon les utilisateurs
//    seraient bloqués sans aucun moyen de payer.
//  - supporter / premium : le compte a-t-il déjà contribué (paiement
//    « soutien » confirmé, ou ancien paiement « premium ») ? Si oui, on
//    ne lui redemande plus jamais de contribution.
import {
  LEGACY_PREMIUM_ITEM_KEY,
  SUPPORT_OFFER,
  bearerToken,
  fedapayKey,
  getSupabaseUser,
  retrieveFedapayTransaction,
  supabaseRest,
} from './_lib.js';

async function syncPayment(payment: any): Promise<any> {
  if (payment.status !== 'pending' || !payment.fedapay_transaction_id) return payment;
  const tx = await retrieveFedapayTransaction(payment.fedapay_transaction_id);
  if (!tx) return payment;

  let patch: Record<string, any> | null = null;
  if (tx.status === 'approved') {
    // Garde-fou : le montant payé doit être exactement celui attendu.
    if (tx.amount !== null && tx.amount !== Number(payment.amount)) return payment;
    patch = { status: 'approved', paid_at: new Date().toISOString() };
  } else if (['declined', 'canceled', 'refunded'].includes(tx.status)) {
    patch = { status: tx.status };
  }
  if (!patch) return payment;

  patch.updated_at = new Date().toISOString();
  await supabaseRest(`payments?id=eq.${payment.id}`, { method: 'PATCH', body: JSON.stringify(patch) });
  return { ...payment, ...patch };
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.status(405).json({ message: 'Méthode non autorisée.' });
    return;
  }

  const token = bearerToken(req);
  const user = token ? await getSupabaseUser(token) : null;
  if (!user) {
    res.status(401).json({ message: 'Connectez-vous à votre compte.' });
    return;
  }

  try {
    const rows = await supabaseRest(
      `payments?user_id=eq.${user.id}&select=id,item_key,amount,currency,status,paid_at,created_at&order=created_at.desc&limit=20`,
    );
    const payments = [];
    for (const row of Array.isArray(rows) ? rows : []) {
      payments.push(await syncPayment(row));
    }
    const supporter = payments.some(
      (p) =>
        (p.item_key === SUPPORT_OFFER.item_key || p.item_key === LEGACY_PREMIUM_ITEM_KEY) &&
        p.status === 'approved',
    );
    res.status(200).json({ premium: supporter, supporter, enabled: !!fedapayKey(), payments });
  } catch (error: any) {
    // Magasin des paiements illisible (clé service_role absente de
    // l'environnement, ou table pas encore créée) : on répond quand même
    // l'état RÉELLEMENT connu — paiement non activé tant qu'aucune clé
    // FedaPay n'est branchée, aucune contribution enregistrée — au lieu
    // d'une erreur 500. L'utilisatrice connectée arrive ainsi à l'étape
    // normale (le formulaire, puis le message « pas encore activé » au
    // moment de payer), et la porte de contribution reste ouverte
    // (enabled = false → aucun blocage), comme prévu par le garde-fou.
    console.error('FedaPay status Astrolia (dégradé) :', error?.message || error);
    res.status(200).json({
      premium: false,
      supporter: false,
      enabled: !!fedapayKey(),
      payments: [],
    });
  }
}
