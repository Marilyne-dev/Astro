import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, GraduationCap, Heart, MapPin, Moon, Sparkles, Sun, Sunrise, Users } from 'lucide-react';
import {
  ACADEMIC_SUBJECTS,
  GRADE_BRACKETS,
  IMAGES,
  ZODIAC_DETAILS,
} from '../data/catalog';
import { BIRTH_PLACES } from '../data/natal';
import { useApp } from '../context/AppContext';
import { AcademicResult, AstroCompatibilityCheck, NatalChart } from '../types';
import {
  computeAstroCompatibility,
  evaluateAcademicGrades,
  getDailyHoroscope,
  getZodiacSign,
} from '../utils/engines';
import { computeNatalChart, effectiveUtcOffsetMinutes, formatDegree } from '../utils/natalChart';
import {
  CelestialCompassIllustration,
  SmartImage,
  ZodiacElementCrest,
} from '../components/VisualAssets';
import { ZodiacWheel } from '../components/ZodiacWheel';
import {
  AnimatedBarFill,
  EDITORIAL_EASE,
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

const ELEMENT_BANNER_PALETTE: Record<string, string> = {
  Feu: 'from-night-800/85 via-orange-50/60 to-night-900/90 border-orange-200',
  Terre: 'from-night-800/85 via-teal-50/60 to-night-900/90 border-emerald-300/40',
  Air: 'from-night-800/85 via-fuchsia-50/50 to-night-900/90 border-indigo-300/40',
  Eau: 'from-night-800/85 via-cyan-50/60 to-night-900/90 border-sky-300/40',
};

/* ── Thème Natal Complet (Phase 2) ───────────────────────────────────────
   Date + heure + lieu de naissance → positions planétaires RÉELLES
   (astronomy-engine), ascendant, Lune, maisons en signes entiers, roue du zodiaque. */
export const NatalChartSection: React.FC = () => {
  const { user, updateProfile } = useApp();

  const defaultPlace =
    BIRTH_PLACES.find((p) => p.name === user?.birthPlaceName) || BIRTH_PLACES[0];

  const [birthDate, setBirthDate] = useState(user?.birthDate || '1997-05-29');
  const [birthTime, setBirthTime] = useState(user?.birthTime || '12:00');
  const [placeName, setPlaceName] = useState(user?.birthPlaceName || defaultPlace.name);
  const [latitude, setLatitude] = useState(user?.birthLatitude ?? defaultPlace.latitude);
  const [longitude, setLongitude] = useState(user?.birthLongitude ?? defaultPlace.longitude);
  const [utcOffset, setUtcOffset] = useState(
    user?.birthUtcOffsetMinutes ?? defaultPlace.utcOffsetMinutes
  );
  const [chart, setChart] = useState<NatalChart | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  // Confirmation avant écrasement (rapport v5, n°4) : si le profil contient
  // déjà d'AUTRES données de naissance, le premier clic affiche ce qui va
  // être remplacé ; l'enregistrement n'a lieu qu'au second clic explicite.
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  /* Correctif M1 (2026-12-04) : le décalage réellement appliqué est celui
     du fuseau IANA du lieu À LA DATE DE NAISSANCE (heure d’été comprise :
     Paris en juillet = UTC+2, New York en septembre = UTC-4), et non plus
     le décalage standard fixe qui faussait l’ascendant. */
  const selectedPlace = BIRTH_PLACES.find((p) => p.name === placeName);
  // Toute modification des champs désarme la confirmation d'écrasement.
  React.useEffect(() => {
    setConfirmOverwrite(false);
  }, [birthDate, birthTime, placeName]);
  const effectiveOffset = selectedPlace
    ? effectiveUtcOffsetMinutes(selectedPlace.timeZone, birthDate || '2000-01-01', birthTime || '12:00')
    : Number(utcOffset) || 0;

  const handlePlaceChange = (name: string) => {
    setPlaceName(name);
    const place = BIRTH_PLACES.find((p) => p.name === name);
    if (place) {
      setLatitude(place.latitude);
      setLongitude(place.longitude);
      setUtcOffset(place.utcOffsetMinutes);
    }
  };

  const handleCompute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate || !birthTime) return;
    setChart(
      computeNatalChart({
        birthDate,
        birthTime,
        placeName,
        latitude: Number(latitude) || 0,
        longitude: Number(longitude) || 0,
        utcOffsetMinutes: effectiveOffset,
        timeZone: selectedPlace?.timeZone,
      })
    );
  };

  const doSaveToProfile = () => {
    updateProfile({
      birthDate,
      birthTime,
      birthPlaceName: placeName,
      birthLatitude: Number(latitude) || 0,
      birthLongitude: Number(longitude) || 0,
      birthUtcOffsetMinutes: effectiveOffset,
    });
    setConfirmOverwrite(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSaveToProfile = () => {
    if (!user) return;
    // Des données DIFFÉRENTES sont-elles déjà dans le profil ? (Une date
    // provisoire d'inscription Google ne compte pas : la remplacer est le
    // but.) Si oui, on demande d'abord une confirmation explicite.
    const differs =
      user.birthDateProvided !== false &&
      (user.birthDate !== birthDate ||
        (user.birthTime || '') !== (birthTime || '') ||
        (user.birthPlaceName || '') !== (placeName || ''));
    if (differs && !confirmOverwrite) {
      setConfirmOverwrite(true);
      return;
    }
    doSaveToProfile();
  };

  const trioCards = useMemo(() => {
    if (!chart) return [];
    return [
      {
        icon: Sun,
        title: `Soleil en ${chart.sunSign}`,
        subtitle: 'Identité & vitalité',
        text: ZODIAC_DETAILS[chart.sunSign].summary,
      },
      {
        icon: Moon,
        title: `Lune en ${chart.moonSign}`,
        subtitle: 'Émotions & besoins profonds',
        text: chart.moonInterpretation,
      },
      {
        icon: Sunrise,
        title: `Ascendant ${chart.ascendantSign}`,
        subtitle: 'Votre manière d’aborder le monde',
        text: chart.ascendantInterpretation,
      },
    ];
  }, [chart]);

  return (
    <motion.section
      variants={fadeUpItemVariants}
      className="overflow-hidden rounded-2xl border border-amber-300/40 bg-night-800/85 backdrop-blur-xs"
    >
      <div className="p-5 sm:p-8">
        <p className="text-xs font-semibold text-gold-700">
          Thème Natal Complet · Calcul Astronomique Réel
        </p>
        <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900 sm:text-2xl">
          Votre carte du ciel de naissance : Ascendant, Lune, planètes &amp; maisons
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
          Indiquez votre <strong className="text-slate-800">date</strong>, votre{' '}
          <strong className="text-slate-800">heure</strong> et votre{' '}
          <strong className="text-slate-800">lieu de naissance</strong> : ASTROLIA calcule les
          positions exactes du Soleil, de la Lune et des planètes à cet instant précis, ainsi que
          votre ascendant et vos maisons (système des signes entiers : chaque maison est un signe complet, à partir du signe de votre ascendant).
        </p>

        <form
          onSubmit={handleCompute}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-900/10 bg-night-850/80 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5"
        >
          <div>
            <label htmlFor="natal-date" className="block text-xs font-semibold text-amber-700">
              Date de naissance
            </label>
            <input
              id="natal-date"
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="natal-time" className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Heure de naissance (locale)
            </label>
            <input
              id="natal-time"
              type="time"
              required
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="natal-place" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Lieu de naissance
            </label>
            <select
              id="natal-place"
              value={placeName}
              onChange={(e) => handlePlaceChange(e.target.value)}
              className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base font-semibold sm:text-sm"
            >
              {BIRTH_PLACES.map((p) => (
                <option key={`${p.name}-${p.country}`} value={p.name}>
                  {p.name} ({p.country})
                </option>
              ))}
              {!BIRTH_PLACES.some((p) => p.name === placeName) && (
                <option value={placeName}>{placeName}</option>
              )}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="natal-lat" className="block text-xs font-semibold text-slate-600">
                Latitude
              </label>
              <input
                id="natal-lat"
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(Number(e.target.value))}
                className="field-indigo mt-1.5 w-full px-2.5 py-2.5 text-base font-medium tabular-nums sm:text-xs"
              />
            </div>
            <div>
              <label htmlFor="natal-lon" className="block text-xs font-semibold text-slate-600">
                Longitude
              </label>
              <input
                id="natal-lon"
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(Number(e.target.value))}
                className="field-indigo mt-1.5 w-full px-2.5 py-2.5 text-base font-medium tabular-nums sm:text-xs"
              />
            </div>
            <div>
              <label htmlFor="natal-offset" className="block text-xs font-semibold text-slate-600">
                UTC (min)
              </label>
              <input
                id="natal-offset"
                type="number"
                step="30"
                value={selectedPlace ? effectiveOffset : utcOffset}
                readOnly={Boolean(selectedPlace)}
                onChange={(e) => setUtcOffset(Number(e.target.value))}
                title={
                  selectedPlace
                    ? 'Calculé automatiquement d’après le fuseau horaire du lieu et votre date de naissance (heure d’été comprise).'
                    : undefined
                }
                className="field-indigo mt-1.5 w-full px-2.5 py-2.5 text-base font-medium tabular-nums sm:text-xs"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 via-gold-500 to-rose-700 px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 transition-opacity whitespace-nowrap sm:w-auto"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Calculer mon thème natal complet</span>
            </motion.button>
            {user && (
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveToProfile}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-400/20 whitespace-nowrap sm:w-auto"
              >
                {savedNotice
                  ? 'Enregistré dans mon profil ✓'
                  : confirmOverwrite
                    ? 'Confirmer le remplacement'
                    : 'Enregistrer ces données dans mon profil'}
              </motion.button>
            )}
            {user && confirmOverwrite && (
              <p role="alert" className="w-full text-xs font-medium leading-relaxed text-rose-700">
                Attention : votre profil contient déjà d’autres données de naissance (
                {user.birthDate}
                {user.birthTime ? ` à ${user.birthTime}` : ''}
                {user.birthPlaceName ? `, ${user.birthPlaceName}` : ''}). Elles seront
                remplacées par celles-ci ({birthDate} à {birthTime}, {placeName}) — votre
                signe, votre âge et vos compatibilités seront recalculés partout. Cliquez à
                nouveau sur « Confirmer le remplacement » si c’est bien ce que vous voulez, ou
                modifiez les champs pour annuler.
              </p>
            )}
            <p className="text-[11px] leading-relaxed text-slate-500">
              Coordonnées et fuseau horaire du lieu sont préremplis : le décalage UTC est calculé
              automatiquement pour votre date de naissance, heure d’été comprise (par exemple
              Paris en juillet : UTC+2). Il n’est donc plus à corriger à la main.
            </p>
          </div>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {chart && (
          <motion.div
            key={`${chart.birthDate}-${chart.birthTime}-${chart.placeName}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="border-t border-slate-900/10 p-5 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ZodiacWheel chart={chart} className="mx-auto w-full max-w-[430px]" />
                <p className="mt-3 text-center text-xs text-slate-500">
                  Né(e) le {chart.birthDate} à {chart.birthTime} · {chart.placeName} · Milieu du
                  Ciel en {chart.midheavenSign}
                </p>
              </div>

              <div className="space-y-4 lg:col-span-7">
                {trioCards.map((card) => (
                  <motion.div
                    key={card.title}
                    whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                    className="rounded-xl border border-slate-900/10 bg-night-850/70 p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <card.icon className="h-5 w-5 text-gold-700" aria-hidden="true" />
                      <div>
                        <p className="font-editorial text-base font-semibold text-slate-900">
                          {card.title}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">{card.subtitle}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{card.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Cartes planètes */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {chart.planets.map((planet, idx) => (
                <motion.div
                  key={planet.key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + idx * 0.07, duration: 0.35, ease: EDITORIAL_EASE }}
                  whileHover={{ y: -3, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                  className="rounded-xl border border-slate-900/10 bg-gradient-to-br from-night-700/60 via-night-850/80 to-night-900/90 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-editorial text-base font-semibold text-slate-900">
                      <span className="text-xl text-gold-700" aria-hidden="true">
                        {planet.glyph}
                      </span>
                      {planet.label}
                    </p>
                    {planet.retrograde && (
                      <span className="rounded-full border border-rose-300/40 bg-rose-400/10 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        Rétrograde ℞
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs font-semibold text-gold-600 tabular-nums">
                    {planet.sign} · {formatDegree(planet.degreeInSign)} · Maison {planet.house}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {planet.interpretation}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Maisons en signes entiers */}
            <div className="mt-6 rounded-xl border border-slate-900/10 bg-night-850/70 p-4">
              <p className="text-xs font-semibold text-gold-700">
                Vos 12 maisons (signes entiers : la maison 1 est le signe de votre ascendant, la maison 2 le signe suivant, et ainsi de suite)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {chart.houses.map((house) => (
                  <p key={house.house} className="text-xs text-slate-600">
                    <span className="font-mono font-bold text-slate-800 tabular-nums">
                      M{house.house}
                    </span>{' '}
                    · <span className="font-semibold text-amber-700">{house.sign}</span> —{' '}
                    {house.theme}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export const AstrologyPage: React.FC = () => {
  const { user, saveAstroCheck, astroChecks, navigate } = useApp();

  const [myBirthDate, setMyBirthDate] = useState(user?.birthDate || '1997-05-29');
  const [partnerName, setPartnerName] = useState('Thomas');
  const [partnerBirthDate, setPartnerBirthDate] = useState('1995-10-08');
  const [currentMatch, setCurrentMatch] = useState<AstroCompatibilityCheck | null>(
    astroChecks[0] || null
  );

  const activeSign = getZodiacSign(user?.birthDate || myBirthDate);
  const signDetail = ZODIAC_DETAILS[activeSign];
  const elementSurface =
    ELEMENT_BANNER_PALETTE[signDetail.element] || ELEMENT_BANNER_PALETTE.Air;

  const handleComputeMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerBirthDate) return;
    const computed = computeAstroCompatibility(
      user?.birthDate || myBirthDate,
      partnerBirthDate,
      partnerName
    );
    saveAstroCheck(computed);
    setCurrentMatch(computed);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Fresque Panoramique des 4 Éléments Animée */}
      <motion.div
        variants={fadeUpItemVariants}
        className="relative h-44 overflow-hidden rounded-2xl border border-amber-300/40 sm:h-56"
      >
        <motion.div
          animate={{ scale: [1.03, 1.09, 1.03], x: ['-1.2%', '1.2%', '-1.2%'] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full will-change-transform"
        >
          <SmartImage
            src={IMAGES.elementsFresco}
            alt="Fresque illustrée gouache et feuille d'or des quatre éléments Feu, Terre, Air et Eau"
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex flex-col justify-end p-5 text-white sm:p-8">
          <p className="text-xs font-semibold text-amber-700">
            Roue Céleste &amp; Quatre Éléments · Feu · Terre · Air · Eau
          </p>
          <h2 className="mt-1 font-editorial text-xl font-semibold sm:text-3xl">
            Astrologie Personnalisée &amp; Alchimie des Signes
          </h2>
        </div>
      </motion.div>

      {/* Horoscope du jour du signe actif (rapport v5, M9) */}
      {(() => {
        const horo = getDailyHoroscope(activeSign);
        return (
          <motion.section
            variants={fadeUpItemVariants}
            className="rounded-2xl border border-violet-300/40 bg-gradient-to-br from-night-800/85 via-indigo-400/10 to-night-900/90 p-5 sm:p-7"
            aria-label={`Horoscope du jour pour le signe ${activeSign}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-violet-700">
                  Horoscope du jour · {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900 sm:text-2xl">
                  {activeSign} {signDetail.symbol} — {horo.headline}
                </h2>
              </div>
              <Sparkles className="h-6 w-6 shrink-0 text-violet-700" aria-hidden="true" />
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">{horo.text}</p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
              <span className="font-semibold text-slate-900">Conseil du jour :</span> {horo.advice}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span>
                Énergie :{' '}
                <span aria-label={`${horo.energy} sur 5`} className="font-semibold text-violet-700">
                  {'●'.repeat(horo.energy)}
                  <span className="text-slate-300">{'●'.repeat(5 - horo.energy)}</span>
                </span>
              </span>
              <span>
                Nombre porte-bonheur : <strong className="tabular-nums">{horo.luckyNumber}</strong>
              </span>
              <span>
                Couleur du jour : <strong>{horo.luckyColor}</strong>
              </span>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
              Inspiration quotidienne générée à partir des caractéristiques du signe {activeSign} —
              contenu ludique, sans prétention prédictive. Même texte toute la journée, nouveau
              texte demain.
            </p>
          </motion.section>
        );
      })()}

      {/* Thème Natal Automatique */}
      <motion.section
        variants={fadeUpItemVariants}
        className={`overflow-hidden rounded-2xl border bg-gradient-to-br ${elementSurface}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="p-5 sm:p-8 lg:col-span-7">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <ZodiacElementCrest element={signDetail.element} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-indigo-700">
                  Calcul Automatique par Date de Naissance
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Signe {signDetail.name} {signDetail.symbol} · Élément {signDetail.element}
                </h1>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {signDetail.dateRange} · Planète maîtresse : {signDetail.rulingPlanet}
                </p>
              </div>
            </div>

            {!user && (
              <div className="mt-4 max-w-xs">
                <label
                  htmlFor="guest-birthdate"
                  className="block text-xs font-semibold text-amber-800"
                >
                  Tester avec votre date de naissance :
                </label>
                <input
                  id="guest-birthdate"
                  type="date"
                  value={myBirthDate}
                  onChange={(e) => setMyBirthDate(e.target.value)}
                  className="field-amber mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-xs"
                />
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed text-slate-800">{signDetail.summary}</p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="rounded-xl border border-emerald-300/40 bg-night-800/85 p-4"
              >
                <p className="text-xs font-semibold text-emerald-800">Forces typiques</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {signDetail.strengths.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                className="rounded-xl border border-rose-300/40 bg-night-800/85 p-4"
              >
                <p className="text-xs font-semibold text-rose-800">Défis d’équilibre</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {signDetail.challenges.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </motion.div>
            </div>

            <div className="mt-5 rounded-xl border border-amber-300/40 bg-night-800/85 p-4">
              <p className="text-xs font-semibold text-amber-800">
                Conseil astrologique personnalisé
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {signDetail.personalizedAdvice}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
                onClick={() => navigate('communautes')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap sm:w-auto"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rejoindre la Communauté des {signDetail.name}</span>
              </motion.button>
              <span className="text-xs font-medium text-slate-700">
                Affinités naturelles : {signDetail.naturalMatches.join(' · ')}
              </span>
            </div>
          </div>

          <div className="group min-h-[280px] overflow-hidden border-t border-slate-900/10 lg:col-span-5 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.astro}
              alt="Carte céleste dorée et sphère armillaire"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </motion.section>

      {/* Thème Natal Complet : ascendant, Lune, planètes, maisons */}
      <NatalChartSection />

      {/* Calculateur de Compatibilité Amoureuse & Amicale */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-rose-300/40 bg-night-800/85 p-5 backdrop-blur-xs sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-rose-700">Duo Astral &amp; Affinités</p>
            <h2 className="mt-1 font-editorial text-xl font-semibold text-slate-900 sm:text-2xl">
              Calculateur de Compatibilité Amoureuse &amp; Amicale
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Indiquez le prénom et la date de naissance d’un partenaire ou d’un ami pour analyser
              la dynamique entre vos deux signes.
            </p>
          </div>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="hidden shrink-0 sm:block"
          >
            <CelestialCompassIllustration className="h-16 w-16" />
          </motion.div>
        </div>

        <form
          onSubmit={handleComputeMatch}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-rose-300/40 bg-gradient-to-r from-night-800/85 via-amber-50/70 to-night-900/90 p-4 sm:grid-cols-3 sm:items-end sm:p-5"
        >
          <div>
            <label
              htmlFor="partner-name"
              className="block text-xs font-semibold text-rose-800"
            >
              Prénom de la personne
            </label>
            <input
              id="partner-name"
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Ex. Thomas"
              className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="partner-birthdate"
              className="block text-xs font-semibold text-indigo-800"
            >
              Date de naissance complète
            </label>
            <input
              id="partner-birthdate"
              type="date"
              required
              value={partnerBirthDate}
              onChange={(e) => setPartnerBirthDate(e.target.value)}
              className="field-indigo mt-1.5 w-full px-3.5 py-2.5 text-base font-medium tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-700 via-pink-700 to-indigo-900 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Heart className="h-4 w-4 text-amber-700" aria-hidden="true" />
              <span>Analyser notre compatibilité</span>
            </motion.button>
          </div>
        </form>

        <AnimatePresence mode="wait">
          {currentMatch && (
            <motion.div
              key={currentMatch.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="mt-6 overflow-hidden rounded-xl border border-rose-300/40 bg-gradient-to-br from-night-800/85 via-night-800/80 to-night-900/90"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="p-6 lg:col-span-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold text-rose-700">
                        {activeSign} × {currentMatch.partnerSign} ({currentMatch.partnerName})
                      </p>
                      <h3 className="mt-1 font-editorial text-xl font-semibold text-slate-900">
                        {currentMatch.dynamicTitle}
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-5 sm:shrink-0">
                      <div className="rounded-xl border border-rose-300/40 bg-rose-400/10 px-3 py-2 sm:px-3.5">
                        <p className="text-[11px] font-medium text-rose-700">Harmonie Amoureuse</p>
                        <p className="font-mono text-xl font-bold text-rose-800 tabular-nums sm:text-2xl">
                          {currentMatch.romanticScore} %
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-300/40 bg-emerald-400/10 px-3 py-2 sm:px-3.5">
                        <p className="text-[11px] font-medium text-emerald-700">Complicité Amicale</p>
                        <p className="font-mono text-xl font-bold text-emerald-800 tabular-nums sm:text-2xl">
                          {currentMatch.friendshipScore} %
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    {currentMatch.explanation}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-900/10 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-emerald-700">Points d’harmonie</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {currentMatch.synergies.map((syn) => (
                          <li key={syn}>• {syn}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-amber-700">
                        Point d’attention constructif
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {currentMatch.watchouts.map((w) => (
                          <li key={w}>• {w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="min-h-[220px] overflow-hidden border-t border-rose-300/40 lg:col-span-4 lg:border-t-0 lg:border-l">
                  <SmartImage
                    src={IMAGES.harmonyDuo}
                    alt="Illustration gouache de deux profils en résonance astrale"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
};

export const AcademicOrientationPage: React.FC = () => {
  const { saveAcademicResult, academicHistory } = useApp();

  const [grades, setGrades] = useState<Record<string, string>>({
    mathematiques: 'Entre 12 et 15',
    francais: 'Entre 15 et 18',
    svt: 'Entre 15 et 18',
    physique_chimie: 'Entre 12 et 15',
    histoire_philo: 'Entre 15 et 18',
    arts_design: 'Entre 12 et 15',
    langues: 'Entre 12 et 15',
  });

  const [result, setResult] = useState<AcademicResult | null>(academicHistory[0] || null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluated = evaluateAcademicGrades(grades);
    saveAcademicResult(evaluated);
    setResult(evaluated);
  };

  const subjectCardColors = [
    'border-indigo-300/40 bg-indigo-400/10',
    'border-rose-300/40 bg-rose-400/10',
    'border-emerald-300/40 bg-emerald-400/10',
    'border-sky-300/40 bg-sky-400/10',
    'border-amber-300/40 bg-amber-400/10',
    'border-violet-300/40 bg-violet-400/10',
    'border-teal-300/40 bg-teal-400/10',
  ];

  const subjectFieldClasses = [
    'field-indigo',
    'field-rose',
    'field-emerald',
    'field-sky',
    'field-amber',
    'field-indigo',
    'field-emerald',
  ];

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-emerald-300/40 bg-night-800/85 backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Performances Scolaires &amp; Orientations Académiques
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Révélez vos aptitudes académiques et pistes de métiers
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Indiquez vos tranches de notes habituelles dans chaque discipline : notre moteur
                  identifie vos pôles d’excellence et calcule le pourcentage de pertinence par
                  filière. Une matière déclarée « Non suivi » est exclue du calcul : elle ne peut
                  ni gonfler ni alimenter une piste.
                </p>
              </div>
              <GraduationCap className="hidden h-10 w-10 shrink-0 text-emerald-700 sm:block" aria-hidden="true" />
            </div>
          </div>
          <div className="min-h-[190px] overflow-hidden border-t border-emerald-300/40 lg:col-span-4 lg:border-t-0 lg:border-l">
            <SmartImage
              src={IMAGES.academicStudio}
              alt="Solides géométriques colorés, compas en laiton, herbier et carnet d'études émeraude"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="border-t border-slate-900/10 p-5 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ACADEMIC_SUBJECTS.map((subj, idx) => (
              <motion.div
                key={subj.key}
                whileHover={{ y: -2, transition: { duration: 0.15, ease: EDITORIAL_EASE } }}
                className={`flex flex-col justify-between rounded-xl border p-4 sm:flex-row sm:items-center sm:gap-4 ${
                  subjectCardColors[idx % subjectCardColors.length]
                }`}
              >
                <label
                  htmlFor={`grade-${subj.key}`}
                  className="text-sm font-semibold text-slate-900"
                >
                  {subj.label}
                </label>
                <select
                  id={`grade-${subj.key}`}
                  value={grades[subj.key] || 'Entre 12 et 15'}
                  onChange={(e) =>
                    setGrades((prev) => ({ ...prev, [subj.key]: e.target.value }))
                  }
                  className={`${subjectFieldClasses[idx % subjectFieldClasses.length]} mt-2 w-full px-3.5 py-2.5 text-base font-semibold sm:mt-0 sm:w-48 sm:text-xs`}
                >
                  {GRADE_BRACKETS.map((bracket) => (
                    <option key={bracket} value={bracket}>
                      {bracket}
                    </option>
                  ))}
                </select>
              </motion.div>
            ))}
          </div>

          <div className="flex justify-end pt-3">
            <motion.button
              type="submit"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 via-teal-800 to-indigo-900 px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-amber-700" aria-hidden="true" />
              <span>Analyser mes aptitudes &amp; orientations</span>
            </motion.button>
          </div>
        </form>
      </motion.section>

      <AnimatePresence mode="wait">
        {result && (
          <motion.section
            key={result.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-night-800/85 to-white p-7 lg:col-span-5">
              <h2 className="font-editorial text-xl font-semibold text-emerald-800">
                Aptitudes Détectées
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-800">
                {result.aptitudes.map((apt, idx) => {
                  const aptColors = [
                    'border-emerald-300/40 bg-night-800/85',
                    'border-amber-300/40 bg-amber-400/10',
                    'border-indigo-300/40 bg-indigo-400/10',
                  ];
                  return (
                    <li
                      key={apt}
                      className={`rounded-xl border p-3.5 font-medium ${
                        aptColors[idx % aptColors.length]
                      }`}
                    >
                      {apt}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-7 lg:col-span-7">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Pistes d’Orientation Professionnelle &amp; Académique
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                La « pertinence » d’une piste est la moyenne de vos tranches de notes dans les
                matières qui la portent — uniquement celles que vous avez suivies. Une piste dont
                aucune matière d’appui n’a été suivie n’est pas proposée.
              </p>
              <div className="mt-5 space-y-4">
                {result.orientations.map((o, idx) => {
                  const barGrads = [
                    'bg-gradient-to-r from-emerald-600 to-night-900/900',
                    'bg-gradient-to-r from-indigo-700 to-night-900/900',
                    'bg-gradient-to-r from-rose-600 to-night-900/900',
                    'bg-gradient-to-r from-violet-600 to-fuchsia-500',
                  ];
                  return (
                    <div
                      key={o.career}
                      className="border-b border-slate-900/10 pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{o.career}</p>
                        <span className="font-mono text-xs font-bold text-indigo-700 tabular-nums shrink-0">
                          Pertinence : {o.relevance} %
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-emerald-700">{o.field}</p>
                      <p className="mt-1 text-xs text-slate-600">{o.explanation}</p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-700/60">
                        <AnimatedBarFill
                          percent={o.relevance}
                          className={barGrads[idx % barGrads.length]}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
