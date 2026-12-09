import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, ZODIAC_DETAILS } from '../data/catalog';
import { calculateAge, getZodiacSign, SIGN_COMMUNITY_PLURALS, validateBirthDate } from '../utils/engines';
import { AnimatedBackdrop } from '../components/AnimatedBackdrop';
import {
  ConstellationArcIllustration,
  SmartImage,
  ZodiacElementCrest,
} from '../components/VisualAssets';
import {
  EDITORIAL_EASE,
  fadeUpItemVariants,
  scaleInVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

export const AuthPage: React.FC = () => {
  const {
    navigate,
    signIn,
    signUp,
    signInWithSocialProvider,
    loginDemo,
    resetPassword,
    resendConfirmation,
    passwordRecovery,
    updatePassword,
  } = useApp();
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [view, setView] = useState<'form' | 'forgot'>('form');
  const [showResend, setShowResend] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');

  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Champ date VIERGE au départ (rapport v5, P4-4) : il était pré-rempli
  // avec la date d’une inscription précédente (28/05/1996) et la saisie
  // au clavier « s’accumulait » de façon incohérente. Chaque inscription
  // part désormais d’un champ vide, avec des bornes réalistes.
  const [birthDate, setBirthDate] = useState('');
  const [city, setCity] = useState('');
  const [relationshipGoal, setRelationshipGoal] = useState<'friendship' | 'romance' | 'both'>('both');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const birthDateError = birthDate ? validateBirthDate(birthDate) : null;
  const birthDateValid = Boolean(birthDate) && birthDateError === null;
  const previewSign = birthDateValid ? getZodiacSign(birthDate) : null;
  const previewAge = birthDateValid ? calculateAge(birthDate) : null;
  const signInfo = previewSign ? ZODIAC_DETAILS[previewSign] : null;
  // Bornes du sélecteur : 16 ans minimum, 100 ans maximum.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setShowResend(false);
    setLoading(true);
    try {
      if (mode === 'signup') {
        const res = await signUp({
          firstName,
          email,
          password,
          birthDate,
          city,
          relationshipGoal,
        });
        if (res.ok && res.message) {
          setNotice(res.message);
          setShowResend(true);
        }
        if (!res.ok && res.error) setError(res.error);
      } else {
        const res = await signIn(email, password);
        if (!res.ok && res.error) {
          setError(res.error);
          if (res.needsConfirmation) setShowResend(true);
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Une erreur est survenue pendant la connexion.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await resetPassword(email);
      if (res.ok && res.message) setNotice(res.message);
      if (!res.ok && res.error) setError(res.error);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await resendConfirmation(email);
      if (res.ok && res.message) setNotice(res.message);
      if (!res.ok && res.error) setError(res.error);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (newPassword !== newPasswordConfirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const res = await updatePassword(newPassword);
      if (!res.ok && res.error) {
        setError(res.error);
      } else {
        navigate('dashboard');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = async (provider: 'google' | 'facebook') => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await signInWithSocialProvider(provider);
      if (!res.ok && res.message) setError(res.message);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'La connexion avec ce fournisseur a échoué.');
    } finally {
      setLoading(false);
    }
  };

  /* Parcours de récupération (B4) : l’utilisatrice arrive ici après avoir
     cliqué le lien « réinitialiser » reçu par e-mail. On lui demande un
     nouveau mot de passe, rien d’autre. */
  if (passwordRecovery) {
    return (
      <div className="relative min-h-screen overflow-x-hidden text-slate-900">
        <AnimatedBackdrop variant="auth" />
        <div className="relative z-10 mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="rounded-2xl border border-amber-300/90 bg-white/95 p-6 shadow-sm sm:p-10">
            <h1 className="font-editorial text-2xl font-semibold text-slate-900">
              Choisissez un nouveau mot de passe
            </h1>
            <p className="mt-2 text-sm text-slate-700">
              Vous avez demandé la réinitialisation de votre mot de passe. Choisissez-en un
              nouveau pour retrouver l’accès à votre compte.
            </p>
            <form onSubmit={handleRecovery} className="mt-6 space-y-4">
              <div>
                <label htmlFor="recovery-password" className="block text-xs font-semibold text-indigo-700">
                  Nouveau mot de passe *
                </label>
                <input
                  id="recovery-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-indigo-700/45"
                />
              </div>
              <div>
                <label htmlFor="recovery-password-confirm" className="block text-xs font-semibold text-indigo-700">
                  Confirmez le nouveau mot de passe *
                </label>
                <input
                  id="recovery-password-confirm"
                  type="password"
                  required
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  placeholder="Répétez le mot de passe"
                  className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-indigo-700/45"
                />
              </div>
              {notice && (
                <p role="status" className="text-xs font-medium text-emerald-700">{notice}</p>
              )}
              {error && (
                <p role="alert" className="text-xs font-medium text-red-700">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-6 py-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
              >
                Enregistrer mon nouveau mot de passe
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-900">
      {/* Moving Illustrated Background */}
      <AnimatedBackdrop variant="auth" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <motion.button
          type="button"
          whileHover={{ x: -3 }}
          transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
          onClick={() => navigate('accueil')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-amber-200 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-800 shadow-xs hover:text-indigo-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-rose-700" aria-hidden="true" />
          <span>Retour à l’accueil</span>
        </motion.button>

        <motion.div
          variants={scaleInVariants}
          initial="hidden"
          animate="visible"
          className="mt-5 sm:mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-amber-300/90 bg-white/95 shadow-sm lg:grid-cols-12"
        >
          {/* Left Form Column */}
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            className="p-5 sm:p-10 lg:col-span-7"
          >
            <motion.div
              variants={fadeUpItemVariants}
              className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
            >
              <h1 className="font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                {mode === 'signup' ? 'Créer mon compte' : 'Bon retour parmi nous'}
              </h1>

              {/* Interactive Segmented Mode Control with Layout Pill */}
              <div className="flex w-full sm:w-auto items-center gap-1 rounded-xl border border-amber-300/80 bg-amber-400/10 p-1">
                {(['signup', 'signin'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setError('');
                        setNotice('');
                      }}
                      className={`relative flex-1 sm:flex-initial min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active ? 'text-amber-950' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 shadow-[0_2px_12px_rgba(245,200,107,0.35)]"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === 'signup' ? 'Inscription' : 'Connexion'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <motion.p variants={fadeUpItemVariants} className="mt-2.5 text-sm text-slate-700">
              {mode === 'signup'
                ? 'Renseignez votre date de naissance complète : votre signe astrologique et votre communauté dédiée sont configurés automatiquement.'
                : 'Connectez-vous avec votre e-mail et votre mot de passe, ou explorez directement un profil complet.'}
            </motion.p>

            {view === 'forgot' ? (
              <motion.form
                variants={fadeUpItemVariants}
                onSubmit={handleForgot}
                noValidate
                className="mt-5 space-y-4"
              >
                <p className="text-sm leading-relaxed text-slate-700">
                  Indiquez l’adresse e-mail de votre compte : vous recevrez un lien pour choisir
                  un nouveau mot de passe.
                </p>
                <div>
                  <label htmlFor="auth-forgot-email" className="block text-xs font-semibold text-sky-700">
                    Adresse e-mail *
                  </label>
                  <input
                    id="auth-forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="camille@exemple.fr"
                    className="field-sky mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-sky-700/45"
                  />
                </div>
                <AnimatePresence>
                  {notice && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="status"
                      className="text-xs font-medium text-emerald-700"
                    >
                      {notice}
                    </motion.p>
                  )}
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="alert"
                      className="text-xs font-medium text-red-700"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-6 py-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    Envoyer le lien de réinitialisation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setView('form');
                      setError('');
                      setNotice('');
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-amber-300 bg-amber-400/10 px-4 py-3 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors"
                  >
                    Retour à la connexion
                  </button>
                </div>
              </motion.form>
            ) : (
              <>
            {/* Social Auth Buttons */}
            <motion.div variants={fadeUpItemVariants} className="mt-5 grid grid-cols-1 gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={() => handleSocial('google')}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-400/10 to-orange-400/10 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors whitespace-nowrap"
              >
                <span>Continuer avec Google</span>
              </motion.button>
            </motion.div>

            <motion.div variants={fadeUpItemVariants} className="my-5 flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px flex-1 bg-amber-400/20" />
              <span>ou par e-mail</span>
              <div className="h-px flex-1 bg-amber-400/20" />
            </motion.div>

            <motion.form variants={fadeUpItemVariants} onSubmit={handleSubmit} noValidate className="space-y-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {mode === 'signup' && (
                  <motion.div
                    key="signup-top-fields"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    <div>
                      <label
                        htmlFor="auth-firstname"
                        className="block text-xs font-semibold text-rose-700"
                      >
                        Prénom *
                      </label>
                      <input
                        id="auth-firstname"
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Ex. Camille"
                        className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-rose-700/45"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-city"
                        className="block text-xs font-semibold text-emerald-700"
                      >
                        Ville (optionnel)
                      </label>
                      <input
                        id="auth-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ex. Lyon, Paris, Nantes"
                        className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-emerald-700/45"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-sky-700">
                  Adresse e-mail *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="camille@exemple.fr"
                  className="field-sky mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-sky-700/45"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-indigo-700"
                >
                  Mot de passe *
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-indigo-700/45"
                />
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setView('forgot');
                      setError('');
                      setNotice('');
                    }}
                    className="mt-2 text-xs font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                {mode === 'signup' && (
                  <motion.div
                    key="signup-astro-fields"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="auth-birthdate"
                          className="block text-xs font-semibold text-amber-800"
                        >
                          Date de naissance complète *
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="auth-birthdate"
                            type="date"
                            required
                            min={minBirthIso}
                            max={maxBirthIso}
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            aria-invalid={birthDateError ? true : undefined}
                            className="field-amber w-full px-3.5 py-2.5 text-base sm:text-sm tabular-nums"
                          />
                        </div>
                        {birthDateError ? (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                            {birthDateError}
                          </p>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-slate-500">
                            Astrolia est réservé aux 16 ans et plus.
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="auth-goal"
                          className="block text-xs font-semibold text-rose-700"
                        >
                          Intention relationnelle
                        </label>
                        <select
                          id="auth-goal"
                          value={relationshipGoal}
                          onChange={(e) =>
                            setRelationshipGoal(e.target.value as 'friendship' | 'romance' | 'both')
                          }
                          className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm font-medium"
                        >
                          <option value="both">Amitiés &amp; affinités amoureuses</option>
                          <option value="friendship">Amitiés &amp; communautés uniquement</option>
                          <option value="romance">Compatibilité amoureuse prioritaire</option>
                        </select>
                      </div>
                    </div>

                    {/* Live Astrological Detection Preview with ZodiacElementCrest */}
                    {signInfo && (
                      <motion.div
                        key={signInfo.name}
                        initial={{ opacity: 0.6, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        className="flex items-center gap-3.5 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-400/10 via-rose-400/10 to-indigo-400/10 p-3.5 sm:p-4"
                      >
                        <ZodiacElementCrest element={signInfo.element} className="h-12 w-12 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
                              <Sparkles className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                              <span>
                                Signe natal : {signInfo.name} {signInfo.symbol} · {signInfo.element} ·{' '}
                                <span className="tabular-nums">{previewAge} ans</span>
                              </span>
                            </span>
                            <Calendar className="hidden sm:block h-4 w-4 text-indigo-700 shrink-0" aria-hidden="true" />
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            Invitation automatique à la{' '}
                            <strong>Communauté des {SIGN_COMMUNITY_PLURALS[signInfo.name]}</strong>{' '}
                            dès validation.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {notice && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="text-xs font-medium text-emerald-700"
                  >
                    {notice}
                  </motion.p>
                )}
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="alert"
                    className="text-xs font-medium text-red-700"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              {showResend && email.includes('@') && (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={loading}
                  className="text-xs font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
                >
                  Renvoyer l’e-mail de confirmation
                </button>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-4 sm:px-6 py-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                >
                  {mode === 'signup' ? (
                    <>
                      <span className="hidden min-[410px]:inline">
                        Créer mon profil &amp; découvrir mon signe
                      </span>
                      <span className="min-[410px]:hidden">Créer mon profil astral</span>
                    </>
                  ) : (
                    'Se connecter'
                  )}
                </motion.button>                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                  onClick={loginDemo}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-amber-300 bg-amber-400/10 px-4 py-3 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="hidden min-[410px]:inline">
                    Accès rapide Démo (Camille · Gémeaux)
                  </span>
                  <span className="min-[410px]:hidden">Accès Démo (Camille)</span>
                </motion.button>
              </div>

              {mode === 'signup' && (
                <p className="text-xs leading-relaxed text-slate-500">
                  En créant votre compte, vous acceptez les{' '}
                  <button
                    type="button"
                    onClick={() => navigate('cgu')}
                    className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2"
                  >
                    conditions d’utilisation
                  </button>{' '}
                  et la{' '}
                  <button
                    type="button"
                    onClick={() => navigate('confidentialite')}
                    className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2"
                  >
                    politique de confidentialité
                  </button>{' '}
                  d’Astrolia.
                </p>
              )}
            </motion.form>
              </>
            )}
          </motion.div>

          {/* Right Editorial Illustration Column */}
          <div className="flex flex-col justify-between border-t border-amber-200/80 bg-gradient-to-b from-indigo-100 via-[#fdf7ee] to-rose-100 p-6 sm:p-8 text-slate-700 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div>
              <div className="grid grid-cols-2 gap-3">
                <div className="group overflow-hidden rounded-xl border border-amber-300/35">
                  <SmartImage
                    src={IMAGES.elementsFresco}
                    alt="Fresque gouache et feuille d'or des quatre éléments"
                    fallbackLabel="Fresque des Éléments"
                    className="h-36 sm:h-44 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="group overflow-hidden rounded-xl border border-rose-300/35">
                  <SmartImage
                    src={IMAGES.harmonyDuo}
                    alt="Illustration gouache de deux profils en harmonie"
                    fallbackLabel="Harmonie & Affinités"
                    className="h-36 sm:h-44 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
              <h2 className="mt-6 font-editorial text-xl sm:text-2xl font-medium text-slate-900">
                Vos données vous appartiennent intégralement.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                Vous choisissez à tout moment ce qui est visible sur votre profil public (signe
                astrologique, ville, résultats de tests) et qui peut vous adresser un message privé.
              </p>
            </div>

            <div className="mt-6 sm:mt-8 border-t border-slate-900/15 pt-5 sm:pt-6">
              <ConstellationArcIllustration className="h-16 sm:h-20 w-full" />
              <p className="mt-2 text-xs text-amber-700/90">
                Connexion sécurisée · Vos réglages de confidentialité sont appliqués à chaque page
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
