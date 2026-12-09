/**
 * Traduction en français clair des erreurs renvoyées par Supabase Auth.
 * Le rapport de test externe du 2026-12-04 (point M3) exigeait que plus
 * aucun message brut en anglais (« Invalid login credentials »,
 * « Email not confirmed », « email rate limit exceeded »…) ne soit
 * affiché tel quel aux utilisatrices.
 */

const AUTH_ERROR_TRANSLATIONS: Array<{
  match: RegExp;
  french: string | ((m: RegExpMatchArray) => string);
}> = [
  {
    // « For security purposes, you can only request this after 9 seconds »
    // (rapport v5, B4) : le délai exact est repris dans le message français.
    match: /for security purposes, you can only request this after (\d+) seconds?/i,
    french: (m) =>
      `Pour des raisons de sécurité, patientez encore ${m[1]} secondes avant de demander un nouvel envoi, puis réessayez.`,
  },
  {
    match: /you can only request this after/i,
    french:
      'Pour des raisons de sécurité, patientez quelques secondes avant de demander un nouvel envoi, puis réessayez.',
  },
  {
    match: /invalid login credentials/i,
    french: 'E-mail ou mot de passe incorrect. Vérifiez vos identifiants, puis réessayez.',
  },
  {
    match: /email not confirmed/i,
    french:
      'Votre adresse e-mail n’est pas encore confirmée. Ouvrez le lien reçu par e-mail, ou demandez un nouvel envoi ci-dessous.',
  },
  {
    match: /email rate limit exceeded|rate limit.*email|over_email_send_rate_limit/i,
    french:
      'Trop d’e-mails ont été envoyés récemment. Patientez environ une heure, puis réessayez : votre demande sera alors traitée.',
  },
  {
    match: /user already registered|already been registered/i,
    french: 'Un compte existe déjà avec cette adresse e-mail. Essayez de vous connecter.',
  },
  {
    match: /password should be at least/i,
    french: 'Le mot de passe doit contenir au moins 6 caractères.',
  },
  {
    match: /unable to validate email address|invalid email/i,
    french: 'Veuillez saisir une adresse e-mail valide.',
  },
  {
    match: /network|failed to fetch/i,
    french: 'Connexion au serveur impossible. Vérifiez votre connexion internet, puis réessayez.',
  },
  {
    match: /new password should be different/i,
    french: 'Le nouveau mot de passe doit être différent de l’ancien.',
  },
  {
    match: /auth session missing|session.*expired|jwt expired/i,
    french: 'Votre session a expiré. Reconnectez-vous pour continuer.',
  },
];

/** Renvoie un message français clair pour toute erreur d’authentification. */
export function translateAuthError(raw: string | undefined | null): string {
  if (!raw) return 'Une erreur est survenue. Veuillez réessayer.';
  for (const entry of AUTH_ERROR_TRANSLATIONS) {
    const m = raw.match(entry.match);
    if (m) return typeof entry.french === 'function' ? entry.french(m) : entry.french;
  }
  // Message déjà en français (nos propres validations) : le conserver.
  if (/[éèêàùç]/.test(raw) && !/^[A-Za-z0-9 .,'’!-]+$/.test(raw)) return raw;
  // Aucun détail brut en anglais n’est affiché (rapport v5, M3) : message
  // français générique, le détail technique part dans la console.
  console.warn('[ASTROLIA · Auth] Erreur non traduite :', raw);
  return 'Une erreur est survenue pendant l’authentification. Réessayez dans un instant.';
}

/** Vrai si l’erreur signifie « e-mail pas encore confirmé ». */
export function isEmailNotConfirmedError(raw: string | undefined | null): boolean {
  return Boolean(raw && /email not confirmed/i.test(raw));
}
