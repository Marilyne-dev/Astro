-- =============================================================================
-- ASTROLIA — Colonnes optionnelles « naissance complète » (Phase 2)
-- À exécuter dans le SQL Editor du projet Supabase « Astro » si vous souhaitez
-- conserver l’heure et le lieu de naissance DANS LA BASE (et pas seulement
-- dans le navigateur de l’utilisateur, comportement actuel de l’application).
-- Sans ce script, l’application fonctionne normalement : heure et lieu de
-- naissance restent stockés localement (localStorage) sur l’appareil.
-- =============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS birth_time TEXT,
  ADD COLUMN IF NOT EXISTS birth_place_name TEXT,
  ADD COLUMN IF NOT EXISTS birth_latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS birth_longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS birth_utc_offset_minutes INTEGER;
