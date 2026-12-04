import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Crown, Loader2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { fetchPremiumStatus, startPremiumCheckout } from '../lib/payments';

// ─────────────────────────────────────────────────────────────────────────────
// Page Tarifs Astrolia — gratuit / Premium à 200 FCFA (paiement UNIQUE,
// pas d'abonnement). Retour de FedaPay : l'utilisateur revient sur le site
// avec ?id=<transaction>&status=<statut>. Le statut dans l'URL n'est
// JAMAIS cru sur parole : l'état réel est relu auprès du serveur, qui
// lui-même revérifie chez FedaPay.
// ─────────────────────────────────────────────────────────────────────────────

type ReturnState =
  | { kind: 'none' }
  | { kind: 'checking' }
  | { kind: 'success' }
  | { kind: 'failed' };

const FREE_FEATURES = [
  'Thème natal de base : Soleil, Lune et Ascendant',
  '1 test de personnalité complet',
  'Découverte des communautés de votre signe',
  '1 analyse de compatibilité par jour',
];

const PREMIUM_FEATURES = [
  'Thème natal complet et détaillé, toutes planètes et maisons',
  'Tous les tests, résultats détaillés et sauvegardés',
  'Compatibilités illimitées et détaillées',
  'Participation complète aux communautés et aux rencontres',
  'Toutes les fonctions avancées d’Astrolia',
];

export const PricingPage: React.FC = () => {
  const { navigate } = useApp();
  const [premium, setPremium] = useState<boolean | null>(null);
  const [hasAccount, setHasAccount] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [returnState, setReturnState] = useState<ReturnState>({ kind: 'none' });
  const pollRef = useRef<number | null>(null);

  const refresh = useCallback(async (): Promise<boolean> => {
    const status = await fetchPremiumStatus();
    if (status) {
      setPremium(status.premium);
      return status.premium;
    }
    return false;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      // Compte réel connecté ? (le mode démo/visiteur n'a pas de session)
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (!cancelled) setHasAccount(!!data.session);
      } else {
        if (!cancelled) setHasAccount(false);
      }

      // Retour depuis la page de paiement FedaPay ?
      let returned: string | null = null;
      try {
        returned = sessionStorage.getItem('astrolia_payment_return');
      } catch { /* stockage indisponible */ }

      if (returned) {
        try { sessionStorage.removeItem('astrolia_payment_return'); } catch { /* ignore */ }
        let statusParam: string | null = null;
        try { statusParam = JSON.parse(returned)?.status ?? null; } catch { /* ignore */ }

        if (statusParam === 'canceled' || statusParam === 'declined') {
          setReturnState({ kind: 'failed' });
        } else {
          setReturnState({ kind: 'checking' });
          // Le webhook peut mettre quelques secondes à arriver :
          // on relit l'état réel plusieurs fois avant de conclure.
          let attempts = 0;
          const poll = async () => {
            attempts += 1;
            const ok = await refresh();
            if (cancelled) return;
            if (ok) {
              setReturnState({ kind: 'success' });
              setLoading(false);
              return;
            }
            if (attempts < 6) {
              pollRef.current = window.setTimeout(poll, 3000);
            } else {
              setReturnState({ kind: 'failed' });
              setLoading(false);
            }
          };
          void poll();
          return;
        }
      }

      await refresh();
      if (!cancelled) setLoading(false);
    };

    void init();
    return () => {
      cancelled = true;
      if (pollRef.current) window.clearTimeout(pollRef.current);
    };
  }, [refresh]);

  const handleCheckout = async () => {
    setError(null);
    setCheckoutLoading(true);
    try {
      const result = await startPremiumCheckout();
      if (result.already_unlocked) {
        setPremium(true);
        setCheckoutLoading(false);
        return;
      }
      if (result.payment_url) {
        // Redirection vers la page de paiement sécurisée de FedaPay.
        window.location.href = result.payment_url;
        return;
      }
      throw new Error("Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
    } catch (e: any) {
      setError(e?.message || "Le paiement n'a pas pu démarrer. Aucun montant n'a été débité.");
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Tarifs &amp; Premium</h2>
        <p className="text-slate-500 max-w-xl mx-auto">
          Découvrez Astrolia gratuitement. Le Premium débloque tout, pour un
          paiement unique de 200 FCFA — sans abonnement, sans renouvellement
          automatique.
        </p>
      </div>

      {returnState.kind === 'checking' && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-white p-4">
          <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
          <p className="text-sm text-slate-700">Nous vérifions votre paiement auprès de FedaPay…</p>
        </div>
      )}
      {returnState.kind === 'success' && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <p className="text-sm font-medium text-slate-800">Paiement confirmé ! Le Premium est débloqué sur votre compte.</p>
        </div>
      )}
      {returnState.kind === 'failed' && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <XCircle className="w-5 h-5 text-red-500" />
          <p className="text-sm text-slate-700">Le paiement n’a pas abouti (annulé ou refusé). Aucun déblocage n’a été activé — vous pouvez réessayer quand vous voulez.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Offre gratuite */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col shadow-xs">
          <div className="flex items-center gap-2 text-slate-800">
            <BookOpen className="w-5 h-5 text-amber-700" />
            <h3 className="text-xl font-bold">Gratuit</h3>
          </div>
          <p className="mt-3">
            <span className="text-3xl font-bold text-slate-900">0 FCFA</span>
            <span className="text-slate-500"> — pour découvrir</span>
          </p>
          <ul className="mt-5 space-y-3 text-sm text-slate-600 flex-grow">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Offre Premium */}
        <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-400/10 via-white to-indigo-400/10 p-6 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 text-slate-900">
            <Crown className="w-5 h-5 text-amber-700" />
            <h3 className="text-xl font-bold">Premium</h3>
          </div>
          <p className="mt-3">
            <span className="text-3xl font-bold text-slate-900">200 FCFA</span>
            <span className="text-slate-500"> — paiement unique (≈ 0,30 €)</span>
          </p>
          <ul className="mt-5 space-y-3 text-sm text-slate-600 flex-grow">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="w-4 h-4 mt-0.5 text-amber-700 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          {loading ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" /> Chargement de votre état…
            </div>
          ) : premium ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white font-semibold py-2.5 px-5">
              <ShieldCheck className="w-5 h-5" /> Premium actif sur votre compte
            </div>
          ) : hasAccount === false ? (
            <div className="mt-6 space-y-3">
              <p className="flex items-center gap-2 text-sm text-slate-500">
                <Lock className="w-4 h-4" /> Créez un compte ou connectez-vous pour débloquer le Premium : le déblocage est rattaché à votre compte.
              </p>
              <button
                onClick={() => navigate('auth')}
                className="w-full rounded-lg border border-amber-300 bg-amber-400/10 px-5 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors"
              >
                Se connecter / Créer un compte
              </button>
            </div>
          ) : (
            <button
              onClick={handleCheckout}
              disabled={checkoutLoading}
              className="mt-6 w-full rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 transition-colors disabled:opacity-60"
            >
              {checkoutLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Redirection vers FedaPay…
                </span>
              ) : (
                'Débloquer pour 200 FCFA'
              )}
            </button>
          )}

          <p className="mt-4 text-xs text-slate-400 text-center">
            Paiement sécurisé par FedaPay : MTN Mobile Money, Moov Money et
            carte bancaire. Vous retrouvez votre déblocage après reconnexion.
          </p>
        </div>
      </div>
    </div>
  );
};
