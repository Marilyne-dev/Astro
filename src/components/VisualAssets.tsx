import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ZodiacSignName } from '../types';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-amber-100 via-rose-100 to-indigo-100 p-6 text-center text-slate-800 ${className}`}
      >
        <CelestialCompassIllustration className="h-20 w-20" />
        {fallbackLabel && (
          <span className="mt-3 font-editorial text-sm font-semibold text-slate-900">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const CelestialCompassIllustration: React.FC<{ className?: string }> = ({
  className = 'w-24 h-24',
}) => (
  <motion.svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
    initial={{ opacity: 0.92, rotate: -6 }}
    animate={{ opacity: 1, rotate: 6 }}
    transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
  >
    <defs>
      <radialGradient id="compassGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
        <stop offset="55%" stopColor="#F43F5E" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="compassStar" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#4338CA" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="54" fill="url(#compassGlow)" />
    <circle cx="60" cy="60" r="50" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.75" />
    <circle cx="60" cy="60" r="38" stroke="#0D9488" strokeWidth="1.5" opacity="0.8" />
    <circle cx="60" cy="60" r="20" fill="#FEF3C7" fillOpacity="0.7" stroke="#E11D48" strokeWidth="1.3" />
    <path
      d="M60 8L67 53L112 60L67 67L60 112L53 67L8 60L53 53L60 8Z"
      stroke="url(#compassStar)"
      strokeWidth="1.8"
      fill="url(#compassStar)"
      fillOpacity="0.22"
    />
    <path
      d="M32 32L56 56M88 32L64 56M88 88L64 64M32 88L56 64"
      stroke="#4338CA"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <circle cx="60" cy="60" r="5.5" fill="#E11D48" />
    <circle cx="94" cy="26" r="3.5" fill="#F59E0B" />
    <circle cx="26" cy="92" r="3.5" fill="#0D9488" />
    <circle cx="24" cy="30" r="2.8" fill="#4338CA" />
  </motion.svg>
);

export const ConstellationArcIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-32',
}) => (
  <motion.svg
    viewBox="0 0 360 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
    initial={{ opacity: 0.88, y: 2 }}
    animate={{ opacity: 1, y: -2 }}
    transition={{ duration: 4.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
  >
    <defs>
      <linearGradient id="arcLineGrad" x1="20" y1="60" x2="340" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="35%" stopColor="#E11D48" />
        <stop offset="70%" stopColor="#4F46E5" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    <path
      d="M20 98C95 24 265 24 340 98"
      stroke="url(#arcLineGrad)"
      strokeWidth="1.6"
      strokeDasharray="5 4"
      opacity="0.7"
    />
    <path
      d="M48 86L108 50L178 32L248 52L312 84"
      stroke="url(#arcLineGrad)"
      strokeWidth="2"
    />
    <circle cx="48" cy="86" r="5" fill="#F59E0B" />
    <circle cx="108" cy="50" r="6" fill="#E11D48" />
    <circle cx="178" cy="32" r="7.5" fill="#4F46E5" />
    <circle cx="248" cy="52" r="6" fill="#0D9488" />
    <circle cx="312" cy="84" r="5" fill="#F59E0B" />
    <circle cx="144" cy="24" r="2.5" fill="#F43F5E" opacity="0.8" />
    <circle cx="215" cy="22" r="3" fill="#0EA5E9" opacity="0.85" />
  </motion.svg>
);

export const BotanicalMindIllustration: React.FC<{ className?: string }> = ({
  className = 'w-20 h-20',
}) => (
  <motion.svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
    initial={{ scale: 0.98 }}
    animate={{ scale: 1.02 }}
    transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
  >
    <circle cx="50" cy="50" r="44" fill="#FEF3C7" fillOpacity="0.6" />
    <path
      d="M50 88V24"
      stroke="#0F766E"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M50 70C30 70 18 56 18 40C35 40 50 52 50 70Z"
      stroke="#0D9488"
      strokeWidth="1.6"
      fill="#10B981"
      fillOpacity="0.32"
    />
    <path
      d="M50 56C70 56 82 42 82 26C65 26 50 38 50 56Z"
      stroke="#0D9488"
      strokeWidth="1.6"
      fill="#14B8A6"
      fillOpacity="0.35"
    />
    <path
      d="M50 82C36 82 28 73 28 62C39 62 50 70 50 82Z"
      fill="#F59E0B"
      fillOpacity="0.35"
      stroke="#D97706"
      strokeWidth="1.4"
    />
    <circle cx="50" cy="18" r="8" fill="#F43F5E" fillOpacity="0.85" stroke="#BE123C" strokeWidth="1.5" />
    <circle cx="50" cy="18" r="3" fill="#FEF08A" />
    <circle cx="26" cy="26" r="3.5" fill="#F59E0B" />
    <circle cx="75" cy="66" r="3.5" fill="#6366F1" />
  </motion.svg>
);

export const SolarPrismIllustration: React.FC<{ className?: string }> = ({
  className = 'w-20 h-20',
}) => (
  <motion.svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
    initial={{ y: 2 }}
    animate={{ y: -3 }}
    transition={{ duration: 3.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
  >
    <circle cx="60" cy="60" r="50" fill="#EFF6FF" />
    {/* Rainbow refracted rays */}
    <path d="M68 48L108 32" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
    <path d="M71 55L110 48" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    <path d="M73 62L110 64" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
    <path d="M75 69L108 80" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
    <path d="M76 76L102 94" stroke="#6366F1" strokeWidth="4" strokeLinecap="round" />
    {/* Incident beam */}
    <path d="M12 68L46 56" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
    {/* Crystal triangle */}
    <polygon
      points="60,20 90,88 30,88"
      fill="#FFFFFF"
      fillOpacity="0.88"
      stroke="#312E81"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon
      points="60,20 75,88 60,88"
      fill="#C7D2FE"
      fillOpacity="0.55"
    />
    <circle cx="32" cy="30" r="5" fill="#F59E0B" />
  </motion.svg>
);

export const ZodiacElementCrest: React.FC<{
  element: 'Feu' | 'Terre' | 'Air' | 'Eau';
  className?: string;
}> = ({ element, className = 'h-16 w-16' }) => {
  if (element === 'Feu') {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        <circle cx="40" cy="40" r="36" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.5" />
        <path
          d="M40 14C48 26 58 33 58 47C58 57 50 65 40 65C30 65 22 57 22 47C22 36 30 28 40 14Z"
          fill="#F97316"
          fillOpacity="0.85"
        />
        <path
          d="M40 30C45 38 49 43 49 50C49 56 45 60 40 60C35 60 31 56 31 50C31 43 35 38 40 30Z"
          fill="#FDE047"
        />
      </svg>
    );
  }
  if (element === 'Terre') {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        <circle cx="40" cy="40" r="36" fill="#D1FAE5" stroke="#34D399" strokeWidth="1.5" />
        <polygon points="40,18 62,56 18,56" fill="#059669" fillOpacity="0.85" />
        <polygon points="52,28 68,56 36,56" fill="#10B981" fillOpacity="0.85" />
        <circle cx="30" cy="26" r="5" fill="#F59E0B" />
      </svg>
    );
  }
  if (element === 'Eau') {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        <circle cx="40" cy="40" r="36" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
        <path
          d="M16 46C24 38 32 38 40 46C48 54 56 54 64 46"
          stroke="#0284C7"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M16 56C24 48 32 48 40 56C48 64 56 64 64 56"
          stroke="#0D9488"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="40" cy="26" r="7" fill="#38BDF8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
      <circle cx="40" cy="40" r="36" fill="#EEF2FF" stroke="#818CF8" strokeWidth="1.5" />
      <path
        d="M18 34H52C57 34 60 30 60 26C60 22 56 20 52 22"
        stroke="#4F46E5"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M16 45H58C63 45 66 49 66 53C66 57 62 60 57 58"
        stroke="#EC4899"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="28" cy="24" r="3.5" fill="#F59E0B" />
    </svg>
  );
};

export const MemberAvatar: React.FC<{
  name: string;
  sign: ZodiacSignName;
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, sign, size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const paletteBySign: Record<string, string> = {
    Bélier: 'bg-gradient-to-br from-amber-200 via-orange-200 to-rose-200 text-rose-950 border-orange-300',
    Lion: 'bg-gradient-to-br from-amber-200 via-yellow-200 to-orange-200 text-amber-950 border-amber-300',
    Sagittaire: 'bg-gradient-to-br from-rose-200 via-amber-200 to-orange-200 text-rose-950 border-rose-300',
    Taureau: 'bg-gradient-to-br from-emerald-200 via-teal-200 to-lime-200 text-emerald-950 border-emerald-300',
    Vierge: 'bg-gradient-to-br from-teal-200 via-emerald-200 to-cyan-200 text-teal-950 border-teal-300',
    Capricorne: 'bg-gradient-to-br from-emerald-200 via-stone-200 to-teal-200 text-slate-900 border-emerald-300',
    Gémeaux: 'bg-gradient-to-br from-indigo-200 via-fuchsia-200 to-amber-200 text-indigo-950 border-indigo-300',
    Balance: 'bg-gradient-to-br from-rose-200 via-pink-100 to-indigo-200 text-indigo-950 border-rose-300',
    Verseau: 'bg-gradient-to-br from-sky-200 via-indigo-200 to-violet-200 text-indigo-950 border-sky-300',
    Cancer: 'bg-gradient-to-br from-sky-200 via-cyan-200 to-indigo-200 text-sky-950 border-sky-300',
    Scorpion: 'bg-gradient-to-br from-violet-200 via-rose-200 to-indigo-200 text-indigo-950 border-violet-300',
    Poissons: 'bg-gradient-to-br from-teal-200 via-sky-200 to-violet-200 text-sky-950 border-teal-300',
  };

  const dims =
    size === 'sm'
      ? 'h-9 w-9 text-xs'
      : size === 'lg'
      ? 'h-16 w-16 text-lg'
      : 'h-12 w-12 text-sm';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-editorial font-bold shadow-xs ${
        paletteBySign[sign] || 'bg-amber-100 text-slate-900 border-amber-300'
      } ${dims}`}
    >
      {initials}
    </div>
  );
};
