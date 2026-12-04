import { ZodiacSignName } from '../types';

/**
 * Données de référence pour le thème natal complet (Phase 2) :
 * lieux de naissance avec coordonnées, thèmes des planètes et des maisons,
 * interprétations françaises par placement.
 */

export interface BirthPlaceOption {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  /** Décalage horaire standard par rapport à UTC, en minutes (hors heure d'été). */
  utcOffsetMinutes: number;
  /**
   * Fuseau horaire IANA du lieu : permet de calculer le décalage RÉEL à la
   * date de naissance, heure d'été comprise (correctif M1 du 2026-12-04).
   */
  timeZone: string;
}

export const BIRTH_PLACES: BirthPlaceOption[] = [
  { name: 'Cotonou', country: 'Bénin', latitude: 6.3703, longitude: 2.3912, utcOffsetMinutes: 60, timeZone: 'Africa/Porto-Novo' },
  { name: 'Porto-Novo', country: 'Bénin', latitude: 6.4969, longitude: 2.6289, utcOffsetMinutes: 60, timeZone: 'Africa/Porto-Novo' },
  { name: 'Abomey-Calavi', country: 'Bénin', latitude: 6.4485, longitude: 2.3556, utcOffsetMinutes: 60, timeZone: 'Africa/Porto-Novo' },
  { name: 'Parakou', country: 'Bénin', latitude: 9.3372, longitude: 2.6303, utcOffsetMinutes: 60, timeZone: 'Africa/Porto-Novo' },
  { name: 'Abidjan', country: 'Côte d’Ivoire', latitude: 5.3599, longitude: -4.0083, utcOffsetMinutes: 0, timeZone: 'Africa/Abidjan' },
  { name: 'Dakar', country: 'Sénégal', latitude: 14.7167, longitude: -17.4677, utcOffsetMinutes: 0, timeZone: 'Africa/Dakar' },
  { name: 'Lomé', country: 'Togo', latitude: 6.1375, longitude: 1.2222, utcOffsetMinutes: 0, timeZone: 'Africa/Lome' },
  { name: 'Accra', country: 'Ghana', latitude: 5.6037, longitude: -0.187, utcOffsetMinutes: 0, timeZone: 'Africa/Accra' },
  { name: 'Lagos', country: 'Nigeria', latitude: 6.5244, longitude: 3.3792, utcOffsetMinutes: 60, timeZone: 'Africa/Lagos' },
  { name: 'Yaoundé', country: 'Cameroun', latitude: 3.848, longitude: 11.5021, utcOffsetMinutes: 60, timeZone: 'Africa/Douala' },
  { name: 'Douala', country: 'Cameroun', latitude: 4.0511, longitude: 9.7679, utcOffsetMinutes: 60, timeZone: 'Africa/Douala' },
  { name: 'Kinshasa', country: 'RD Congo', latitude: -4.4419, longitude: 15.2663, utcOffsetMinutes: 60, timeZone: 'Africa/Kinshasa' },
  { name: 'Bamako', country: 'Mali', latitude: 12.6392, longitude: -8.0029, utcOffsetMinutes: 0, timeZone: 'Africa/Bamako' },
  { name: 'Ouagadougou', country: 'Burkina Faso', latitude: 12.3714, longitude: -1.5197, utcOffsetMinutes: 0, timeZone: 'Africa/Ouagadougou' },
  { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Lyon', country: 'France', latitude: 45.764, longitude: 4.8357, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Marseille', country: 'France', latitude: 43.2965, longitude: 5.3698, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Bordeaux', country: 'France', latitude: 44.8378, longitude: -0.5792, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Nantes', country: 'France', latitude: 47.2184, longitude: -1.5536, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Toulouse', country: 'France', latitude: 43.6047, longitude: 1.4442, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Lille', country: 'France', latitude: 50.6292, longitude: 3.0573, utcOffsetMinutes: 60, timeZone: 'Europe/Paris' },
  { name: 'Bruxelles', country: 'Belgique', latitude: 50.8503, longitude: 4.3517, utcOffsetMinutes: 60, timeZone: 'Europe/Brussels' },
  { name: 'Genève', country: 'Suisse', latitude: 46.2044, longitude: 6.1432, utcOffsetMinutes: 60, timeZone: 'Europe/Zurich' },
  { name: 'Montréal', country: 'Canada', latitude: 45.5017, longitude: -73.5673, utcOffsetMinutes: -300, timeZone: 'America/Montreal' },
  { name: 'New York', country: 'États-Unis', latitude: 40.7128, longitude: -74.006, utcOffsetMinutes: -300, timeZone: 'America/New_York' },
  { name: 'Londres', country: 'Royaume-Uni', latitude: 51.5074, longitude: -0.1278, utcOffsetMinutes: 0, timeZone: 'Europe/London' },
  { name: 'Madrid', country: 'Espagne', latitude: 40.4168, longitude: -3.7038, utcOffsetMinutes: 60, timeZone: 'Europe/Madrid' },
  { name: 'Lisbonne', country: 'Portugal', latitude: 38.7223, longitude: -9.1393, utcOffsetMinutes: 0, timeZone: 'Europe/Lisbon' },
  { name: 'Casablanca', country: 'Maroc', latitude: 33.5731, longitude: -7.5898, utcOffsetMinutes: 60, timeZone: 'Africa/Casablanca' },
  { name: 'Alger', country: 'Algérie', latitude: 36.7538, longitude: 3.0588, utcOffsetMinutes: 60, timeZone: 'Africa/Algiers' },
  { name: 'Tunis', country: 'Tunisie', latitude: 36.8065, longitude: 10.1815, utcOffsetMinutes: 60, timeZone: 'Africa/Tunis' },
  { name: 'Antananarivo', country: 'Madagascar', latitude: -18.8792, longitude: 47.5079, utcOffsetMinutes: 180, timeZone: 'Indian/Antananarivo' },
  { name: 'Saint-Denis', country: 'La Réunion', latitude: -20.8823, longitude: 55.4504, utcOffsetMinutes: 240, timeZone: 'Indian/Reunion' },
  { name: 'Fort-de-France', country: 'Martinique', latitude: 14.6161, longitude: -61.0588, utcOffsetMinutes: -240, timeZone: 'America/Martinique' },
  { name: 'Cayenne', country: 'Guyane', latitude: 4.9225, longitude: -52.3135, utcOffsetMinutes: -180, timeZone: 'America/Cayenne' },
];

