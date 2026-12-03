import React, { useMemo } from 'react';
import { CalendarItem } from '../types';
import { Notebook, CheckSquare, Bell, Smile } from 'lucide-react';
import { motion } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';

interface StatsDashboardProps {
  items: CalendarItem[];
}

export default function StatsDashboard({ items }: StatsDashboardProps) {
  const { activeProfile } = useProfile();
  if (!activeProfile) return null; // Safe guard onboarding state

  const lang = activeProfile.settings.language;

  const notesCount = items.filter(item => item.type === 'note').length;
  const tasks = items.filter(item => item.type === 'task');
  const tasksCount = tasks.length;
  const completedTasksCount = tasks.filter(task => task.completed).length;
  const remindersCount = items.filter(item => item.type === 'reminder').length;
  const activeRemindersCount = items.filter(item => item.type === 'reminder' && !item.completed).length;

  const taskPercentage = tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0;

  // Localized motivational messages
  const motivationMessage = useMemo(() => {
    if (tasksCount > 0) {
      if (taskPercentage === 100) return t('pulse100', lang);
      if (taskPercentage >= 70) return t('pulse70', lang);
      if (taskPercentage >= 40) return t('pulse40', lang);
      return t('pulseLow', lang);
    }
    if (notesCount > 0 || remindersCount > 0) {
      return t('pulseNotesReminders', lang);
    }
    return t('pulseInit', lang);
  }, [tasksCount, taskPercentage, notesCount, remindersCount, lang]);

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <div className="bg-editorial-beige/60 border border-ink/10 rounded-2xl p-4 sm:p-6 mb-4 sm:mb-8 shadow-xs animate-fade-in" id="stats-dashboard">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
        <div className="space-y-1 flex-1 min-w-0">
          <p className="font-sans text-[8.5px] sm:text-[9px] uppercase font-bold tracking-widest text-accent flex items-center gap-1.5 transition-colors select-none">
            <Smile className="w-3.5 h-3.5 animate-pulse" />
            {t('statsTitle', lang)}
          </p>
          <p className="text-sm sm:text-base italic text-ink/90 leading-snug break-words">
            "{motivationMessage}"
          </p>
        </div>
        
        {/* Dynamic Accent Progress Bar */}
        {tasksCount > 0 && (
          <div className="text-right flex items-center gap-3 md:flex-col md:items-end w-full md:w-auto shrink-0 font-sans">
            <div className="flex justify-between md:justify-end text-[8.5px] sm:text-[9px] uppercase tracking-widest text-ink/70 font-bold gap-2 w-full md:w-auto">
              <span>{t('progressLabel', lang)}:</span>
              <span className="text-accent font-black">{completedTasksCount}/{tasksCount} ({taskPercentage}%)</span>
            </div>
            <div className="w-full md:w-32 bg-ink/10 h-1.5 rounded-full overflow-hidden mt-1 shadow-inner">
              <motion.div 
                className="bg-accent h-full rounded-full transition-all duration-300" 
                initial={{ width: 0 }}
                animate={{ width: `${taskPercentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Spacing grid compacted to gap-2 on mobile */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {/* Notes stat card */}
        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-paper border border-ink/10 rounded-xl p-2.5 sm:p-4 flex items-center gap-2 sm:gap-3.5 hover:border-accent transition-all shadow-xs"
          id="stat-card-notes"
        >
          <div className="p-1.5 sm:p-2 bg-accent/5 rounded-lg text-accent shrink-0">
            <Notebook className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-black text-ink leading-none font-serif">{notesCount}</div>
            <div className="text-[8.5px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('notes', lang)}</div>
          </div>
        </motion.div>

        {/* Tasks stat card */}
        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.05 }}
          className="bg-paper border border-ink/10 rounded-xl p-2.5 sm:p-4 flex items-center gap-2 sm:gap-3.5 hover:border-accent transition-all shadow-xs"
          id="stat-card-tasks"
        >
          <div className="p-1.5 sm:p-2 bg-accent/5 rounded-lg text-accent shrink-0">
            <CheckSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-black text-ink leading-none font-serif">{tasksCount}</div>
            <div className="text-[8.5px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('tasks', lang)}</div>
          </div>
        </motion.div>

        {/* Alerts / Reminders stat card */}
        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.1 }}
          className="bg-paper border border-ink/10 rounded-xl p-2.5 sm:p-4 flex items-center gap-2 sm:gap-3.5 hover:border-accent transition-all shadow-xs"
          id="stat-card-reminders"
        >
          <div className="p-1.5 sm:p-2 bg-accent/5 rounded-lg text-accent shrink-0">
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-black text-ink leading-none font-serif">{activeRemindersCount}</div>
            <div className="text-[8.5px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('activeAlerts', lang)}</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
