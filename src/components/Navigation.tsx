import { useState, useEffect, MouseEvent } from 'react';
import { Menu, X } from 'lucide-react';
import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from 'motion/react';
import { useLanguage } from './LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import SpacedNavLink from './ui/SpacedNavLink';
import PillButton from './ui/PillButton';
import { DURATION, EASE_IN_QUART, EASE_OUT_EXPO, STAGGER_S } from '../motion/tokens';

const translations = {
  en: {
    navLinks: [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'services', label: 'Services' },
      { id: 'projects', label: 'Work' },
      { id: 'skills', label: 'Skills' },
    ],
    talk: 'Contact me',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  fr: {
    navLinks: [
      { id: 'home', label: 'Accueil' },
      { id: 'about', label: 'À propos' },
      { id: 'services', label: 'Services' },
      { id: 'projects', label: 'Projets' },
      { id: 'skills', label: 'Compétences' },
    ],
    talk: 'Me contacter',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },
};

const SCROLL_THRESHOLD_PX = 24;
const MOBILE_MENU_ID = 'mobile-menu';

/** Panneau du menu mobile : glisse de quelques pixels, ses liens suivent l'un après l'autre. */
const panelVariants: Variants = {
  closed: { opacity: 0, y: -8, transition: { duration: DURATION.micro, ease: EASE_IN_QUART } },
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.ui, ease: EASE_OUT_EXPO, staggerChildren: STAGGER_S / 2, delayChildren: 0.04 },
  },
};
const itemVariants: Variants = {
  closed: { opacity: 0, x: -12 },
  open: { opacity: 1, x: 0, transition: { duration: DURATION.ui, ease: EASE_OUT_EXPO } },
};

/** Ressort de la barre de progression : suit le défilement sans à-coups. */
const PROGRESS_SPRING = { stiffness: 200, damping: 30, restDelta: 0.001 };

const Navigation = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduce = useReducedMotion();

  // Défilement lu par Motion (une mesure par image), au lieu d'un écouteur
  // « scroll » qui se déclenchait sans limite.
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setIsScrolled(y > SCROLL_THRESHOLD_PX));
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);

  // Échap ferme le menu mobile.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const scrollToSection = (e: MouseEvent, sectionId: string) => {
    e.preventDefault();
    document.getElementById(sectionId)?.scrollIntoView({ behavior: shouldReduce ? 'auto' : 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-colors duration-320 ${
        isScrolled ? 'bg-ink/90 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
      }`}
    >
      {/* Progression de lecture : une barre qui s'étire (scaleX), sans recalcul de mise en page. */}
      <m.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent"
        style={{ scaleX: shouldReduce ? scrollYProgress : smoothProgress }}
      />

      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <m.a
          href="#home"
          onClick={(e) => scrollToSection(e, 'home')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="-ml-2.5 shrink-0"
        >
          <img
            src="/brand/gdnightmare-logo-dark.svg"
            width={180}
            height={40}
            alt="gdnightmare"
            className="h-10 w-auto"
          />
        </m.a>

        <div className="hidden items-center gap-8 xl:flex">
          {t.navLinks.map((item, index) => (
            <SpacedNavLink
              key={item.id}
              label={item.label}
              index={index + 1}
              href={`#${item.id}`}
              onClick={(e) => scrollToSection(e, item.id)}
            />
          ))}
          <LanguageSwitcher />
          <PillButton href="#contact" onClick={(e) => scrollToSection(e, 'contact')}>
            {t.talk}
          </PillButton>
        </div>

        <m.button
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-white xl:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          whileTap={{ scale: 0.9 }}
          aria-label={isMenuOpen ? t.closeMenu : t.openMenu}
          aria-expanded={isMenuOpen}
          aria-controls={MOBILE_MENU_ID}
        >
          {/* L'icône tourne d'un quart de tour en changeant (☰ ↔ ✕). */}
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={isMenuOpen ? 'close' : 'open'}
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: DURATION.micro, ease: EASE_OUT_EXPO }}
              className="inline-flex"
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </m.span>
          </AnimatePresence>
        </m.button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <m.div
            id={MOBILE_MENU_ID}
            key="mobile-menu"
            variants={panelVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="border-t border-white/10 bg-ink/98 backdrop-blur-xl xl:hidden"
          >
            <div className="space-y-3 px-4 pb-6 pt-4">
              {t.navLinks.map((item) => (
                <m.a
                  key={item.id}
                  variants={itemVariants}
                  href={`#${item.id}`}
                  onClick={(e) => scrollToSection(e, item.id)}
                  className="block rounded-lg px-4 py-3 font-body text-white/80 transition-colors duration-240 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </m.a>
              ))}
              <m.div variants={itemVariants} className="px-4 pt-2">
                <PillButton href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="w-full">
                  {t.talk}
                </PillButton>
              </m.div>
              <m.div variants={itemVariants} className="flex justify-center pt-4">
                <LanguageSwitcher />
              </m.div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navigation;
