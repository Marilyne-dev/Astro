import * as Astronomy from 'astronomy-engine';
import { ZODIAC_DETAILS } from '../data/catalog';
import {
  ASCENDANT_TEXTS,
  HOUSE_THEMES,
  MOON_SIGN_TEXTS,
  PLANET_INFOS,
  PlanetKey,
  planetInSignInterpretation,
} from '../data/natal';
import {
  NatalChart,
  NatalHouse,
  PlanetPlacement,
  ZodiacSignName,
} from '../types';

/**
 * Calcul de thème natal complet — calculs astronomiques RÉELS via
 * astronomy-engine (positions géocentriques écliptiques, temps sidéral).
 * Aucune valeur codée en dur : tout est calculé à partir de la date,
 * de l’heure et des coordonnées du lieu de naissance.
 *
 * Conventions :
 * - L’heure saisie est l’heure locale du lieu de naissance. Quand le fuseau
 *   IANA du lieu est connu, elle est convertie en UTC avec le décalage RÉEL
 *   à la date de naissance, heure d’été comprise (correctif M1, 2026-12-04 :
 *   Paris en juillet = UTC+2, New York en septembre = UTC-4). À défaut de
 *   fuseau, le décalage fixe fourni est utilisé (cas historiques, ex. 1879).
 * - Les maisons sont en « signes entiers » (whole sign) : la maison 1 est le
 *   signe ENTIER de l'ascendant, la maison 2 le signe suivant, etc.
 *   (Correction rapport v5, point n°6 : avant, les maisons des planètes
 *   étaient calculées en secteurs de 30° depuis le degré exact de
 *   l'ascendant pendant que la liste « Vos 12 maisons » affichait les
 *   signes — les deux se contredisaient sur la même page. Un seul système
 *   désormais : le signe entier, pour la liste comme pour chaque planète.)
 */

const SIGN_ORDER: ZodiacSignName[] = [
  'Bélier',
  'Taureau',
  'Gémeaux',
  'Cancer',
  'Lion',
  'Vierge',
  'Balance',
  'Scorpion',
  'Sagittaire',
  'Capricorne',
  'Verseau',
  'Poissons',
];

const OBLIQUITY_DEG = 23.4392911;

function normalize360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function signFromLongitude(longitude: number): ZodiacSignName {
  const idx = Math.floor(normalize360(longitude) / 30) % 12;
  return SIGN_ORDER[idx];
}

export function degreeInSign(longitude: number): number {
  return normalize360(longitude) % 30;
}

