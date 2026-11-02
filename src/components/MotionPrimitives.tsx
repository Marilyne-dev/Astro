import React from 'react';
import { motion, Variants } from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.04,
    },
  },
};

export const fadeUpItemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EDITORIAL_EASE,
    },
  },
};

export const scaleInVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.6,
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
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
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
    transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
    style={{ transformOrigin: 'left center' }}
    className={`h-full w-full rounded-full ${className}`}
  />
);
