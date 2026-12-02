import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configuration 100 % par variables d'environnement (voir .env.example).
// Aucun projet n'est exclu : le projet Supabase « Astro » de Marilyne
// (réf. lysvlssplfqzedpywaoc) est la base officielle d'ASTROLIA.
// Si les variables sont absentes, `supabase` vaut null et l'application
// bascule proprement en mode démo (données locales, voir AppContext).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
