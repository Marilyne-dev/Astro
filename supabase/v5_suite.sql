-- ═══════════════════════════════════════════════════════════════════════════
-- ASTROLIA — Pack SQL « v5 suite » (correctifs du rapport de test v5,
-- points M6, M8, M15, N7 + compteur de soutiens global)
-- ═══════════════════════════════════════════════════════════════════════════
-- À EXÉCUTER UNE FOIS dans le projet Supabase « Astro » :
--   Tableau de bord Supabase → SQL Editor → New query → coller TOUT ce
--   fichier → Run.
-- Le script est IDEMPOTENT : il peut être relancé sans danger (aucun
-- doublon, aucune donnée existante n’est modifiée ni supprimée).
--
-- Ce qu’il active, dès son exécution (aucun redéploiement nécessaire,
-- l’application déployée le détecte automatiquement) :
--   1. Table post_comments  → commentaires sous les publications (M6),
--      visibles par tous les comptes.
--   2. Table post_likes     → compteur de soutiens GLOBAL et identique
--      pour tout le monde (fin du « 1 chez Diane, 0 chez Carole »).
--   3. Les 7 communautés de signe manquantes (N7) : Bélier, Taureau,
--      Cancer, Vierge, Sagittaire, Capricorne, Verseau — les 12 signes
--      annoncés sur l’accueil existent alors réellement.
--   4. Notifications serveur automatiques (M8) : demande d’ami reçue,
--      demande acceptée, message privé reçu, commentaire ou soutien sur
--      une de vos publications.
--   5. Fonction delete_my_account() → suppression de compte par
--      l’utilisatrice elle-même depuis la page Profil (M15).
--   6. Texte de bienvenue corrigé (« Communauté des Vierges »).
--   7. Le destinataire d’un message privé peut marquer la conversation
--      comme lue (colonne read_at).
-- ═══════════════════════════════════════════════════════════════════════════

-- ── 1. Commentaires sous les publications (M6) ────────────────────────────
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_post_comments_post
  ON public.post_comments (post_id, created_at);

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Commentaires lisibles par les membres connectés" ON public.post_comments;
CREATE POLICY "Commentaires lisibles par les membres connectés"
  ON public.post_comments FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Commenter en son nom" ON public.post_comments;
CREATE POLICY "Commenter en son nom"
  ON public.post_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Supprimer ses propres commentaires" ON public.post_comments;
CREATE POLICY "Supprimer ses propres commentaires"
  ON public.post_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- ── 2. Soutiens « réels » : compteur global (m3/m18) ─────────────────────
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_post_likes_post
  ON public.post_likes (post_id);

ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Soutiens lisibles par les membres connectés" ON public.post_likes;
CREATE POLICY "Soutiens lisibles par les membres connectés"
  ON public.post_likes FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Soutenir en son nom" ON public.post_likes;
CREATE POLICY "Soutenir en son nom"
  ON public.post_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Retirer son propre soutien" ON public.post_likes;
CREATE POLICY "Retirer son propre soutien"
  ON public.post_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ── 3. Les 7 communautés de signe manquantes (N7) ────────────────────────
-- Descriptions dans le même esprit que les 5 cercles existants.
-- Les couvertures sont résolues côté application (par slug), comme pour
-- les communautés déjà en place : cover_image_url reste donc vide.
INSERT INTO public.communities (slug, name, category, zodiac_filter, related_trait, description, cover_image_url) VALUES
  ('communaute-belier',     'Communauté des Béliers',     'astrology', 'Bélier',     NULL, 'L’élan des commencements : projets qui démarrent, défis sportifs et enthousiasme contagieux.', ''),
  ('communaute-taureau',    'Communauté des Taureaux',    'astrology', 'Taureau',    NULL, 'Le plaisir des choses durables : nature, cuisine, artisanat et construction patiente.', ''),
  ('communaute-cancer',     'Communauté des Cancers',     'astrology', 'Cancer',     NULL, 'Un cocon bienveillant : famille, mémoire, émotions et douceur du foyer.', ''),
  ('communaute-vierge',     'Communauté des Vierges',     'astrology', 'Vierge',     NULL, 'Précision et entraide : organisation, santé du quotidien et savoir-faire utiles.', ''),
  ('communaute-sagittaire', 'Communauté des Sagittaires', 'astrology', 'Sagittaire', NULL, 'L’appel du lointain : voyages, philosophie, grands espaces et soif d’apprendre.', ''),
  ('communaute-capricorne', 'Communauté des Capricornes', 'astrology', 'Capricorne', NULL, 'L’ambition tranquille : carrières, persévérance et projets qui tiennent dans la durée.', ''),
  ('communaute-verseau',    'Communauté des Verseaux',    'astrology', 'Verseau',    NULL, 'Les idées qui changent le monde : innovation, causes collectives et esprits libres.', '')
