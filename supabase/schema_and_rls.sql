-- =============================================================================
-- PROJET : MON PROFIL INTÉRIEUR & COMMUNAUTÉS
-- BASE DE DONNÉES : SUPABASE (PostgreSQL 15+ & Supabase Auth Native)
-- CONTENU :
--   1. Extensions & Fonctions utilitaires (Calcul automatique du signe astro)
--   2. Schéma complet des tables (Découverte de soi, Gamification, Communautés, Social)
--   3. Triggers d'inscription automatique & d'invitation communautaire
--   4. Configuration complète des Policies Row Level Security (RLS)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. FONCTION UTILITAIRE : CALCUL AUTOMATIQUE DU SIGNE ASTROLOGIQUE
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.compute_zodiac_sign(birth_date DATE)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  m INT := EXTRACT(MONTH FROM birth_date);
  d INT := EXTRACT(DAY FROM birth_date);
BEGIN
  IF (m = 3 AND d >= 21) OR (m = 4 AND d <= 19) THEN RETURN 'Bélier';
  ELSIF (m = 4 AND d >= 20) OR (m = 5 AND d <= 20) THEN RETURN 'Taureau';
  ELSIF (m = 5 AND d >= 21) OR (m = 6 AND d <= 20) THEN RETURN 'Gémeaux';
  ELSIF (m = 6 AND d >= 21) OR (m = 7 AND d <= 22) THEN RETURN 'Cancer';
  ELSIF (m = 7 AND d >= 23) OR (m = 8 AND d <= 22) THEN RETURN 'Lion';
  ELSIF (m = 8 AND d >= 23) OR (m = 9 AND d <= 22) THEN RETURN 'Vierge';
  ELSIF (m = 9 AND d >= 23) OR (m = 10 AND d <= 22) THEN RETURN 'Balance';
  ELSIF (m = 10 AND d >= 23) OR (m = 11 AND d <= 21) THEN RETURN 'Scorpion';
  ELSIF (m = 11 AND d >= 22) OR (m = 12 AND d <= 21) THEN RETURN 'Sagittaire';
  ELSIF (m = 12 AND d >= 22) OR (m = 1 AND d <= 19) THEN RETURN 'Capricorne';
  ELSIF (m = 1 AND d >= 20) OR (m = 2 AND d <= 18) THEN RETURN 'Verseau';
  ELSE RETURN 'Poissons';
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. TABLES PRINCIPALES
-- -----------------------------------------------------------------------------

-- 2.1. Profils Utilisateurs (liés nativement à auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL CHECK (char_length(first_name) >= 2),
  birth_date DATE NOT NULL,
  zodiac_sign TEXT NOT NULL,
  city TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  relationship_goal TEXT DEFAULT 'both' CHECK (relationship_goal IN ('friendship', 'romance', 'both')),
  interests TEXT[] DEFAULT '{}',
  xp_points INTEGER NOT NULL DEFAULT 50,
  level INTEGER NOT NULL DEFAULT 1,
  -- Paramètres granulaires de confidentialité
  privacy_settings JSONB NOT NULL DEFAULT '{
    "profile_public": true,
    "show_birth_date": false,
    "show_zodiac": true,
    "show_city": true,
    "show_test_results": true,
    "allow_messages_from": "friends_only"
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2. Résultats des Questionnaires de Personnalité (Historisés)
CREATE TABLE IF NOT EXISTS public.personality_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  traits JSONB NOT NULL,              -- ex: {"creativity": 84, "logic": 72, "empathy": 88, ...}
  career_matches JSONB NOT NULL,      -- ex: [{"domain": "Communication & Création", "score": 86}, ...]
  strengths TEXT[] NOT NULL DEFAULT '{}',
  growth_areas TEXT[] NOT NULL DEFAULT '{}',
  suggested_hobbies TEXT[] NOT NULL DEFAULT '{}',
  raw_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  dominant_archetype TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3. Interactions avec les Citations Philosophiques & Littéraires
CREATE TABLE IF NOT EXISTS public.quote_reflections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  selected_quote_ids TEXT[] NOT NULL,
  value_profile TEXT NOT NULL,        -- ex: "Penseur Humaniste", "Rêveur Visionnaire", "Pragmatique Éclairé"
  analysis_summary TEXT NOT NULL,
  value_Breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.4. Performances Scolaires & Orientations Académiques
CREATE TABLE IF NOT EXISTS public.academic_orientations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_grades JSONB NOT NULL,      -- ex: {"mathematiques": "15-18", "francais": "12-15", ...}
  detected_aptitudes TEXT[] NOT NULL,
  career_paths JSONB NOT NULL,        -- ex: [{"title": "Ingénieur Biomédical / Chimiste", "score": 88}]
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.5. Mini-Tests Cognitifs Ludiques
CREATE TABLE IF NOT EXISTS public.cognitive_test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  logic_score INTEGER NOT NULL CHECK (logic_score BETWEEN 0 AND 100),
  verbal_score INTEGER NOT NULL CHECK (verbal_score BETWEEN 0 AND 100),
  spatial_score INTEGER NOT NULL CHECK (spatial_score BETWEEN 0 AND 100),
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  cognitive_tendency TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.6. Calculs de Compatibilité Astrologique sauvegardés
CREATE TABLE IF NOT EXISTS public.astro_compatibility_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_name TEXT NOT NULL,
  partner_birth_date DATE NOT NULL,
  partner_sign TEXT NOT NULL,
  harmony_score INTEGER NOT NULL CHECK (harmony_score BETWEEN 0 AND 100),
  dynamic_summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7. Gamification : Catalogue de Badges & Badges Utilisateurs
CREATE TABLE IF NOT EXISTS public.badges (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 50
);

CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL REFERENCES public.badges(code) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_code)
);

