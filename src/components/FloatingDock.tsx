import React from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { 
  Calendar, 
  LayoutDashboard, 
  Users, 
  Settings, 
  Compass, 
  TrendingUp, 
  Timer, 
  Archive, 
  History, 
  HelpCircle 
} from 'lucide-react';
import { motion } from 'motion/react';

export type TabType = 
  | 'landing' 
  | 'calendar' 
  | 'dashboard' 
  | 'trends' 
  | 'focus' 
  | 'archive' 
  | 'logs' 
  | 'profiles' 
  | 'settings' 
  | 'help';

interface FloatingDockProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function FloatingDock({ activeTab, setActiveTab }: FloatingDockProps) {
  const { activeProfile } = useProfile();
  if (!activeProfile) return null; // Hide navigation dock during onboarding

  const lang = activeProfile.settings.language;

  const tabs = [
    { id: 'landing', label: t('landing', lang), icon: Compass },
    { id: 'dashboard', label: t('dashboard', lang), icon: LayoutDashboard },
    { id: 'calendar', label: t('calendar', lang), icon: Calendar },
    { id: 'trends', label: t('trends', lang), icon: TrendingUp },
    { id: 'focus', label: t('focus', lang), icon: Timer },
    { id: 'archive', label: t('archive', lang), icon: Archive },
    { id: 'logs', label: t('logs', lang), icon: History },
    { id: 'profiles', label: t('profiles', lang), icon: Users },
    { id: 'settings', label: t('settings', lang), icon: Settings },
    { id: 'help', label: t('help', lang), icon: HelpCircle },
  ] as const;

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 font-sans pointer-events-none select-none max-w-[95vw] sm:max-w-full px-2">
      <div className="pointer-events-auto flex items-center gap-1.5 bg-paper/70 border border-ink/10 backdrop-blur-xl px-2 py-1.5 rounded-2xl shadow-xl max-w-full">
        {/* Dynamic active user profile indicator */}
        <div 
          className="flex items-center justify-center text-sm w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-editorial-beige/40 border border-ink/5 shrink-0 select-none cursor-pointer"
          onClick={() => setActiveTab('profiles')}
          title={activeProfile.name}
        >
          {activeProfile.avatar}
        </div>

        {/* Vertical divider */}
        <div className="w-[1px] h-5 bg-ink/10 shrink-0 self-center mx-1" />

        {/* Tab buttons - horizontally scrollable on mobile */}
        <nav className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto scrollbar-none max-w-[70vw] sm:max-w-none flex-nowrap pr-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative p-2 sm:p-2.5 rounded-xl transition-all duration-200 flex items-center justify-center outline-hidden hover:scale-105 hover:bg-ink/5 shrink-0 ${
                  active ? 'text-paper' : 'text-ink/60 hover:text-ink'
                }`}
                title={tab.label}
                id={`dock-tab-${tab.id}`}
              >
                {active && (
                  <motion.div
                    layoutId="activeDockBackground"
                    className="absolute inset-0 bg-accent rounded-xl shadow-xs"
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  />
                )}
                <Icon className="w-4.5 h-4.5 relative z-10" />
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
