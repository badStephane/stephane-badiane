import { useRef } from 'react';
import { Github, Linkedin, Twitter, Instagram, ArrowUp } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { useLanguage } from './LanguageContext';
import { useRevealTrigger } from '../motion/useRevealTrigger';
import { EASE_OUT_EXPO, SPRING_PRESS } from '../motion/tokens';

const translations = {
  en: {
    baseline: 'Mobile and full-stack developer and designer in Dakar. I build mobile and web products, from design to deployment.',
    navigation: 'NAVIGATION',
    connect: 'CONNECT',
    navLinks: [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'services', label: 'Services' },
      { id: 'projects', label: 'Work' },
      { id: 'contact', label: 'Contact' },
    ],
    scrollTop: 'Back to top',
  },
  fr: {
    baseline: 'Développeur mobile et full-stack, et designer, à Dakar. Je construis des produits mobiles et web, du design au déploiement.',
    navigation: 'NAVIGATION',
    connect: 'CONNECT',
    navLinks: [
      { id: 'home', label: 'Accueil' },
      { id: 'about', label: 'À propos' },
      { id: 'services', label: 'Services' },
      { id: 'projects', label: 'Projets' },
      { id: 'contact', label: 'Contact' },
    ],
    scrollTop: 'Remonter en haut',
  },
};

const SOCIAL_LINKS = [
  { icon: <Github size={20} />, href: 'https://github.com/badStephane', label: 'GitHub' },
  { icon: <Linkedin size={20} />, href: 'https://www.linkedin.com/in/st%C3%A9phane-badiane-652812287/', label: 'LinkedIn' },
  { icon: <Twitter size={20} />, href: 'https://twitter.com/badiane_steph', label: 'Twitter' },
  { icon: <Instagram size={20} />, href: 'https://www.instagram.com/gd_nightmare', label: 'Instagram' },
];

/** Survol d'un bouton rond : il se soulève ; appui : il s'enfonce. */
const LIFT = { y: -6 };
const PRESS = { scale: 0.88 };

const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const currentYear = new Date().getFullYear();
  const shouldReduce = useReducedMotion();
  const signatureRef = useRef<HTMLParagraphElement>(null);
  const isSignatureVisible = useRevealTrigger(signatureRef);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: shouldReduce ? 'auto' : 'smooth' });

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-16 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <a href="#home" className="-ml-2.5 inline-block">
              <img
                src="/brand/gdnightmare-logo-dark.svg"
                width={180}
                height={40}
                loading="lazy"
                alt="gdnightmare"
                className="h-10 w-auto"
              />
            </a>
            <p className="mt-6 max-w-xs font-body text-sm font-medium leading-relaxed text-white/50">
              {t.baseline}
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm uppercase tracking-widest text-white/40">{t.navigation}</h4>
            <ul className="mt-6 space-y-3">
              {t.navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="font-body text-white/70 transition-colors duration-240 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm uppercase tracking-widest text-white/40">{t.connect}</h4>
            <div className="mt-6 flex gap-3">
              {SOCIAL_LINKS.map((social) => (
                <m.a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={LIFT}
                  whileTap={PRESS}
                  transition={SPRING_PRESS}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-white/70 transition-colors duration-240 hover:border-accent hover:text-accent"
                >
                  {social.icon}
                </m.a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-6 pt-10 sm:flex-row">
          <p className="font-body text-sm text-white/40">&copy; {currentYear} Stéphane Badiane.</p>
          <m.button
            onClick={scrollToTop}
            aria-label={t.scrollTop}
            whileHover={LIFT}
            whileTap={PRESS}
            transition={SPRING_PRESS}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink"
          >
            <ArrowUp size={20} />
          </m.button>
        </div>

        {/* La signature monte depuis un masque quand le pied de page arrive à l'écran. */}
        <p
          ref={signatureRef}
          className="mt-10 select-none overflow-hidden pb-[0.08em] font-display text-[clamp(2.5rem,10vw,7rem)] uppercase leading-none text-white"
        >
          <m.span
            className="block"
            initial={{ y: '105%' }}
            animate={{ y: isSignatureVisible ? '0%' : '105%' }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO }}
          >
            Stéphane Badiane
          </m.span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