export type PlanetKey = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';

export interface PlanetInfo {
  key: PlanetKey;
  label: string;
  glyph: string;
  /** Ce que la planète représente dans un thème natal. */
  domain: string;
}

export const PLANET_INFOS: PlanetInfo[] = [
  { key: 'sun', label: 'Soleil', glyph: '☉', domain: 'votre identité profonde, votre vitalité et ce qui vous fait rayonner' },
  { key: 'moon', label: 'Lune', glyph: '☽', domain: 'vos émotions, vos besoins de sécurité et votre monde intérieur' },
  { key: 'mercury', label: 'Mercure', glyph: '☿', domain: 'votre façon de penser, d’apprendre et de communiquer' },
  { key: 'venus', label: 'Vénus', glyph: '♀', domain: 'votre manière d’aimer, vos goûts et ce qui vous attire' },
  { key: 'mars', label: 'Mars', glyph: '♂', domain: 'votre énergie d’action, vos désirs et votre façon de vous affirmer' },
  { key: 'jupiter', label: 'Jupiter', glyph: '♃', domain: 'votre élan d’expansion, votre chance et votre quête de sens' },
  { key: 'saturn', label: 'Saturne', glyph: '♄', domain: 'vos structures, vos responsabilités et vos leçons de maturité' },
];

/** Interprétations de la Lune dans chaque signe (monde émotionnel). */
export const MOON_SIGN_TEXTS: Record<ZodiacSignName, string> = {
  Bélier: 'Lune en Bélier : vous réagissez vite et franchement. Vos émotions sont des étincelles : intenses, directes, puis rapidement apaisées dès que vous pouvez agir.',
  Taureau: 'Lune en Taureau : vous avez besoin de calme, de régularité et de plaisirs simples pour vous sentir en sécurité. Vos émotions sont profondes et durables.',
  Gémeaux: 'Lune en Gémeaux : vous apaisez vos émotions en parlant, en lisant et en échangeant. Votre humeur suit le rythme de votre curiosité, vive et changeante.',
  Cancer: 'Lune en Cancer : la Lune est ici chez elle. Votre sensibilité est immense, votre mémoire affective très longue et votre besoin de cocon protecteur essentiel.',
  Lion: 'Lune en Lion : vous avez besoin d’être reconnu et aimé pour ce que vous êtes. Vos émotions s’expriment avec chaleur, fierté et générosité.',
  Vierge: 'Lune en Vierge : vous trouvez votre équilibre en rendant service et en mettant de l’ordre autour de vous. Vos émotions passent par le filtre de l’analyse.',
  Balance: 'Lune en Balance : l’harmonie relationnelle est votre oxygène. Vous vous apaisez dans le dialogue, la beauté et les relations équilibrées.',
  Scorpion: 'Lune en Scorpion : vos émotions sont intenses, secrètes et transformatrices. Vous ressentez ce que les autres cachent, avec une loyauté absolue.',
  Sagittaire: 'Lune en Sagittaire : vous avez besoin d’espace, de mouvement et de sens. L’optimisme est votre refuge émotionnel, l’enfermement votre ennemi.',
  Capricorne: 'Lune en Capricorne : vous gérez vos émotions avec pudeur et maîtrise. La réussite concrète et la fiabilité vous donnent un profond sentiment de sécurité.',
  Verseau: 'Lune en Verseau : vous vivez vos émotions avec un léger recul, en les intellectualisant. L’amitié et les causes collectives nourrissent votre monde intérieur.',
  Poissons: 'Lune en Poissons : votre empathie est sans frontières. Vous absorbez les ambiances comme une éponge et vous ressourcez dans l’art, l’eau et le silence.',
};

