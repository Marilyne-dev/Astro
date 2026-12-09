import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Download,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  Save,
  Shield,
  ThumbsUp,
  Trash2,
  Unlock,
} from 'lucide-react';
import { IMAGES, INITIAL_COMMUNITIES, SEED_MEMBERS, ZODIAC_DETAILS } from '../data/catalog';
import type { CommunityPost } from '../types';
import { BIRTH_PLACES } from '../data/natal';
import { useApp } from '../context/AppContext';
import { validateBirthDate } from '../utils/engines';
import { SmartImage, ZodiacElementCrest } from '../components/VisualAssets';
import {
  EDITORIAL_EASE,
  fadeUpItemVariants,
  scaleInVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

export const ProfilePrivacyPage: React.FC = () => {
  const {
    user,
    communities,
    posts,
    isAuthenticated,
    updateProfile,
    updatePrivacy,
    unblockMember,
    loginDemo,
    navigate,
    fetchOwnPosts,
    changeAccountPassword,
    changeAccountEmail,
    exportMyData,
    deleteMyAccount,
  } = useApp();
  const [savedNotice, setSavedNotice] = useState(false);

  // « Mes publications » : toutes les publications du compte, toutes
  // communautés confondues, relues depuis le serveur à l’ouverture de
  // la page (comme sur Facebook, le profil garde la trace de tout ce
  // qu’on a posté). Affichage INSTANTANÉ d’abord (rapport v5, M4) : les
  // publications déjà chargées dans l’application s’affichent sans
  // attendre, puis la relecture serveur remplace la liste — fini
  // l’écran « Chargement de vos publications… » qui durait.
  const [ownPosts, setOwnPosts] = useState<CommunityPost[] | null>(null);
  const userId = user?.id;
  useEffect(() => {
    if (userId) {
      setOwnPosts(posts.filter((p) => p.authorId === userId));
    }
    // Amorçage unique à l’ouverture (la relecture serveur suit).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
  useEffect(() => {
    let cancelled = false;
    if (!userId) {
      setOwnPosts(null);
      return;
    }
    void fetchOwnPosts().then((result) => {
      if (!cancelled) setOwnPosts(result);
    });
    return () => {
      cancelled = true;
    };
    // Relecture à chaque ouverture de la page profil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const communityNameFor = (communityId: string): string => {
    const fromState = communities.find((c) => c.id === communityId);
    if (fromState) return fromState.name;
    const fromCatalog = INITIAL_COMMUNITIES.find((c) => c.id === communityId);
    return fromCatalog ? fromCatalog.name : 'Communauté';
  };

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [birthDate, setBirthDate] = useState(user?.birthDate || '1997-05-29');
  const [birthTime, setBirthTime] = useState(user?.birthTime || '');
  const [birthPlaceName, setBirthPlaceName] = useState(user?.birthPlaceName || '');
  const [city, setCity] = useState(user?.city || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [interestsInput, setInterestsInput] = useState(
    user?.interests.join(', ') || 'Écriture, Psychologie, Astronomie'
  );
  const [goal, setGoal] = useState<'friendship' | 'romance' | 'both'>(
    user?.relationshipGoal || 'both'
  );

  /* ── Gestion du compte (rapport v5, M15) ─────────────────────────── */
  const [birthError, setBirthError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailNotice, setEmailNotice] = useState('');
  const [emailError, setEmailError] = useState('');
  const [exportNotice, setExportNotice] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);

  const maxBirthIso = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 16);
    return d.toISOString().slice(0, 10);
  })();
  const minBirthIso = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 100);
    return d.toISOString().slice(0, 10);
  })();

  if (!user) {
    return (
      <motion.div
        variants={scaleInVariants}
        initial="hidden"
        animate="visible"
        className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-8"
      >
        <h1 className="font-editorial text-2xl font-semibold text-slate-900">
          Connectez-vous pour gérer votre profil et vos paramètres de confidentialité.
        </h1>
        <div className="mt-5 flex gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('auth')}
            className="rounded-lg bg-indigo-900 px-5 py-2.5 text-xs font-semibold text-white"
          >
            Connexion / Inscription
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={loginDemo}
            className="rounded-lg border border-slate-900/15 px-5 py-2.5 text-xs font-semibold text-slate-800"
          >
            Charger le profil démo
          </motion.button>
        </div>
      </motion.div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // Bornes réalistes (rapport v5, m1) : une date hors limites bloque
    // l’enregistrement avec un message clair, au lieu d’être acceptée.
    const dateError = validateBirthDate(birthDate);
    if (dateError) {
      setBirthError(dateError);
      return;
    }
    setBirthError('');
    const place = BIRTH_PLACES.find((p) => p.name === birthPlaceName);
    updateProfile({
      firstName: firstName.trim() || user.firstName,
      birthDate,
      birthTime: birthTime || undefined,
      birthPlaceName: birthPlaceName || undefined,
      birthLatitude: place?.latitude ?? user.birthLatitude,
      birthLongitude: place?.longitude ?? user.birthLongitude,
      birthUtcOffsetMinutes: place?.utcOffsetMinutes ?? user.birthUtcOffsetMinutes,
      city: city.trim(),
      bio: bio.trim(),
      relationshipGoal: goal,
      interests: interestsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  /* ── Handlers de gestion du compte (M15) ─────────────────────────── */
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice('');
    setPasswordError('');
    if (newPassword.length < 6) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setPasswordError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setAccountBusy(true);
    const res = await changeAccountPassword(newPassword);
    setAccountBusy(false);
    if (res.ok) {
      setNewPassword('');
      setNewPasswordConfirm('');
      setPasswordNotice('Mot de passe mis à jour. Utilisez-le lors de votre prochaine connexion.');
    } else {
      setPasswordError(res.error || 'La mise à jour a échoué.');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailNotice('');
    setEmailError('');
    setAccountBusy(true);
    const res = await changeAccountEmail(newEmail);
    setAccountBusy(false);
    if (res.ok) {
      setEmailNotice(res.message || 'Demande enregistrée.');
      setNewEmail('');
    } else {
      setEmailError(res.error || 'La demande a échoué.');
    }
  };

  const handleExport = async () => {
    setExportNotice('');
    const data = await exportMyData();
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'astrolia-mes-donnees.json';
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice('Votre export a été téléchargé (fichier astrolia-mes-donnees.json).');
  };

  const handleDeleteAccount = async () => {
    setDeleteError('');
    setAccountBusy(true);
    const res = await deleteMyAccount();
    setAccountBusy(false);
    if (!res.ok) {
      setDeleteError(res.error || 'La suppression a échoué.');
    }
    // En cas de succès, le contexte ferme la session et l’application
    // repasse en mode visiteur automatiquement.
  };

  const togglePrivacyBool = (key: keyof Omit<typeof user.privacy, 'allowMessagesFrom'>) => {
    updatePrivacy({
      ...user.privacy,
      [key]: !user.privacy[key],
    });
  };

  const signDetail = ZODIAC_DETAILS[user.zodiacSign];

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-amber-300/40 bg-night-800/85 backdrop-blur-xs"
      >
        <div className="relative h-36 w-full overflow-hidden border-b border-amber-300/40 sm:h-44">
          <motion.div
            animate={{ scale: [1.03, 1.08, 1.03], x: ['-1%', '1%', '-1%'] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full will-change-transform"
          >
            <SmartImage
              src={IMAGES.bgFresco}
              alt="Fresque céleste et botanique illustrée"
              className="h-full w-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/80 via-rose-950/50 to-amber-900/30" />
          <div className="absolute inset-0 flex items-center gap-3.5 p-5 text-white sm:p-7">
            <ZodiacElementCrest element={signDetail.element} className="h-14 w-14 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-amber-700">
                Gestion du Profil · Synchronisation Automatique ({user.zodiacSign} {signDetail.symbol})
              </p>
              <h1 className="mt-0.5 font-editorial text-xl font-semibold sm:text-3xl">
                Informations Personnelles &amp; Préférences
              </h1>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="p-5 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-rose-800">
                Prénom
              </label>
              <input
                id="prof-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-birth" className="block text-xs font-semibold text-amber-800">
                Date de naissance complète
              </label>
              <input
                id="prof-birth"
                type="date"
                min={minBirthIso}
                max={maxBirthIso}
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  setBirthError('');
                }}
                aria-invalid={birthError ? true : undefined}
                className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
              />
              {birthError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {birthError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-xs font-semibold text-emerald-800">
                Ville
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-birthtime" className="block text-xs font-semibold text-rose-700">
                Heure de naissance (pour le thème natal complet)
              </label>
              <input
                id="prof-birthtime"
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-birthplace" className="block text-xs font-semibold text-emerald-700">
                Lieu de naissance
              </label>
              <select
                id="prof-birthplace"
                value={birthPlaceName}
                onChange={(e) => setBirthPlaceName(e.target.value)}
                className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base font-semibold sm:text-sm"
              >
                <option value="">— Sélectionner un lieu —</option>
                {BIRTH_PLACES.map((p) => (
                  <option key={`${p.name}-${p.country}`} value={p.name}>
                    {p.name} ({p.country})
                  </option>
                ))}
                {birthPlaceName && !BIRTH_PLACES.some((p) => p.name === birthPlaceName) && (
                  <option value={birthPlaceName}>{birthPlaceName}</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-interests" className="block text-xs font-semibold text-sky-800">
                Centres d’intérêt (séparés par des virgules)
              </label>
              <input
                id="prof-interests"
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                className="field-sky mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-goal" className="block text-xs font-semibold text-indigo-800">
                Recherche relationnelle
              </label>
              <select
                id="prof-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value as 'friendship' | 'romance' | 'both')}
                className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base font-semibold sm:text-sm"
              >
                <option value="both">Amitiés &amp; Amour</option>
                <option value="friendship">Amitiés uniquement</option>
                <option value="romance">Relation amoureuse</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-semibold text-amber-800">
              Présentation personnelle
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm"
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <AnimatePresence mode="wait">
              {savedNotice ? (
                <motion.span
                  key="saved-yes"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Profil mis à jour (Signe actuel : {user.zodiacSign}, {user.age} ans)</span>
                </motion.span>
              ) : (
                <motion.span
                  key="saved-idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-slate-600"
                >
                  Signe calculé : {user.zodiacSign} · {user.age} ans
                </motion.span>
              )}
            </AnimatePresence>
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 sm:w-auto"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Enregistrer les modifications</span>
            </motion.button>
          </div>
        </form>
      </motion.section>

      {/* Paramètres granulaires de confidentialité */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-indigo-300/40 bg-night-800/85 p-5 backdrop-blur-xs sm:p-8"
      >
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
          <h2 className="font-editorial text-lg font-semibold text-slate-900 sm:text-xl">
            Confidentialité &amp; Visibilité Publique / Privée (appliqués immédiatement)
          </h2>
        </div>

        <div className="mt-5 divide-y divide-white/10">
          {[
            {
              key: 'profilePublic' as const,
              title: 'Rendre mon profil visible dans la section Mise en relation',
              desc: 'Si désactivé, votre fiche n’apparaît plus dans les recherches de compatibilité.',
            },
            {
              key: 'showZodiac' as const,
              title: 'Afficher mon signe astrologique sur mon profil public',
              desc: 'Permet aux membres de voir votre signe natal et votre élément.',
            },
            {
              key: 'showBirthDate' as const,
              title: 'Afficher ma date de naissance complète',
              desc: 'Par défaut privé : seul votre âge et votre signe sont affichés.',
            },
            {
              key: 'showCity' as const,
              title: 'Afficher ma ville de résidence',
              desc: 'Utilisé pour les filtres géographiques amicaux et amoureux.',
            },
            {
              key: 'showTestResults' as const,
              title: 'Partager mes pourcentages de traits de personnalité',
              desc: 'Si désactivé, les autres membres ne voient plus vos pourcentages de traits sur votre profil public.',
            },
          ].map((item) => {
            const active = user.privacy[item.key];
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <motion.button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => togglePrivacyBool(item.key)}
                  className={`inline-flex min-h-[42px] w-fit items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-400/10 text-emerald-800'
                      : 'border-rose-300/40 bg-rose-400/10 text-rose-800'
                  }`}
                >
                  {active ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Public</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Privé</span>
                    </>
                  )}
                </motion.button>
              </div>
            );
          })}

          <div className="flex flex-col justify-between gap-3 pt-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-indigo-800">
                Autorisation des messages privés
              </p>
              <p className="text-xs text-slate-500">
                Ce réglage est appliqué immédiatement à toutes vos conversations.
              </p>
            </div>
            <select
              aria-label="Autorisation des messages privés"
              value={user.privacy.allowMessagesFrom}
              onChange={(e) =>
                updatePrivacy({
                  ...user.privacy,
                  allowMessagesFrom: e.target.value as 'friends_only' | 'everyone',
                })
              }
              className="field-indigo w-full px-3.5 py-2.5 text-base font-semibold sm:w-auto sm:text-xs"
            >
              <option value="friends_only">Uniquement mes amis acceptés</option>
              <option value="everyone">Tous les membres connectés</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* Mes publications : tout ce que le compte a posté, par communauté */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-7"
      >
        <h2 className="font-editorial text-lg font-semibold text-slate-900">
          Mes Publications ({ownPosts ? ownPosts.length : '…'})
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Tout ce que vous avez partagé dans vos communautés reste ici, comme sur votre journal.
        </p>
        {ownPosts === null ? (
          <p className="mt-4 text-xs text-slate-500">Chargement de vos publications…</p>
        ) : ownPosts.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            Vous n’avez pas encore publié dans une communauté. Rejoignez un cercle et partagez
            votre premier message !
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {ownPosts.map((post) => (
              <li
                key={post.id}
                className="rounded-xl border border-slate-900/10 bg-night-800/85 px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    {communityNameFor(post.communityId)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{post.topicTag}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.createdAt}</span>
                  <span className="ml-auto inline-flex items-center gap-1 font-medium text-slate-600">
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="tabular-nums">{post.likesCount}</span>
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{post.content}</p>
              </li>
            ))}
          </ul>
        )}
      </motion.section>

      {/* Gestion du compte (rapport v5, M15) */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-5 sm:p-8"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
          <h2 className="font-editorial text-lg font-semibold text-slate-900 sm:text-xl">
            Gestion du compte
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Compte actuel : <span className="font-semibold text-slate-700">{user.email}</span>
        </p>

        {!isAuthenticated ? (
          <p className="mt-4 rounded-xl border border-amber-300/50 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-900">
            Ces réglages concernent les comptes réels connectés. En mode démonstration ou
            visiteur, ils sont désactivés.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Changer le mot de passe */}
            <form onSubmit={handleChangePassword} className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Changer mon mot de passe</h3>
              <p className="text-xs leading-relaxed text-slate-500">
                Vous êtes connectée : choisissez directement un nouveau mot de passe, sans passer
                par « mot de passe oublié ».
              </p>
              <div>
                <label htmlFor="account-new-password" className="block text-xs font-semibold text-indigo-700">
                  Nouveau mot de passe
                </label>
                <input
                  id="account-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="account-new-password-confirm" className="block text-xs font-semibold text-indigo-700">
                  Confirmez le nouveau mot de passe
                </label>
                <input
                  id="account-new-password-confirm"
                  type="password"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  placeholder="Répétez le mot de passe"
                  className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm"
                />
              </div>
              {passwordNotice && (
                <p role="status" className="text-xs font-medium text-emerald-700">{passwordNotice}</p>
              )}
              {passwordError && (
                <p role="alert" className="text-xs font-medium text-red-700">{passwordError}</p>
              )}
              <button
                type="submit"
                disabled={accountBusy}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                Mettre à jour mon mot de passe
              </button>
            </form>

            <div className="space-y-8">
              {/* Changer l’e-mail */}
              <form onSubmit={handleChangeEmail} className="space-y-3">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Mail className="h-4 w-4 text-sky-700" aria-hidden="true" /> Changer mon adresse e-mail
                </h3>
                <p className="text-xs leading-relaxed text-slate-500">
                  Un e-mail de confirmation sera envoyé à la nouvelle adresse : le changement
                  devient effectif après votre clic sur le lien reçu.
                </p>
                <div>
                  <label htmlFor="account-new-email" className="block text-xs font-semibold text-sky-700">
                    Nouvelle adresse e-mail
                  </label>
                  <input
                    id="account-new-email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="nouvelle@exemple.fr"
                    className="field-sky mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm"
                  />
                </div>
                {emailNotice && (
                  <p role="status" className="text-xs font-medium text-emerald-700">{emailNotice}</p>
                )}
                {emailError && (
                  <p role="alert" className="text-xs font-medium text-red-700">{emailError}</p>
                )}
                <button
                  type="submit"
                  disabled={accountBusy || !newEmail.trim()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-sky-300 bg-sky-400/10 px-4 py-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-400/15 disabled:opacity-50"
                >
                  Demander le changement d’e-mail
                </button>
              </form>

              {/* Exporter ses données */}
              <div className="space-y-3">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Download className="h-4 w-4 text-emerald-700" aria-hidden="true" /> Exporter mes données
                </h3>
                <p className="text-xs leading-relaxed text-slate-500">
                  Téléchargez un fichier JSON contenant votre profil, vos résultats de tests, vos
                  publications, vos amitiés, vos messages et vos notifications.
                </p>
                <button
                  type="button"
                  onClick={() => void handleExport()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-300 bg-emerald-400/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-400/15"
                >
                  Télécharger mon export
                </button>
                {exportNotice && (
                  <p role="status" className="text-xs font-medium text-emerald-700">{exportNotice}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Suppression du compte — zone danger, confirmation forte */}
        {isAuthenticated && (
          <div className="mt-8 rounded-xl border border-rose-300/70 bg-rose-400/5 p-4 sm:p-5">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800">
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Supprimer définitivement mon compte
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Cette action est irréversible : votre compte, vos résultats, vos publications, vos
              amitiés et vos messages seront supprimés. Pensez à exporter vos données avant.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Tapez SUPPRIMER pour confirmer"
                aria-label="Tapez SUPPRIMER pour confirmer la suppression du compte"
                className="field-rose w-full px-3.5 py-2.5 text-base sm:w-72 sm:text-sm"
              />
              <button
                type="button"
                disabled={accountBusy || deleteConfirmText.trim() !== 'SUPPRIMER'}
                onClick={() => void handleDeleteAccount()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-40 whitespace-nowrap"
              >
                Supprimer mon compte
              </button>
            </div>
            {deleteError && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">{deleteError}</p>
            )}
          </div>
        )}
      </motion.section>

      {/* Comptes bloqués */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-7"
      >
        <h2 className="font-editorial text-lg font-semibold text-slate-900">
          Utilisateurs Bloqués ({user.blockedUserIds.length})
        </h2>
        {user.blockedUserIds.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Vous n’avez bloqué aucun membre pour le moment.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {user.blockedUserIds.map((id) => {
              const found = SEED_MEMBERS.find((m) => m.id === id);
              return (
                <li
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-night-800/85 px-4 py-2.5 text-sm"
                >
                  <span>{found ? `${found.firstName} (${found.zodiacSign})` : id}</span>
                  <button
                    type="button"
                    onClick={() => unblockMember(id)}
                    className="text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    Débloquer
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </motion.section>
    </motion.div>
  );
};