-- 2.8. Communautés (Par Signe Astrologique & Par Intérêts / Compatibilités)
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('astrology', 'interest', 'career')),
  zodiac_filter TEXT,                 -- Renseigné si communauté liée à un signe (ex: 'Gémeaux')
  related_trait TEXT,                 -- Trait associé pour l'algorithme de suggestion (ex: 'creativity')
  description TEXT NOT NULL,
  cover_image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (community_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 1 AND 3000),
  image_url TEXT DEFAULT '',
  topic_tag TEXT DEFAULT 'Partage',
  likes_count INTEGER NOT NULL DEFAULT 0,
  is_hidden_by_moderation BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.9. Mise en Relation (Demandes d'ami, Messagerie texte uniquement, Sécurité)
CREATE TABLE IF NOT EXISTS public.user_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE IF NOT EXISTS public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  intent TEXT NOT NULL DEFAULT 'friendship' CHECK (intent IN ('friendship', 'romance')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  compatibility_snapshot INTEGER CHECK (compatibility_snapshot BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (requester_id, addressee_id),
  CHECK (requester_id <> addressee_id)
);

-- Note (Section 7 du Cahier des Charges) : Communication exclusivement textuelle (pas d'appels audio/vidéo)
CREATE TABLE IF NOT EXISTS public.private_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 1 AND 2000),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (sender_id <> receiver_id)
);

-- 2.10. Signalements & Modération + Notifications + Formulaire Contact Accueil
CREATE TABLE IF NOT EXISTS public.moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_post_id UUID REFERENCES public.community_posts(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. TRIGGER D'INSCRIPTION NATIVE SUPABASE AUTH -> PROFIL + INVITATION ASTRALE
-- -----------------------------------------------------------------------------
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

  -- Recherche de la communauté dédiée au signe astrologique de l'utilisateur
  SELECT id, name INTO v_comm_id, v_comm_name
  FROM public.communities
  WHERE category = 'astrology' AND zodiac_filter = v_sign
  LIMIT 1;

  -- Notification d'invitation automatique vers la communauté de son signe.
  -- Le nom collectif est accordé correctement (« Communauté des Vierges »,
  -- pas « des Vierge ») : on reprend le nom réel de la communauté quand
  -- elle existe, sinon un pluriel explicite par signe.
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

-- -----------------------------------------------------------------------------
-- 4. POLITIQUES DE SÉCURITÉ ROW LEVEL SECURITY (RLS) POUR SUPABASE
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personality_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_orientations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cognitive_test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_compatibility_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.private_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 4.1. Policies sur PROFILES (Respect de la confidentialité et des blocages)
CREATE POLICY "Lecture de son propre profil ou des profils publics non bloqués"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR (
      COALESCE((privacy_settings->>'profile_public')::boolean, true) = true
      AND NOT EXISTS (
        SELECT 1 FROM public.user_blocks b
        WHERE (b.blocker_id = profiles.id AND b.blocked_id = auth.uid())
           OR (b.blocker_id = auth.uid() AND b.blocked_id = profiles.id)
      )
    )
  );

CREATE POLICY "Création de son propre profil"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Modification exclusive de son propre profil"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 4.2. Policies sur les TESTS & DIAGNOSTICS PERSONNELS
CREATE POLICY "Accès propriétaire ou lecture si résultats partagés publiquement"
  ON public.personality_assessments FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = personality_assessments.user_id
        AND COALESCE((p.privacy_settings->>'profile_public')::boolean, true) = true
        AND COALESCE((p.privacy_settings->>'show_test_results')::boolean, true) = true
    )
  );

