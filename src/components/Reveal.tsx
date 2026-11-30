import { ReactNode, useRef } from 'react';
import { m } from 'motion/react';
import { useRevealTrigger } from '../motion/useRevealTrigger';
import { revealVariants, staggerVariants, type RevealVariant } from '../motion/tokens';

type RevealProps = {
  children: ReactNode;
  /** Délai d'apparition en ms (utile pour décaler les éléments d'une grille). */
  delay?: number;
  /** Direction/forme de l'entrée : varier casse la monotonie du fade-up unique. */
  variant?: RevealVariant;
  className?: string;
};

/**
 * Révèle son contenu quand il entre dans le viewport (Motion). N'anime que
 * `transform` et `opacity`. Mouvement réduit : Motion ne garde que le fondu.
 */
const Reveal = ({ children, delay = 0, variant = 'up', className = '' }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useRevealTrigger(ref);

  return (
    <m.div
      ref={ref}
      variants={revealVariants(variant, delay / 1000)}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </m.div>
  );
};

type StaggerProps = {
  children: ReactNode;
  /** Délai avant le premier enfant, en ms. */
  delay?: number;
  className?: string;
  /** Balise rendue (ul pour une liste sémantique). */
  as?: 'div' | 'ul';
};

/**
 * Fait apparaître ses `StaggerItem` l'un après l'autre quand le groupe entre
 * dans le viewport : un seul déclencheur pour toute une grille.
 */
export const Stagger = ({ children, delay = 0, className = '', as = 'div' }: StaggerProps) => {
  const ref = useRef<HTMLDivElement & HTMLUListElement>(null);
  const isVisible = useRevealTrigger(ref);
  const Tag = as === 'ul' ? m.ul : m.div;

  return (
    <Tag
      ref={ref}
      variants={staggerVariants(delay / 1000)}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </Tag>
  );
};

type StaggerItemProps = {
  children: ReactNode;
  variant?: RevealVariant;
  className?: string;
  as?: 'div' | 'li';
};

/** Enfant d'un `Stagger` : hérite du déclenchement de son parent. */
export const StaggerItem = ({ children, variant = 'up', className = '', as = 'div' }: StaggerItemProps) => {
  const Tag = as === 'li' ? m.li : m.div;
  return (
    <Tag variants={revealVariants(variant)} className={className}>
      {children}
    </Tag>
  );
};

export default Reveal;
