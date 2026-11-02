import React from 'react';
import { IMAGES } from '../data/catalog';

interface AnimatedBackdropProps {
  variant?: 'landing' | 'workspace' | 'auth';
}

/**
 * Off-main-thread GPU-composited animated illustrated & image background.
 * Uses panoramic gouache celestial-botanical fresco on desktop/tablet and vertical
 * wildflower/prism tapestry on mobile portrait viewports, layered with continuously
 * moving multicolor SVG illustrations (rotating celestial wheel, swaying botanical
 * wildflower branch, drifting rainbow prism, crescent moon medallion, and constellation arc).
 */
export const AnimatedBackdrop: React.FC<AnimatedBackdropProps> = ({
  variant = 'workspace',
}) => {
  const imgOpacity =
    variant === 'landing'
      ? 'opacity-[0.46]'
      : variant === 'auth'
      ? 'opacity-[0.52]'
      : 'opacity-[0.40]';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Base Warm Chromatic Wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50/90 via-[#FFFDF9] to-rose-50/85" />

      {/* Desktop & Tablet Moving Panoramic Gouache Fresco Background Image */}
      <div className={`hidden md:block absolute -inset-10 anim-bg-desktop ${imgOpacity}`}>
        <img
          src={IMAGES.bgFresco}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Mobile Portrait Moving Vertical Watercolor & Crystal Tapestry Image */}
      <div className={`md:hidden absolute -inset-8 anim-bg-mobile ${imgOpacity}`}>
        <img
          src={IMAGES.bgMobileTapestry}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Soft Radial Gouache Clouds (GPU transform only) */}
      <div
        className="anim-wash-a absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.34)_0%,rgba(251,113,133,0.20)_45%,transparent_72%)] sm:h-[30rem] sm:w-[30rem]"
      />
      <div
        className="anim-wash-b absolute top-1/4 -right-28 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.26)_0%,rgba(99,102,241,0.24)_48%,transparent_72%)] sm:h-[32rem] sm:w-[32rem]"
      />
      <div
        className="anim-wash-a absolute -bottom-28 left-1/5 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.26)_0%,rgba(14,165,233,0.22)_48%,transparent_72%)] sm:h-[26rem] sm:w-[26rem]"
      />

      {/* Animated Illustration 1: Rotating Polychrome Celestial Wheel (Top-Right) */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="anim-wheel-spin absolute top-12 -right-8 h-52 w-52 opacity-75 sm:top-16 sm:right-6 sm:h-68 sm:w-68"
      >
        <circle
          cx="110"
          cy="110"
          r="96"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeDasharray="6 5"
        />
        <circle cx="110" cy="110" r="74" stroke="#E11D48" strokeWidth="1.6" opacity="0.85" />
        <circle
          cx="110"
          cy="110"
          r="52"
          stroke="#4F46E5"
          strokeWidth="1.6"
          strokeDasharray="3 4"
          opacity="0.85"
        />
        <path
          d="M110 14L121 99L206 110L121 121L110 206L99 121L14 110L99 99L110 14Z"
          fill="#FDE68A"
          fillOpacity="0.52"
          stroke="#D97706"
          strokeWidth="1.6"
        />
        <circle cx="110" cy="14" r="6" fill="#F59E0B" />
        <circle cx="206" cy="110" r="6" fill="#E11D48" />
        <circle cx="110" cy="206" r="6" fill="#10B981" />
        <circle cx="14" cy="110" r="6" fill="#4F46E5" />
      </svg>

      {/* Animated Illustration 2: Swaying Watercolor Botanical & Blossom (Bottom-Left) */}
      <svg
        viewBox="0 0 200 220"
        fill="none"
        className="anim-botanical-sway absolute bottom-14 -left-4 h-52 w-48 opacity-80 sm:bottom-8 sm:left-6 sm:h-64 sm:w-56"
      >
        <path
          d="M96 205C96 148 104 98 118 36"
          stroke="#0F766E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M101 160C66 156 44 132 46 102C76 106 98 130 101 160Z"
          fill="#34D399"
          fillOpacity="0.58"
          stroke="#059669"
          strokeWidth="1.6"
        />
        <path
          d="M106 124C140 118 164 94 162 64C132 68 110 92 106 124Z"
          fill="#2DD4BF"
          fillOpacity="0.58"
          stroke="#0D9488"
          strokeWidth="1.6"
        />
        <path
          d="M112 88C82 82 64 60 68 36C92 40 110 62 112 88Z"
          fill="#FBBF24"
          fillOpacity="0.6"
          stroke="#D97706"
          strokeWidth="1.5"
        />
        <circle
          cx="120"
          cy="30"
          r="15"
          fill="#FB7185"
          fillOpacity="0.8"
          stroke="#E11D48"
          strokeWidth="1.6"
        />
        <circle cx="120" cy="30" r="5.5" fill="#FEF08A" />
        <circle cx="56" cy="74" r="5.5" fill="#F59E0B" opacity="0.9" />
        <circle cx="156" cy="138" r="5.5" fill="#6366F1" opacity="0.85" />
      </svg>

      {/* Animated Illustration 3: Drifting Rainbow Prism (Mid-Left) */}
      <svg
        viewBox="0 0 180 160"
        fill="none"
        className="anim-prism-drift absolute top-[34%] left-1 h-40 w-44 opacity-75 sm:left-10 sm:h-48 sm:w-52"
      >
        <path
          d="M96 58L166 34"
          stroke="#F43F5E"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M100 68L170 56"
          stroke="#F59E0B"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M103 78L170 78"
          stroke="#10B981"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M105 88L166 100"
          stroke="#0EA5E9"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M106 98L158 120"
          stroke="#6366F1"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        <polygon
          points="78,26 116,112 40,112"
          fill="#FFFFFF"
          fillOpacity="0.82"
          stroke="#4338CA"
          strokeWidth="2.2"
        />
      </svg>

      {/* Animated Illustration 4: Golden Crescent & Coral Sunburst Medallion (Upper-Left) */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="anim-constellation-drift absolute top-20 left-3 h-24 w-24 opacity-70 sm:top-24 sm:left-16 sm:h-32 sm:w-32"
      >
        <circle cx="60" cy="60" r="46" stroke="#FB7185" strokeWidth="1.5" strokeDasharray="4 4" />
        <path
          d="M68 28C50 30 38 45 40 63C42 80 57 92 74 90C60 96 42 90 34 76C26 61 31 42 46 33C53 29 60 27 68 28Z"
          fill="#FBBF24"
          fillOpacity="0.72"
          stroke="#D97706"
          strokeWidth="1.5"
        />
        <circle cx="76" cy="48" r="6" fill="#F43F5E" fillOpacity="0.8" />
        <circle cx="84" cy="66" r="4" fill="#10B981" fillOpacity="0.85" />
      </svg>

      {/* Animated Illustration 5: Floating Constellation Arc (Bottom-Right) */}
      <svg
        viewBox="0 0 260 140"
        fill="none"
        className="anim-constellation-drift absolute right-2 bottom-20 h-32 w-56 opacity-75 sm:right-12 sm:bottom-10 sm:h-40 sm:w-68"
      >
        <path
          d="M18 112L74 68L136 44L196 66L242 104"
          stroke="#6366F1"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <circle cx="18" cy="112" r="5.5" fill="#F59E0B" />
        <circle cx="74" cy="68" r="6.5" fill="#E11D48" />
        <circle cx="136" cy="44" r="7.5" fill="#4F46E5" />
        <circle cx="196" cy="66" r="6.5" fill="#10B981" />
        <circle cx="242" cy="104" r="5.5" fill="#0EA5E9" />
      </svg>

      {/* Light Warm Paper Veil so Foreground Text Always Exceeds WCAG AA 4.5:1 */}
      <div className="absolute inset-0 bg-[#FFFDF9]/30" />
    </div>
  );
};
