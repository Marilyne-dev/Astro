import React, { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { fetchPremiumStatus } from '../lib/payments';
import {
  readSupportUsageSeconds,
  shouldBlockForSupport,
  writeSupportUsageSeconds,
} from '../lib/supportGate';
import { SupportContributionForm } from './SupportContribution';

// ─────────────────────────────────────────────────────────────────────────────
// Message de contribution Astrolia (modèle décidé par Marilyne le
// 2026-12-04) : après 20 minutes d'utilisation active cumulée (par
// compte), l'utilisation est mise en pause tant que la contribution de
// soutien n'a pas été faite. Une fois la contribution confirmée côté
// serveur, ce message ne réapparaît plus jamais pour ce compte.
//
// GARDE-FOUS :
//  - comptes réels uniquement (jamais le visiteur ni le mode démo) ;
//  - aucun blocage si le paiement n'est pas réellement actif côté
//    serveur (enabled) : personne ne doit être bloqué sans pouvoir payer ;
//  - aucun blocage sur la page « Aider l'application » elle-même (c'est
//    là que le retour de paiement est confirmé) ;
//  - le compteur ne tourne que lorsque l'onglet est visible.
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_REFRESH_MS = 60_000;
const PERSIST_EVERY_SECONDS = 15;

export const SupportGate: React.FC = () => {
  const { isAuthenticated, route } = useApp();
  const [userId, setUserId] = useState<string | null>(null);
  const [usageSeconds, setUsageSeconds] = useState(0);
  const [paymentEnabled, setPaymentEnabled] = useState<boolean | null>(null);
  const [hasContributed, setHasContributed] = useState<boolean | null>(null);
  const usageRef = useRef(0);
  const contributedRef = useRef<boolean | null>(null);

  // Identité du compte connecté (pour rattacher le compteur au compte).
  useEffect(() => {
    if (!isAuthenticated || !supabase) {
      setUserId(null);
      return;
    }
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) setUserId(data.session?.user?.id ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // Chargement du compteur persisté dès que le compte est connu.
  useEffect(() => {
    if (!userId) return;
    const stored = readSupportUsageSeconds(window.localStorage, userId);
    usageRef.current = stored;
    setUsageSeconds(stored);
  }, [userId]);

  // État serveur : paiement actif ? déjà contribué ? (relu périodiquement)
  useEffect(() => {
    if (!isAuthenticated) {
      setPaymentEnabled(null);
      setHasContributed(null);
      contributedRef.current = null;
      return;
    }
    let cancelled = false;
    const refresh = async () => {
      const status = await fetchPremiumStatus();
      if (cancelled || !status) return;
      setPaymentEnabled(status.enabled);
      setHasContributed(status.supporter);
      contributedRef.current = status.supporter;
    };
    void refresh();
    const timer = window.setInterval(refresh, STATUS_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isAuthenticated]);

  // Compteur d'usage actif : +1 s par seconde d'onglet visible, persisté
  // régulièrement et à la fermeture/masquage de la page.
  useEffect(() => {
    if (!userId || !isAuthenticated) return;
    const persist = () => writeSupportUsageSeconds(window.localStorage, userId, usageRef.current);
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (contributedRef.current === true) return; // déjà contribué : plus rien à compter
      usageRef.current += 1;
      if (usageRef.current % PERSIST_EVERY_SECONDS === 0) persist();
      setUsageSeconds(usageRef.current);
    }, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') persist();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', persist);
    return () => {
      persist();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', persist);
    };
  }, [userId, isAuthenticated]);

  const blocked =
    route !== 'tarifs' &&
    shouldBlockForSupport({
      isAuthenticated,
      usageSeconds,
      paymentEnabled,
      hasContributed,
    });

  if (!blocked) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-gate-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center gap-2 text-slate-900">
          <Heart className="w-6 h-6 text-amber-600" />
          <h2 id="support-gate-title" className="text-xl font-bold">
            Astrolia a besoin de votre soutien
          </h2>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Vous utilisez Astrolia depuis un moment, et nous sommes heureux de
          vous compter parmi nous. Astrolia est développée avec soin, de
          façon indépendante : pour continuer à l'utiliser et nous aider à
          la faire grandir, nous vous demandons d'aider l'application par
          une contribution libre, du montant que vous voulez.
        </p>
        <p className="mt-2 text-sm text-slate-600">
          Il n'y a ni prix ni montant imposé : c'est vous qui choisissez,
          selon votre cœur. Cette aide n'est demandée qu'une seule fois :
          après votre paiement, vous ne serez plus jamais interrompu.
        </p>
        <div className="mt-5">
          <SupportContributionForm />
        </div>
      </div>
    </div>
  );
};
