import { RefObject, useEffect, useState } from 'react';
import { inView } from 'motion/react';

/** Part de l'élément qui doit être visible pour déclencher l'apparition. */
const REVEAL_AMOUNT = 0.15;
/** Déclenche un peu avant le bas de l'écran, pour ne pas voir l'élément « arriver » trop tard. */
const REVEAL_MARGIN = '0px 0px -10% 0px';
/**
 * Filet de sécurité : certains navigateurs intégrés (in-app browsers, vieux
 * Android/iOS) ne signalent jamais l'entrée dans le viewport. Sans ce filet,
 * le contenu resterait invisible pour toujours (bug constaté en audit mobile).
 */
const REVEAL_FALLBACK_MS = 1200;

/**
 * Vrai une fois l'élément entré dans le viewport (une seule fois), ou au plus
 * tard après REVEAL_FALLBACK_MS. Vrai tout de suite sans IntersectionObserver.
 */
export function useRevealTrigger(ref: RefObject<Element>): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const stop = inView(
      el,
      () => {
        setIsVisible(true);
        stop();
      },
      { amount: REVEAL_AMOUNT, margin: REVEAL_MARGIN }
    );
    const fallback = window.setTimeout(() => setIsVisible(true), REVEAL_FALLBACK_MS);

    return () => {
      stop();
      window.clearTimeout(fallback);
    };
  }, [ref]);

  return isVisible;
}
