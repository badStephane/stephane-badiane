import { useRef, useState } from 'react';
import { Code, Palette, Database, Server, Globe, Smartphone } from 'lucide-react';
import { AnimatePresence, m, type Variants } from 'motion/react';
import { useLanguage } from './LanguageContext';
import Reveal from './Reveal';
import { useRevealTrigger } from '../motion/useRevealTrigger';
import { SPRING_PRESS, STAGGER_S, TRANSITION_EXIT, revealVariants } from '../motion/tokens';
import SectionLabel from './ui/SectionLabel';
import AnimatedIcon from './AnimatedIcon';

const tiers = {
  expert: { fr: 'Expert', en: 'Expert' },
  advanced: { fr: 'Avancé', en: 'Advanced' },
  intermediate: { fr: 'Intermédiaire', en: 'Intermediate' },
} as const;
type Tier = keyof typeof tiers;

const translations = {
  en: {
    label: 'TECHNICAL EXPERTISE',
    title: 'SKILLS & TECHNOLOGIES',
    description: 'The tools I work with, across mobile, front end, back end and design.',
  },
  fr: {
    label: 'EXPERTISE TECHNIQUE',
    title: 'COMPÉTENCES & TECHNOLOGIES',
    description: "Les outils avec lesquels je travaille : mobile, front, back et design.",
  },
};

const skillCategories = {
  mobile: {
    title: { fr: 'Mobile', en: 'Mobile' },
    icon: <Smartphone size={22} />,
    skills: [
      { name: 'Flutter', logo: '/skills/flutter.svg', tier: 'intermediate' },
      { name: 'Dart', logo: '/skills/dart.svg', tier: 'intermediate' },
    ],
  },
  backend: {
    title: { fr: 'Backend', en: 'Backend' },
    icon: <Code size={22} />,
    skills: [
      { name: 'Django', logo: '/skills/django.webp', tier: 'intermediate' },
      { name: 'Node.js', logo: '/skills/node.webp', tier: 'intermediate' },
      { name: 'Go', logo: '/skills/go.webp', tier: 'intermediate' },
      { name: 'Rust', logo: '/skills/rust.webp', tier: 'intermediate' },
      { name: 'REST', logo: '/skills/rest.webp', tier: 'intermediate' },
      { name: 'GraphQL', logo: '/skills/graphql.webp', tier: 'intermediate' },
    ],
  },
  frontend: {
    title: { fr: 'Frontend', en: 'Frontend' },
    icon: <Globe size={22} />,
    skills: [
      { name: 'JavaScript', logo: '/skills/javascript.webp', tier: 'intermediate' },
      { name: 'React', logo: '/skills/react.webp', tier: 'intermediate' },
      { name: 'Angular', logo: '/skills/angular.webp', tier: 'intermediate' },
      { name: 'Tailwind CSS', logo: '/skills/tailwind.webp', tier: 'intermediate' },
    ],
  },
  database: {
    title: { fr: 'Bases de données', en: 'Databases' },
    icon: <Database size={22} />,
    skills: [
      { name: 'SQLite', logo: '/skills/sqlite.webp', tier: 'intermediate' },
      { name: 'PostgreSQL', logo: '/skills/postgresql.webp', tier: 'intermediate' },
      { name: 'MongoDB', logo: '/skills/mongodb.webp', tier: 'intermediate' },
    ],
  },
  design: {
    title: { fr: 'Design', en: 'Design' },
    icon: <Palette size={22} />,
    skills: [
      { name: 'Photoshop', logo: '/skills/photoshop.webp', tier: 'intermediate' },
      { name: 'Illustrator', logo: '/skills/illustrator.webp', tier: 'intermediate' },
      { name: 'Figma', logo: '/skills/figma.webp', tier: 'intermediate' },
    ],
  },
  tools: {
    title: { fr: 'Outils & Systèmes', en: 'Tools & Systems' },
    icon: <Server size={22} />,
    skills: [
      { name: 'Docker', logo: '/skills/docker.webp', tier: 'intermediate' },
      { name: 'Windows', logo: '/skills/windows.webp', tier: 'advanced' },
      { name: 'Ubuntu', logo: '/skills/ubuntu.webp', tier: 'advanced' },
    ],
  },
} as const;

type CategoryKey = keyof typeof skillCategories;

/**
 * Changement de catégorie : l'ancienne grille s'efface vite (sortie), puis la
 * nouvelle entre carte par carte.
 */
const gridVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER_S / 2 } },
  exit: { opacity: 0, transition: TRANSITION_EXIT },
};
const cardVariants = revealVariants('up');

const Skills = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('mobile');
  const active = skillCategories[activeCategory];
  const gridRef = useRef<HTMLDivElement>(null);
  const isGridVisible = useRevealTrigger(gridRef);

  return (
    <section id="skills" className="bg-paper py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-16">
          <SectionLabel tone="light" className="mb-6">
            {t.label}
          </SectionLabel>
          <h2 className="text-h2 text-ink">{t.title}</h2>
          <p className="mt-6 max-w-2xl font-body text-lg font-medium text-ink/60">{t.description}</p>
        </Reveal>

        <div className="mb-10 flex flex-wrap gap-3">
          {Object.entries(skillCategories).map(([key, category]) => (
            <m.button
              key={key}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_PRESS}
              aria-pressed={activeCategory === key}
              onClick={() => setActiveCategory(key as CategoryKey)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-body text-sm font-medium transition-all duration-240 ease-out-expo ${
                activeCategory === key
                  ? 'border-ink bg-ink text-white'
                  : 'border-ink/15 text-ink/60 hover:border-ink/40'
              }`}
            >
              <AnimatedIcon motion={key === 'frontend' ? 'spin' : 'draw'}>{category.icon}</AnimatedIcon>
              {category.title[language]}
            </m.button>
          ))}
        </div>

        <div ref={gridRef}>
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={activeCategory}
              variants={gridVariants}
              initial="hidden"
              animate={isGridVisible ? 'visible' : 'hidden'}
              exit="exit"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {active.skills.map((skill) => (
                <m.div
                  key={skill.name}
                  variants={cardVariants}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-5 transition-shadow duration-320 ease-out-expo hover:shadow-lg"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink/5">
                    <img src={skill.logo} alt={skill.name} loading="lazy" width={36} height={36} className="h-9 w-9 object-contain" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-body text-base font-bold leading-tight text-ink">{skill.name}</h3>
                    <span className="mt-1 inline-block rounded-full bg-ink/5 px-2.5 py-0.5 font-body text-xs font-medium text-ink/60">
                      {tiers[skill.tier as Tier][language]}
                    </span>
                  </div>
                </m.div>
              ))}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Skills;
