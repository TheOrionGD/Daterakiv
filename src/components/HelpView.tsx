import React from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { HelpCircle, BookOpen, Compass, ShieldAlert, Cpu, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function HelpView() {
  const { activeProfile } = useProfile();
  const lang = activeProfile?.settings?.language || 'en';

  const faqs = [
    { q: t('faq1Q', lang), a: t('faq1A', lang) },
    { q: t('faq2Q', lang), a: t('faq2A', lang) },
    { q: t('faq3Q', lang), a: t('faq3A', lang) },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4 animate-fade-in" id="help-view">
      {/* Header section */}
      <div className="space-y-1 border-b border-ink/5 pb-4">
        <div className="inline-flex items-center gap-1.5 bg-ink/5 border border-ink/10 text-ink/75 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full select-none">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{t('help', lang)}</span>
        </div>
        <h2 className="text-2xl font-black font-serif italic text-ink uppercase tracking-tight">
          {t('helpTitle', lang)}
        </h2>
        <p className="text-[11px] text-ink/50 font-sans">
          Learn how Daterakiv Vault protects your schedules and handles offline databases.
        </p>
      </div>

      {/* Guide Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
        <div className="bg-paper border border-ink/10 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="p-2.5 bg-accent/5 text-accent rounded-xl w-fit">
            <Cpu className="w-5 h-5 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
            Database Architecture
          </h3>
          <p className="text-xs text-ink/65 leading-relaxed">
            Daterakiv operates completely within the client's browser frame. By binding item matrices to dedicated profile namespaces in localStorage, it ensures isolated environments that stay sandboxed. No data packets ever transit to network targets, yielding instant load speeds and complete privacy.
          </p>
        </div>

        <div className="bg-paper border border-ink/10 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="p-2.5 bg-accent/5 text-accent rounded-xl w-fit">
            <ShieldAlert className="w-5 h-5 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
            Safety & Data Portability
          </h3>
          <p className="text-xs text-ink/65 leading-relaxed">
            Because storage relies on local sandbox parameters, clearing browser cookies/storage resets active configurations. To guard against loss, utilize the <strong>Profiles View</strong> backup portal to export a complete JSON layout of your notes and tasks, which can be re-imported anytime.
          </p>
        </div>
      </section>

      {/* FAQ Accordion list */}
      <section className="space-y-4">
        <h3 className="text-xs uppercase font-sans tracking-widest font-black text-ink/35 select-none">
          Frequently Asked Questions
        </h3>
        <div className="space-y-3 font-sans">
          {faqs.map((faq, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className="bg-paper border border-ink/10 rounded-2xl p-5 space-y-2 shadow-xs"
            >
              <h4 className="text-xs font-bold text-ink uppercase tracking-wide flex items-start gap-2">
                <span className="text-accent text-[11px] font-mono select-none">Q{idx + 1}.</span>
                <span>{faq.q}</span>
              </h4>
              <p className="text-[11px] text-ink/60 leading-relaxed pl-6">
                {faq.a}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Developer Story credits signature */}
      <section className="bg-editorial-beige/10 border border-ink/5 rounded-3xl p-6 text-center space-y-3 select-none">
        <Heart className="w-5 h-5 text-red-500 fill-red-500 animate-pulse mx-auto" />
        <h4 className="text-xs font-serif italic text-ink font-bold">
          Made for productivity by Arjun | Godfrey
        </h4>
        <p className="text-[9px] font-sans uppercase font-bold tracking-widest text-ink/35">
          Copyright © 2026 &bull; Daterakiv Vault Project
        </p>
      </section>
    </div>
  );
}
