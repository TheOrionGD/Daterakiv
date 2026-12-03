import React from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { History, Activity, Calendar, FileText, CheckCircle, RotateCcw, User, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function ActivityLogsView() {
  const { activeProfile, activityLogs } = useProfile();
  const lang = activeProfile?.settings?.language || 'en';

  const getLogIcon = (action: string) => {
    const act = action.toLowerCase();
    if (act.includes('add')) return <FileText className="w-3.5 h-3.5 text-emerald-600" />;
    if (act.includes('archiv')) return <Trash2 className="w-3.5 h-3.5 text-amber-600" />;
    if (act.includes('complete') || act.includes('reopen')) return <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />;
    if (act.includes('profile')) return <User className="w-3.5 h-3.5 text-rose-600" />;
    if (act.includes('restore')) return <RotateCcw className="w-3.5 h-3.5 text-blue-600" />;
    return <Activity className="w-3.5 h-3.5 text-ink/50" />;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4 animate-fade-in" id="activity-logs-view">
      <div className="space-y-1 border-b border-ink/5 pb-4">
        <div className="inline-flex items-center gap-1.5 bg-ink/5 border border-ink/10 text-ink/75 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full select-none">
          <History className="w-3.5 h-3.5" />
          <span>{t('logs', lang)}</span>
        </div>
        <h2 className="text-2xl font-black font-serif italic text-ink uppercase tracking-tight">
          {t('activityHeader', lang)}
        </h2>
        <p className="text-[11px] text-ink/50 font-sans">
          This chronological stream tracks actions and modifications made inside the active sandbox profile.
        </p>
      </div>

      {activityLogs.length === 0 ? (
        <div className="text-center py-16 bg-editorial-beige/10 border border-ink/5 rounded-3xl space-y-4">
          <div className="w-12 h-12 rounded-full bg-ink/5 flex items-center justify-center mx-auto text-ink/40">
            <History className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-ink/70 font-sans uppercase tracking-wider">
              {t('noLogs', lang)}
            </h3>
            <p className="text-xs text-ink/40 font-sans max-w-xs mx-auto">
              Perform some calendar activities, check tasks, or edit profiles to record history entries.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative pl-6 border-l border-ink/10 space-y-6 font-sans">
          {activityLogs.map((log, index) => {
            const date = new Date(log.timestamp);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.5) }}
                className="relative"
              >
                {/* Timeline node */}
                <div className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full bg-paper border border-ink/10 shadow-xs flex items-center justify-center">
                  {getLogIcon(log.action)}
                </div>

                <div className="bg-paper border border-ink/10 rounded-2xl p-4 space-y-1.5 hover:border-ink/15 transition-all shadow-xs">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[10px] text-ink/40 font-light select-none">
                      {dateStr} &bull; {timeStr}
                    </span>
                  </div>
                  <p className="text-xs text-ink font-bold leading-relaxed">
                    {log.action}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
