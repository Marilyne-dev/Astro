import test from 'node:test';
import assert from 'node:assert/strict';
import * as Astronomy from 'astronomy-engine';
import {
  computeAscendantLongitude,
  computeNatalChart,
  effectiveUtcOffsetMinutes,
  signFromLongitude,
} from './natalChart';

const norm = (d: number) => ((d % 360) + 360) % 360;
const angularDiff = (a: number, b: number) => Math.abs(norm(a - b + 180) - 180);

test('signFromLongitude mappe les longitudes sur les 12 signes', () => {
  assert.equal(signFromLongitude(0), 'Bélier');
  assert.equal(signFromLongitude(45), 'Taureau');
  assert.equal(signFromLongitude(101.6), 'Cancer');
  assert.equal(signFromLongitude(254.5), 'Sagittaire');
  assert.equal(signFromLongitude(355), 'Poissons');
  assert.equal(signFromLongitude(359.9), 'Poissons');
});

test('Thème natal d’Albert Einstein (14 mars 1879, 11h30 heure locale d’Ulm) : Soleil Poissons, Lune Sagittaire, Ascendant Cancer', () => {
  // Ulm : 48,3984° N, 10,0° E ; heure locale moyenne d’Ulm ≈ UTC +0h40 en 1879.
  const chart = computeNatalChart({
    birthDate: '1879-03-14',
    birthTime: '11:30',
    placeName: 'Ulm',
    latitude: 48.3984,
    longitude: 10.0,
    utcOffsetMinutes: 40,
  });

  assert.equal(chart.sunSign, 'Poissons');
  assert.equal(chart.moonSign, 'Sagittaire');
  assert.equal(chart.ascendantSign, 'Cancer');
  // Référence documentée (Astro-Databank) : Ascendant ≈ 11°34′ Cancer.
  assert.ok(
    chart.ascendantLongitude > 99 && chart.ascendantLongitude < 104,
    `Ascendant attendu ≈ 101,6°, obtenu ${chart.ascendantLongitude}`
  );
  const moon = chart.planets.find((p) => p.key === 'moon');
  assert.ok(moon);
  // Lune documentée ≈ 14°32′ Sagittaire.
  assert.ok(moon.degreeInSign > 12 && moon.degreeInSign < 17);
});

test('Au lever du Soleil, l’ascendant coïncide (à ~3° près) avec la longitude du Soleil', () => {
  const observer = new Astronomy.Observer(48.8566, 2.3522, 0); // Paris
  const rise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    new Date(Date.UTC(2026, 5, 21, 0, 0)),
    2
  );
  assert.ok(rise?.date);
  const asc = computeAscendantLongitude(rise.date, 48.8566, 2.3522);
  const sunVector = Astronomy.GeoVector(Astronomy.Body.Sun, rise.date, true);
  const ecliptic = Astronomy.RotateVector(Astronomy.Rotation_EQJ_ECL(), sunVector);
  const sunLon = norm((Math.atan2(ecliptic.y, ecliptic.x) * 180) / Math.PI);
  assert.ok(
    angularDiff(asc, sunLon) < 3,
    `Ascendant lever de soleil ${asc.toFixed(2)} vs Soleil ${sunLon.toFixed(2)}`
  );
});

test('Lune du 20 juillet 1969 (alunissage d’Apollo 11) en Balance', () => {
  const chart = computeNatalChart({
    birthDate: '1969-07-20',
    birthTime: '20:17',
    placeName: 'Houston (UTC)',
    latitude: 29.7604,
    longitude: -95.3698,
    utcOffsetMinutes: 0,
  });
  assert.equal(chart.moonSign, 'Balance');
});

test('Structure complète du thème : 7 planètes, 12 maisons en signes entiers, maisons cohérentes', () => {
  const chart = computeNatalChart({
    birthDate: '2000-01-01',
    birthTime: '12:00',
    placeName: 'Cotonou',
    latitude: 6.3703,
    longitude: 2.3912,
    utcOffsetMinutes: 60,
  });

  assert.equal(chart.sunSign, 'Capricorne');
  assert.equal(chart.planets.length, 7);
  assert.equal(chart.houses.length, 12);
  assert.equal(chart.houses[0].sign, chart.ascendantSign);
  for (const planet of chart.planets) {
    assert.ok(planet.house >= 1 && planet.house <= 12, `Maison invalide pour ${planet.label}`);
    assert.ok(planet.degreeInSign >= 0 && planet.degreeInSign < 30);
    assert.equal(planet.sign, signFromLongitude(planet.longitude));
    assert.ok(planet.interpretation.length > 40, `Interprétation manquante pour ${planet.label}`);
  }
  // Les pointes des maisons (débuts de signes) sont espacées de 30° exactement.
  for (let i = 1; i < 12; i++) {
    assert.ok(angularDiff(chart.houses[i].longitude, chart.houses[0].longitude + i * 30) < 0.001);
  }
  // Cohérence signes entiers (rapport v5, n°6) : la maison annoncée pour
  // chaque planète est exactement celle dont le SIGNE est le signe de la
  // planète dans la liste des 12 maisons — aucune contradiction possible.
  for (const planet of chart.planets) {
    const houseEntry = chart.houses[planet.house - 1];
    assert.equal(
      houseEntry.sign,
      planet.sign,
      `${planet.label} : maison ${planet.house} affichée en ${houseEntry.sign} mais planète en ${planet.sign}`
    );
  }
  // La maison 1 est le signe entier de l'ascendant.
  assert.equal(chart.houses[0].longitude % 30, 0);
});

