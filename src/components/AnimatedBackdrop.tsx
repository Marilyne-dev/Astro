import React, { useMemo } from 'react';

interface AnimatedBackdropProps {
  variant?: 'landing' | 'workspace' | 'auth';
}

interface StarSpec {
  left: string;
  top: string;
  size: number;
  color: string;
  duration: string;
  delay: string;
}

/** Générateur pseudo-aléatoire déterministe (rendu stable, pas de scintillement au re-render). */
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const STAR_TINTS = ['#FFFFFF', '#FFFFFF', '#FDE9B8', '#C7D2FE', '#F9D976'];

/**
 * ASTROLIA — fond « nuit étoilée » animé, 100 % GPU (transform/opacity).
 * Ciel bleu nuit profond, champ d'étoiles scintillantes, nébuleuses indigo/or,
 * lune dorée flottante avec halo, roue du zodiaque dorée en rotation lente,
 * arc de constellation et étoile filante périodique.
 */
export const AnimatedBackdrop: React.FC<AnimatedBackdropProps> = ({
  variant = 'workspace',
}) => {
  const starOpacity =
    variant === 'landing' ? 'opacity-100' : variant === 'auth' ? 'opacity-90' : 'opacity-75';

  const stars = useMemo<StarSpec[]>(() => {
    const rand = seededRandom(20261202);
    return Array.from({ length: 130 }, () => ({
      left: `${(rand() * 100).toFixed(2)}%`,
      top: `${(rand() * 100).toFixed(2)}%`,
      size: 1 + rand() * 1.9,
      color: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)],
      duration: `${(2.2 + rand() * 3.6).toFixed(2)}s`,
      delay: `${(-rand() * 6).toFixed(2)}s`,
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Ciel bleu nuit profond */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#ffffff] via-[#fdfbf6] to-[#f7f3e9]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_-5%,rgba(245,200,107,0.13),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_85%_110%,rgba(99,102,241,0.07),transparent_70%)]" />

      {/* Champ d'étoiles scintillantes */}
      <div className={`absolute inset-0 ${starOpacity}`}>
        {stars.map((star, index) => (
          <span
            key={index}
            className="anim-star absolute rounded-full"
            style={
              {
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                backgroundColor: star.color,
                boxShadow: `0 0 ${star.size * 3}px ${star.color}`,
                '--tw-dur': star.duration,
                animationDelay: star.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Étoile filante périodique */}
      <div
        className="anim-shooting-star absolute top-[12%] right-[8%] h-[2px] w-28 rounded-full bg-gradient-to-l from-white via-amber-100/80 to-transparent opacity-0"
        style={{ animationDelay: '2.5s' }}
      />

      {/* Nébuleuses douces (GPU transform only) */}
      <div className="anim-wash-a absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(245,200,107,0.16)_0%,rgba(217,119,6,0.07)_45%,transparent_72%)] sm:h-[30rem] sm:w-[30rem]" />
      <div className="anim-wash-b absolute top-1/4 -right-28 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.20)_0%,rgba(139,92,246,0.10)_48%,transparent_72%)] sm:h-[32rem] sm:w-[32rem]" />
      <div className="anim-wash-a absolute -bottom-28 left-1/5 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(56,120,246,0.14)_0%,rgba(245,200,107,0.06)_48%,transparent_72%)] sm:h-[26rem] sm:w-[26rem]" />

      {/* Lune dorée flottante (haut-gauche) */}
      <div className="anim-moon absolute top-16 left-3 sm:top-20 sm:left-14">
        <svg viewBox="0 0 120 120" fill="none" className="h-24 w-24 opacity-90 sm:h-32 sm:w-32">
          <circle cx="60" cy="60" r="46" stroke="#F5C86B" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.55" />
          <path
            d="M68 28C50 30 38 45 40 63C42 80 57 92 74 90C60 96 42 90 34 76C26 61 31 42 46 33C53 29 60 27 68 28Z"
            fill="#F9D976"
            fillOpacity="0.9"
            stroke="#E8A93D"
            strokeWidth="1.4"
          />
          <circle cx="76" cy="48" r="4.5" fill="#FFFFFF" className="anim-gold-shimmer" />
          <circle cx="86" cy="68" r="3" fill="#FDE9B8" className="anim-gold-shimmer" />
        </svg>
      </div>

      {/* Roue du zodiaque dorée en rotation lente (haut-droite) */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="anim-wheel-spin absolute top-12 -right-8 h-52 w-52 opacity-55 sm:top-16 sm:right-6 sm:h-68 sm:w-68"
      >
        <circle cx="110" cy="110" r="96" stroke="#F5C86B" strokeWidth="1.6" strokeDasharray="6 5" />
        <circle cx="110" cy="110" r="74" stroke="#8FA3E8" strokeWidth="1.4" opacity="0.8" />
        <circle cx="110" cy="110" r="52" stroke="#F5C86B" strokeWidth="1.4" strokeDasharray="3 4" opacity="0.8" />
        <path
          d="M110 14L121 99L206 110L121 121L110 206L99 121L14 110L99 99L110 14Z"
          fill="#F9D976"
          fillOpacity="0.28"
          stroke="#E8A93D"
          strokeWidth="1.5"
        />
        <circle cx="110" cy="14" r="5.5" fill="#F5C86B" />
        <circle cx="206" cy="110" r="5.5" fill="#C7D2FE" />
        <circle cx="110" cy="206" r="5.5" fill="#F5C86B" />
        <circle cx="14" cy="110" r="5.5" fill="#C7D2FE" />
      </svg>

      {/* Arc de constellation doré (bas-droite) */}
      <svg
        viewBox="0 0 260 140"
        fill="none"
        className="anim-constellation-drift absolute right-2 bottom-20 h-32 w-56 opacity-70 sm:right-12 sm:bottom-10 sm:h-40 sm:w-68"
      >
        <path d="M18 112L74 68L136 44L196 66L242 104" stroke="#F5C86B" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.75" />
        <circle cx="18" cy="112" r="5" fill="#F9D976" />
        <circle cx="74" cy="68" r="6" fill="#FFFFFF" />
        <circle cx="136" cy="44" r="7" fill="#F5C86B" />
        <circle cx="196" cy="66" r="6" fill="#C7D2FE" />
        <circle cx="242" cy="104" r="5" fill="#F9D976" />
      </svg>

      {/* Étincelles d'étoiles (bas-gauche) */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="anim-prism-drift absolute bottom-16 left-3 h-24 w-24 opacity-60 sm:left-12 sm:h-28 sm:w-28"
      >
        <path d="M30 12L34 26L48 30L34 34L30 48L26 34L12 30L26 26L30 12Z" fill="#FDE9B8" />
        <path d="M84 52L87 62L97 65L87 68L84 78L81 68L71 65L81 62L84 52Z" fill="#C7D2FE" />
        <path d="M52 84L54.5 92L62 94.5L54.5 97L52 104L49.5 97L42 94.5L49.5 92L52 84Z" fill="#F9D976" />
      </svg>

      {/* Voile nuit léger : garantit la lisibilité du contenu au premier plan */}
      <div className="absolute inset-0 bg-[#04060F]/25" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#f7f3e9]/70 to-transparent" />
    </div>
  );
};
