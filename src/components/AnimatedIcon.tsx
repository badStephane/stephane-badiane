import { ReactElement, useEffect, useRef } from 'react';
import {
  animate,
  inView,
  stagger,
  useReducedMotion,
  type AnimationPlaybackControls,
  type AnimationSequence,
  type DOMKeyframesDefinition,
} from 'motion/react';
import { EASE_IN_QUART, EASE_OUT_EXPO } from '../motion/tokens';

type IconMotion = 'draw' | 'spin' | 'nudge-x' | 'nudge-y' | 'flash';

type AnimatedIconProps = {
  /** Icône lucide-react (SVG stroke) à animer */
  children: ReactElement;
  /** Délai avant le premier passage, en ms (utile pour décaler une grille) */
  delay?: number;
  /** Classes appliquées au conteneur */
  className?: string;
  /**
   * Type de mouvement, choisi selon ce que représente l'icône :
   *  - 'draw' (défaut) : le contour se trace, les pastilles pleines se posent
   *    ensuite — pour les icônes « objet/outil ».
   *  - 'spin' : rotation continue — pour un globe.
   *  - 'nudge-x' / 'nudge-y' : léger va-et-vient — pour une flèche.
   *  - 'flash' : pulsation — pour un éclair, une étoile, un cœur.
   */
  motion?: IconMotion;
  /** Anime en boucle tant que visible (défaut true). */
  loop?: boolean;
};

/** Durée du tracé du contour, en s */
const DRAW_S = 0.7;
/** Décalage entre deux pastilles qui se posent, en s */
const DOT_STAGGER_S = 0.09;
/** Temps d'affichage plein avant d'effacer, en s */
const HOLD_S = 1.4;
/** Durée de l'effacement, en s */
const UNDRAW_S = 0.45;
/** Pause à l'état effacé avant de redessiner, en s */
const GAP_S = 0.25;
/** Part de l'icône visible pour lancer ou reprendre l'animation */
const PLAY_AMOUNT = 0.4;

/** Pastille élastique : dépasse légèrement puis se pose. */
const EASE_BACK_OUT = [0.34, 1.56, 0.64, 1] as const;

const LOOPS: Record<Exclude<IconMotion, 'draw'>, { keyframes: DOMKeyframesDefinition; duration: number; linear?: boolean }> = {
  spin: { keyframes: { rotate: [0, 360] }, duration: 5, linear: true },
  'nudge-x': { keyframes: { x: [0, 4, 0] }, duration: 1.6 },
  'nudge-y': { keyframes: { y: [0, -4, 0] }, duration: 1.6 },
  flash: { keyframes: { scale: [1, 1.18, 1], filter: ['brightness(1)', 'brightness(1.5)', 'brightness(1)'] }, duration: 1.8 },
};

const SHAPES = 'path, circle, line, polyline, polygon, rect, ellipse';

/** Contours (tracés) et pastilles pleines (posées) d'une icône lucide. */
function splitShapes(el: HTMLElement) {
  const outlines: SVGGeometryElement[] = [];
  const dots: SVGGeometryElement[] = [];
  el.querySelectorAll<SVGGeometryElement>(SHAPES).forEach((shape) => {
    (shape.getAttribute('fill') === 'currentColor' ? dots : outlines).push(shape);
  });
  return { outlines, dots };
}

/** Séquence « tracer → tenir → effacer » de Motion. */
function drawSequence(outlines: Element[], dots: Element[], loop: boolean): AnimationSequence {
  const sequence: AnimationSequence = [];
  if (outlines.length) {
    sequence.push([outlines, { strokeDashoffset: [1, 0] }, { duration: DRAW_S, ease: EASE_OUT_EXPO }]);
  }
  if (dots.length) {
    sequence.push([dots, { scale: [0, 1], opacity: [0, 1] }, { duration: 0.4, ease: EASE_BACK_OUT, delay: stagger(DOT_STAGGER_S) }]);
  }
  if (!loop) return sequence;
  if (outlines.length) {
    sequence.push([outlines, { strokeDashoffset: 1 }, { duration: UNDRAW_S, ease: EASE_IN_QUART, at: `+${HOLD_S}` }]);
  }
  if (dots.length) {
    sequence.push([dots, { scale: 0, opacity: 0 }, { duration: UNDRAW_S, ease: EASE_IN_QUART, at: outlines.length ? '<' : `+${HOLD_S}` }]);
  }
  return sequence;
}

/**
 * Anime une icône lucide-react avec Motion quand elle entre dans le viewport,
 * selon ce qu'elle représente (voir `motion`). En pause hors du viewport
 * (batterie), reprise au retour. Rien ne bouge si le système demande moins de
 * mouvement : l'icône reste simplement affichée.
 */
const AnimatedIcon = ({ children, delay = 0, className = '', motion = 'draw', loop = true }: AnimatedIconProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldReduce || typeof IntersectionObserver === 'undefined') return;

    let controls: AnimationPlaybackControls | null = null;
    let restore = () => {};

    // L'icône reste affichée normalement jusqu'à sa PREMIÈRE entrée à l'écran :
    // c'est seulement là qu'on masque son contour pour le tracer. Si le viewport
    // n'est jamais signalé (webview atypique), elle reste donc simplement visible,
    // sans filet de sécurité à minuter. (L'ancien filet, à 2 s après le chargement,
    // figeait toutes les icônes situées plus bas que l'écran d'accueil.)
    const start = (): AnimationPlaybackControls | null => {
      if (motion !== 'draw') {
        const { keyframes, duration, linear } = LOOPS[motion];
        return animate(el, keyframes, {
          duration,
          ease: linear ? 'linear' : 'easeInOut',
          delay: delay / 1000,
          repeat: loop ? Infinity : 0,
        });
      }

      const { outlines, dots } = splitShapes(el);
      if (outlines.length + dots.length === 0) return null;

      // pathLength = 1 : chaque contour mesure « 1 », quel que soit son tracé réel,
      // donc un seul jeu de valeurs (1 → 0) trace toutes les formes.
      outlines.forEach((shape) => {
        shape.setAttribute('pathLength', '1');
        shape.style.strokeDasharray = '1';
        shape.style.strokeDashoffset = '1';
      });
      dots.forEach((shape) => {
        shape.style.transformBox = 'fill-box';
        shape.style.transformOrigin = 'center';
        shape.style.transform = 'scale(0)';
        shape.style.opacity = '0';
      });
      restore = () => {
        outlines.forEach((shape) => {
          shape.removeAttribute('pathLength');
          shape.style.strokeDasharray = '';
          shape.style.strokeDashoffset = '';
        });
        dots.forEach((shape) => {
          shape.style.transform = '';
          shape.style.opacity = '';
        });
      };
      return animate(drawSequence(outlines, dots, loop), {
        delay: delay / 1000,
        repeat: loop ? Infinity : 0,
        repeatDelay: GAP_S,
      });
    };

    const stopWatching = inView(
      el,
      () => {
        if (controls) controls.play();
        else controls = start();
        // Hors champ : pause (perf, batterie). Sans boucle, l'état final reste.
        return () => {
          if (loop) controls?.pause();
        };
      },
      { amount: PLAY_AMOUNT }
    );

    return () => {
      stopWatching();
      controls?.stop();
      restore();
    };
  }, [delay, motion, loop, shouldReduce]);

  return (
    <span ref={ref} className={`inline-flex ${className}`}>
      {children}
    </span>
  );
};

export default AnimatedIcon;
