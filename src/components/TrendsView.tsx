import React, { useMemo } from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { BarChart3, TrendingUp, Calendar, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function TrendsView() {
  const { activeProfile, items } = useProfile();
  const lang = activeProfile?.settings?.language || 'en';

  const stats = useMemo(() => {
    const total = items.length;
    const tasks = items.filter(i => i.type === 'task');
    const notes = items.filter(i => i.type === 'note');
    const reminders = items.filter(i => i.type === 'reminder');
    const completedTasks = tasks.filter(t => t.completed).length;
    
    // Percentage rate
    const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    // Items by day density (last 7 days mapping)
    const dayDensity: Record<string, number> = {};
    items.forEach(item => {
      dayDensity[item.dateStr] = (dayDensity[item.dateStr] || 0) + 1;
    });

    // Best weekday (0-6)
    const weekdayCounts: number[] = Array(7).fill(0);
    const weekdayCompleted: number[] = Array(7).fill(0);
    
    items.forEach(item => {
      // parse date string YYYY-MM-DD
      const date = new Date(item.dateStr);
      if (!isNaN(date.getTime())) {
        const w = date.getDay();
        weekdayCounts[w]++;
        if (item.type === 'task' && item.completed) {
          weekdayCompleted[w]++;
        }
      }
    });

    const weekdays = t('weekdaysFull', lang);
    let bestDayIdx = 0;
    let maxVal = -1;
    weekdayCompleted.forEach((count, i) => {
      if (count > maxVal) {
        maxVal = count;
        bestDayIdx = i;
      }
    });
    const bestDay = maxVal > 0 ? weekdays[bestDayIdx] : 'None yet';

    // Calculate streak
    // Sort completed task dates descending
    const completedDates = (Array.from(new Set(
      items.filter(item => item.type === 'task' && item.completed)
           .map(item => item.dateStr)
    )) as string[]).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentStreak = 0;
    if (completedDates.length > 0) {
      let tempStreak = 1;
      let prevDate = new Date(completedDates[0]);
      let today = new Date();
      today.setHours(0,0,0,0);
      
      const diffTime = Math.abs(today.getTime() - prevDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // If the most recent completed task is today or yesterday, count streak
      if (diffDays <= 1) {
        for (let i = 1; i < completedDates.length; i++) {
          const currentDate = new Date(completedDates[i]);
          const dayDiff = (prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24);
          if (dayDiff <= 1.1) { // consecutive days
            tempStreak++;
            prevDate = currentDate;
          } else {
            break;
          }
        }
        currentStreak = tempStreak;
      }
    }

    return {
      total,
      tasksCount: tasks.length,
      completedTasks,
      notesCount: notes.length,
      remindersCount: reminders.length,
      completionRate,
      bestDay,
      streak: currentStreak
    };
  }, [items, lang]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4 animate-fade-in" id="trends-view">
      {/* Header section */}
      <div className="space-y-1 border-b border-ink/5 pb-4">
        <div className="inline-flex items-center gap-1.5 bg-ink/5 border border-ink/10 text-ink/75 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full select-none">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>{t('trends', lang)}</span>
        </div>
        <h2 className="text-2xl font-black font-serif italic text-ink uppercase tracking-tight">
          Productivity {t('trends', lang)}
        </h2>
        <p className="text-[11px] text-ink/50 font-sans">
          Analyze item densities, weekday performance, and consecutive daily task streaks.
        </p>
      </div>

      {/* Overview Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans">
        {/* Completion Rate Widget */}
        <div className="bg-paper border border-ink/10 rounded-2xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-ink/40 tracking-widest block">
              Completion Rate
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-ink">{stats.completionRate}%</span>
              <span className="text-xs text-ink/50">of tasks completed</span>
            </div>
          </div>
          <div className="mt-4 w-full bg-ink/5 h-2.5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.completionRate}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="bg-accent h-full rounded-full"
            />
          </div>
        </div>

        {/* Streak Widget */}
        <div className="bg-paper border border-ink/10 rounded-2xl p-5 flex flex-col justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-ink/40 tracking-widest block">
              Active Streak
            </span>
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-amber-500 fill-amber-500" />
              <span className="text-3xl font-black text-ink">{stats.streak} Days</span>
            </div>
            <p className="text-[10px] text-ink/50 mt-1">
              Consecutive days of completing items. Keep it up!
            </p>
          </div>
        </div>

        {/* Best Day Widget */}
        <div className="bg-paper border border-ink/10 rounded-2xl p-5 flex flex-col justify-between shadow-xs">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-ink/40 tracking-widest block">
              Prime Weekday
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-serif italic text-accent">{stats.bestDay}</span>
            </div>
            <p className="text-[10px] text-ink/50 mt-1">
              The day of the week with the most completed tasks.
            </p>
          </div>
        </div>
      </section>

      {/* Distribution Section */}
      <section className="bg-paper border border-ink/10 rounded-3xl p-6 space-y-6 font-sans">
        <h3 className="text-xs uppercase font-sans tracking-widest font-black text-ink/35 select-none">
          Category Distribution
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Tasks Distribution */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-ink flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                Tasks
              </span>
              <span className="text-ink/60">{stats.completedTasks} / {stats.tasksCount} Done</span>
            </div>
            <div className="w-full bg-ink/5 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full" 
                style={{ width: `${stats.tasksCount > 0 ? (stats.completedTasks / stats.tasksCount) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Notes Distribution */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-ink flex items-center gap-1">
                <AlertCircle className="w-4 h-4 text-emerald-600" />
                Notes
              </span>
              <span className="text-ink/60">{stats.notesCount} Saved</span>
            </div>
            <div className="w-full bg-ink/5 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full" 
                style={{ width: stats.total > 0 ? `${(stats.notesCount / stats.total) * 100}%` : '0%' }}
              />
            </div>
          </div>

          {/* Reminders Distribution */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-ink flex items-center gap-1">
                <Calendar className="w-4 h-4 text-rose-600" />
                Reminders
              </span>
              <span className="text-ink/60">{stats.remindersCount} Configured</span>
            </div>
            <div className="w-full bg-ink/5 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-rose-600 h-full rounded-full" 
                style={{ width: stats.total > 0 ? `${(stats.remindersCount / stats.total) * 100}%` : '0%' }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
