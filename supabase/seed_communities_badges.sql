-- =============================================================================
-- ASTROLIA — Données de démarrage (Phase 2)
-- À exécuter UNE FOIS dans le SQL Editor de votre projet Supabase « Astro »,
-- APRÈS supabase/schema_and_rls.sql.
--
-- Contenu :
--   1. Le catalogue des badges (référencé par la clé étrangère de user_badges).
--   2. Les 8 communautés du catalogue de l’application (slugs identiques à
--      ceux de src/data/catalog.ts pour retrouver les visuels de couverture).
-- Idempotent : réexécutable sans créer de doublons.
-- =============================================================================

INSERT INTO public.badges (code, title, description, xp_reward) VALUES
  ('profil_initie',       'Éveil Astral',        'Compte créé avec calcul de votre thème natal et ouverture de votre espace personnel.', 50),
  ('expert_en_soi',       'Expert en Soi',       'Questionnaire psychométrique adaptatif complété avec analyse des traits et carrières.', 120),
  ('philosophe_citations','Âme Littéraire',      'Exploration de vos valeurs profondes à travers le choix de citations philosophiques.', 70),
  ('boussole_academique', 'Boussole Académique', 'Diagnostic d’aptitudes scolaires et pistes d’orientation professionnelle complété.', 90),
  ('esprit_vif',          'Esprit Vif',          'Mini-test cognitif ludique (logique, verbal, visuo-spatial) terminé.', 90),
  ('connecteur_astral',   'Connecteur Astral',   'Adhésion active à une communauté et publication d’un premier partage bienveillant.', 100)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.communities (slug, name, category, zodiac_filter, related_trait, description, cover_image_url) VALUES
  ('communaute-gemeaux',   'Communauté des Gémeaux',          'astrology', 'Gémeaux',  NULL,           'Le salon des esprits vifs, curieux et amoureux des conversations à mille facettes.', ''),
  ('communaute-lion',      'Communauté des Lions',            'astrology', 'Lion',     NULL,           'Partage d’inspirations solaires, projets ambitieux et bienveillance chaleureuse.', ''),
  ('communaute-balance',   'Communauté des Balances',         'astrology', 'Balance',  NULL,           'Esthétique, équilibre relationnel, art de vivre et dialogues nuancés.', ''),
  ('communaute-scorpion',  'Communauté des Scorpions',        'astrology', 'Scorpion', NULL,           'Introspection authentique, psychologie des profondeurs et transformations de vie.', ''),
  ('communaute-poissons',  'Communauté des Poissons',         'astrology', 'Poissons', NULL,           'Intuition, poésie, arts sensibles et écoute empathique entre âmes rêveuses.', ''),
  ('ecrivains-en-herbe',   'Écrivains en Herbe & Créatifs',   'interest',  NULL,       'creativity',   'Pour celles et ceux dont le profil révèle une forte sensibilité littéraire, visuelle ou musicale.', ''),
  ('esprits-innovateurs',  'Esprits Innovateurs & Sciences', 'career',    NULL,       'logic',        'Échanges autour des sciences, de l’architecture de projets et des métiers d’avenir.', ''),
  ('cercle-ecoute-empathie','Cercle Écoute & Relations Humaines', 'interest', NULL,   'empathy',      'Développement personnel, psychologie positive, accompagnement et entraide bienveillante.', '')
ON CONFLICT (slug) DO NOTHING;
