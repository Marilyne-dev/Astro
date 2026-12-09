// ASTROLIA — Relance des comptes non confirmés (OPTIONNEL, rapport v5)
// ─────────────────────────────────────────────────────────────────────────
// Rôle : une fois par jour, retrouver les comptes créés depuis plus de
// 24 h dont l’adresse e-mail n’a jamais été confirmée, et leur renvoyer
// un e-mail de confirmation en français, signé ASTROLIA.
//
// Déploiement (gratuit, une seule fois) :
//   1. Tableau de bord Supabase → Edge Functions → Deploy a new function
//      → nom : relance-confirmation → coller ce fichier → Deploy.
//   2. Secrets de la fonction (Edge Functions → Secrets) :
//        RELANCE_SECRET   : une phrase secrète de votre choix
//        BREVO_API_KEY    : la même clé Brevo que pour l’envoi SMTP
//      (SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis
//      automatiquement par Supabase — ne jamais les partager ailleurs.)
//   3. Planification gratuite : cron-job.org → nouvel appel HTTPS
//      quotidien vers
//        https://<ref-projet>.supabase.co/functions/v1/relance-confirmation
//      avec l’en-tête  x-relance-secret: <votre phrase secrète>.
//
// Sécurité : sans l’en-tête secret exact, la fonction refuse l’appel.
// Elle ne traite que les comptes non confirmés de plus de 24 h, au plus
// 50 par exécution, et ne renvoie jamais deux relances au même compte
// le même jour (fenêtre de 24 h entre la création et la relance, et
// l’appel quotidien suffit à espacer les envois).

// @ts-nocheck — Deno (Supabase Edge Functions)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const RELANCE_SECRET = Deno.env.get('RELANCE_SECRET') ?? '';
const BREVO_API_KEY = Deno.env.get('BREVO_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const SITE_URL = 'https://astro-seven-red.vercel.app';
const DAY_MS = 24 * 60 * 60 * 1000;

Deno.serve(async (req: Request) => {
  if (!RELANCE_SECRET || req.headers.get('x-relance-secret') !== RELANCE_SECRET) {
    return new Response('Non autorisé', { status: 401 });
  }
  if (!BREVO_API_KEY) {
    return new Response('BREVO_API_KEY manquante', { status: 500 });
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const now = Date.now();
  let relances = 0;
  let page = 1;

  // Parcours paginé des comptes (au plus 50 relances par exécution).
  while (relances < 50) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) break;

    for (const user of data.users) {
      if (relances >= 50) break;
      const createdAt = new Date(user.created_at).getTime();
      const confirmed = Boolean(user.email_confirmed_at);
      // Uniquement : non confirmé ET créé il y a plus de 24 h.
      if (confirmed || now - createdAt < DAY_MS || !user.email) continue;

      // Lien magique : cliquer ce lien prouve la propriété de l’adresse
      // (c’est exactement ce que « confirmer » signifie) et connecte la
      // personne directement à son espace ASTROLIA.
      const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
        type: 'magiclink',
        email: user.email,
        options: { redirectTo: SITE_URL },
      });
      if (linkError || !linkData?.properties?.action_link) continue;

      const firstName =
        (user.user_metadata?.first_name as string | undefined) ?? 'bonjour';
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': BREVO_API_KEY,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'ASTROLIA', email: 'marilyneaniambossou@gmail.com' },
          to: [{ email: user.email }],
          subject: 'ASTROLIA — Confirmez votre adresse e-mail pour activer votre compte',
          htmlContent: `
            <div style="font-family:Arial,sans-serif;color:#1e293b;max-width:560px;margin:auto">
              <h1 style="color:#312e81">ASTROLIA</h1>
              <p>Bonjour ${firstName},</p>
              <p>Votre compte ASTROLIA vous attend : il ne reste qu’une étape
              pour l’activer — confirmer que cette adresse e-mail est bien la vôtre.</p>
              <p style="margin:28px 0">
                <a href="${linkData.properties.action_link}"
                   style="background:#312e81;color:#ffffff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">
                  Confirmer mon adresse et me connecter
                </a>
              </p>
              <p>Si vous n’êtes pas à l’origine de cette inscription, ignorez
              simplement cet e-mail : le compte ne sera jamais activé.</p>
              <p style="color:#64748b;font-size:12px">ASTROLIA — Mon Profil Intérieur &amp; Communautés</p>
            </div>`,
        }),
      });
      if (res.ok) relances += 1;
    }

    if (data.users.length < 200) break;
    page += 1;
  }

  return new Response(JSON.stringify({ relances_envoyees: relances }), {
    headers: { 'content-type': 'application/json' },
  });
});
