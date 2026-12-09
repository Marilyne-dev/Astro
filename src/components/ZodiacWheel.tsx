import React from 'react';
import { motion } from 'motion/react';
import { ZODIAC_DETAILS } from '../data/catalog';
import { NatalChart, ZodiacSignName } from '../types';
import { EDITORIAL_EASE } from './MotionPrimitives';

/**
 * Roue du zodiaque ASTROLIA : anneau des 12 signes, cuspides des maisons
 * égales, positions réelles des planètes du thème natal, marqueurs ASC / MC.
 * L’ascendant est placé à gauche (convention des cartes du ciel).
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

const ELEMENT_FILL: Record<string, string> = {
  Feu: 'rgba(232, 169, 61, 0.13)',
  Terre: 'rgba(52, 211, 153, 0.10)',
  Air: 'rgba(129, 140, 248, 0.12)',
  Eau: 'rgba(56, 189, 248, 0.11)',
};

export const ZodiacWheel: React.FC<{ chart: NatalChart; className?: string }> = ({
  chart,
  className = '',
}) => {
  const cx = 210;
  const cy = 210;
  const asc = chart.ascendantLongitude;

  const point = (longitude: number, radius: number) => {
    const angleDeg = 180 - (longitude - asc);
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  const arcPath = (startLon: number, endLon: number, radius: number) => {
    const s = point(startLon, radius);
    const e = point(endLon, radius);
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 0 1 ${e.x} ${e.y}`;
  };

  const ascPoint = point(asc, 196);
  const mcPoint = point(chart.midheavenLongitude, 196);

  return (
    <motion.svg
      // viewBox élargie à gauche et en haut (rapport v5, m10) : le
      // marqueur « ASC », ancré à x≈6 avec un texte aligné à droite,
      // débordait du cadre et s’affichait coupé en « SC ». La marge
      // ajoutée le rend entièrement visible, de même que « MC » en haut.
      viewBox="-44 -14 474 444"
      role="img"
      aria-label={`Roue du zodiaque du thème natal : ascendant ${chart.ascendantSign}, Soleil en ${chart.sunSign}, Lune en ${chart.moonSign}`}
      className={className}
      initial={{ opacity: 0, rotate: -3, scale: 0.98 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
    >
      <defs>
        <radialGradient id="wheel-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fdf9ee" />
          <stop offset="70%" stopColor="#faf3dd" />
          <stop offset="100%" stopColor="#f3ead0" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={198} fill="url(#wheel-core)" stroke="rgba(245,200,107,0.5)" strokeWidth={1.4} />
      <circle cx={cx} cy={cy} r={150} fill="none" stroke="rgba(245,200,107,0.35)" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={96} fill="none" stroke="rgba(100,116,180,0.45)" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={54} fill="rgba(184,134,11,0.05)" stroke="rgba(245,200,107,0.25)" strokeWidth={0.8} />

      {/* Segments des signes */}
      {SIGN_ORDER.map((sign, i) => {
        const start = i * 30;
        const mid = point(start + 15, 174);
        const detail = ZODIAC_DETAILS[sign];
        return (
          <g key={sign}>
            <path
              d={`${arcPath(start, start + 30, 198)} L ${point(start + 30, 150).x} ${point(start + 30, 150).y} ${arcPath(start + 30, start, 150)} Z`}
              fill={ELEMENT_FILL[detail.element]}
              stroke="rgba(245,200,107,0.22)"
              strokeWidth={0.6}
            />
            <text
              x={mid.x}
              y={mid.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={21}
              fill={sign === chart.ascendantSign ? '#b97f1f' : '#43380f'}
            >
              {detail.symbol}
            </text>
          </g>
        );
      })}

      {/* Cuspides des maisons égales + numéros */}
      {chart.houses.map((house) => {
        const outer = point(house.longitude, 150);
        const inner = point(house.longitude, 54);
        const label = point(house.longitude + 15, 74);
        return (
          <g key={house.house}>
            <line
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={house.house === 1 ? 'rgba(249,217,118,0.85)' : 'rgba(148,163,216,0.30)'}
              strokeWidth={house.house === 1 ? 1.6 : 0.8}
            />
            <text
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fill="rgba(90,80,40,0.8)"
              fontWeight={600}
            >
              {house.house}
            </text>
          </g>
        );
      })}

      {/* Planètes : positions réelles calculées */}
      {chart.planets.map((planet, idx) => {
        const p = point(planet.longitude, 123);
        return (
          <motion.g
            key={planet.key}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35 + idx * 0.12, duration: 0.45, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: `${p.x}px ${p.y}px` }}
          >
            <circle cx={p.x} cy={p.y} r={13.5} fill="#fffdf6" stroke="#b97f1f" strokeWidth={1.2} />
            <text
              x={p.x}
              y={p.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fill="#8a5f13"
            >
              {planet.glyph}
            </text>
            <title>{`${planet.label} en ${planet.sign} — maison ${planet.house}`}</title>
          </motion.g>
        );
      })}

      {/* Marqueurs ASC / MC */}
      <text x={ascPoint.x - 8} y={ascPoint.y} textAnchor="end" dominantBaseline="central" fontSize={13} fontWeight={700} fill="#b97f1f">
        ASC
      </text>
      <text x={mcPoint.x} y={mcPoint.y - 10} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700} fill="#55579e">
        MC
      </text>

      {/* Centre : trio Soleil / Lune / Ascendant */}
      <text x={cx} y={cy - 14} textAnchor="middle" fontSize={17} fill="#8a5f13">
        ☉ {chart.sunSign}
      </text>
      <text x={cx} y={cy + 8} textAnchor="middle" fontSize={13.5} fill="#333a4d">
        ☽ {chart.moonSign}
      </text>
      <text x={cx} y={cy + 28} textAnchor="middle" fontSize={12} fill="rgba(70,76,96,0.9)">
        ASC {chart.ascendantSign}
      </text>
    </motion.svg>
  );
};
