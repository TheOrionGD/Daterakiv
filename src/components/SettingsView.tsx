import React, { useState, useEffect } from 'react';
import { useProfile, UserProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { Settings, Globe, Calendar, Clock, Palette, Trash2, Check, Download, Monitor, CheckCircle } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'ja', label: '日本語' },
  { code: 'hi', label: 'हिन्दी' }
] as const;

const ACCENTS_LIST: UserProfile['accentColor'][] = [
  'slate', 'indigo', 'emerald', 'rose', 'amber', 'violet', 'ocean', 'terracotta'
];

export default function SettingsView() {
  const {
    activeProfile,
    updateProfile,
    clearProfileItems
  } = useProfile();

  if (!activeProfile) return null; // Safe guard onboarding state

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPwaInstructions, setShowPwaInstructions] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstallable(false);
        setDeferredPrompt(null);
      }
    } else {
      setShowPwaInstructions(true);
    }
  };

  const lang = activeProfile.settings.language;

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as UserProfile['settings']['language'];
    updateProfile({
      ...activeProfile,
      settings: {
        ...activeProfile.settings,
        language: newLang
      }
    });
  };

  const handleWeekStartChange = (start: 'sun' | 'mon') => {
    updateProfile({
      ...activeProfile,
      settings: {
        ...activeProfile.settings,
        weekStart: start
      }
    });
  };

  const handleTimeFormatChange = (format: '12h' | '24h') => {
    updateProfile({
      ...activeProfile,
      settings: {
        ...activeProfile.settings,
        timeFormat: format
      }
    });
  };

  const handleAccentChange = (color: UserProfile['accentColor']) => {
    updateProfile({
      ...activeProfile,
      accentColor: color
    });
  };

  const handleClearData = () => {
    if (window.confirm(t('clearDataConfirm', lang))) {
      clearProfileItems();
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-fade-in" id="settings-view">
      {/* LEFT COLUMN: Custom settings */}
      <section className="md:col-span-8 bg-paper border border-ink/10 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
        <h3 className="font-serif font-black italic text-ink text-base mb-6 border-b border-ink/10 pb-3 flex items-center gap-2">
          <Settings className="w-4.5 h-4.5 text-accent animate-spin-slow" />
          <span>{t('settingsHeader', lang)}</span>
        </h3>

        {/* Language Picker */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 py-3 border-b border-ink/5">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-ink font-sans flex items-center gap-1.5 uppercase tracking-wide">
              <Globe className="w-4 h-4 text-ink/50" />
              <span>{t('languageLabel', lang)}</span>
            </h4>
            <p className="text-[10px] text-ink/40 font-sans tracking-wide">Select your primary user interface translation language</p>
          </div>
          <select
            value={lang}
            onChange={handleLanguageChange}
            className="px-4 py-2 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent w-full sm:w-48 transition-all"
            id="select-language"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Week Start */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 py-3 border-b border-ink/5">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-ink font-sans flex items-center gap-1.5 uppercase tracking-wide">
              <Calendar className="w-4 h-4 text-ink/50" />
              <span>{t('weekStartLabel', lang)}</span>
            </h4>
            <p className="text-[10px] text-ink/40 font-sans tracking-wide">Choose Sunday or Monday as the first day in calendar grids</p>
          </div>
          <div className="flex bg-editorial-beige/40 border border-ink/10 rounded-xl p-1 w-full sm:w-auto font-sans shrink-0">
            <button
              onClick={() => handleWeekStartChange('sun')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${
                activeProfile.settings.weekStart === 'sun'
                  ? 'bg-accent text-paper shadow-sm'
                  : 'text-ink/50 hover:text-ink'
              }`}
              id="btn-weekstart-sunday"
            >
              {t('sunday', lang)}
            </button>
            <button
              onClick={() => handleWeekStartChange('mon')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${
                activeProfile.settings.weekStart === 'mon'
                  ? 'bg-accent text-paper shadow-sm'
                  : 'text-ink/50 hover:text-ink'
              }`}
              id="btn-weekstart-monday"
            >
              {t('monday', lang)}
            </button>
          </div>
        </div>

        {/* Time Format */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 py-3 border-b border-ink/5">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-ink font-sans flex items-center gap-1.5 uppercase tracking-wide">
              <Clock className="w-4 h-4 text-ink/50" />
              <span>{t('timeFormatLabel', lang)}</span>
            </h4>
            <p className="text-[10px] text-ink/40 font-sans tracking-wide">Display scheduled reminder times in 12-hour or 24-hour logs</p>
          </div>
          <div className="flex bg-editorial-beige/40 border border-ink/10 rounded-xl p-1 w-full sm:w-auto font-sans shrink-0">
            <button
              onClick={() => handleTimeFormatChange('12h')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${
                activeProfile.settings.timeFormat === '12h'
                  ? 'bg-accent text-paper shadow-sm'
                  : 'text-ink/50 hover:text-ink'
              }`}
              id="btn-timeformat-12h"
            >
              {t('format12', lang)}
            </button>
            <button
              onClick={() => handleTimeFormatChange('24h')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${
                activeProfile.settings.timeFormat === '24h'
                  ? 'bg-accent text-paper shadow-sm'
                  : 'text-ink/50 hover:text-ink'
              }`}
              id="btn-timeformat-24h"
            >
              {t('format24', lang)}
            </button>
          </div>
        </div>

        {/* Accent Color picker */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-3">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-ink font-sans flex items-center gap-1.5 uppercase tracking-wide">
              <Palette className="w-4 h-4 text-ink/50" />
              <span>{t('accentThemeLabel', lang)}</span>
            </h4>
            <p className="text-[10px] text-ink/40 font-sans tracking-wide">Customize your editorial highlight tag color accent</p>
          </div>
          <div className="grid grid-cols-4 gap-2 bg-editorial-beige/30 p-2 border border-ink/10 rounded-xl justify-items-center w-full sm:w-auto shrink-0 select-none">
            {ACCENTS_LIST.map((colorName) => {
              const active = activeProfile.accentColor === colorName;
              const accentHex = colorName === 'slate' ? '#1e293b' :
                                colorName === 'indigo' ? '#4f46e5' :
                                colorName === 'emerald' ? '#059669' :
                                colorName === 'rose' ? '#e11d48' :
                                colorName === 'amber' ? '#d97706' :
                                colorName === 'violet' ? '#7c3aed' :
                                colorName === 'ocean' ? '#0284c7' : '#c2410c';

              return (
                <button
                  key={colorName}
                  type="button"
                  onClick={() => handleAccentChange(colorName)}
                  className={`w-7 h-7 rounded-full border border-ink/10 relative flex items-center justify-center transition-all ${
                    active ? 'ring-2 ring-offset-2 ring-ink scale-110 shadow-sm' : 'hover:scale-105 opacity-85'
                  }`}
                  title={colorName}
                  id={`accent-btn-${colorName}`}
                  style={{ backgroundColor: accentHex }}
                >
                  {active && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT COLUMN: Storage controls */}
      <section className="md:col-span-4 bg-paper border border-ink/10 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-fit gap-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-serif font-black italic text-ink text-base mb-2">
              {t('storageMgmt', lang)}
            </h3>
            <p className="text-[10px] text-ink/50 font-sans leading-relaxed">
              Manage your offline client sandboxed data files. Clearing data will delete all logs strictly for the active profile "{activeProfile.name}".
            </p>
          </div>

          <div className="font-sans">
            {/* Wipe data only - Mock loaded samples is deleted */}
            <button
              onClick={handleClearData}
              className="w-full py-2.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/25 rounded-full font-bold text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              id="btn-wipe-items-settings"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('clearDataBtn', lang)}</span>
            </button>
          </div>
        </div>

        {/* PWA App Access Portal */}
        <div className="border-t border-ink/5 pt-4 space-y-4 font-sans text-left">
          <div>
            <h4 className="font-serif font-black italic text-ink text-base mb-2">
              App Access (PWA)
            </h4>
            <p className="text-[10px] text-ink/50 leading-relaxed">
              Run Daterakiv as a standalone application. PWA enables system-level installation and full offline database availability.
            </p>
          </div>

          <div className="space-y-2 text-[10px]">
            <div className="flex justify-between items-center p-2.5 bg-editorial-beige/10 rounded-xl border border-ink/5">
              <span className="text-ink/65">App Environment</span>
              <span className="font-bold text-ink">
                {isStandalone ? 'Standalone Application' : 'Web Browser'}
              </span>
            </div>

            <div className="flex justify-between items-center p-2.5 bg-editorial-beige/10 rounded-xl border border-ink/5">
              <span className="text-ink/65">Offline Status</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                Offline Ready
              </span>
            </div>
          </div>

          {!isStandalone && (
            <button
              onClick={handleInstallApp}
              className="w-full py-2.5 bg-accent hover:bg-accent-hover text-paper rounded-full font-bold text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xs outline-hidden cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install Application</span>
            </button>
          )}
        </div>

        {/* Development Credits */}
        <div className="pt-4 border-t border-ink/5 text-center select-none font-sans">
          <p className="text-[9px] uppercase font-bold tracking-widest text-ink/35">
            Developed by  Arjun | Godfrey 
          </p>
        </div>
      </section>

      {/* PWA Manual Instruction Guide Dialog Pop-up overlay */}
      {showPwaInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/15 backdrop-blur-xs font-sans">
          <div className="bg-paper border border-ink/15 p-6 rounded-2xl shadow-xl w-full max-w-sm space-y-4 animate-fade-in relative text-left">
            <h4 className="font-serif font-black italic text-base text-ink uppercase tracking-tight">
              PWA Installation Guide
            </h4>
            
            <div className="space-y-3.5 text-xs text-ink/75 leading-relaxed">
              <div className="space-y-1">
                <p className="font-bold text-accent">Apple iOS Safari:</p>
                <p className="pl-3 border-l border-accent/30">
                  Tap the <strong className="font-bold">Share button</strong> (square icon with an arrow pointing up) at the bottom, scroll down, and select <strong className="font-bold">"Add to Home Screen"</strong>.
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-bold text-accent">Google Android Chrome:</p>
                <p className="pl-3 border-l border-accent/30">
                  Tap the <strong className="font-bold">three-dots menu</strong> (top right), then select <strong className="font-bold">"Install app"</strong> or <strong className="font-bold">"Add to Home screen"</strong>.
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-bold text-accent">Desktop Browsers:</p>
                <p className="pl-3 border-l border-accent/30">
                  Click the <strong className="font-bold">Install icon</strong> in the right-hand corner of the URL address bar.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowPwaInstructions(false)}
              className="w-full py-2 bg-accent text-paper text-[9px] font-bold uppercase tracking-widest rounded-full hover:bg-accent-hover shadow-xs mt-2 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
