import { useEffect, useRef } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useRevealTrigger } from '../../motion/useRevealTrigger';
import { EASE_OUT_EXPO } from '../../motion/tokens';

/** Durée du comptage, en s. */
const COUNT_S = 1.4;

type CountUpProps = {
  /** Valeur affichée, éventuellement suivie d'un suffixe : « 12 », « 5+ ». */
  value: string;
  className?: string;
};

/**
 * Compte de 0 jusqu'à la valeur quand le chiffre entre dans le viewport.
 * Le nombre est une valeur Motion rendue directement (aucun rendu React par
 * image). Les lecteurs d'écran lisent la valeur finale, jamais le défilement.
 * Sans nombre au début de `value`, ou si le système demande moins de
 * mouvement, la valeur s'affiche telle quelle.
 */
const CountUp = ({ value, className = '' }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isVisible = useRevealTrigger(ref);
  const shouldReduce = useReducedMotion();

  const match = /^(\d+)(.*)$/.exec(value);
  const hasNumber = match !== null;
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : '';

  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (!hasNumber || !isVisible) return;
    if (shouldReduce) {
      count.set(target);
      return;
    }
    const controls = animate(count, target, { duration: COUNT_S, ease: EASE_OUT_EXPO });
    return () => controls.stop();
  }, [isVisible, shouldReduce, target, count, hasNumber]);

  if (!hasNumber) return <span className={className}>{value}</span>;

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <m.span aria-hidden="true">{shown}</m.span>
    </span>
  );
};

export default CountUp;
