-- ─────────────────────────────────────────────────────────────────────────────
-- ASTROLIA — Paiements FedaPay (déblocage « Premium » à 600 FCFA)
--
-- À exécuter UNE FOIS dans le tableau de bord Supabase du projet « Astro » :
--   SQL Editor → coller ce fichier → Run.
--
-- Crée la table public.payments qui enregistre chaque paiement et chaque
-- déblocage, rattachés au compte (user_id). Les ÉCRITURES sont faites
-- uniquement par les fonctions serveur (api/fedapay/*, clé service_role,
-- qui contourne la RLS). Les utilisateurs connectés peuvent seulement LIRE
-- leurs propres paiements.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Ce qui est débloqué : 'premium' aujourd'hui ; d'autres clés pourront
  -- être ajoutées plus tard sans refonte (déblocage par élément).
  item_key text not null default 'premium',
  -- Montant imposé côté serveur au moment de la création (en FCFA).
  amount integer not null,
  currency text not null default 'XOF',
  -- pending → approved / declined / canceled (statuts FedaPay revérifiés via l'API)
  status text not null default 'pending',
  fedapay_transaction_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_user_item_status_idx
  on public.payments (user_id, item_key, status);

alter table public.payments enable row level security;

-- Lecture seule de SES propres paiements pour un utilisateur connecté.
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Aucune politique d'écriture : seul le rôle service_role (fonctions
-- serveur Vercel) peut créer ou modifier un paiement.
