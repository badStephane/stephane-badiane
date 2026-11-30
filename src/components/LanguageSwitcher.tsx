import { m } from 'motion/react';
import { useLanguage } from './LanguageContext';
import { SPRING_PRESS } from '../motion/tokens';

const translations = {
  en: {
    switchToEn: 'Switch to English',
    switchToFr: 'Switch to French',
  },
  fr: {
    switchToEn: 'Passer en anglais',
    switchToFr: 'Passer en français',
  },
};

const OPTIONS = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
] as const;

/**
 * Bascule EN / FR : une pastille blanche glisse sous la langue active. Les deux
 * boutons ont la même largeur (w-10), donc la pastille se déplace d'une
 * largeur exacte, en transform seul.
 */
const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const activeIndex = OPTIONS.findIndex((option) => option.code === language);

  return (
    <div className="relative flex items-center rounded-full border border-white/15 p-1">
      <m.span
        aria-hidden="true"
        className="absolute bottom-1 left-1 top-1 w-10 rounded-full bg-white"
        initial={false}
        animate={{ x: `${activeIndex * 100}%` }}
        transition={SPRING_PRESS}
      />
      {OPTIONS.map((option) => {
        const isActive = option.code === language;
        return (
          <m.button
            key={option.code}
            whileTap={{ scale: 0.92 }}
            className={`relative z-10 w-10 rounded-full py-1.5 font-body text-xs font-medium transition-colors duration-240 ${
              isActive ? 'text-ink' : 'text-white/60 hover:text-white'
            }`}
            onClick={() => setLanguage(option.code)}
            aria-label={option.code === 'en' ? t.switchToEn : t.switchToFr}
            aria-pressed={isActive}
          >
            {option.label}
          </m.button>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
