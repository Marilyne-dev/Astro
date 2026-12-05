import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Heart, Loader2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { fetchPremiumStatus } from '../lib/payments';
import { SupportContributionForm } from '../components/SupportContribution';

// ─────────────────────────────────────────────────────────────────────────────
// Page « Aider l'application » — le principe (décision de Marilyne,
// 2026-12-04, affichage revu le 2026-12-05) : Astrolia s'utilise
// librement et gratuitement au début. Après un temps d'utilisation,
// une contribution est demandée pour continuer ; une fois payée, elle
// n'est plus jamais redemandée. AUCUN montant n'est affiché (décision
// du 2026-12-05) : chacun écrit lui-même le montant de son aide. Cette
// page permet aussi d'aider volontairement à tout moment.
//
// Retour de FedaPay : l'utilisateur revient sur le site avec
// ?id=<transaction>&status=<statut>. Le statut dans l'URL n'est JAMAIS
// cru sur parole : l'état réel est relu auprès du serveur, qui lui-même
// revérifie chez FedaPay.
// ─────────────────────────────────────────────────────────────────────────────

type ReturnState =
  | { kind: 'none' }
  | { kind: 'checking' }
  | { kind: 'success' }
  | { kind: 'failed' };

const INCLUDED_FEATURES = [
  'Thème natal complet et détaillé, toutes planètes et maisons',
  'Tous les tests de personnalité, résultats détaillés et sauvegardés',
  'Compatibilités détaillées, sans limite',
  'Communautés de votre signe et rencontres par compatibilité',
  'Toutes les fonctions d’Astrolia, sans exception',
];

const CONTRIBUTION_HELPS = [
  'Payer l’hébergement et les services qui font tourner Astrolia',
  'Développer de nouvelles fonctions et corriger les problèmes',
  'Garder Astrolia accessible à toutes et à tous',
];

export const PricingPage: React.FC = () => {
  const { navigate } = useApp();
  const [supporter, setSupporter] = useState<boolean | null>(null);
  const [hasAccount, setHasAccount] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [returnState, setReturnState] = useState<ReturnState>({ kind: 'none' });
  const pollRef = useRef<number | null>(null);

  const refresh = useCallback(async (): Promise<boolean> => {
    const status = await fetchPremiumStatus();
    if (status) {
      setSupporter(status.supporter);
      return status.supporter;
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

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Aider l'application</h2>
        <p className="text-slate-500 max-w-xl mx-auto">
          Astrolia s'utilise librement et gratuitement pour découvrir.
          Après un moment d'utilisation, nous demandons une petite
          contribution pour continuer — c'est vous qui choisissez le
          montant de votre aide, sans aucun prix imposé, et elle n'est
          demandée qu'une seule fois. Vous pouvez aussi aider dès
          maintenant, si le cœur vous en dit.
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
          <p className="text-sm font-medium text-slate-800">Merci de tout cœur ! Votre contribution est confirmée : vous faites partie des soutiens d'Astrolia, et on ne vous la redemandera plus.</p>
        </div>
      )}
      {returnState.kind === 'failed' && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <XCircle className="w-5 h-5 text-red-500" />
          <p className="text-sm text-slate-700">Le paiement n'a pas abouti (annulé ou refusé). Aucun montant n'a été débité — vous pouvez réessayer quand vous voulez.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Tout est inclus, gratuitement au début */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col shadow-xs">
          <div className="flex items-center gap-2 text-slate-800">
            <BookOpen className="w-5 h-5 text-amber-700" />
            <h3 className="text-xl font-bold">Tout est inclus</h3>
          </div>
          <p className="mt-3">
            <span className="text-3xl font-bold text-slate-900">Gratuit</span>
            <span className="text-slate-500"> — pour commencer</span>
          </p>
          <p className="mt-3 text-sm text-slate-600">
            Aucune fonction n'est réservée ou bloquée au départ : vous
            découvrez tout Astrolia librement.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-slate-600 flex-grow">
            {INCLUDED_FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Contribution de soutien */}
        <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-400/10 via-white to-indigo-400/10 p-6 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 text-slate-900">
            <Heart className="w-5 h-5 text-amber-700" />
            <h3 className="text-xl font-bold">Aider l'application</h3>
          </div>
          <p className="mt-3">
            <span className="text-3xl font-bold text-slate-900">Montant libre</span>
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Aucun prix imposé : vous écrivez vous-même le montant de
            votre aide, selon votre cœur.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-slate-600">
            {CONTRIBUTION_HELPS.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="w-4 h-4 mt-0.5 text-amber-700 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {loading ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" /> Chargement de votre état…
            </div>
          ) : hasAccount === false ? (
            <div className="mt-6 space-y-3">
              <p className="flex items-center gap-2 text-sm text-slate-500">
                <Lock className="w-4 h-4" /> Créez un compte ou connectez-vous pour contribuer : la contribution est rattachée à votre compte, pour ne plus jamais vous la redemander.
              </p>
              <button
                onClick={() => navigate('auth')}
                className="w-full rounded-lg border border-amber-300 bg-amber-400/10 px-5 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors"
              >
                Se connecter / Créer un compte
              </button>
            </div>
          ) : (
            <div className="mt-6">
              {supporter && (
                <div className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white font-semibold py-2.5 px-5">
                  <ShieldCheck className="w-5 h-5" /> Vous aidez déjà Astrolia — merci !
                </div>
              )}
              <SupportContributionForm />
              {supporter && (
                <p className="mt-2 text-xs text-slate-400 text-center">
                  Vous pouvez contribuer à nouveau si vous le souhaitez, mais ce n'est jamais obligatoire.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
