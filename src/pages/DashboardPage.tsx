import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import {
  Award,
  Bell,
  BookOpen,
  Check,
  Compass,
  Download,
  Lock,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Community } from '../types';
import { IMAGES, ZODIAC_DETAILS } from '../data/catalog';
import {
  BADGE_CATALOG,
  computeGamificationLevel,
  getDailyHoroscope,
  getPersonalizedResourcesForTraits,
  getSuggestedCommunities,
} from '../utils/engines';
import {
  BotanicalMindIllustration,
  SmartImage,
  SolarPrismIllustration,
  ZodiacElementCrest,
} from '../components/VisualAssets';
import {
  AnimatedBarFill,
  EDITORIAL_EASE,
  fadeUpItemVariants,
  scaleInVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

const CAREER_BAR_GRADIENTS = [
  'bg-gradient-to-r from-rose-600 via-pink-500 to-amber-500',
  'bg-gradient-to-r from-indigo-700 via-violet-600 to-sky-500',
  'bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500',
];

const BADGE_THEMES = [
  {
    surface: 'border-amber-200 bg-gradient-to-br from-amber-400/10 to-orange-400/10 text-slate-900',
    icon: 'text-amber-700',
    xp: 'text-amber-700',
  },
  {
    surface: 'border-rose-200 bg-gradient-to-br from-rose-400/10 to-pink-50/70 text-slate-900',
    icon: 'text-rose-700',
    xp: 'text-rose-700',
  },
  {
    surface: 'border-indigo-200 bg-gradient-to-br from-indigo-400/10 to-violet-400/10 text-slate-900',
    icon: 'text-indigo-700',
    xp: 'text-indigo-700',
  },
  {
    surface: 'border-emerald-200 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 text-slate-900',
    icon: 'text-emerald-700',
    xp: 'text-emerald-700',
  },
  {
    surface: 'border-sky-200 bg-gradient-to-br from-sky-400/10 to-cyan-50/70 text-slate-900',
    icon: 'text-sky-700',
    xp: 'text-sky-700',
  },
  {
    surface: 'border-teal-200 bg-gradient-to-br from-teal-400/10 to-amber-400/10 text-slate-900',
    icon: 'text-teal-700',
    xp: 'text-teal-700',
  },
];

/* ── Météo du jour (rapport v5, M9) ────────────────────────────────────
 * Données RÉELLES et gratuites, sans clé API : Open-Meteo (géocodage de
 * la ville du profil, puis prévisions). Aucune valeur n’est inventée :
 * si la ville est absente ou le service injoignable, la carte l’explique
 * au lieu d’afficher une météo fictive. */
const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Ciel dégagé',
  1: 'Plutôt dégagé',
  2: 'Partiellement nuageux',
  3: 'Couvert',
  45: 'Brouillard',
  48: 'Brouillard givrant',
  51: 'Bruine légère',
  53: 'Bruine',
  55: 'Bruine dense',
  56: 'Bruine verglaçante',
  57: 'Bruine verglaçante dense',
  61: 'Pluie faible',
  63: 'Pluie modérée',
  65: 'Pluie forte',
  66: 'Pluie verglaçante',
  67: 'Pluie verglaçante forte',
  71: 'Neige faible',
  73: 'Neige modérée',
  75: 'Neige forte',
  77: 'Grains de neige',
  80: 'Averses faibles',
  81: 'Averses modérées',
  82: 'Averses violentes',
  85: 'Averses de neige',
  86: 'Averses de neige fortes',
  95: 'Orage',
  96: 'Orage avec grêle faible',
  99: 'Orage avec grêle forte',
};

interface WeatherNow {
  label: string;
  temperature: number;
  humidity: number;
  wind: number;
  tempMin: number;
  tempMax: number;
  placeName: string;
}

