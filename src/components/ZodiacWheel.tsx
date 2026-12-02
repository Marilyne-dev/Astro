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
      viewBox="0 0 420 420"
      role="img"
      aria-label={`Roue du zodiaque du thème natal : ascendant ${chart.ascendantSign}, Soleil en ${chart.sunSign}, Lune en ${chart.moonSign}`}
      className={className}
      initial={{ opacity: 0, rotate: -6, scale: 0.96 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
    >
      <defs>
        <radialGradient id="wheel-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#111c42" />
          <stop offset="70%" stopColor="#0b1330" />
          <stop offset="100%" stopColor="#050914" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={198} fill="url(#wheel-core)" stroke="rgba(245,200,107,0.5)" strokeWidth={1.4} />
      <circle cx={cx} cy={cy} r={150} fill="none" stroke="rgba(245,200,107,0.35)" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={96} fill="none" stroke="rgba(148,163,216,0.35)" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={54} fill="rgba(233,236,248,0.04)" stroke="rgba(245,200,107,0.25)" strokeWidth={0.8} />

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
              fill={sign === chart.ascendantSign ? '#f9d976' : '#e9ecf8'}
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
              fill="rgba(203,213,245,0.75)"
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
            <circle cx={p.x} cy={p.y} r={13.5} fill="#0b1330" stroke="#f5c86b" strokeWidth={1.2} />
            <text
              x={p.x}
              y={p.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fill="#f9d976"
            >
              {planet.glyph}
            </text>
            <title>{`${planet.label} en ${planet.sign} — maison ${planet.house}`}</title>
          </motion.g>
        );
      })}

      {/* Marqueurs ASC / MC */}
      <text x={ascPoint.x - 8} y={ascPoint.y} textAnchor="end" dominantBaseline="central" fontSize={13} fontWeight={700} fill="#f9d976">
        ASC
      </text>
      <text x={mcPoint.x} y={mcPoint.y - 10} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700} fill="#c7d2fe">
        MC
      </text>

      {/* Centre : trio Soleil / Lune / Ascendant */}
      <text x={cx} y={cy - 14} textAnchor="middle" fontSize={17} fill="#f9d976">
        ☉ {chart.sunSign}
      </text>
      <text x={cx} y={cy + 8} textAnchor="middle" fontSize={13.5} fill="#e9ecf8">
        ☽ {chart.moonSign}
      </text>
      <text x={cx} y={cy + 28} textAnchor="middle" fontSize={12} fill="rgba(203,213,245,0.85)">
        ASC {chart.ascendantSign}
      </text>
    </motion.svg>
  );
};
