export const NPM_INSTALL_COMMANDS = `# 1. Installation du client officiel Supabase (Auth native + PostgreSQL RLS),
#    des graphiques psychométriques (Recharts), des icônes (Lucide) et animations (Motion)
npm install @supabase/supabase-js recharts lucide-react motion

# 2. Lancement du serveur de développement React + Vite + TypeScript
npm run dev`;

export const SUPABASE_REACT_CLIENT_SNIPPET = `// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Exemple d'inscription native avec prénom & date de naissance :
// Le trigger PostgreSQL calcule automatiquement le signe astrologique
// et crée la notification d'invitation à la communauté astrale.
export async function signUpWithBirthDate(
  email: string,
  password: string,
  firstName: string,
  birthDate: string
) {
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        birth_date: birthDate, // Format YYYY-MM-DD
      },
    },
  });
}`;

export const SUPABASE_SQL_SCHEMA_ONLY = `-- =============================================================================
-- SCHÉMA SQL SUPABASE — MON PROFIL INTÉRIEUR & COMMUNAUTÉS
-- Exécuter dans Supabase Studio > SQL Editor
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Fonction de calcul automatique du signe astrologique à partir de la date de naissance
CREATE OR REPLACE FUNCTION public.compute_zodiac_sign(birth_date DATE)
RETURNS TEXT LANGUAGE plpgsql IMMUTABLE AS $$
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

-- 1. Table des profils utilisateurs (liée nativement à auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL CHECK (char_length(first_name) >= 2),
  birth_date DATE NOT NULL,
  zodiac_sign TEXT NOT NULL,
  city TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  relationship_goal TEXT DEFAULT 'both' CHECK (relationship_goal IN ('friendship', 'romance', 'both')),
  interests TEXT[] DEFAULT '{}',
  xp_points INTEGER NOT NULL DEFAULT 50,
  level INTEGER NOT NULL DEFAULT 1,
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

-- 2. Questionnaires de personnalité détaillés & diagnostics
CREATE TABLE public.personality_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  traits JSONB NOT NULL,
  career_matches JSONB NOT NULL,
  strengths TEXT[] NOT NULL DEFAULT '{}',
  growth_areas TEXT[] NOT NULL DEFAULT '{}',
  suggested_hobbies TEXT[] NOT NULL DEFAULT '{}',
  raw_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  dominant_archetype TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Citations littéraires & valeurs profondes
CREATE TABLE public.quote_reflections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  selected_quote_ids TEXT[] NOT NULL,
  value_profile TEXT NOT NULL,
  analysis_summary TEXT NOT NULL,
  value_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Performances scolaires & orientations académiques
CREATE TABLE public.academic_orientations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_grades JSONB NOT NULL,
  detected_aptitudes TEXT[] NOT NULL,
  career_paths JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Mini-tests cognitifs ludiques
CREATE TABLE public.cognitive_test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  logic_score INTEGER NOT NULL CHECK (logic_score BETWEEN 0 AND 100),
  verbal_score INTEGER NOT NULL CHECK (verbal_score BETWEEN 0 AND 100),
  spatial_score INTEGER NOT NULL CHECK (spatial_score BETWEEN 0 AND 100),
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  cognitive_tendency TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Compatibilité astrologique personnalisée
CREATE TABLE public.astro_compatibility_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_name TEXT NOT NULL,
  partner_birth_date DATE NOT NULL,
  partner_sign TEXT NOT NULL,
  harmony_score INTEGER NOT NULL CHECK (harmony_score BETWEEN 0 AND 100),
  dynamic_summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Gamification (Badges)
CREATE TABLE public.badges (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 50
);

CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL REFERENCES public.badges(code) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_code)
);

-- 8. Communautés (par signe astrologique et par intérêts) & Mur de posts
CREATE TABLE public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('astrology', 'interest', 'career')),
  zodiac_filter TEXT,
  related_trait TEXT,
  description TEXT NOT NULL,
  cover_image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (community_id, user_id)
);

CREATE TABLE public.community_posts (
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

-- 9. Mise en relation, Messagerie texte uniquement (sans appel audio/vidéo) & Modération
CREATE TABLE public.user_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  intent TEXT NOT NULL DEFAULT 'friendship' CHECK (intent IN ('friendship', 'romance')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  compatibility_snapshot INTEGER CHECK (compatibility_snapshot BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (requester_id, addressee_id)
);

CREATE TABLE public.private_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 1 AND 2000),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_post_id UUID REFERENCES public.community_posts(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger automatique sur auth.users -> création du profil + invitation astrale
CREATE OR REPLACE FUNCTION public.handle_new_supabase_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_birth_date DATE := COALESCE((NEW.raw_user_meta_data->>'birth_date')::DATE, '2000-01-01'::DATE);
  v_first_name TEXT := COALESCE(NEW.raw_user_meta_data->>'first_name', split_part(NEW.email, '@', 1));
  v_sign TEXT := public.compute_zodiac_sign(v_birth_date);
BEGIN
  INSERT INTO public.profiles (id, email, first_name, birth_date, zodiac_sign)
  VALUES (NEW.id, NEW.email, v_first_name, v_birth_date, v_sign);

  INSERT INTO public.notifications (user_id, title, body, action_link)
  VALUES (
    NEW.id,
    'Communauté des ' || v_sign,
    'Votre signe natal (' || v_sign || ') a été détecté. Rejoignez la Communauté des ' || v_sign || ' !',
    '/communautes'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_supabase_user();`;

