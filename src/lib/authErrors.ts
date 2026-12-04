/**
 * Traduction en français clair des erreurs renvoyées par Supabase Auth.
 * Le rapport de test externe du 2026-12-04 (point M3) exigeait que plus
 * aucun message brut en anglais (« Invalid login credentials »,
 * « Email not confirmed », « email rate limit exceeded »…) ne soit
 * affiché tel quel aux utilisatrices.
 */

const AUTH_ERROR_TRANSLATIONS: Array<{ match: RegExp; french: string }> = [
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
    if (entry.match.test(raw)) return entry.french;
  }
  // Message déjà en français (nos propres validations) : le conserver.
  if (/[éèêàùç]/.test(raw) && !/^[A-Za-z0-9 .,'’!-]+$/.test(raw)) return raw;
  return `Une erreur est survenue pendant l’authentification. Réessayez dans un instant. (Détail : ${raw})`;
}

/** Vrai si l’erreur signifie « e-mail pas encore confirmé ». */
export function isEmailNotConfirmedError(raw: string | undefined | null): boolean {
  return Boolean(raw && /email not confirmed/i.test(raw));
}
