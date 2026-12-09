import React from 'react';
import { motion, Variants } from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      // Fondu raccourci (rapport v5, M4) : l’ancien enchaînement
      // (conteneur 0,1 s × N enfants à 0,55 s + deux transitions de
      // route à 0,28 s) rendait le texte presque invisible ~1 à 2 s à
      // chaque navigation. Les durées sont divisées par deux et le
      // décalage vertical réduit : le contenu est lisible quasi
      // immédiatement, l’animation reste perceptible mais discrète.
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const fadeUpItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: EDITORIAL_EASE,
    },
  },
};

export const scaleInVariants: Variants = {
  hidden: { opacity: 0, scale: 0.98, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: EDITORIAL_EASE,
    },
  },
};

export const RevealOnScroll: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.3, delay, ease: EDITORIAL_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerSection: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={staggerContainerVariants}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.12 }}
    className={className}
  >
    {children}
  </motion.div>
);

export const HoverCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={fadeUpItemVariants}
    whileHover={{ y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
    className={className}
  >
    {children}
  </motion.div>
);

export const AnimatedBarFill: React.FC<{
  percent: number;
  className?: string;
}> = ({ percent, className = 'bg-indigo-800' }) => (
  <motion.div
    initial={{ scaleX: 0 }}
    animate={{ scaleX: Math.max(0, Math.min(1, percent / 100)) }}
    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
    style={{ transformOrigin: 'left center' }}
    className={`h-full w-full rounded-full ${className}`}
  />
);