export const SUPABASE_RLS_POLICIES_ONLY = `-- =============================================================================
-- POLITIQUES DE SÉCURITÉ ROW LEVEL SECURITY (RLS) — SUPABASE
-- Intégration native avec auth.uid()
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personality_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_orientations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cognitive_test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_compatibility_checks ENABLE ROW LEVEL SECURITY;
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

-- 1. PROFILES : Lecture publique conditionnée aux préférences et à l'absence de blocage
CREATE POLICY "profiles_select_policy" ON public.profiles
  FOR SELECT TO authenticated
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

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- 2. DIAGNOSTICS PERSONNELS : Strictement privés ou partagés selon privacy_settings
CREATE POLICY "personality_select_policy" ON public.personality_assessments
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = personality_assessments.user_id
        AND COALESCE((p.privacy_settings->>'show_test_results')::boolean, true) = true
    )
  );

CREATE POLICY "personality_insert_own" ON public.personality_assessments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "quotes_own_all" ON public.quote_reflections
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "academic_own_all" ON public.academic_orientations
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cognitive_own_all" ON public.cognitive_test_results
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "astro_checks_own_all" ON public.astro_compatibility_checks
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. COMMUNAUTÉS : Publication réservée aux membres inscrits, filtrage des comptes bloqués
CREATE POLICY "communities_read_all" ON public.communities
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "community_members_manage_own" ON public.community_members
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "community_posts_select_safe" ON public.community_posts
  FOR SELECT TO authenticated
  USING (
    is_hidden_by_moderation = false
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE b.blocker_id = auth.uid() AND b.blocked_id = community_posts.author_id
    )
  );

CREATE POLICY "community_posts_insert_member" ON public.community_posts
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.community_members cm
      WHERE cm.community_id = community_posts.community_id AND cm.user_id = auth.uid()
    )
  );

-- 4. MESSAGERIE PRIVÉE & AMITIÉS : Sécurisation par statut d'amitié et blocage
CREATE POLICY "friendships_select_involved" ON public.friendships
  FOR SELECT TO authenticated USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY "friendships_insert_unblocked" ON public.friendships
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = requester_id
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE (b.blocker_id = addressee_id AND b.blocked_id = auth.uid())
         OR (b.blocker_id = auth.uid() AND b.blocked_id = addressee_id)
    )
  );

CREATE POLICY "private_messages_select_involved" ON public.private_messages
  FOR SELECT TO authenticated USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "private_messages_insert_authorized" ON public.private_messages
  FOR INSERT TO authenticated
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
        WHERE p.id = receiver_id AND (p.privacy_settings->>'allow_messages_from') = 'everyone'
      )
    )
  );

-- 5. BLOCAGES, SIGNALEMENTS & FORMULAIRE DE CONTACT PUBLIC
CREATE POLICY "blocks_own_all" ON public.user_blocks
  FOR ALL TO authenticated USING (auth.uid() = blocker_id) WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "reports_insert_authenticated" ON public.moderation_reports
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "contact_public_insert" ON public.contact_messages
  FOR INSERT TO anon, authenticated WITH CHECK (true);`;