const WeatherCard: React.FC<{ city: string; onGoProfile: () => void }> = ({ city, onGoProfile }) => {
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'done'>('idle');

  useEffect(() => {
    const place = city.trim();
    if (!place) {
      setStatus('idle');
      return;
    }
    let cancelled = false;
    const cacheKey = `astrolia_weather_${place.toLowerCase()}`;
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null') as {
        at: number;
        data: WeatherNow;
      } | null;
      if (cached && Date.now() - cached.at < 30 * 60 * 1000) {
        setWeather(cached.data);
        setStatus('done');
        return;
      }
    } catch {
      // Cache illisible : on repart sur un appel réseau.
    }
    setStatus('loading');
    void (async () => {
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=fr&format=json`
        );
        const geo = (await geoRes.json()) as {
          results?: { latitude: number; longitude: number; name: string; country?: string }[];
        };
        const spot = geo.results?.[0];
        if (!spot) throw new Error('ville introuvable');
        const fcRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${spot.latitude}&longitude=${spot.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        const fc = (await fcRes.json()) as {
          current?: {
            temperature_2m: number;
            relative_humidity_2m: number;
            weather_code: number;
            wind_speed_10m: number;
          };
          daily?: { temperature_2m_max: number[]; temperature_2m_min: number[] };
        };
        if (!fc.current) throw new Error('prévisions indisponibles');
        const data: WeatherNow = {
          label: WEATHER_CODE_LABELS[fc.current.weather_code] || 'Conditions variables',
          temperature: Math.round(fc.current.temperature_2m),
          humidity: Math.round(fc.current.relative_humidity_2m),
          wind: Math.round(fc.current.wind_speed_10m),
          tempMin: Math.round(fc.daily?.temperature_2m_min?.[0] ?? fc.current.temperature_2m),
          tempMax: Math.round(fc.daily?.temperature_2m_max?.[0] ?? fc.current.temperature_2m),
          placeName: spot.country ? `${spot.name} (${spot.country})` : spot.name,
        };
        if (cancelled) return;
        setWeather(data);
        setStatus('done');
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), data }));
        } catch {
          // Cache facultatif.
        }
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [city]);

  return (
    <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-b from-white/95 to-sky-400/10 p-5 backdrop-blur-xs sm:p-6">
      <p className="text-xs font-semibold text-sky-700">Météo du jour · {city || 'votre ville'}</p>
      {!city.trim() ? (
        <div className="mt-3">
          <p className="text-sm leading-relaxed text-slate-700">
            Indiquez votre ville dans votre profil pour afficher ici la météo réelle de chez
            vous, mise à jour chaque jour.
          </p>
          <button
            type="button"
            onClick={onGoProfile}
            className="mt-3 rounded-lg border border-sky-300 bg-sky-400/10 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-400/15"
          >
            Compléter mon profil
          </button>
        </div>
      ) : status === 'loading' || status === 'idle' ? (
        <p className="mt-3 text-sm text-slate-500">Chargement de la météo…</p>
      ) : status === 'error' || !weather ? (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Météo momentanément indisponible pour « {city} » (ville non reconnue ou service
          injoignable). Aucune valeur n’est affichée plutôt qu’une météo inventée.
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex items-baseline gap-3">
            <span className="font-editorial text-4xl font-semibold text-slate-900 tabular-nums">
              {weather.temperature}°C
            </span>
            <span className="text-sm font-medium text-slate-700">{weather.label}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {weather.placeName} · Min {weather.tempMin}°C / Max {weather.tempMax}°C · Humidité{' '}
            {weather.humidity} % · Vent {weather.wind} km/h
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            Données réelles fournies par Open-Meteo (service gratuit, sans clé).
          </p>
        </div>
      )}
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const {
    user,
    navigate,
    loginDemo,
    latestTraits,
    personalityHistory,
    quoteHistory,
    academicHistory,
    cognitiveHistory,
    astroChecks,
    notifications,
    markNotificationsRead,
    joinCommunity,
    communities,
  } = useApp();

  const [shareCopied, setShareCopied] = useState(false);
  // Bibliothèque (M10) : ressource ouverte dans le lecteur intégré.
  const [openResourceId, setOpenResourceId] = useState<string | null>(null);

  if (!user) {
    return (
      <motion.div
        variants={scaleInVariants}
        initial="hidden"
        animate="visible"
        className="overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-400/10 via-white to-indigo-400/10 p-8 sm:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-rose-700">Espace Personnel Illustré</p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold text-slate-900">
              Connectez-vous pour retrouver votre tableau de bord et votre cartographie en couleurs.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              Créez votre profil en 30 secondes avec votre date de naissance complète, ou chargez
              immédiatement notre profil de démonstration pré-rempli pour explorer les graphiques,
              les illustrations astrales, les badges et les communautés.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={() => navigate('auth')}
                className="rounded-lg bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                Créer mon compte / Se connecter
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={loginDemo}
                className="rounded-lg border border-amber-300 bg-amber-400/10 px-5 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-400/15 transition-colors whitespace-nowrap shrink-0"
              >
                Charger le profil démo (Camille)
              </motion.button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-amber-200 shadow-xs">
              <SmartImage
                src={IMAGES.prismArt}
                alt="Illustration prisme arc-en-ciel et botanique"
                className="h-56 w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-rose-200 shadow-xs">
              <SmartImage
                src={IMAGES.harmonyDuo}
                alt="Illustration gouache de deux profils en harmonie"
                className="h-56 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  const signDetail = ZODIAC_DETAILS[user.zodiacSign];
  const gamif = computeGamificationLevel(user.xp);
  const suggestions = getSuggestedCommunities(user.zodiacSign, latestTraits);
  // Compteurs réels (rapport v5, P1) : les suggestions du catalogue
  // affichaient des nombres de membres inventés (240, 342, 512…) qui
  // contredisaient la page Communautés. On résout chaque suggestion vers
  // la vraie communauté (même slug) de la liste du contexte — pour un
  // compte connecté, ce sont les communautés serveur et leurs VRAIS
  // compteurs ; à défaut, aucun compteur n'est affiché.
  const resolveReal = (candidate?: Community): Community | undefined =>
    candidate
      ? communities.find((c) => c.slug === candidate.slug) ?? candidate
      : undefined;
  const astroCommunity = resolveReal(suggestions.astroCommunity);
  const thematicCommunities = suggestions.thematicCommunities.map((c) => {
    const real = communities.find((rc) => rc.slug === c.slug);
    return { suggestion: c, real };
  });
  const astroAlreadyMember = astroCommunity
    ? user.joinedCommunityIds.includes(astroCommunity.id)
    : false;
  const resources = getPersonalizedResourcesForTraits(latestTraits).slice(0, 4);
  const latestPersonality = personalityHistory[0];

  const radarData = [
    { subject: 'Créativité', score: latestTraits.creativity },
    { subject: 'Logique', score: latestTraits.logic },
    { subject: 'Empathie', score: latestTraits.empathy },
    { subject: 'Leadership', score: latestTraits.leadership },
    { subject: 'Pragmatisme', score: latestTraits.pragmatism },
    { subject: 'Organisation', score: latestTraits.organization },
    { subject: 'Spontanéité', score: latestTraits.spontaneity },
  ];

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  // Génération d'une image graphique partageable (sans divulguer e-mail ni date de naissance exacte)
  const handleDownloadShareCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 600);
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.55, '#4c1d95');
    grad.addColorStop(1, '#881337');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 600);

    ctx.strokeStyle = 'rgba(253,230,138,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1008, 528);

    ctx.fillStyle = '#fde68a';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('MON PROFIL INTÉRIEUR & COMMUNAUTÉS · RÉSUMÉ PARTAGEABLE', 76, 98);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(`${user.firstName} · Signe ${user.zodiacSign} ${signDetail.symbol}`, 76, 165);

    ctx.fillStyle = '#fecdd3';
    ctx.font = '24px sans-serif';
    ctx.fillText(
      latestPersonality
        ? `Archétype : ${latestPersonality.dominantArchetype}`
        : `Élément ${signDetail.element} · Niveau ${gamif.level} (${gamif.levelTitle})`,
      76,
      215
    );

    const bars: [string, number, string][] = [
      ['Créativité', latestTraits.creativity, '#fb7185'],
      ['Empathie', latestTraits.empathy, '#fbbf24'],
      ['Logique', latestTraits.logic, '#38bdf8'],
      ['Leadership', latestTraits.leadership, '#34d399'],
      ['Pragmatisme', latestTraits.pragmatism, '#a78bfa'],
    ];

    bars.forEach(([label, val, color], idx) => {
      const y = 275 + idx * 52;
      ctx.fillStyle = '#f8fafc';
      ctx.font = '20px sans-serif';
      ctx.fillText(label, 76, y + 20);

      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(260, y, 620, 24);

      ctx.fillStyle = color;
      ctx.fillRect(260, y, Math.round((620 * val) / 100), 24);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`${val} %`, 900, y + 20);
    });

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px sans-serif';
    ctx.fillText('Aucune donnée personnelle sensible incluse · mon-profil-interieur.fr', 76, 545);

    const link = document.createElement('a');
    link.download = `profil-interieur-${user.firstName.toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyShareText = async () => {
    const summaryText = `ASTROLIA (${user.zodiacSign} ${signDetail.symbol}) — Créativité ${latestTraits.creativity} %, Empathie ${latestTraits.empathy} %, Logique ${latestTraits.logic} %. Archétype : ${
      latestPersonality?.dominantArchetype || gamif.levelTitle
    }.`;
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      // Clipboard fallback ignored in restricted frames
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Notification d'invitation automatique à la communauté du signe astrologique */}
      <AnimatePresence>
        {unreadNotifications.length > 0 && (
          <motion.section
            key="unread-zodiac-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            aria-label="Invitations et notifications"
            className="rounded-2xl border border-amber-300/90 bg-gradient-to-r from-amber-400/10 via-rose-400/10 to-indigo-400/10 p-4 backdrop-blur-xs sm:p-5"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-indigo-800">
                    {unreadNotifications[0].title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                    {unreadNotifications[0].body}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {astroCommunity && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      // Déjà membre : on ouvre simplement la communauté —
                      // le bouton ne propose plus de « rejoindre » une
                      // communauté déjà rejointe (rapport v5, M16), et on
                      // rejoint la VRAIE communauté (résolue), pas l'objet
                      // du catalogue.
                      if (!astroAlreadyMember) joinCommunity(astroCommunity);
                      markNotificationsRead();
                      navigate('communautes');
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap sm:flex-none"
                  >
                    {astroAlreadyMember
                      ? `Ouvrir ma communauté ${user.zodiacSign}`
                      : `Rejoindre ma communauté ${user.zodiacSign}`}
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={markNotificationsRead}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-amber-300 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-400/10 whitespace-nowrap"
                >
                  Masquer
                </motion.button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Date de naissance jamais fournie (ex. inscription Google) : le signe
          affiché repose sur la date par défaut et doit être corrigé par la
          personne elle-même — cas réel « akoualeasowanou », 2026-12-04. */}
      {user.birthDateProvided === false && (
        <motion.section
          variants={fadeUpItemVariants}
          aria-label="Date de naissance à compléter"
          className="rounded-2xl border border-rose-300/80 bg-rose-50/80 p-4 backdrop-blur-xs sm:p-5"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-rose-800">
                Complétez votre date de naissance pour afficher votre vrai signe
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                Votre inscription ne contenait pas votre date de naissance : le signe affiché
                pour le moment ({user.zodiacSign}) est provisoire. Indiquez votre vraie date dans
                votre profil, et votre signe, votre communauté et vos calculs seront corrigés
                partout, immédiatement.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('profil')}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              Compléter ma date de naissance
            </motion.button>
          </div>
        </motion.section>
      )}

      {/* En-tête du profil illustré + Fresque des Éléments + Partage */}
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-400/10 via-white/95 to-rose-400/10 backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-8">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <ZodiacElementCrest element={signDetail.element} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-rose-700">
                  Signe {user.zodiacSign} {signDetail.symbol} · Élément {signDetail.element} ·{' '}
                  <span className="tabular-nums">{user.age} ans</span> · {user.city || 'France'}
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Bonjour {user.firstName}, voici votre cartographie intérieure.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">
                  {signDetail.personalizedAdvice}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={handleDownloadShareCard}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white/95 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-amber-400/10 transition-colors whitespace-nowrap shrink-0 sm:w-auto"
              >
                <Download className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Image de synthèse colorée (PNG)</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={handleCopyShareText}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 sm:w-auto"
              >
                {shareCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Résumé copié !</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-amber-700" aria-hidden="true" />
                    <span>Partager mes résultats</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          <div className="relative min-h-[200px] overflow-hidden border-t border-amber-200/70 lg:col-span-4 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.harmonyDuo}
              alt="Illustration artistique gouache de l'harmonie intérieure et astrale"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-900/40 to-transparent p-4 text-white">
              <p className="font-mono text-[11px] text-amber-700">
                Niveau {gamif.level} · {gamif.levelTitle}
              </p>
              <p className="text-xs font-medium text-stone-100">
                {latestPersonality?.dominantArchetype || 'Explorateur des Constellations'}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Horoscope du jour + Météo réelle (rapport v5, M9) */}
      <motion.section variants={fadeUpItemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-b from-white/95 to-amber-400/10 p-5 backdrop-blur-xs sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-amber-700">
                Horoscope du jour · {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
                {user.zodiacSign} — {getDailyHoroscope(user.zodiacSign).headline}
              </h2>
            </div>
            <ZodiacElementCrest element={signDetail.element} className="h-11 w-11 shrink-0" />
          </div>
          {(() => {
            const horo = getDailyHoroscope(user.zodiacSign);
            return (
              <>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{horo.text}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">Conseil du jour :</span>{' '}
                  {horo.advice}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                  <span>
                    Énergie :{' '}
                    <span aria-label={`${horo.energy} sur 5`} className="font-semibold text-amber-700">
                      {'●'.repeat(horo.energy)}
                      <span className="text-slate-300">{'●'.repeat(5 - horo.energy)}</span>
                    </span>
                  </span>
                  <span>
                    Nombre porte-bonheur :{' '}
                    <strong className="tabular-nums">{horo.luckyNumber}</strong>
                  </span>
                  <span>
                    Couleur du jour : <strong>{horo.luckyColor}</strong>
                  </span>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  Inspiration quotidienne générée à partir des caractéristiques de votre signe —
                  un contenu ludique et bienveillant, sans prétention prédictive. Le texte change
                  chaque jour et reste identique toute la journée.
                </p>
              </>
            );
          })()}
        </div>
        <div className="lg:col-span-5">
          <WeatherCard city={user.city || ''} onGoProfile={() => navigate('profil')} />
        </div>
      </motion.section>

      {/* Graphique Radar Psychométrique + Compatibilités Carrière */}
      <motion.section variants={fadeUpItemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <motion.div
          whileHover={{ y: -3, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
          className="rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-white/95 via-white/95 to-indigo-400/10 p-5 backdrop-blur-xs sm:p-7 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-indigo-700">Boussole Psychométrique</p>
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Profil Psychométrique (7 traits)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {latestPersonality
                  ? `Archétype : ${latestPersonality.dominantArchetype}`
                  : 'Aperçu initial — passez le questionnaire adaptatif pour affiner'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('questionnaire')}
              className="min-h-[40px] rounded-xl border border-indigo-200 bg-indigo-400/10 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-400/15 transition-colors whitespace-nowrap shrink-0"
            >
              {latestPersonality ? 'Refaire le test' : 'Passer le test'}
            </button>
          </div>

          <div className="mt-4 h-64 w-full sm:h-72" data-testid="personality-radar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#be185d"
                  strokeWidth={2.2}
                  fill="#6366f1"
                  fillOpacity={0.3}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-indigo-100 pt-4 sm:grid-cols-4">
            {[
              { item: radarData[0], accent: 'bg-rose-400/10 border-rose-200 text-rose-800' },
              { item: radarData[1], accent: 'bg-sky-400/10 border-sky-200 text-sky-800' },
              { item: radarData[2], accent: 'bg-amber-400/10 border-amber-200 text-amber-800' },
              { item: radarData[3], accent: 'bg-emerald-400/10 border-emerald-200 text-emerald-800' },
            ].map(({ item, accent }) => (
              <div key={item.subject} className={`rounded-xl border p-2.5 ${accent}`}>
                <p className="text-[11px] font-medium opacity-80">{item.subject}</p>
                <p className="font-mono text-base font-bold tabular-nums">{item.score} %</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Orientations Carrière & Hobbies suggérés */}
        <motion.div
          whileHover={{ y: -3, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
          className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-white/95 via-white/95 to-emerald-400/10 p-5 backdrop-blur-xs sm:p-7 lg:col-span-6"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-emerald-700">Épanouissement &amp; Vocation</p>
                <h2 className="font-editorial text-xl font-semibold text-slate-900">
                  Orientations Carrière &amp; Loisirs Épanouissants
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Domaines professionnels et hobbies alignés avec vos traits dominants
                </p>
              </div>
              <motion.div
                animate={{ rotate: [-5, 5, -5], y: [0, -3, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="shrink-0"
              >
                <SolarPrismIllustration className="h-14 w-14" />
              </motion.div>
            </div>

            <div className="mt-5 space-y-4">
              {(
                latestPersonality?.careerMatches || [
                  {
                    domain: 'Communication, Édition & Direction Créative',
                    roles: 'Auteur, Designer d’expérience, Médiateur culturel',
                    score: 84,
                  },
                  {
                    domain: 'Accompagnement Humain & Pédagogie',
                    roles: 'Psychologue, Formateur, Conseil RH',
                    score: 81,
                  },
                  {
                    domain: 'Sciences & Architecture de Projets',
                    roles: 'Ingénieur conseil, Analyste, Urbaniste durable',
                    score: 74,
                  },
                ]
              )
                .slice(0, 3)
                .map((c, idx) => (
                  <div key={c.domain} className="rounded-xl border border-stone-200/80 bg-white/95 p-3.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold text-slate-900">{c.domain}</span>
                      <span className="font-mono text-xs font-bold text-indigo-800 tabular-nums shrink-0">
                        {c.score} %
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{c.roles}</p>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-400/15">
                      <AnimatedBarFill
                        percent={c.score}
                        className={CAREER_BAR_GRADIENTS[idx % CAREER_BAR_GRADIENTS.length]}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-xl border border-amber-200/80 bg-amber-400/10 p-4">
            <BotanicalMindIllustration className="h-12 w-12 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-amber-800">
                Idées d’activités &amp; ateliers recommandés
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {(
                  latestPersonality?.suggestedHobbies || [
                    'Atelier d’écriture créative',
                    'Photographie documentaire',
                    'Cercles de lecture philosophique',
                    'Astronomie d’observation',
                  ]
                ).join('  ·  ')}
              </p>
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* Gamification : Niveau, Badges & Insights Débloqués */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-stone-200 bg-white/95 p-7"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-amber-700">
              Progression &amp; Gamification · Niveau{' '}
              <span className="tabular-nums font-bold text-slate-900">{gamif.level}</span> (
              {gamif.levelTitle})
            </p>
            <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
              Vos Badges d’Exploration &amp; Insights Débloqués
            </h2>
          </div>
          <p className="font-mono text-xs font-semibold text-indigo-800 tabular-nums">
            {user.xp} XP cumulés · {user.unlockedBadgeCodes.length} / {BADGE_CATALOG.length} badges
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGE_CATALOG.map((badge, idx) => {
            const unlocked = user.unlockedBadgeCodes.includes(badge.code);
            const theme = BADGE_THEMES[idx % BADGE_THEMES.length];
            return (
              <motion.div
                key={badge.code}
                whileHover={{ y: -3, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className={`rounded-xl border p-4 ${
                  unlocked ? theme.surface : 'border-slate-900/10 bg-night-700/50 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold">
                    <Award
                      className={`h-4 w-4 ${unlocked ? theme.icon : 'text-slate-500'}`}
                      aria-hidden="true"
                    />
                    <span>{badge.title}</span>
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      unlocked ? theme.xp : 'text-slate-500'
                    }`}
                  >
                    +{badge.xpReward} XP
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">{badge.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Insight avancé débloqué par niveau */}
        <div className="mt-6 rounded-xl border border-indigo-200/80 bg-gradient-to-r from-indigo-400/10 via-rose-400/10 to-amber-400/10 p-5">
          {gamif.unlockedDeepInsights ? (
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Insight Avancé Débloqué (Niveau {gamif.level}) · Synergie Astrale &amp; Psychométrique
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  En combinant la curiosité naturelle de votre signe ({user.zodiacSign}) avec votre
                  score d’empathie ({latestTraits.empathy} %) et de créativité (
                  {latestTraits.creativity} %), vous donnez le meilleur de vous-même dans des
                  environnements où vous pouvez alterner réflexion autonome et transmission à taille
                  humaine.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Lock className="h-4 w-4 text-indigo-700 shrink-0" aria-hidden="true" />
                <p className="text-xs text-slate-700">
                  Complétez un questionnaire ou un mini-test pour atteindre{' '}
                  <span className="font-mono font-semibold tabular-nums">150 XP</span> (Niveau 2) et
                  débloquer votre synthèse croisée Astrologie × Psychométrie.
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('questionnaire')}
                className="rounded-lg bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0"
              >
                Gagner +120 XP
              </motion.button>
            </div>
          )}
        </div>
      </motion.section>

      {/* Ressources personnalisées illustrées + Communautés recommandées avec photos */}
      <motion.section variants={fadeUpItemVariants} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white/95 lg:col-span-7">
          <div className="relative h-40 w-full overflow-hidden border-b border-stone-200">
            <SmartImage
              src={IMAGES.literaryAtelier}
              alt="Atelier littéraire et aquarelles botaniques au soleil"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
              <div>
                <p className="text-xs font-medium text-amber-700">Sélection Éditoriale Sur-Mesure</p>
                <h2 className="font-editorial text-xl font-semibold">
                  Bibliothèque Personnalisée (Articles, Podcasts, Livres)
                </h2>
              </div>
              <BookOpen className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
            </div>
          </div>

          <div className="divide-y divide-stone-100 p-7">
            {resources.map((res, idx) => {
              const typeColors = [
                'text-rose-700',
                'text-indigo-700',
                'text-emerald-700',
                'text-amber-700',
              ];
              return (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setOpenResourceId(res.id)}
                  className="block w-full py-3.5 text-left first:pt-0 last:pb-0 hover:bg-amber-400/5"
                  aria-haspopup="dialog"
                >
                  <p className={`text-xs font-semibold ${typeColors[idx % typeColors.length]}`}>
                    {res.type} · {res.duration}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">{res.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{res.summary}</p>
                  <p className="mt-1.5 text-xs font-semibold text-indigo-700">
                    {res.type === 'Podcast' ? 'Lire les notes d’épisode →' : 'Ouvrir et lire →'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white/95 p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Communautés Suggérées
            </h2>
            <Users className="h-4 w-4 text-rose-700" aria-hidden="true" />
          </div>
          <div className="mt-5 space-y-4">
            {astroCommunity && (
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-400/10 to-rose-400/10"
              >
                <div className="h-28 w-full overflow-hidden border-b border-amber-200/70">
                  <SmartImage
                    src={astroCommunity.coverImage}
                    alt={astroCommunity.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-rose-700">Communauté de votre signe natal</p>
                  <p className="mt-0.5 font-editorial text-base font-semibold text-slate-900">
                    {astroCommunity.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{astroCommunity.description}</p>
                  <button
                    type="button"
                    onClick={() => navigate('communautes')}
                    className="mt-3 text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    Ouvrir le mur de discussion →
                  </button>
                </div>
              </motion.div>
            )}
            {thematicCommunities.slice(0, 2).map(({ suggestion: comm, real }) => (
              <motion.div
                key={comm.id}
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="flex items-center gap-3.5 rounded-xl border border-slate-900/10 bg-night-700/50 p-3.5"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200">
                  <SmartImage
                    src={comm.coverImage}
                    alt={comm.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500">
                    Affinité
                    {real ? (
                      <>
                        {' · '}
                        <span className="tabular-nums">{real.memberCount}</span> membre
                        {real.memberCount > 1 ? 's' : ''}
                      </>
                    ) : null}
                  </p>
                  <p className="truncate text-sm font-semibold text-slate-900">{comm.name}</p>
                  <button
                    type="button"
                    onClick={() => navigate('communautes')}
                    className="mt-1 text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    Rejoindre &amp; participer →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Historique Chronologique des Tests & Diagnostics */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-stone-200/90 bg-white/95 p-5 backdrop-blur-xs sm:p-7"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Historique &amp; Suivi de vos Diagnostics
            </h2>
            <p className="text-xs text-slate-500">
              Tous vos résultats sauvegardés et classés par date pour suivre votre évolution
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('citations')}
              className="rounded-lg border border-amber-300 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 whitespace-nowrap"
            >
              + Test des Citations
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('scolaire')}
              className="rounded-lg border border-emerald-300 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-400/15 whitespace-nowrap"
            >
              + Bilan Scolaire
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('cognitif')}
              className="rounded-lg border border-sky-300 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-400/15 whitespace-nowrap"
            >
              + Quiz Cognitif
            </motion.button>
          </div>
        </div>

        {personalityHistory.length === 0 &&
        quoteHistory.length === 0 &&
        academicHistory.length === 0 &&
        cognitiveHistory.length === 0 &&
        astroChecks.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-amber-300 bg-amber-400/10 p-8 text-center">
            <Compass className="mx-auto h-8 w-8 text-amber-700" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-slate-800">
              Aucun test enregistré pour le moment
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Lancez votre premier questionnaire adaptatif illustré pour inaugurer votre journal d’évolution.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('questionnaire')}
              className="mt-4 rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              Démarrer mon premier diagnostic
            </motion.button>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Catégorie</th>
                  <th className="py-2.5 pr-4 font-medium">Diagnostic principal</th>
                  <th className="py-2.5 pr-4 font-medium">Indicateur clé</th>
                  <th className="py-2.5 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {personalityHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-rose-400/10">
                    <td className="py-3 pr-4 font-semibold text-rose-700">Personnalité</td>
                    <td className="py-3 pr-4 text-slate-800">{item.dominantArchetype}</td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      Créativité {item.traits.creativity} % · Empathie {item.traits.empathy} %
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
                {quoteHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-amber-400/10">
                    <td className="py-3 pr-4 font-semibold text-amber-700">Citations &amp; Valeurs</td>
                    <td className="py-3 pr-4 text-slate-800">{item.valueArchetype}</td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {item.selectedQuoteIds.length} citations choisies
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
                {academicHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-emerald-400/10">
                    <td className="py-3 pr-4 font-semibold text-emerald-700">Orientation Scolaire</td>
                    <td className="py-3 pr-4 text-slate-800">{item.orientations[0]?.career}</td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                      Pertinence {item.orientations[0]?.relevance} %
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
                {cognitiveHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-sky-400/10">
                    <td className="py-3 pr-4 font-semibold text-sky-700">Mini-Test Cognitif</td>
                    <td className="py-3 pr-4 text-slate-800">{item.profileLabel}</td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-sky-700 tabular-nums">
                      Indice {item.overallScore} / 100 ({item.elapsedSeconds}s)
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
                {astroChecks.map((item) => (
                  <tr key={item.id} className="hover:bg-indigo-400/10">
                    <td className="py-3 pr-4 font-semibold text-indigo-700">Compatibilité Astrale</td>
                    <td className="py-3 pr-4 text-slate-800">
                      Duo avec {item.partnerName} ({item.partnerSign})
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      Amour {item.romanticScore} % · Amitié {item.friendshipScore} %
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>

      {/* Lecteur de la Bibliothèque Personnalisée (M10) : le contenu
          complet de la ressource choisie, lisible dans l’application. */}
      <AnimatePresence>
        {openResourceId &&
          (() => {
            const res = resources.find((r) => r.id === openResourceId);
            if (!res) return null;
            return (
              <motion.div
                key="resource-reader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-label={res.title}
                onClick={() => setOpenResourceId(null)}
              >
                <motion.div
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 16, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl sm:p-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-indigo-700">
                        {res.type} · {res.duration}
                        {res.type === 'Podcast' ? ' · notes d’épisode (version texte)' : ''}
                      </p>
                      <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900 sm:text-2xl">
                        {res.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenResourceId(null)}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                      aria-label="Fermer la lecture"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="mt-4 space-y-4">
                    {res.content.map((paragraph, i) => (
                      <p key={i} className="text-sm leading-relaxed text-slate-700">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenResourceId(null)}
                    className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 sm:w-auto"
                  >
                    Terminer la lecture
                  </button>
                </motion.div>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </motion.div>
  );
};
