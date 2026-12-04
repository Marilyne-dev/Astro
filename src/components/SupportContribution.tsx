import React, { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { startSupportCheckout } from '../lib/payments';
import {
  SUPPORT_MAX_AMOUNT,
  SUPPORT_MIN_AMOUNT,
  SUPPORT_QUICK_AMOUNTS,
  isValidSupportAmount,
} from '../lib/supportGate';

// ─────────────────────────────────────────────────────────────────────────────
// Formulaire de contribution de soutien (montant libre) — partagé entre
// la page « Soutenir Astrolia » et le message de contribution affiché
// après un temps d'utilisation. Le montant est choisi par l'utilisateur
// (minimum 50 FCFA) et revérifié côté serveur ; le paiement se fait sur
// la page sécurisée de FedaPay.
// ─────────────────────────────────────────────────────────────────────────────

export const SupportContributionForm: React.FC = () => {
  const [selected, setSelected] = useState<number>(SUPPORT_QUICK_AMOUNTS[1]);
  const [custom, setCustom] = useState<string>('');
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amount = useCustom ? Number(custom) : selected;
  const valid = isValidSupportAmount(amount);

  const handleContribute = async () => {
    setError(null);
    if (!valid) {
      setError(
        `Le montant doit être un nombre entier entre ${SUPPORT_MIN_AMOUNT} et ${SUPPORT_MAX_AMOUNT.toLocaleString('fr-FR')} FCFA.`,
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

  const quickButtonClass = (active: boolean) =>
    `rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
      active
        ? 'border-amber-500 bg-amber-500 text-white'
        : 'border-amber-300 bg-white text-amber-800 hover:bg-amber-400/10'
    }`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {SUPPORT_QUICK_AMOUNTS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setUseCustom(false);
              setSelected(value);
              setError(null);
            }}
            className={quickButtonClass(!useCustom && selected === value)}
          >
            {value} FCFA
          </button>
        ))}
        <button
          type="button"
          onClick={() => setUseCustom(true)}
          className={quickButtonClass(useCustom)}
        >
          Autre montant
        </button>
      </div>

      {useCustom && (
        <div className="mt-3">
          <label htmlFor="support-custom-amount" className="text-sm text-slate-600">
            Votre montant (minimum {SUPPORT_MIN_AMOUNT} FCFA) :
          </label>
          <input
            id="support-custom-amount"
            type="number"
            inputMode="numeric"
            min={SUPPORT_MIN_AMOUNT}
            max={SUPPORT_MAX_AMOUNT}
            step={1}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Ex. 500"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none"
          />
        </div>
      )}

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
            Contribuer{valid ? ` — ${amount.toLocaleString('fr-FR')} FCFA` : ''}
          </span>
        )}
      </button>

      <p className="mt-3 text-xs text-slate-400 text-center">
        Paiement sécurisé par FedaPay : MTN Mobile Money, Moov Money et carte bancaire.
      </p>
    </div>
  );
};
