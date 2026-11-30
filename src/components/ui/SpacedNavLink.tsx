import { MouseEvent } from 'react';
import { m, type Variants } from 'motion/react';

type SpacedNavLinkProps = {
  label: string;
  index: number;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  href: string;
};

/** Nombre de chiffres utilisé pour l'index de nav (ex: 01, 02…) */
const NAV_INDEX_DIGITS = 2;
/** Décalage entre deux lettres de la vague, en s */
const LETTER_STAGGER_S = 0.025;
/** Hauteur de la vague, en px */
const WAVE_PX = 3;

/** Chaque lettre se soulève puis retombe, l'une après l'autre (transform seul). */
const letterVariants: Variants = {
  rest: { y: 0 },
  hover: (i: number) => ({
    y: [0, -WAVE_PX, 0],
    transition: { duration: 0.32, ease: 'easeOut', delay: i * LETTER_STAGGER_S },
  }),
};

/**
 * Lien de nav « H o m e » (lettres espacées) avec numéro en exposant. Au
 * survol comme au focus clavier, une vague parcourt les lettres. L'ancienne
 * version élargissait l'espacement, ce qui recalculait la mise en page.
 */
const SpacedNavLink = ({ label, index, onClick, href }: SpacedNavLinkProps) => {
  const displayIndex = String(index).padStart(NAV_INDEX_DIGITS, '0');

  return (
    <m.a
      href={href}
      onClick={onClick}
      initial={false}
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      className="relative inline-flex items-baseline gap-1 font-body text-sm font-medium text-white/70 transition-colors duration-240 hover:text-white"
    >
      <span className="align-super text-[0.6rem] text-accent">{displayIndex}</span>
      {/* Le mot entier pour les lecteurs d'écran ; les lettres animées leur sont masquées. */}
      <span className="sr-only">{label}</span>
      <span className="flex" aria-hidden="true">
        {label.split('').map((char, i) => (
          <m.span key={i} custom={i} variants={letterVariants} className="inline-block tracking-[0.15em]">
            {char === ' ' ? '\u00A0' : char}
          </m.span>
        ))}
      </span>
    </m.a>
  );
};

export default SpacedNavLink;