test('Heure d’été (M1) : Paris le 15/07/1990 à 14:30 → décalage +120 et Ascendant Balance', () => {
  // Preuve exigée par le rapport de test du 2026-12-04 : avec le décalage
  // standard (+60), l’ascendant sortait Scorpion à tort ; avec le fuseau
  // IANA Europe/Paris (UTC+2 en juillet), il doit être Balance.
  assert.equal(effectiveUtcOffsetMinutes('Europe/Paris', '1990-07-15', '14:30'), 120);
  assert.equal(effectiveUtcOffsetMinutes('Europe/Paris', '1990-01-15', '14:30'), 60);

  const chart = computeNatalChart({
    birthDate: '1990-07-15',
    birthTime: '14:30',
    placeName: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    utcOffsetMinutes: 60, // décalage standard volontairement faux en été
    timeZone: 'Europe/Paris',
  });
  assert.equal(chart.utcOffsetMinutes, 120);
  assert.equal(chart.ascendantSign, 'Balance');

  // Sans fuseau (ancien comportement), le même calcul donnait Scorpion :
  // c’est exactement le défaut corrigé.
  const legacy = computeNatalChart({
    birthDate: '1990-07-15',
    birthTime: '14:30',
    placeName: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    utcOffsetMinutes: 60,
  });
  assert.equal(legacy.ascendantSign, 'Scorpion');
});

test('Heure d’été (M1) : New York en septembre → décalage -240', () => {
  assert.equal(effectiveUtcOffsetMinutes('America/New_York', '1985-09-23', '06:15'), -240);
  assert.equal(effectiveUtcOffsetMinutes('America/New_York', '1985-01-23', '06:15'), -300);
  // Cotonou ne change jamais d’heure : toujours +60.
  assert.equal(effectiveUtcOffsetMinutes('Africa/Porto-Novo', '1990-07-15', '14:30'), 60);
});

test('L’heure de naissance modifie réellement l’ascendant (matin vs soir)', () => {
  const morning = computeNatalChart({
    birthDate: '1995-10-08',
    birthTime: '06:00',
    placeName: 'Bordeaux',
    latitude: 44.8378,
    longitude: -0.5792,
    utcOffsetMinutes: 60,
  });
  const evening = computeNatalChart({
    birthDate: '1995-10-08',
    birthTime: '20:00',
    placeName: 'Bordeaux',
    latitude: 44.8378,
    longitude: -0.5792,
    utcOffsetMinutes: 60,
  });
  assert.ok(
    angularDiff(morning.ascendantLongitude, evening.ascendantLongitude) > 60,
    'L’ascendant doit tourner avec l’heure de naissance'
  );
  // Le Soleil, lui, reste dans le même signe pour une même date.
  assert.equal(morning.sunSign, evening.sunSign);
});

test('Cas du rapport v5 (n°6) : Londres 29/02/2000 20h00 — le Soleil est en maison 10, comme la liste des maisons', () => {
  // Ascendant Balance : en signes entiers, M1 = Balance et chaque maison
  // suivante est le signe suivant. Le Soleil (Poissons) doit donc tomber
  // dans la maison du signe Poissons — la 6e — exactement comme la liste
  // « Vos 12 maisons » l'affiche (avant le correctif, les secteurs de 30°
  // depuis le degré de l'ascendant le plaçaient en maison 9).
  const chart = computeNatalChart({
    birthDate: '2000-02-29',
    birthTime: '20:00',
    placeName: 'Londres',
    latitude: 51.5074,
    longitude: -0.1278,
    utcOffsetMinutes: 0,
  });
  assert.equal(chart.ascendantSign, 'Balance');
  for (const planet of chart.planets) {
    assert.equal(chart.houses[planet.house - 1].sign, planet.sign, `${planet.label} incohérent`);
  }
  const sun = chart.planets.find((p) => p.key === 'sun');
  assert.ok(sun);
  assert.equal(sun.sign, 'Poissons');
  // Poissons est le 6e signe après Balance (M1) → maison 6.
  assert.equal(sun.house, 6);
});
