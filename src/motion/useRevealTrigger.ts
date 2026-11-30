import { RefObject, useEffect, useState } from 'react';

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
 * Vrai une fois l'élément entré dans le viewport (une seule fois). Vrai tout
 * de suite sans IntersectionObserver.
 *
 * Le filet de sécurité ne vise QUE l'observateur en panne. Un observateur qui
 * fonctionne envoie un premier signal dès qu'il commence à surveiller, même
 * pour un élément hors de l'écran : ce signal annule le filet, et l'élément
 * attend vraiment d'être vu. Sans aucun signal au bout de REVEAL_FALLBACK_MS,
 * l'observateur est en panne et l'élément s'affiche.
 * (La première version affichait tout au bout de 1,2 s, vu ou non : le temps
 * de faire défiler, tout était déjà apparu hors de l'écran, et on ne voyait
 * aucune animation.)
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

    const fallback = window.setTimeout(() => setIsVisible(true), REVEAL_FALLBACK_MS);
    const observer = new IntersectionObserver(
      (entries) => {
        // Premier signal reçu : l'observateur fonctionne, le filet est inutile.
        window.clearTimeout(fallback);
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: REVEAL_AMOUNT, rootMargin: REVEAL_MARGIN }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [ref]);

  return isVisible;
}
