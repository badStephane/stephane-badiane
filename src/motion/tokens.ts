import type { Transition, Variants } from 'motion/react';

/**
 * Vocabulaire de mouvement du site : toutes les animations Motion piochent ici,
 * pour garder les mêmes courbes et les mêmes durées partout.
 * Uniquement `transform` et `opacity` : 60 fps même sur un Android d'entrée de gamme.
 */

/** Entrée : départ vif, arrivée douce. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
/** Sortie : s'efface vite, sans traîner. */
export const EASE_IN_QUART = [0.7, 0, 0.84, 0] as const;

/** Durées en secondes. */
export const DURATION = {
  /** Survol, appui. */
  micro: 0.16,
  /** Ouverture d'un menu, changement d'onglet. */
  ui: 0.26,
  /** Apparition d'un bloc au défilement. */
  reveal: 0.9,
} as const;

/** Ressort des micro-interactions : réponse immédiate, avec un léger rebond. */
export const SPRING_PRESS: Transition = { type: 'spring', stiffness: 380, damping: 22, mass: 0.6 };

export const TRANSITION_REVEAL: Transition = { duration: DURATION.reveal, ease: EASE_OUT_EXPO };
export const TRANSITION_EXIT: Transition = { duration: DURATION.micro, ease: EASE_IN_QUART };

/** Décalage entre deux éléments d'un même groupe (grille, liste). */
export const STAGGER_S = 0.12;

/** Distance parcourue par un bloc qui apparaît, en pixels. */
const REVEAL_OFFSET_PX = 64;

export type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const HIDDEN: Record<RevealVariant, Record<string, number>> = {
  // Monte ET grandit un peu : le mouvement se lit mieux qu'un simple glissement.
  up: { opacity: 0, y: REVEAL_OFFSET_PX, scale: 0.97 },
  left: { opacity: 0, x: -REVEAL_OFFSET_PX },
  right: { opacity: 0, x: REVEAL_OFFSET_PX },
  scale: { opacity: 0, scale: 0.88 },
};

/** Variantes « caché → visible » selon la direction d'entrée. */
export const revealVariants = (variant: RevealVariant, delayS = 0): Variants => ({
  hidden: HIDDEN[variant],
  visible: { opacity: 1, x: 0, y: 0, scale: 1, transition: { ...TRANSITION_REVEAL, delay: delayS } },
});

/** Conteneur qui fait apparaître ses enfants l'un après l'autre. */
export const staggerVariants = (delayS = 0, staggerS = STAGGER_S): Variants => ({
  hidden: {},
  visible: { transition: { delayChildren: delayS, staggerChildren: staggerS } },
});
