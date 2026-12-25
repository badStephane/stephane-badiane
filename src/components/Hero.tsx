import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { m, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { useLanguage } from './LanguageContext';
import PillButton from './ui/PillButton';
import { DURATION, EASE_OUT_EXPO, TRANSITION_REVEAL } from '../motion/tokens';

const translations = {
  en: {
    kicker: 'STÉPHANE BADIANE · DAKAR',
    titleLine1: 'MOBILE & WEB',
    titleLine2: 'DEVELOPER',
    titleLine3: '& DESIGNER',
    description:
      "I design and build mobile and web applications, from the first mockup to launch. Here you'll find my projects, the tools I use and how to reach me.",
    viewWork: 'View my work',
    contact: 'Contact me',
    alt: 'Stéphane Badiane, développeur mobile et web, designer',
  },
  fr: {
    kicker: 'STÉPHANE BADIANE · DAKAR',
    titleLine1: 'DÉVELOPPEUR',
    titleLine2: 'MOBILE & WEB',
    titleLine3: 'ET DESIGNER',
    description:
      "Je conçois et je développe des applications mobiles et web, de la première maquette à la mise en ligne. Ici, vous trouverez mes projets, les outils que j'utilise et comment me joindre.",
    viewWork: 'Voir mes projets',
    contact: 'Me contacter',
    alt: 'Stéphane Badiane, développeur mobile et web, designer',
  },
};

/** Recul du portrait quand on quitte l'accueil, en px (parallaxe douce). */
const PORTRAIT_PARALLAX_PX = 140;

/** Entrée au chargement : étiquette, titre ligne par ligne, puis texte et boutons. */
const heroVariants: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.15, staggerChildren: 0.18 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0, transition: TRANSITION_REVEAL },
};
/** Chaque ligne du titre monte depuis un masque (overflow-hidden), comme un rideau. */
const titleLine: Variants = {
  // Part de sous le masque avec une légère inclinaison, qui se redresse en montant.
  hidden: { y: '110%', rotate: 4 },
  visible: { y: '0%', rotate: 0, transition: { duration: 1.2, ease: EASE_OUT_EXPO } },
};

const Hero = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Parallaxe : le portrait descend un peu plus lentement que la page.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, shouldReduce ? 0 : PORTRAIT_PARALLAX_PX]);

  const titleLines = [
    { text: t.titleLine1, className: '' },
    { text: t.titleLine2, className: '' },
    { text: t.titleLine3, className: 'text-white/40' },
  ];

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-screen flex-col overflow-hidden bg-secondary pt-20 lg:flex-row lg:items-end"
    >
      {/* Pas de fondu sur le portrait : c'est l'élément principal de la page, il doit
          s'afficher tout de suite. Il se pose seulement par un léger dézoom. */}
      <m.img
        src="/images/profile-cutout.png"
        alt={t.alt}
        initial={{ scale: 1.12, x: 40 }}
        animate={{ scale: 1, x: 0 }}
        transition={{ duration: 1.6, ease: EASE_OUT_EXPO }}
        style={{ y: portraitY, transformOrigin: 'bottom center' }}
        className="pointer-events-none mx-auto min-h-[18rem] w-full max-w-md flex-1 basis-0 select-none object-cover object-top lg:absolute lg:bottom-0 lg:right-0 xl:right-[6%] lg:z-0 lg:mx-0 lg:h-[84%] lg:min-h-0 lg:w-auto lg:max-w-none lg:flex-none lg:basis-auto lg:object-contain lg:object-bottom"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 px-4 pb-12 pt-6 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:px-8 lg:pb-20 lg:pt-16">
        {/* `key` : changer de langue rejoue l'entrée, le titre ne saute pas d'un mot à l'autre. */}
        <m.div key={language} variants={heroVariants} initial="hidden" animate="visible">
          <m.p
            variants={fadeUp}
            className="mb-6 font-body text-sm font-medium uppercase tracking-[0.3em] text-white/70"
          >
            {t.kicker}
          </m.p>
          <h1 className="text-h1 text-white lg:whitespace-nowrap">
            {titleLines.map((line) => (
              <span key={line.text} className="block overflow-hidden pb-[0.06em]">
                <m.span variants={titleLine} className={`block ${line.className}`}>
                  {line.text}
                </m.span>
              </span>
            ))}
          </h1>

          <m.div variants={fadeUp} className="mt-8 max-w-md">
            <p className="font-body text-lg font-medium leading-relaxed text-white/85">{t.description}</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <PillButton href="#projects">
                {t.viewWork}
                <m.span
                  className="inline-flex"
                  animate={shouldReduce ? undefined : { x: [0, 7, 0] }}
                  transition={{ duration: DURATION.reveal * 2, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.2 }}
                >
                  <ArrowRight size={18} />
                </m.span>
              </PillButton>
              <PillButton href="#contact" tone="outline">
                {t.contact}
              </PillButton>
            </div>
          </m.div>
        </m.div>
      </div>
    </section>
  );
};

export default Hero;
