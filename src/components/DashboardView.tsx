import React, { useMemo } from 'react';
import { useProfile } from '../context/ProfileContext';
import { t, getLocalizedWeekdaysFull } from '../utils/i18n';
import { Notebook, CheckSquare, Bell, CalendarRange, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { parseDateString, formatHumanDate } from '../utils/dateUtils';

interface DashboardViewProps {
  onSelectDate: (dateStr: string) => void;
  setActiveTab: (tab: 'landing' | 'calendar' | 'dashboard' | 'profiles' | 'settings') => void;
}

export default function DashboardView({ onSelectDate, setActiveTab }: DashboardViewProps) {
  const { items, activeProfile } = useProfile();
  if (!activeProfile) return null; // Safe guard onboarding state

  const lang = activeProfile.settings.language;

  // Calculate statistics
  const stats = useMemo(() => {
    const notes = items.filter((item) => item.type === 'note');
    const tasks = items.filter((item) => item.type === 'task');
    const reminders = items.filter((item) => item.type === 'reminder');
    
    const completedTasks = tasks.filter((t) => t.completed);
    const activeReminders = reminders.filter((r) => !r.completed);

    const taskPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
    
    return {
      notesCount: notes.length,
      tasksCount: tasks.length,
      completedTasksCount: completedTasks.length,
      remindersCount: reminders.length,
      activeRemindersCount: activeReminders.length,
      taskPercentage,
      totalCount: items.length
    };
  }, [items]);

  // Determine localized motivational message
  const motivationMessage = useMemo(() => {
    if (stats.tasksCount > 0) {
      if (stats.taskPercentage === 100) return t('pulse100', lang);
      if (stats.taskPercentage >= 70) return t('pulse70', lang);
      if (stats.taskPercentage >= 40) return t('pulse40', lang);
      return t('pulseLow', lang);
    }
    if (stats.notesCount > 0 || stats.remindersCount > 0) {
      return t('pulseNotesReminders', lang);
    }
    return t('pulseInit', lang);
  }, [stats, lang]);

  // Calculate item distribution by weekday
  const weekdayDistribution = useMemo(() => {
    const counts = Array(7).fill(0);
    items.forEach((item) => {
      try {
        const dateObj = parseDateString(item.date);
        const day = dateObj.getDay();
        counts[day]++;
      } catch (e) {
        console.error('Failed to parse date', item.date, e);
      }
    });
    const maxVal = Math.max(...counts, 1);
    const weekdayNames = getLocalizedWeekdaysFull(lang);
    return counts.map((count, index) => ({
      name: weekdayNames[index].substring(0, 3),
      fullName: weekdayNames[index],
      count,
      percent: Math.round((count / maxVal) * 100)
    }));
  }, [items, lang]);

  // Filter 5 most recently created items
  const recentItems = useMemo(() => {
    return [...items]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [items]);

  return (
    <div className="space-y-4 sm:space-y-8" id="dashboard-view">
      {/* Editorial Welcome Header (Tighter paddings on mobile) */}
      <section className="bg-editorial-beige/60 border border-ink/10 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
        <div className="space-y-1.5 flex-1 min-w-0">
          <p className="font-sans text-[8.5px] sm:text-[9px] uppercase font-bold tracking-widest text-accent flex items-center gap-1.5 select-none">
            <Sparkles className="w-3.5 h-3.5" />
            {t('statsTitle', lang)}
          </p>
          <h2 className="text-base sm:text-xl font-serif italic text-ink font-bold leading-tight break-words">
            "{motivationMessage}"
          </h2>
          <p className="text-[9px] sm:text-xs font-sans text-ink/50 font-bold uppercase tracking-widest">
            {t('foundMatches', lang, { count: stats.totalCount })}
          </p>
        </div>

        {/* Task Completion Progress Bar */}
        {stats.tasksCount > 0 && (
          <div className="w-full md:w-64 font-sans shrink-0 border-t md:border-t-0 md:border-l border-ink/10 pt-3 md:pt-0 pl-0 md:pl-6">
            <div className="flex justify-between items-center text-[9px] uppercase tracking-widest font-black text-ink/75 mb-1.5">
              <span>{t('progressLabel', lang)}</span>
              <span>
                {stats.completedTasksCount}/{stats.tasksCount} ({stats.taskPercentage}%)
              </span>
            </div>
            <div className="w-full bg-ink/10 h-2 rounded-full overflow-hidden">
              <motion.div
                className="bg-accent h-full rounded-full transition-colors duration-300"
                initial={{ width: 0 }}
                animate={{ width: `${stats.taskPercentage}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
        {/* Left Column: Stats Cards + Weekly Analytics Chart */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-8">
          {/* Card Summary List (Tighter gaps on mobile) */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 select-none">
            {/* Notes Summary Card */}
            <div className="bg-paper border border-ink/10 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-4 hover:border-accent transition-all shadow-xs">
              <div className="p-2 sm:p-3 bg-accent/5 text-accent rounded-xl shrink-0">
                <Notebook className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
              </div>
              <div className="min-w-0">
                <div className="text-xl sm:text-2xl font-black text-ink font-serif leading-none">{stats.notesCount}</div>
                <div className="text-[8px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('notes', lang)}</div>
              </div>
            </div>

            {/* Tasks Summary Card */}
            <div className="bg-paper border border-ink/10 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-4 hover:border-accent transition-all shadow-xs">
              <div className="p-2 sm:p-3 bg-accent/5 text-accent rounded-xl shrink-0">
                <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
              </div>
              <div className="min-w-0">
                <div className="text-xl sm:text-2xl font-black text-ink font-serif leading-none truncate">
                  {stats.completedTasksCount}/{stats.tasksCount}
                </div>
                <div className="text-[8px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('tasks', lang)}</div>
              </div>
            </div>

            {/* Reminders Summary Card */}
            <div className="bg-paper border border-ink/10 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-4 hover:border-accent transition-all shadow-xs">
              <div className="p-2 sm:p-3 bg-accent/5 text-accent rounded-xl shrink-0">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
              </div>
              <div className="min-w-0">
                <div className="text-xl sm:text-2xl font-black text-ink font-serif leading-none">{stats.activeRemindersCount}</div>
                <div className="text-[8px] sm:text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans truncate">{t('activeAlerts', lang)}</div>
              </div>
            </div>
          </div>

          {/* Graphical Productivity Chart */}
          <div className="bg-paper border border-ink/10 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2 select-none">
                <div className="p-2 bg-accent/5 text-accent rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-black italic text-ink text-sm sm:text-base">
                  {t('progressLabel', lang)}
                </h3>
              </div>
              <span className="text-[8.5px] sm:text-[9px] uppercase font-bold tracking-widest bg-accent/15 text-accent border border-accent/15 rounded-full px-2.5 py-0.5 select-none">
                {t('all', lang)}
              </span>
            </div>

            {/* SVG Weekly chart reduced to h-36 on mobile screen limits */}
            {stats.totalCount > 0 ? (
              <div className="flex items-end justify-between h-36 sm:h-48 pt-6 font-sans px-1 border-b border-ink/10 gap-1.5 sm:gap-2">
                {weekdayDistribution.map((day) => (
                  <div key={day.fullName} className="flex-1 flex flex-col items-center group h-full justify-end">
                    <div className="text-[8px] sm:text-[9px] font-bold text-accent bg-accent-light border border-accent-muted rounded px-1.5 py-0.5 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-xs scale-90 select-none pointer-events-none">
                      {day.count}
                    </div>
                    <motion.div
                      className="w-full max-w-[24px] bg-accent rounded-t-md select-none"
                      initial={{ height: 0 }}
                      animate={{ height: `${day.percent}%` }}
                      transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
                      style={{ minHeight: day.count > 0 ? '6px' : '2px', opacity: day.count > 0 ? 1 : 0.15 }}
                    />
                    <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-widest text-ink/40 mt-2 block select-none">
                      {day.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-36 sm:h-48 border border-dashed border-ink/20 rounded-2xl flex flex-col items-center justify-center text-center p-4 bg-editorial-beige/10">
                <CalendarRange className="w-6 h-6 text-ink/20 mb-2" />
                <p className="text-xs font-bold text-ink font-sans uppercase tracking-widest">
                  {t('noMatches', lang)}
                </p>
                <p className="text-[8px] text-ink/40 mt-1 uppercase tracking-wider">
                  {t('pulseInit', lang)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Recent Entries Log Stream */}
        <div className="lg:col-span-4">
          <div className="bg-paper border border-ink/10 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col h-fit">
            <h3 className="font-serif font-black italic text-ink text-sm sm:text-base mb-3.5 flex items-center gap-2 select-none">
              <CalendarRange className="w-4 h-4 text-ink/65" />
              <span>{t('agendaLogs', lang)}</span>
            </h3>

            {recentItems.length > 0 ? (
              <div className="space-y-2.5 overflow-y-auto max-h-[220px] sm:max-h-[340px] pr-1">
                {recentItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectDate(item.date);
                      setActiveTab('calendar');
                    }}
                    className="border border-ink/15 hover:border-accent hover:bg-accent/5 p-2.5 rounded-xl cursor-pointer transition-all relative overflow-hidden group"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <h4 className="text-[10px] sm:text-[11px] font-bold font-sans text-ink break-words line-clamp-1 group-hover:text-accent transition-colors">
                        {item.title}
                      </h4>
                      <span className="text-[7.5px] uppercase font-black tracking-widest bg-ink/5 text-ink/50 border border-ink/10 rounded px-1 shrink-0">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-[8px] font-bold font-sans text-ink/40 uppercase tracking-widest mt-1.5 flex justify-between items-center">
                      <span>{formatHumanDate(item.date)}</span>
                      {item.time && <span>{item.time}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-ink/20 rounded-2xl bg-editorial-beige/20 select-none">
                <Sparkles className="w-5 h-5 text-ink/20 mb-2" />
                <p className="text-[9px] font-bold text-ink font-sans uppercase tracking-widest">
                  {t('clearSlate', lang)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
