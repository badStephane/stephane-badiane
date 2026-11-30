import { FormEvent, ChangeEvent, useState } from 'react';
import { Mail, Phone, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { AnimatePresence, m, type Variants } from 'motion/react';
import { useLanguage } from './LanguageContext';
import Reveal from './Reveal';
import SectionLabel from './ui/SectionLabel';
import PillButton from './ui/PillButton';
import { DURATION, EASE_OUT_EXPO, SPRING_PRESS, TRANSITION_EXIT } from '../motion/tokens';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const AUTO_REPLY_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_AUTO_REPLY_TEMPLATE_ID;

const CONTACT_EMAIL = 'stephane.badiane.dev@gmail.com';
const CONTACT_PHONE_DISPLAY = '+221 77 354 83 42';
const CONTACT_PHONE_HREF = 'tel:+221773548342';

const translations = {
  en: {
    label: 'GET IN TOUCH',
    titleLine1: 'A PROJECT,',
    titleLine2: 'A QUESTION?',
    intro:
      "A project, a collaboration, or just want to talk about code or design? Write to me, I read every message.",
    labels: { name: 'Full name', email: 'Email address', subject: 'Subject', message: 'Message' },
    placeholders: {
      name: 'John Doe',
      email: 'john@example.com',
      subject: 'Project, collaboration, question…',
      message: 'Your message...',
    },
    sendButton: 'Send message',
    mailSubjectFallback: 'New contact message',
    feedback: {
      success: "Message sent! I'll reply within 24h.",
      error: 'Sending failed. Try again or email me directly.',
      sending: 'Sending…',
    },
  },
  fr: {
    label: 'CONTACT',
    titleLine1: 'UN PROJET,',
    titleLine2: 'UNE QUESTION ?',
    intro: "Un projet, une collaboration, ou simplement envie de parler code ou design ? Écrivez-moi, je lis tous les messages.",
    labels: { name: 'Nom complet', email: 'Adresse email', subject: 'Sujet', message: 'Message' },
    placeholders: {
      name: 'Jean Dupont',
      email: 'jean@example.com',
      subject: 'Projet, collaboration, question…',
      message: 'Votre message...',
    },
    sendButton: 'Envoyer',
    mailSubjectFallback: 'Nouveau message de contact',
    feedback: {
      success: 'Message envoyé ! Je vous réponds sous 24h.',
      error: "Échec de l'envoi. Réessayez ou écrivez-moi directement.",
      sending: 'Envoi…',
    },
  },
};

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

/** Message de résultat : glisse en place ; l'erreur secoue en plus (comme un « non » de la tête). */
const feedbackVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  success: { opacity: 1, y: 0, transition: { duration: DURATION.ui, ease: EASE_OUT_EXPO } },
  error: {
    opacity: 1,
    y: 0,
    x: [0, -6, 6, -4, 4, 0],
    transition: { duration: 0.45, ease: 'easeOut', opacity: { duration: DURATION.micro } },
  },
  exit: { opacity: 0, transition: TRANSITION_EXIT },
};

/** Libellé du bouton d'envoi : l'ancien sort vers le haut, le nouveau arrive par le bas. */
const labelTransition = { duration: DURATION.micro, ease: EASE_OUT_EXPO };

const INPUT_CLASS =
  'w-full rounded-xl border border-white/15 bg-white/5 px-5 py-4 font-body text-white placeholder-white/30 transition-all duration-300 focus:border-accent focus:outline-none';

const Contact = () => {
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<FormStatus>('idle');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');

    const templateParams = {
      name: formData.name,
      email: formData.email,
      subject: formData.subject || t.mailSubjectFallback,
      message: formData.message,
    };

    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      await emailjs.send(SERVICE_ID, AUTO_REPLY_TEMPLATE_ID, templateParams, PUBLIC_KEY);
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-ink py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <Reveal variant="left">
            <SectionLabel className="mb-6">{t.label}</SectionLabel>
            <h2 className="text-h2 text-white">
              <span className="block">{t.titleLine1}</span>
              <span className="block text-white/40">{t.titleLine2}</span>
            </h2>
            <p className="mt-6 font-body text-lg font-medium leading-relaxed text-white/60">{t.intro}</p>

            <div className="mt-10 space-y-4">
              <m.a
                whileHover={{ x: 10 }}
                transition={SPRING_PRESS}
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center gap-4 rounded-2xl border border-white/10 p-5 transition-colors duration-240 hover:border-white/30"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Mail size={20} />
                </span>
                <span className="font-body font-medium text-white/80">{CONTACT_EMAIL}</span>
              </m.a>
              <m.a
                whileHover={{ x: 10 }}
                transition={SPRING_PRESS}
                href={CONTACT_PHONE_HREF}
                className="flex items-center gap-4 rounded-2xl border border-white/10 p-5 transition-colors duration-240 hover:border-white/30"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Phone size={20} />
                </span>
                <span className="font-body font-medium text-white/80">{CONTACT_PHONE_DISPLAY}</span>
              </m.a>
            </div>
          </Reveal>

          <Reveal variant="right" delay={120}>
            <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-10">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="name" className="font-body text-sm font-medium text-white/60">
                    {t.labels.name}
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder={t.placeholders.name}
                    value={formData.name}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="font-body text-sm font-medium text-white/60">
                    {t.labels.email}
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder={t.placeholders.email}
                    value={formData.email}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="subject" className="font-body text-sm font-medium text-white/60">
                  {t.labels.subject}
                </label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  placeholder={t.placeholders.subject}
                  value={formData.subject}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="font-body text-sm font-medium text-white/60">
                  {t.labels.message}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  placeholder={t.placeholders.message}
                  value={formData.message}
                  onChange={handleChange}
                  className={`${INPUT_CLASS} resize-none`}
                  required
                />
              </div>

              <div aria-live="polite" className="min-h-[1.5rem]">
                <AnimatePresence mode="wait">
                  {(status === 'success' || status === 'error') && (
                    <m.p
                      key={status}
                      variants={feedbackVariants}
                      initial="initial"
                      animate={status}
                      exit="exit"
                      className={`flex items-center gap-2 font-body font-medium ${
                        status === 'success' ? 'text-sky-400' : 'text-red-400'
                      }`}
                    >
                      {status === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                      {status === 'success' ? t.feedback.success : t.feedback.error}
                    </m.p>
                  )}
                </AnimatePresence>
              </div>

              <PillButton type="submit" className="w-full overflow-hidden" disabled={status === 'sending'}>
                <AnimatePresence mode="wait" initial={false}>
                  <m.span
                    key={status === 'sending' ? 'sending' : 'idle'}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={labelTransition}
                    className="inline-flex items-center gap-2"
                  >
                    {status === 'sending' ? (
                      <>
                        {t.feedback.sending}
                        <m.span
                          className="inline-flex"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.9, ease: 'linear', repeat: Infinity }}
                        >
                          <Loader2 size={18} />
                        </m.span>
                      </>
                    ) : (
                      t.sendButton
                    )}
                  </m.span>
                </AnimatePresence>
              </PillButton>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
