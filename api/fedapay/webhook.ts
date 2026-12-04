// POST /api/fedapay/webhook — réception des événements FedaPay.
// URL à déclarer dans le tableau de bord FedaPay → Webhooks :
//   https://astro-seven-red.vercel.app/api/fedapay/webhook
// La décision de débloquer se prend UNIQUEMENT sur l'état relu via l'API
// FedaPay (GET /transactions/{id}), jamais sur le seul corps du webhook.
import {
  retrieveFedapayTransaction,
  supabaseRest,
  verifyWebhookSignature,
} from './_lib.js';

// Corps brut indispensable pour vérifier la signature.
export const config = { api: { bodyParser: false } };

async function readRawBody(req: any): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Méthode non autorisée.' });
    return;
  }

  const rawBody = await readRawBody(req);
  const signature = req.headers['x-fedapay-signature'];

  if (!(await verifyWebhookSignature(rawBody, signature))) {
    res.status(400).json({ message: 'Signature invalide' });
    return;
  }

  let event: any = null;
  try {
    event = JSON.parse(rawBody);
  } catch {
    res.status(400).json({ message: 'Payload illisible' });
    return;
  }

  const entity = event?.entity ?? event?.data ?? {};
  const transactionId = entity?.id;
  if (!transactionId) {
    res.status(200).json({ received: true });
    return;
  }

  try {
    const rows = await supabaseRest(
      `payments?fedapay_transaction_id=eq.${encodeURIComponent(String(transactionId))}&select=*`,
    );
    const payment = Array.isArray(rows) ? rows[0] : null;
    if (!payment) {
      res.status(200).json({ received: true });
      return;
    }
    if (payment.status === 'approved') {
      res.status(200).json({ received: true });
      return;
    }

    const tx = await retrieveFedapayTransaction(String(transactionId));
    if (!tx) {
      // Relecture impossible : 500 pour que FedaPay réessaie plus tard.
      res.status(500).json({ message: 'Vérification temporairement impossible' });
      return;
    }

    let patch: Record<string, any> | null = null;
    if (tx.status === 'approved') {
      if (tx.amount !== null && tx.amount !== Number(payment.amount)) {
        console.warn('FedaPay Astrolia : montant incohérent, déblocage refusé', payment.id, tx.amount);
        res.status(200).json({ received: true });
        return;
      }
      patch = { status: 'approved', paid_at: new Date().toISOString() };
    } else if (['declined', 'canceled', 'refunded'].includes(tx.status)) {
      patch = { status: tx.status };
    }

    if (patch) {
      patch.updated_at = new Date().toISOString();
      await supabaseRest(`payments?id=eq.${payment.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }

    res.status(200).json({ received: true });
  } catch (error: any) {
    console.error('FedaPay webhook Astrolia :', error?.message || error);
    res.status(500).json({ message: 'Erreur interne' });
  }
}
