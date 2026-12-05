import React, { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { startSupportCheckout } from '../lib/payments';
import { isValidSupportAmount } from '../lib/supportGate';

// ─────────────────────────────────────────────────────────────────────────────
// Formulaire « Aider l'application » — partagé entre la page
// « Aider l'application » et le message affiché après un temps
// d'utilisation.
//
// Décision de Marilyne (2026-12-05) : AUCUN montant n'est affiché —
// ni boutons de prix, ni minimum, ni exemple chiffré — pour ne pas
// donner l'impression de forcer les gens à donner une somme précise.
// La personne écrit elle-même, dans un seul champ libre, le montant
// qu'elle veut donner. La validation technique existe toujours (côté
// client et côté serveur), mais les messages d'erreur ne montrent
// aucun chiffre. Le paiement se fait sur la page sécurisée de FedaPay.
// ─────────────────────────────────────────────────────────────────────────────

export const SupportContributionForm: React.FC = () => {
  const [custom, setCustom] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amount = Number(custom);
  const valid = custom.trim() !== '' && isValidSupportAmount(amount);

  const handleContribute = async () => {
    setError(null);
    if (!valid) {
      setError(
        'Ce montant ne peut pas être traité par le paiement Mobile Money. Essayez un autre montant.',
      );
      return;
    }
    setLoading(true);
    try {
      const result = await startSupportCheckout(amount);
      if (result.payment_url) {
        // Redirection vers la page de paiement sécurisée de FedaPay.
        window.location.href = result.payment_url;
        return;
      }
      throw new Error("Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
    } catch (e: any) {
      setError(e?.message || "Le paiement n'a pas pu démarrer. Aucun montant n'a été débité.");
      setLoading(false);
    }
  };

  return (
    <div>
      <label htmlFor="support-amount" className="text-sm text-slate-600">
        Écrivez le montant de votre aide, en francs CFA :
      </label>
      <input
        id="support-amount"
        type="number"
        inputMode="numeric"
        value={custom}
        onChange={(e) => {
          setCustom(e.target.value);
          setError(null);
        }}
        placeholder="Le montant que vous voulez donner"
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none"
      />

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      <button
        type="button"
        onClick={handleContribute}
        disabled={loading}
        className="mt-4 w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-600 transition-colors disabled:opacity-60"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Redirection vers FedaPay…
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Heart className="w-4 h-4" />
            Aider l'application
          </span>
        )}
      </button>

      <p className="mt-3 text-xs text-slate-400 text-center">
        Paiement sécurisé par FedaPay : MTN Mobile Money, Moov Money et carte bancaire.
      </p>
    </div>
  );
};