/** Formate un degré décimal en « 14°32′ ». */
export function formatDegree(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}′`;
}

function eclipticLongitudeOfBody(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Moon) {
    return normalize360(Astronomy.EclipticGeoMoon(date).lon);
  }
  const vector = Astronomy.GeoVector(body, date, true);
  const ecliptic = Astronomy.RotateVector(Astronomy.Rotation_EQJ_ECL(), vector);
  return normalize360((Math.atan2(ecliptic.y, ecliptic.x) * 180) / Math.PI);
}

const BODY_BY_KEY: Record<PlanetKey, Astronomy.Body> = {
  sun: Astronomy.Body.Sun,
  moon: Astronomy.Body.Moon,
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
};

export interface NatalChartInput {
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM (heure locale du lieu de naissance)
  placeName: string;
  latitude: number;
  longitude: number;
  utcOffsetMinutes: number;
  /**
   * Fuseau IANA du lieu de naissance (ex. « Europe/Paris »). Quand il est
   * fourni, le décalage réellement appliqué est celui en vigueur à la date
   * de naissance (heure d’été comprise) et `utcOffsetMinutes` est ignoré.
   */
  timeZone?: string;
}

/** Convertit date + heure locale + décalage UTC en instant UTC. */
export function birthInstantUtc(input: NatalChartInput): Date {
  const [year, month, day] = input.birthDate.split('-').map(Number);
  const [hour, minute] = (input.birthTime || '12:00').split(':').map(Number);
  const utcMs =
    Date.UTC(year, (month || 1) - 1, day || 1, hour || 0, minute || 0) -
    (input.utcOffsetMinutes || 0) * 60_000;
  return new Date(utcMs);
}

/**
 * Décalage UTC (en minutes) d’un fuseau IANA à un instant donné, calculé
 * avec l’API Intl du navigateur/Node (aucune dépendance ajoutée).
 */
export function utcOffsetMinutesAt(timeZone: string, utcDate: Date): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts: Record<string, string> = {};
  for (const part of dtf.formatToParts(utcDate)) {
    parts[part.type] = part.value;
  }
  const hour = Number(parts.hour) % 24;
  const wallAsUtcMs = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hour,
    Number(parts.minute),
    Number(parts.second)
  );
  const utcWholeSecondsMs = Math.floor(utcDate.getTime() / 1000) * 1000;
  return Math.round((wallAsUtcMs - utcWholeSecondsMs) / 60_000);
}

/**
 * Décalage UTC réellement en vigueur pour une heure locale donnée dans un
 * fuseau IANA (deux passes pour gérer les jours de bascule d’heure d’été).
 */
export function effectiveUtcOffsetMinutes(
  timeZone: string,
  birthDate: string,
  birthTime: string
): number {
  const [year, month, day] = birthDate.split('-').map(Number);
  const [hour, minute] = (birthTime || '12:00').split(':').map(Number);
  const localAsUtcMs = Date.UTC(year, (month || 1) - 1, day || 1, hour || 0, minute || 0);
  let offset = utcOffsetMinutesAt(timeZone, new Date(localAsUtcMs));
  const utcMs = localAsUtcMs - offset * 60_000;
  const refined = utcOffsetMinutesAt(timeZone, new Date(utcMs));
  if (refined !== offset) offset = refined;
  return offset;
}

/** Instant UTC d’une naissance, en tenant compte du fuseau IANA si fourni. */
export function birthInstantUtcZoned(input: NatalChartInput): Date {
  if (input.timeZone) {
    const offset = effectiveUtcOffsetMinutes(input.timeZone, input.birthDate, input.birthTime);
    const [year, month, day] = input.birthDate.split('-').map(Number);
    const [hour, minute] = (input.birthTime || '12:00').split(':').map(Number);
    return new Date(
      Date.UTC(year, (month || 1) - 1, day || 1, hour || 0, minute || 0) - offset * 60_000
    );
  }
  return birthInstantUtc(input);
}

/**
 * Calcule l’ascendant (longitude écliptique du point levant) à partir du
 * temps sidéral local et de la latitude — formule astronomique classique.
 */
export function computeAscendantLongitude(
  dateUtc: Date,
  latitude: number,
  longitudeEast: number
): number {
  const lstDeg = normalize360(Astronomy.SiderealTime(dateUtc) * 15 + longitudeEast);
  const lstRad = (lstDeg * Math.PI) / 180;
  const latRad = (latitude * Math.PI) / 180;
  const epsRad = (OBLIQUITY_DEG * Math.PI) / 180;
  const ascRad = Math.atan2(
    Math.cos(lstRad),
    -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
  );
  return normalize360((ascRad * 180) / Math.PI);
}

/** Milieu du Ciel (MC) : longitude écliptique culminante pour le temps sidéral local donné. */
export function computeMidheavenLongitude(dateUtc: Date, longitudeEast: number): number {
  const lstDeg = normalize360(Astronomy.SiderealTime(dateUtc) * 15 + longitudeEast);
  const lstRad = (lstDeg * Math.PI) / 180;
  const epsRad = (OBLIQUITY_DEG * Math.PI) / 180;
  let mc = (Math.atan(Math.tan(lstRad) / Math.cos(epsRad)) * 180) / Math.PI;
  mc = normalize360(mc);
  // Le MC doit se trouver dans le même hémisphère que le temps sidéral local.
  let diff = normalize360(lstDeg - mc);
  if (diff > 180) diff -= 360;
  if (Math.abs(diff) > 90) mc = normalize360(mc + 180);
  return mc;
}

export function computeNatalChart(input: NatalChartInput): NatalChart {
  const dateUtc = birthInstantUtcZoned(input);
  // Décalage réellement appliqué (heure d’été comprise si fuseau fourni).
  const appliedOffsetMinutes = input.timeZone
    ? effectiveUtcOffsetMinutes(input.timeZone, input.birthDate, input.birthTime)
    : input.utcOffsetMinutes;
  const ascendantLongitude = computeAscendantLongitude(
    dateUtc,
    input.latitude,
    input.longitude
  );
  const midheavenLongitude = computeMidheavenLongitude(dateUtc, input.longitude);

  // Signes entiers : la maison 1 commence au DÉBUT du signe de l'ascendant.
  const ascendantSignIndex = Math.floor(normalize360(ascendantLongitude) / 30) % 12;
  const ascendantSignStart = ascendantSignIndex * 30;

  const houses: NatalHouse[] = Array.from({ length: 12 }, (_, i) => {
    const lon = normalize360(ascendantSignStart + i * 30);
    return {
      house: i + 1,
      longitude: lon,
      sign: SIGN_ORDER[(ascendantSignIndex + i) % 12],
      theme: HOUSE_THEMES[i],
    };
  });

  const oneDayLater = new Date(dateUtc.getTime() + 24 * 3600 * 1000);

  const planets: PlanetPlacement[] = PLANET_INFOS.map((info) => {
    const body = BODY_BY_KEY[info.key];
    const longitude = eclipticLongitudeOfBody(body, dateUtc);
    const sign = signFromLongitude(longitude);
    const nextLongitude = eclipticLongitudeOfBody(body, oneDayLater);
    let delta = nextLongitude - longitude;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const retrograde = info.key !== 'sun' && info.key !== 'moon' && delta < 0;
    // Maison en signes entiers : distance de SIGNES entre le signe de
    // l'ascendant et le signe de la planète — toujours cohérente avec la
    // liste « Vos 12 maisons » affichée sur la même page.
    const planetSignIndex = Math.floor(normalize360(longitude) / 30) % 12;
    const house = ((planetSignIndex - ascendantSignIndex) % 12 + 12) % 12 + 1;
    const detail = ZODIAC_DETAILS[sign];

    let interpretation: string;
    if (info.key === 'moon') {
      interpretation = MOON_SIGN_TEXTS[sign];
    } else if (info.key === 'sun') {
      interpretation = `${detail.summary} ${detail.personalizedAdvice}`;
    } else {
      interpretation = planetInSignInterpretation(
        info.label,
        info.domain,
        sign,
        detail.element,
        detail.strengths[0]
      );
    }

    return {
      key: info.key,
      label: info.label,
      glyph: info.glyph,
      longitude,
      sign,
      degreeInSign: degreeInSign(longitude),
      house,
      retrograde,
      interpretation,
    };
  });

  const sunSign = signFromLongitude(planets[0].longitude);
  const moonSign = signFromLongitude(planets[1].longitude);
  const ascendantSign = signFromLongitude(ascendantLongitude);

  return {
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    placeName: input.placeName,
    latitude: input.latitude,
    longitude: input.longitude,
    utcOffsetMinutes: appliedOffsetMinutes,
    sunSign,
    moonSign,
    ascendantSign,
    ascendantLongitude,
    midheavenLongitude,
    midheavenSign: signFromLongitude(midheavenLongitude),
    planets,
    houses,
    ascendantInterpretation: ASCENDANT_TEXTS[ascendantSign],
    moonInterpretation: MOON_SIGN_TEXTS[moonSign],
  };
}
