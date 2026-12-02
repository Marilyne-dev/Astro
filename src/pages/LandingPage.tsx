import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Mail,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { IMAGES, LANDING_TESTIMONIALS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { AnimatedBackdrop } from '../components/AnimatedBackdrop';
import {
  BotanicalMindIllustration,
  CelestialCompassIllustration,
  ConstellationArcIllustration,
  MemberAvatar,
  SmartImage,
  SolarPrismIllustration,
  ZodiacElementCrest,
} from '../components/VisualAssets';
import {
  EDITORIAL_EASE,
  fadeUpItemVariants,
  RevealOnScroll,
  scaleInVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

export const LandingPage: React.FC = () => {
  const { user, navigate, loginDemo, submitContactForm } = useApp();
  const prefersReduced = useReducedMotion();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Question sur les tests & communautés');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (fullName.trim().length < 2) {
      setFormError('Veuillez renseigner votre nom complet.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFormError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Votre message doit contenir au moins 10 caractères.');
      return;
    }
    await submitContactForm({
      fullName: fullName.trim(),
      email: email.trim(),
      subject,
      message: message.trim(),
    });
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-50">
      {/* Moving Illustrated & Gouache Fresco Background (Desktop 16:9 + Mobile 9:16 + Floating SVGs) */}
      <AnimatedBackdrop variant="landing" />

      {/* Strict 3-Zone Top Bar Contract — Mobile-safe on 320px-430px & Desktop 1440px */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        className="sticky top-0 z-30 border-b border-amber-200/85 bg-[#070D24]/95"
      >
        <div className="mx-auto flex h-[54px] sm:h-auto max-w-7xl items-center justify-between gap-2 px-3.5 sm:gap-8 sm:px-6 sm:py-4">
          {/* Zone 1: Single wordmark */}
          <a
            href="#accueil"
            className="font-editorial text-[15px] font-bold tracking-tight bg-gradient-to-r from-amber-100 via-amber-300 to-amber-100 bg-clip-text text-transparent whitespace-nowrap shrink-0 sm:text-lg"
          >
            ASTROLIA
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
          >
            <a
              href="#accueil"
              className="hover:text-rose-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Accueil
            </a>
            <a
              href="#decouverte"
              className="hover:text-indigo-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fonctionnalités
            </a>
            <a
              href="#temoignages"
              className="hover:text-emerald-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Témoignages
            </a>
            <a
              href="#contactez-nous"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contactez-nous
            </a>
            
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('dashboard')}
                className="inline-flex min-h-[40px] sm:min-h-[42px] items-center rounded-lg bg-gradient-to-r from-indigo-800 via-violet-700 to-rose-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                Mon espace
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('auth')}
                className="inline-flex min-h-[40px] sm:min-h-[42px] items-center rounded-lg bg-gradient-to-r from-indigo-800 via-violet-700 to-rose-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <span className="hidden min-[390px]:inline">Connexion / Inscription</span>
                <span className="min-[390px]:hidden">Connexion</span>
              </motion.button>
            )}
          </div>
        </div>
      </motion.header>

      <main className="relative z-10">
        {/* 1. ACCUEIL / HERO SECTION — Animated Illustrated Background + Multi-Artwork Collage */}
        <section id="accueil" className="relative overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
            {/* Mobile Horizontal Quick-Jump Bar (Touch-Friendly >=40px) */}
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 md:hidden">
              <a
                href="#decouverte"
                className="inline-flex min-h-[40px] items-center rounded-lg border border-amber-300/80 bg-[#0B1330]/95 px-3 py-1.5 text-xs font-semibold text-indigo-100 whitespace-nowrap shrink-0"
              >
                Fonctionnalités
              </a>
              <a
                href="#temoignages"
                className="inline-flex min-h-[40px] items-center rounded-lg border border-rose-300/80 bg-[#0B1330]/95 px-3 py-1.5 text-xs font-semibold text-rose-100 whitespace-nowrap shrink-0"
              >
                Témoignages
              </a>
              <a
                href="#contactez-nous"
                className="inline-flex min-h-[40px] items-center rounded-lg border border-emerald-300/80 bg-[#0B1330]/95 px-3 py-1.5 text-xs font-semibold text-emerald-100 whitespace-nowrap shrink-0"
              >
                Contact
              </a>
              <button
                type="button"
                onClick={() => navigate('supabase-sql')}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-indigo-300/80 bg-[#0B1330]/95 px-3 py-1.5 text-xs font-semibold text-indigo-100 whitespace-nowrap shrink-0"
              >
                SQL Supabase
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-stretch">
              <motion.div
                variants={staggerContainerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col justify-between lg:col-span-6"
              >
                <div>
                  <motion.p
                    variants={fadeUpItemVariants}
                    className="text-xs font-semibold tracking-wide text-rose-300"
                  >
                    Psychométrie · Astrologie · Orientation · Communautés d’affinités
                  </motion.p>
                  <motion.h1
                    variants={fadeUpItemVariants}
                    className="mt-3 sm:mt-4 font-editorial text-3xl font-semibold leading-[1.14] tracking-tight text-slate-50 min-[400px]:text-4xl sm:text-5xl lg:text-[3.35rem]"
                    style={{ textWrap: 'balance' }}
                  >
                    Comprenez toutes vos couleurs intérieures, rejoignez ceux qui vous ressemblent.
                  </motion.h1>
                  <motion.p
                    variants={fadeUpItemVariants}
                    className="mt-4 sm:mt-6 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-slate-200"
                  >
                    ASTROLIA réunit des questionnaires adaptatifs
                    illustrés, l’analyse de vos citations littéraires, vos aptitudes académiques et
                    votre thème natal pour éclairer votre parcours et tisser des liens sincères.
                  </motion.p>

                  {/* Full-width touch CTAs on mobile, inline on sm+ */}
                  <motion.div
                    variants={fadeUpItemVariants}
                    className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
                  >
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                      onClick={() => navigate(user ? 'dashboard' : 'auth')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-800 via-violet-700 to-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                    >
                      <span>Créer mon profil intérieur</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                      onClick={loginDemo}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-[#0B1330]/95 px-5 py-3 text-sm font-semibold text-slate-50 hover:bg-amber-400/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Explorer un profil démo</span>
                    </motion.button>
                  </motion.div>
                </div>

                {/* Illustrated Trust & Elements Row */}
                <motion.div
                  variants={fadeUpItemVariants}
                  className="mt-8 sm:mt-10 flex items-center gap-4 sm:gap-5 rounded-2xl border border-amber-200/90 bg-[#0B1330]/95 p-4 sm:p-5 backdrop-blur-xs"
                >
                  <CelestialCompassIllustration className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-indigo-100">
                      Illustrations animées &amp; Psychométrie multidimensionnelle
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Inspiré des modèles reconnus (Big Five, typologies cognitives) et protégé par
                      l’authentification native et les règles RLS Supabase.
                    </p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right Column: Rich Colorful Editorial Photo + Artistic Gouache Mosaic */}
              <motion.div
                variants={scaleInVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-3.5 sm:gap-4 lg:col-span-6"
              >
                <div className="group relative min-h-[240px] sm:min-h-[280px] flex-1 overflow-hidden rounded-2xl border border-amber-200 bg-amber-400/15 shadow-xs">
                  <motion.div
                    animate={
                      prefersReduced
                        ? undefined
                        : {
                            scale: [1, 1.045, 1],
                          }
                    }
                    transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-full"
                  >
                    <SmartImage
                      src={IMAGES.hero}
                      alt="Atelier lumineux avec carnet d'introspection et astrolabe en laiton au coucher du soleil"
                      fallbackLabel="Exploration Intérieure & Harmonie"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-4 sm:p-6 text-white">
                    <p className="text-[11px] sm:text-xs text-amber-200">
                      Parcours personnalisé · Questionnaires visuels &amp; sonores · Cercles astraux
                    </p>
                    <p className="mt-1 font-editorial text-base sm:text-lg font-medium">
                      Un atelier lumineux pour explorer vos forces, vos vocations et vos affinités.
                    </p>
                  </div>
                </div>

                {/* Secondary 3-Thumbnail Colorful Art & Photography Mosaic (Responsive down to 320px) */}
                <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2.5 sm:gap-4">
                  <motion.button
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('questionnaire')}
                    className="group relative h-24 sm:h-28 overflow-hidden rounded-xl border border-rose-200 text-left"
                  >
                    <SmartImage
                      src={IMAGES.prismArt}
                      alt="Illustration prismatique multicolore symbolisant les facettes de personnalité"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-2.5 py-2">
                      <span className="block truncate text-[11px] font-semibold text-white">
                        7 Traits Colorés
                      </span>
                    </div>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('astrologie')}
                    className="group relative h-24 sm:h-28 overflow-hidden rounded-xl border border-indigo-200 text-left"
                  >
                    <SmartImage
                      src={IMAGES.harmonyDuo}
                      alt="Illustration en gouache de deux profils entourés de fleurs et constellations"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-2.5 py-2">
                      <span className="block truncate text-[11px] font-semibold text-white">
                        Duos &amp; Amour
                      </span>
                    </div>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('communautes')}
                    className="group relative h-24 sm:h-28 overflow-hidden rounded-xl border border-emerald-200 text-left"
                  >
                    <SmartImage
                      src={IMAGES.courtyardFriends}
                      alt="Groupe d'amis souriants attablés dans un jardin fleuri ensoleillé"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-2.5 py-2">
                      <span className="block truncate text-[11px] font-semibold text-white">
                        12 Communautés
                      </span>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            </div>

            {/* Colorful Quantitative Overview Row with Illustrated Element Crests */}
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="mt-10 sm:mt-12 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
            >
              {[
                {
                  stat: '7 axes',
                  desc: 'Traits de personnalité mesurés en pourcentage précis',
                  element: 'Feu' as const,
                  cardClass:
                    'border-orange-200 bg-gradient-to-br from-amber-400/10 via-white/95 to-orange-400/10',
                  statClass: 'text-orange-100',
                },
                {
                  stat: '12 cercles',
                  desc: 'Communautés astrologiques rejointes dès votre naissance saisie',
                  element: 'Air' as const,
                  cardClass:
                    'border-indigo-200 bg-gradient-to-br from-indigo-400/10 via-white/95 to-rose-400/10',
                  statClass: 'text-indigo-100',
                },
                {
                  stat: '5 ateliers',
                  desc: 'Personnalité, citations, astrologie, notes scolaires et quiz cognitif',
                  element: 'Terre' as const,
                  cardClass:
                    'border-emerald-200 bg-gradient-to-br from-emerald-400/10 via-white/95 to-teal-400/10',
                  statClass: 'text-emerald-100',
                },
                {
                  stat: '100 % RLS',
                  desc: 'Confidentialité granulaire et messagerie texte sécurisée sur Supabase',
                  element: 'Eau' as const,
                  cardClass:
                    'border-sky-200 bg-gradient-to-br from-sky-400/10 via-white/95 to-cyan-50/90',
                  statClass: 'text-sky-100',
                },
              ].map((kpi) => (
                <motion.div
                  key={kpi.stat}
                  variants={fadeUpItemVariants}
                  whileHover={{ y: -3, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                  className={`flex items-center gap-4 rounded-2xl border p-4 sm:p-5 backdrop-blur-xs ${kpi.cardClass}`}
                >
                  <ZodiacElementCrest element={kpi.element} className="h-12 w-12 shrink-0" />
                  <div>
                    <p className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${kpi.statClass}`}>
                      {kpi.stat}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-200">{kpi.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 2. SECTION FONCTIONNALITÉS — Translucent Canvas over Moving Fresco + Bento */}
        <section
          id="decouverte"
          className="relative overflow-hidden border-t border-amber-200/80 bg-[#0B1330]/95 py-16 sm:py-20 backdrop-blur-xs"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <RevealOnScroll className="flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-indigo-300">
                  01. Fonctionnalités &amp; Ateliers Illustrés
                </p>
                <h2
                  className="mt-2 font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-50"
                  style={{ textWrap: 'balance' }}
                >
                  Chaque facette de votre personnalité mise en lumière et en couleurs.
                </h2>
              </div>
              <SolarPrismIllustration className="h-16 w-16 sm:h-20 sm:w-20 shrink-0" />
            </RevealOnScroll>

            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12"
            >
              {/* Feature Card 1: Span 7 */}
              <motion.article
                variants={fadeUpItemVariants}
                whileHover={{ y: -5, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-400/10 via-white to-rose-400/10 lg:col-span-7"
              >
                <div className="grid h-52 sm:h-64 grid-cols-12 overflow-hidden border-b border-amber-200/80">
                  <div className="col-span-7 h-full overflow-hidden">
                    <SmartImage
                      src={IMAGES.prismArt}
                      alt="Illustration artistique de prismes multicolores et fleurs botaniques"
                      fallbackLabel="Prisme Psychométrique"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="col-span-5 h-full overflow-hidden border-l border-amber-200/80">
                    <SmartImage
                      src={IMAGES.compass}
                      alt="Boussole en laiton et spectre arc-en-ciel sur papier"
                      fallbackLabel="Boussole Intérieure"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </div>
                <div className="p-5 sm:p-8">
                  <p className="text-xs font-medium text-rose-300">
                    Questionnaires adaptatifs · Citations · Orientation scolaire · Quiz cognitif
                  </p>
                  <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-slate-50">
                    01. Diagnostic intérieur multidimensionnel &amp; multimédia
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    Répondez à des parcours intelligents mêlant échelles psychométriques, mises en
                    situation illustrées, paysages au crépuscule et ambiances sonores. Croisez vos
                    traits avec vos citations favorites et vos notes scolaires pour révéler vos
                    forces et vos métiers d’épanouissement.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('questionnaire')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lancer le questionnaire</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('scolaire')}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-amber-300 bg-[#0B1330]/95 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-amber-400/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      Orientation scolaire
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('cognitif')}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-200 bg-[#0B1330]/95 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-rose-400/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      Mini-test cognitif
                    </motion.button>
                  </div>
                </div>
              </motion.article>

              {/* Feature Card 2: Span 5 */}
              <motion.article
                variants={fadeUpItemVariants}
                whileHover={{ y: -5, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-400/10 via-white to-sky-400/10 lg:col-span-5"
              >
                <div className="h-52 sm:h-64 w-full overflow-hidden border-b border-indigo-200/80">
                  <SmartImage
                    src={IMAGES.elementsFresco}
                    alt="Fresque illustrée des quatre éléments astrologiques Feu, Terre, Air et Eau en gouache et feuille d'or"
                    fallbackLabel="Les 4 Éléments & Thème Natal"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 sm:p-8">
                  <p className="text-xs font-medium text-indigo-300">
                    Fresque des 4 Éléments · Synergies amoureuses &amp; amicales
                  </p>
                  <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-slate-50">
                    02. Astrologie personnalisée &amp; duos
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    Votre date de naissance révèle automatiquement votre signe, son élément (Feu,
                    Terre, Air, Eau), ses forces et vos conseils dédiés. Comparez deux dates de
                    naissance pour explorer la dynamique amoureuse ou amicale.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('astrologie')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-indigo-800 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Calculer une compatibilité</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('citations')}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-indigo-200 bg-[#0B1330]/95 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-indigo-400/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      Citations &amp; valeurs
                    </motion.button>
                  </div>
                </div>
              </motion.article>

              {/* Feature Card 3: Full-width Community & Matching Split */}
              <motion.article
                variants={fadeUpItemVariants}
                whileHover={{ y: -4, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
                className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-400/10 via-white to-amber-400/10 lg:col-span-12 lg:grid-cols-12"
              >
                <div className="p-5 sm:p-8 lg:col-span-7 lg:p-10 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">
                      Cercles par signe · Groupes d’intérêts · Rencontres amicales &amp; amoureuses
                    </p>
                    <h3 className="mt-2 font-editorial text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-50">
                      03. Communautés vivantes &amp; mises en relation par affinités réelles
                    </h3>
                    <p className="mt-3 sm:mt-4 text-sm sm:text-base leading-relaxed text-slate-200">
                      Rejoignez le mur illustré de votre signe astrologique ou les communautés
                      thématiques recommandées par votre profil (écriture, sciences, écoute
                      humaine). Découvrez des membres compatibles en amitié ou en amour avec
                      explication transparente du pourcentage et messagerie privée textuelle.
                    </p>
                  </div>

                  <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('communautes')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Users className="h-4 w-4" aria-hidden="true" />
                      <span>Explorer les communautés</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('rencontres')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-300 bg-[#0B1330]/95 px-5 py-2.5 text-xs font-semibold text-slate-50 hover:bg-emerald-400/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      <HeartHandshake className="h-4 w-4 text-rose-300" aria-hidden="true" />
                      <span>Voir les profils compatibles</span>
                    </motion.button>
                    <BotanicalMindIllustration className="ml-auto hidden h-16 w-16 sm:block" />
                  </div>
                </div>

                <div className="min-h-[220px] sm:min-h-[280px] overflow-hidden border-t border-emerald-200 lg:col-span-5 lg:border-t-0 lg:border-l">
                  <SmartImage
                    src={IMAGES.courtyardFriends}
                    alt="Groupe de jeunes adultes riant et échangeant autour d'une table en mosaïque dans une cour fleurie"
                    fallbackLabel="Communautés & Affinités"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </motion.article>
            </motion.div>

            {/* 4-Card Illustrated Visual Explorer Strip */}
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
            >
              {[
                {
                  title: 'Atelier des Citations',
                  subtitle: 'Littérature & aquarelles',
                  image: IMAGES.literaryAtelier,
                  route: 'citations' as const,
                  tone: 'border-amber-200 bg-amber-400/10',
                },
                {
                  title: 'Boussole Scolaire',
                  subtitle: 'Matières & vocations',
                  image: IMAGES.academicStudio,
                  route: 'scolaire' as const,
                  tone: 'border-teal-200 bg-teal-400/10',
                },
                {
                  title: 'Voyage Visuel & Sonore',
                  subtitle: 'Scénarios immersifs',
                  image: IMAGES.crossroads,
                  route: 'questionnaire' as const,
                  tone: 'border-indigo-200 bg-indigo-400/10',
                },
                {
                  title: 'Harmonie des Signes',
                  subtitle: 'Amour & complicité',
                  image: IMAGES.harmonyDuo,
                  route: 'astrologie' as const,
                  tone: 'border-rose-200 bg-rose-400/10',
                },
              ].map((card) => (
                <motion.button
                  key={card.title}
                  type="button"
                  variants={fadeUpItemVariants}
                  whileHover={{ y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => navigate(card.route)}
                  className={`group overflow-hidden rounded-2xl border text-left ${card.tone}`}
                >
                  <div className="h-36 sm:h-40 w-full overflow-hidden border-b border-black/5">
                    <SmartImage
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-300">{card.subtitle}</p>
                    <p className="mt-0.5 font-editorial text-base font-semibold text-slate-50">
                      {card.title} →
                    </p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 3. SECTION TÉMOIGNAGES — Animated Illustrated Panorama Behind Testimonial Cards */}
        <section
          id="temoignages"
          className="relative overflow-hidden border-t border-rose-200/80 bg-gradient-to-b from-rose-400/10 via-amber-400/10 to-indigo-400/10 py-16 sm:py-20"
        >
          {/* Moving Panoramic Elements Fresco Strip in Section Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 anim-bg-desktop opacity-[0.22]"
          >
            <img
              src={IMAGES.elementsFresco}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
            <RevealOnScroll className="flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-rose-300">
                  02. Témoignages &amp; Parcours Vécus
                </p>
                <h2
                  className="mt-2 font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-50"
                  style={{ textWrap: 'balance' }}
                >
                  Ce que nos membres ont découvert sur eux-mêmes et partagé ensemble.
                </h2>
              </div>
              <ConstellationArcIllustration className="h-16 w-48 sm:h-20 sm:w-56" />
            </RevealOnScroll>

            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3"
            >
              {LANDING_TESTIMONIALS.map((item) => (
                <motion.blockquote
                  key={item.id}
                  variants={fadeUpItemVariants}
                  whileHover={{ y: -5, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
                  className={`group flex flex-col justify-between overflow-hidden rounded-2xl border shadow-xs ${item.surfaceClass}`}
                >
                  <div>
                    <div className="h-44 w-full overflow-hidden border-b border-black/5">
                      <SmartImage
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="p-5 sm:p-7 pb-4 text-sm leading-relaxed text-slate-100">
                      « {item.quote} »
                    </p>
                  </div>
                  <footer className="mx-5 sm:mx-7 mb-5 sm:mb-7 flex items-center gap-3.5 border-t border-slate-200/70 pt-4">
                    <MemberAvatar name={item.name} sign={item.sign} size="sm" />
                    <div>
                      <p className="font-editorial text-base font-semibold text-slate-50">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {item.role} · {item.location}
                      </p>
                    </div>
                  </footer>
                </motion.blockquote>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 4. SECTION CONTACTEZ-NOUS — Illustrated Atelier + Multi-Color Form Fields */}
        <section
          id="contactez-nous"
          className="relative border-t border-amber-200/80 bg-[#0B1330]/95 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12">
              <RevealOnScroll className="lg:col-span-5">
                <p className="text-xs font-semibold text-emerald-300">03. Contactez-nous</p>
                <h2
                  className="mt-2 font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-50"
                  style={{ textWrap: 'balance' }}
                >
                  Une question sur nos tests psychométriques, la modération ou vos données ?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  Notre équipe éditoriale et nos modérateurs communautaires vous répondent sous 24
                  heures ouvrées. Vos messages sont enregistrés de manière sécurisée dans la table
                  Supabase <code className="font-mono text-xs text-indigo-200">contact_messages</code>.
                </p>

                <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200">
                  <SmartImage
                    src={IMAGES.literaryAtelier}
                    alt="Atelier éditorial fleuri baigné de soleil"
                    className="h-44 w-full object-cover"
                  />
                </div>

                <div className="mt-6 space-y-3.5 border-t border-stone-200 pt-5 text-sm text-slate-200">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-rose-300 shrink-0" aria-hidden="true" />
                    <span className="break-all">bonjour@mon-profil-interieur.fr</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                    <span>Atelier Éditorial · 14 rue des Célestins, 69002 Lyon</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-indigo-300 shrink-0" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => navigate('supabase-sql')}
                      className="text-left font-medium text-indigo-200 underline underline-offset-4 hover:text-rose-300"
                    >
                      Consulter le schéma SQL &amp; les policies RLS Supabase
                    </button>
                  </div>
                </div>
              </RevealOnScroll>

              <RevealOnScroll delay={0.1} className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="rounded-2xl border border-amber-300/90 bg-gradient-to-br from-amber-400/10 via-white to-rose-400/10 p-5 sm:p-8 shadow-xs"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-rose-200"
                      >
                        Nom complet
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ex. Claire Moreau"
                        className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-rose-200/45"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-sky-200"
                      >
                        Adresse e-mail
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="claire@exemple.fr"
                        className="field-sky mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-sky-200/45"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-emerald-200"
                    >
                      Sujet de votre demande
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm font-medium"
                    >
                      <option value="Question sur les tests & communautés">
                        Question sur les tests &amp; communautés
                      </option>
                      <option value="Confidentialité & Protection des données">
                        Confidentialité &amp; Protection des données
                      </option>
                      <option value="Signalement ou Modération">
                        Signalement ou Modération bienveillante
                      </option>
                      <option value="Partenariat orientation académique">
                        Partenariat orientation académique
                      </option>
                    </select>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-amber-100"
                    >
                      Votre message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Décrivez votre question ou votre retour d’expérience..."
                      className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-sm placeholder:text-amber-100/45"
                    />
                  </div>

                  <AnimatePresence>
                    {formError && (
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        className="mt-4 text-xs font-medium text-red-700"
                      >
                        {formError}
                      </motion.p>
                    )}

                    {submitted && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-400/10 px-4 py-3 text-xs font-medium text-emerald-100"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                        <span>
                          Merci ! Votre message a bien été transmis à notre équipe. Nous vous
                          répondrons très rapidement.
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-6 flex items-center justify-end">
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl bg-gradient-to-r from-indigo-800 via-violet-700 to-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                    >
                      Envoyer le message
                    </motion.button>
                  </div>
                </form>
              </RevealOnScroll>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 border-t border-amber-200/80 bg-gradient-to-r from-amber-400/10 via-[#FFFDF9]/95 to-indigo-400/10 py-10 sm:py-12 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-editorial text-base font-bold text-indigo-100">
              ASTROLIA
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Découverte de soi illustrée, astrologie personnalisée et échanges textuels bienveillants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-medium text-slate-200">
            <a href="#accueil" className="hover:text-rose-300">Accueil</a>
            <a href="#decouverte" className="hover:text-indigo-300">Fonctionnalités</a>
            <a href="#temoignages" className="hover:text-emerald-300">Témoignages</a>
            <a href="#contactez-nous" className="hover:text-amber-300">Contactez-nous</a>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hover:text-indigo-300"
            >
              Connexion &amp; Inscription
            </button>
            <button
              type="button"
              onClick={() => navigate('supabase-sql')}
              className="font-semibold text-indigo-200 hover:underline"
            >
              Schéma SQL &amp; RLS Supabase
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