/** Interprétations de l’Ascendant dans chaque signe (manière d’aborder le monde). */
export const ASCENDANT_TEXTS: Record<ZodiacSignName, string> = {
  Bélier: 'Ascendant Bélier : vous abordez la vie de front, avec spontanéité et courage. On vous perçoit comme une personne directe, énergique, qui ouvre la voie.',
  Taureau: 'Ascendant Taureau : vous avancez avec calme et détermination. On vous perçoit comme une présence stable, sensuelle et rassurante, attachée aux résultats concrets.',
  Gémeaux: 'Ascendant Gémeaux : vous abordez le monde par la curiosité et la parole. On vous perçoit comme vif, adaptable et sociable, toujours en mouvement.',
  Cancer: 'Ascendant Cancer : vous abordez la vie avec prudence et intuition. On vous perçoit comme doux, protecteur et profondément attaché à vos proches.',
  Lion: 'Ascendant Lion : vous entrez dans le monde avec assurance et chaleur. On vous perçoit comme charismatique, fier et naturellement mis en lumière.',
  Vierge: 'Ascendant Vierge : vous abordez chaque situation avec méthode et discernement. On vous perçoit comme précis, serviable et attentif aux détails.',
  Balance: 'Ascendant Balance : vous abordez les autres avec charme et diplomatie. On vous perçoit comme élégant, juste et soucieux de l’harmonie.',
  Scorpion: 'Ascendant Scorpion : vous abordez la vie avec intensité et mystère. On vous perçoit comme magnétique, réservé et difficile à cerner au premier regard.',
  Sagittaire: 'Ascendant Sagittaire : vous abordez le monde en explorateur optimiste. On vous perçoit comme franc, enthousiaste et toujours tourné vers l’horizon.',
  Capricorne: 'Ascendant Capricorne : vous abordez la vie avec sérieux et ambition tranquille. On vous perçoit comme responsable, réservé et digne de confiance.',
  Verseau: 'Ascendant Verseau : vous abordez le monde en esprit libre et original. On vous perçoit comme indépendant, inventif et résolument tourné vers l’avenir.',
  Poissons: 'Ascendant Poissons : vous abordez la vie avec douceur et réceptivité. On vous perçoit comme rêveur, compatissant et perméable aux ambiances.',
};

/** Thèmes des douze maisons (système simplifié de maisons égales). */
export const HOUSE_THEMES: string[] = [
  'Personnalité, apparence et élan vital',
  'Ressources, argent et valeurs personnelles',
  'Communication, entourage proche et apprentissages',
  'Foyer, famille et racines',
  'Créativité, plaisirs et amour',
  'Quotidien, travail et santé',
  'Relations, couple et associations',
  'Transformations, intimité et biens partagés',
  'Voyages, philosophie et horizons lointains',
  'Carrière, image publique et ambitions',
  'Projets collectifs, amitiés et idéaux',
  'Monde intérieur, rêves et bilan spirituel',
];

/**
 * Texte d’interprétation pour une planète lente/personnelle dans un signe :
 * combine le domaine de la planète et la couleur du signe (élément + forces).
 */
export function planetInSignInterpretation(
  planetLabel: string,
  domain: string,
  sign: ZodiacSignName,
  element: string,
  signStrength: string
): string {
  return `${planetLabel} en ${sign} colore ${domain} d’une énergie ${element.toLowerCase()} : on y retrouve notamment « ${signStrength.charAt(0).toLowerCase()}${signStrength.slice(1)} ». C’est une ressource à cultiver consciemment dans ce domaine de votre vie.`;
}
