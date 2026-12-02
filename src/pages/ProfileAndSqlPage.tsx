import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Database, Lock, Save, Shield, Unlock } from 'lucide-react';
import { IMAGES, SEED_MEMBERS, ZODIAC_DETAILS } from '../data/catalog';
import { BIRTH_PLACES } from '../data/natal';
import {
  NPM_INSTALL_COMMANDS,
  SUPABASE_REACT_CLIENT_SNIPPET,
  SUPABASE_RLS_POLICIES_ONLY,
  SUPABASE_SQL_SCHEMA_ONLY,
} from '../data/supabaseSqlDocs';
import { useApp } from '../context/AppContext';
import { SmartImage, ZodiacElementCrest } from '../components/VisualAssets';
import {
  EDITORIAL_EASE,
  fadeUpItemVariants,
  scaleInVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

export const ProfilePrivacyPage: React.FC = () => {
  const { user, updateProfile, updatePrivacy, unblockMember, loginDemo, navigate } = useApp();
  const [savedNotice, setSavedNotice] = useState(false);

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

  if (!user) {
    return (
      <motion.div
        variants={scaleInVariants}
        initial="hidden"
        animate="visible"
        className="rounded-2xl border border-white/10 bg-night-800/85 p-8"
      >
        <h1 className="font-editorial text-2xl font-semibold text-slate-50">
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
            className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-semibold text-slate-100"
          >
            Charger le profil démo
          </motion.button>
        </div>
      </motion.div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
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
              <p className="text-xs font-semibold text-amber-200">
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
              <label htmlFor="prof-name" className="block text-xs font-semibold text-rose-100">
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
              <label htmlFor="prof-birth" className="block text-xs font-semibold text-amber-100">
                Date de naissance complète
              </label>
              <input
                id="prof-birth"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-xs font-semibold text-emerald-100">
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
              <label htmlFor="prof-birthtime" className="block text-xs font-semibold text-rose-200">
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
              <label htmlFor="prof-birthplace" className="block text-xs font-semibold text-emerald-200">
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
              <label htmlFor="prof-interests" className="block text-xs font-semibold text-sky-100">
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
              <label htmlFor="prof-goal" className="block text-xs font-semibold text-indigo-100">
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
            <label htmlFor="prof-bio" className="block text-xs font-semibold text-amber-100">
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200"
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
                  className="text-xs font-medium text-slate-300"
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
          <Shield className="h-5 w-5 shrink-0 text-indigo-200" aria-hidden="true" />
          <h2 className="font-editorial text-lg font-semibold text-slate-50 sm:text-xl">
            Confidentialité &amp; Visibilité Publique / Privée (Synchronisé RLS Supabase)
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
              desc: 'Contrôle la policy RLS sur la table public.personality_assessments.',
            },
          ].map((item) => {
            const active = user.privacy[item.key];
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-50">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <motion.button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => togglePrivacyBool(item.key)}
                  className={`inline-flex min-h-[42px] w-fit items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-400/10 text-emerald-100'
                      : 'border-rose-300/40 bg-rose-400/10 text-rose-100'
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
              <p className="text-sm font-semibold text-indigo-100">
                Autorisation des messages privés
              </p>
              <p className="text-xs text-slate-400">
                Appliqué côté base de données par la policy RLS sur public.private_messages.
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

      {/* Comptes bloqués */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-white/10 bg-night-800/85 p-7"
      >
        <h2 className="font-editorial text-lg font-semibold text-slate-50">
          Utilisateurs Bloqués ({user.blockedUserIds.length})
        </h2>
        {user.blockedUserIds.length === 0 ? (
          <p className="mt-2 text-xs text-slate-400">
            Vous n’avez bloqué aucun membre pour le moment.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {user.blockedUserIds.map((id) => {
              const found = SEED_MEMBERS.find((m) => m.id === id);
              return (
                <li
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-night-800/85 px-4 py-2.5 text-sm"
                >
                  <span>{found ? `${found.firstName} (${found.zodiacSign})` : id}</span>
                  <button
                    type="button"
                    onClick={() => unblockMember(id)}
                    className="text-xs font-semibold text-indigo-200 hover:underline"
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

export const SupabaseSqlPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'schema' | 'rls' | 'react' | 'npm'>('schema');
  const [copied, setCopied] = useState(false);

  const codeByTab = {
    schema: SUPABASE_SQL_SCHEMA_ONLY,
    rls: SUPABASE_RLS_POLICIES_ONLY,
    react: SUPABASE_REACT_CLIENT_SNIPPET,
    npm: NPM_INSTALL_COMMANDS,
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeByTab[activeTab]);
    } catch {
      // Ignore clipboard restriction
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-indigo-300/40 bg-night-800/85 p-5 backdrop-blur-xs sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-indigo-200">
              Spécifications Techniques · React + Supabase (PostgreSQL &amp; Auth Native)
            </p>
            <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-50 sm:text-3xl">
              Schéma SQL, Policies RLS &amp; Commandes d’Installation
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Retrouvez ici le script SQL complet prêt à coller dans l’éditeur SQL de votre
              instance Supabase, les règles Row Level Security liées à{' '}
              <code className="font-mono text-xs">auth.uid()</code> et les bibliothèques NPM
              utilisées.
            </p>
          </div>
          <Database className="hidden h-9 w-9 shrink-0 text-indigo-200 sm:block" aria-hidden="true" />
        </div>

        <div className="mt-6 flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-indigo-400/10 p-1">
            {[
              { id: 'schema', label: '1. Schéma SQL & Triggers' },
              { id: 'rls', label: '2. Policies RLS' },
              { id: 'react', label: '3. Client React' },
              { id: 'npm', label: '4. NPM' },
            ].map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as 'schema' | 'rls' | 'react' | 'npm')}
                  className={`relative min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-indigo-100' : 'text-slate-300 hover:text-slate-50'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sql-active-tab"
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-lg bg-night-800/85 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCopy}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap sm:w-auto"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>Code copié !</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copier ce bloc</span>
              </>
            )}
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          <motion.pre
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="mt-4 max-h-[540px] overflow-auto rounded-xl bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100"
          >
            <code>{codeByTab[activeTab]}</code>
          </motion.pre>
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
};