CREATE POLICY "Insertion de ses propres diagnostics de personnalité"
  ON public.personality_assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestion privée des réflexions sur les citations"
  ON public.quote_reflections FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestion privée des orientations scolaires"
  ON public.academic_orientations FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestion privée des mini-tests cognitifs"
  ON public.cognitive_test_results FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestion privée des tests de compatibilité astrologique"
  ON public.astro_compatibility_checks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4.3. Policies sur la GAMIFICATION
CREATE POLICY "Lecture publique du catalogue de badges"
  ON public.badges FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Lecture et attribution de ses propres badges"
  ON public.user_badges FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4.4. Policies sur les COMMUNAUTÉS & PUBLICATIONS
CREATE POLICY "Lecture des communautés pour les membres connectés"
  ON public.communities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Lecture des membres d'une communauté"
  ON public.community_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Adhésion libre à une communauté"
  ON public.community_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Quitter une communauté"
  ON public.community_members FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Lecture des posts non masqués dans les communautés"
  ON public.community_posts FOR SELECT
  TO authenticated
  USING (
    is_hidden_by_moderation = false
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE b.blocker_id = auth.uid() AND b.blocked_id = community_posts.author_id
    )
  );

CREATE POLICY "Publication réservée aux membres inscrits de la communauté"
  ON public.community_posts FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.community_members cm
      WHERE cm.community_id = community_posts.community_id
        AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Suppression de ses propres publications"
  ON public.community_posts FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- 4.5. Policies sur AMITIÉS, MESSAGERIE PRIVÉE & SÉCURITÉ
CREATE POLICY "Gestion de sa liste de blocage"
  ON public.user_blocks FOR ALL
  TO authenticated
  USING (auth.uid() = blocker_id)
  WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "Consultation de ses demandes d'ami envoyées ou reçues"
  ON public.friendships FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY "Envoi d'une demande d'ami hors blocage"
  ON public.friendships FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = requester_id
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE (b.blocker_id = addressee_id AND b.blocked_id = auth.uid())
         OR (b.blocker_id = auth.uid() AND b.blocked_id = addressee_id)
    )
  );

CREATE POLICY "Acceptation ou refus par le destinataire"
  ON public.friendships FOR UPDATE
  TO authenticated
  USING (auth.uid() = addressee_id OR auth.uid() = requester_id);

CREATE POLICY "Lecture exclusive de ses messages privés"
  ON public.private_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Envoi de messages privés selon amitié acceptée ou confidentialité ouverte"
  ON public.private_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE (b.blocker_id = receiver_id AND b.blocked_id = auth.uid())
         OR (b.blocker_id = auth.uid() AND b.blocked_id = receiver_id)
    )
    AND (
      EXISTS (
        SELECT 1 FROM public.friendships f
        WHERE f.status = 'accepted'
          AND ((f.requester_id = auth.uid() AND f.addressee_id = receiver_id)
            OR (f.requester_id = receiver_id AND f.addressee_id = auth.uid()))
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = receiver_id
          AND (p.privacy_settings->>'allow_messages_from') = 'everyone'
      )
    )
  );

-- 4.6. Policies sur SIGNALEMENTS, NOTIFICATIONS & CONTACT PUBLIC
CREATE POLICY "Création d'un signalement de modération"
  ON public.moderation_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Consultation et mise à jour de ses notifications"
  ON public.notifications FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Envoi public du formulaire Contactez-nous (visiteurs et inscrits)"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