ON CONFLICT (slug) DO NOTHING;

-- ── 4. Lecture des messages privés par le destinataire (M8) ──────────────
DROP POLICY IF EXISTS "Le destinataire marque ses messages comme lus" ON public.private_messages;
CREATE POLICY "Le destinataire marque ses messages comme lus"
  ON public.private_messages FOR UPDATE
  TO authenticated
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- ── 5. Notifications automatiques (M8) ───────────────────────────────────
-- Les politiques de la table notifications n’autorisent chaque compte
-- qu’à écrire SES notifications : ces fonctions SECURITY DEFINER sont
-- donc le canal prévu pour notifier un AUTRE compte.

CREATE OR REPLACE FUNCTION public.notify_friend_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT first_name INTO v_name FROM public.profiles WHERE id = NEW.requester_id;
  INSERT INTO public.notifications (user_id, title, body, action_link)
  VALUES (
    NEW.addressee_id,
    'Nouvelle demande d’ami',
    COALESCE(v_name, 'Un membre') || ' souhaite se connecter avec vous sur ASTROLIA. Répondez depuis la page Compatibilités & Messages.',
    '/rencontres'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_friend_request ON public.friendships;
CREATE TRIGGER trg_notify_friend_request
  AFTER INSERT ON public.friendships
  FOR EACH ROW EXECUTE FUNCTION public.notify_friend_request();

CREATE OR REPLACE FUNCTION public.notify_friend_accepted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  IF NEW.status = 'accepted' AND OLD.status IS DISTINCT FROM 'accepted' THEN
    SELECT first_name INTO v_name FROM public.profiles WHERE id = NEW.addressee_id;
    INSERT INTO public.notifications (user_id, title, body, action_link)
    VALUES (
      NEW.requester_id,
      'Demande d’ami acceptée',
      COALESCE(v_name, 'Un membre') || ' a accepté votre demande d’ami : vous pouvez désormais vous écrire en privé.',
      '/rencontres'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_friend_accepted ON public.friendships;
CREATE TRIGGER trg_notify_friend_accepted
  AFTER UPDATE ON public.friendships
  FOR EACH ROW EXECUTE FUNCTION public.notify_friend_accepted();

CREATE OR REPLACE FUNCTION public.notify_private_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT first_name INTO v_name FROM public.profiles WHERE id = NEW.sender_id;
  INSERT INTO public.notifications (user_id, title, body, action_link)
  VALUES (
    NEW.receiver_id,
    'Nouveau message privé',
    COALESCE(v_name, 'Un membre') || ' vous a écrit un message privé.',
    '/rencontres'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_private_message ON public.private_messages;
CREATE TRIGGER trg_notify_private_message
  AFTER INSERT ON public.private_messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_private_message();

CREATE OR REPLACE FUNCTION public.notify_post_comment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_author UUID;
  v_name TEXT;
BEGIN
  SELECT author_id INTO v_author FROM public.community_posts WHERE id = NEW.post_id;
  IF v_author IS NOT NULL AND v_author <> NEW.author_id THEN
    SELECT first_name INTO v_name FROM public.profiles WHERE id = NEW.author_id;
    INSERT INTO public.notifications (user_id, title, body, action_link)
    VALUES (
      v_author,
      'Nouveau commentaire',
      COALESCE(v_name, 'Un membre') || ' a commenté l’une de vos publications.',
      '/communautes'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_post_comment ON public.post_comments;
CREATE TRIGGER trg_notify_post_comment
  AFTER INSERT ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION public.notify_post_comment();

CREATE OR REPLACE FUNCTION public.notify_post_like()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_author UUID;
  v_name TEXT;
BEGIN
  SELECT author_id INTO v_author FROM public.community_posts WHERE id = NEW.post_id;
  IF v_author IS NOT NULL AND v_author <> NEW.user_id THEN
    SELECT first_name INTO v_name FROM public.profiles WHERE id = NEW.user_id;
    INSERT INTO public.notifications (user_id, title, body, action_link)
    VALUES (
      v_author,
      'Nouveau soutien',
      COALESCE(v_name, 'Un membre') || ' a soutenu l’une de vos publications.',
      '/communautes'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_post_like ON public.post_likes;
CREATE TRIGGER trg_notify_post_like
  AFTER INSERT ON public.post_likes
  FOR EACH ROW EXECUTE FUNCTION public.notify_post_like();

-- ── 6. Suppression de compte par l’utilisatrice elle-même (M15) ─────────
-- La suppression du compte d’authentification exige des droits élevés :
-- cette fonction SECURITY DEFINER ne supprime QUE le compte de la
-- personne connectée (auth.uid()), et les données liées partent en
-- cascade (ON DELETE CASCADE sur les profils et les contenus).
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Non authentifié';
  END IF;
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

-- ── 7. Notification de bienvenue : texte corrigé ─────────────────────────
-- (La version en ligne écrivait « Communauté des Capricorne » : la
-- fonction ci-dessous reprend le nom réel de la communauté du signe —
-- qui existe pour les 12 signes une fois la section 3 exécutée.)
CREATE OR REPLACE FUNCTION public.handle_new_supabase_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_birth_date DATE;
  v_first_name TEXT;
  v_sign TEXT;
  v_comm_id UUID;
  v_comm_name TEXT;
BEGIN
  v_first_name := COALESCE(NEW.raw_user_meta_data->>'first_name', split_part(NEW.email, '@', 1));
  v_birth_date := COALESCE((NEW.raw_user_meta_data->>'birth_date')::DATE, '2000-01-01'::DATE);
  v_sign := public.compute_zodiac_sign(v_birth_date);

  INSERT INTO public.profiles (id, email, first_name, birth_date, zodiac_sign)
  VALUES (NEW.id, NEW.email, v_first_name, v_birth_date, v_sign);

  SELECT id, name INTO v_comm_id, v_comm_name
  FROM public.communities
  WHERE category = 'astrology' AND zodiac_filter = v_sign
  LIMIT 1;

  INSERT INTO public.notifications (user_id, title, body, action_link)
  VALUES (
    NEW.id,
    'Bienvenue dans la constellation ' || v_sign,
    'Votre signe natal (' || v_sign || ') a été détecté. Rejoignez dès maintenant la ' ||
      COALESCE(v_comm_name, 'Communauté des ' || CASE v_sign
        WHEN 'Bélier' THEN 'Béliers'
        WHEN 'Taureau' THEN 'Taureaux'
        WHEN 'Cancer' THEN 'Cancers'
        WHEN 'Lion' THEN 'Lions'
        WHEN 'Vierge' THEN 'Vierges'
        WHEN 'Balance' THEN 'Balances'
        WHEN 'Scorpion' THEN 'Scorpions'
        WHEN 'Sagittaire' THEN 'Sagittaires'
        WHEN 'Capricorne' THEN 'Capricornes'
        WHEN 'Verseau' THEN 'Verseaux'
        ELSE v_sign
      END) || ' pour échanger avec vos pairs.',
    '/communautes'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_supabase_user();

-- ═══════════════════════════════════════════════════════════════════════════
-- OPTIONNEL — Relance des comptes non confirmés (rapport v5, « E-mails /
-- relances ») : une relance AUTOMATIQUE par e-mail exige une tâche
-- planifiée côté serveur, ce que le code de l’application ne peut pas
-- faire seul. Deux voies gratuites, au choix :
--   a) Fonction Edge « relance-confirmation » (fichier fourni :
--      supabase/functions/relance-confirmation/index.ts) à déployer dans
--      Supabase → Edge Functions, puis à planifier (cron-job.org gratuit,
--      1 appel/jour) — elle renvoie l’e-mail de confirmation aux comptes
--      créés depuis plus de 24 h et toujours non confirmés.
--   b) À défaut, l’application couvre déjà la relance « à la demande » :
--      bouton « Renvoyer l’e-mail de confirmation » sur l’écran de
--      connexion (message en français, délai de sécurité traduit).
-- Aucune action SQL n’est requise pour cette partie.
-- ═══════════════════════════════════════════════════════════════════════════
