import { ReactNode } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';

/**
 * Socle Motion du site, posé une seule fois autour de l'application.
 *  - `domAnimation` : animations + gestes (survol, appui, entrée dans le
 *    viewport), sans le moteur de mise en page (layout), inutile ici et plus
 *    lourd. Chargé de façon synchrone : en asynchrone, un `m.div` resterait
 *    figé sur son état initial (invisible) si le module tardait ou échouait.
 *  - `strict` : interdit `motion.div` (charge tout) au profit de `m.div`.
 *  - `reducedMotion="user"` : si le système demande moins de mouvement, Motion
 *    coupe les déplacements et ne garde que les fondus.
 */
const MotionProvider = ({ children }: { children: ReactNode }) => (
  <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  </MotionConfig>
);

export default MotionProvider;
