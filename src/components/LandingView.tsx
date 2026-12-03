import React from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { ArrowRight, Sparkles, LayoutDashboard, Calendar, Users, Settings } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingViewProps {
  onEnter: () => void;
}

export default function LandingView({ onEnter }: LandingViewProps) {
  const { activeProfile, items } = useProfile();
  const lang = activeProfile.settings.language;

  const features = [
    { id: 1, title: t('feat1Title', lang), desc: t('feat1Desc', lang), icon: LayoutDashboard },
    { id: 2, title: t('feat2Title', lang), desc: t('feat2Desc', lang), icon: Calendar },
    { id: 3, title: t('feat3Title', lang), desc: t('feat3Desc', lang), icon: Users },
    { id: 4, title: t('feat4Title', lang), desc: t('feat4Desc', lang), icon: Settings },
  ];

  return (
    <div className="space-y-12 max-w-5xl mx-auto py-6" id="landing-view">
      {/* Hero Branding Section */}
      <section className="text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/25 text-accent text-[9px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-full select-none"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>{t('localVault', lang)}</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-5xl font-black font-serif italic text-ink tracking-tight leading-tight uppercase"
        >
          {t('welcomeTitle', lang)}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm max-w-xl mx-auto text-ink/65 leading-relaxed font-sans"
        >
          {t('welcomeSubtitle', lang)}
        </motion.p>
      </section>

      {/* Profile Overview Card & Call to Action */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-paper border border-ink/10 rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto shadow-xs text-center space-y-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 text-4xl opacity-5 select-none font-sans">
          {activeProfile.avatar}
        </div>

        <div className="space-y-2">
          <div className="text-5xl select-none">{activeProfile.avatar}</div>
          <h3 className="text-lg font-serif font-bold text-ink truncate max-w-xs mx-auto">
            {activeProfile.name}
          </h3>
          <p className="text-[10px] uppercase font-sans tracking-widest font-black text-ink/40">
            {t('activeProfileLabel', lang)}
          </p>
          <p className="text-[11px] font-sans font-bold text-accent uppercase tracking-widest bg-accent-light border border-accent/20 px-3 py-1 rounded-full w-fit mx-auto mt-2 select-none">
            {items.length} {t('agendaLogs', lang).toLowerCase()}
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={onEnter}
            className="px-8 py-3 bg-accent hover:bg-accent-hover text-paper text-[10px] uppercase font-bold tracking-widest font-sans rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 mx-auto outline-hidden"
            id="btn-enter-workspace"
          >
            <span>{t('enterWorkspace', lang)}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.section>

      {/* Visual System Features Showcase */}
      <section className="space-y-6">
        <h3 className="text-xs uppercase font-sans tracking-widest font-black text-ink/35 text-center select-none">
          {t('featuresTitle', lang)}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 * feat.id }}
                className="bg-paper border border-ink/10 rounded-2xl p-5 hover:border-accent hover:bg-accent-light/10 transition-all flex gap-4 items-start shadow-xs relative overflow-hidden group"
              >
                <div className="p-3 bg-accent/5 text-accent rounded-xl shrink-0 group-hover:scale-105 transition-all">
                  <Icon className="w-5 h-5 stroke-[1.5]" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xs font-bold text-ink font-sans uppercase tracking-wide">
                    {feat.title}
                  </h4>
                  <p className="text-[11px] text-ink/55 leading-relaxed font-sans">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Developer Story & Tech Stack Sections (Authentic, no exaggeration) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-ink/5 font-sans">
        <div className="bg-editorial-beige/10 border border-ink/5 rounded-2xl p-5 space-y-2.5">
          <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5 select-none">
            <span>✍️</span> {t('devStoryTitle', lang)}
          </h4>
          <p className="text-[11px] text-ink/65 leading-relaxed">
            {t('devStoryDesc', lang)}
          </p>
        </div>

        <div className="bg-editorial-beige/10 border border-ink/5 rounded-2xl p-5 space-y-2.5">
          <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5 select-none">
            <span>💻</span> {t('techStackTitle', lang)}
          </h4>
          <p className="text-[11px] text-ink/65 leading-relaxed">
            {t('techStackDesc', lang)}
          </p>
        </div>
      </section>

      {/* Dev Team Credits signature */}
      <div className="text-center pt-8 border-t border-ink/5 select-none font-sans">
        <p className="text-[9px] uppercase font-bold tracking-widest text-ink/35">
          Developed by  Arjun | Godfrey 
        </p>
      </div>
    </div>
  );
}
