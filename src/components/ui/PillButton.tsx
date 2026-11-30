import { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { m, type HTMLMotionProps } from 'motion/react';
import { SPRING_PRESS } from '../../motion/tokens';

type Tone = 'primary' | 'outline';

const TONE_CLASS: Record<Tone, string> = {
  primary: 'bg-primary text-ink hover:bg-primary/90',
  outline: 'border-2 border-accent bg-secondary text-accent hover:bg-ink',
};

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-body text-sm font-medium transition-colors duration-240 ease-out-expo disabled:cursor-not-allowed disabled:opacity-60';

/** Survol : léger grossissement ; appui : enfoncement. Ressort court, sans rebond appuyé. */
const HOVER = { scale: 1.04 };
const TAP = { scale: 0.96 };

type PillButtonBaseProps = {
  children: ReactNode;
  tone?: Tone;
  className?: string;
};

type PillButtonAsAnchor = PillButtonBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

type PillButtonAsButton = PillButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type PillButtonProps = PillButtonAsAnchor | PillButtonAsButton;

/** Bouton pilule (fond plein, coins totalement arrondis) — rend un <a> si `href` est fourni, sinon un <button>. */
const PillButton = ({ children, tone = 'primary', className = '', ...rest }: PillButtonProps) => {
  const classes = `${BASE_CLASS} ${TONE_CLASS[tone]} ${className}`;

  if ('href' in rest && rest.href) {
    const anchorRest = rest as HTMLMotionProps<'a'>;
    return (
      <m.a whileHover={HOVER} whileTap={TAP} transition={SPRING_PRESS} className={classes} {...anchorRest}>
        {children}
      </m.a>
    );
  }

  const buttonRest = rest as HTMLMotionProps<'button'>;
  const isDisabled = Boolean(buttonRest.disabled);
  return (
    <m.button
      whileHover={isDisabled ? undefined : HOVER}
      whileTap={isDisabled ? undefined : TAP}
      transition={SPRING_PRESS}
      className={classes}
      {...buttonRest}
    >
      {children}
    </m.button>
  );
};

export default PillButton;
