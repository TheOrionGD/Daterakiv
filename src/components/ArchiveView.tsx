import React from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { RotateCcw, Trash2, ShieldAlert, Archive } from 'lucide-react';
import { motion } from 'motion/react';

export default function ArchiveView() {
  const { activeProfile, archivedItems, restoreItem, deleteItemPermanently, emptyArchive } = useProfile();
  const lang = activeProfile?.settings?.language || 'en';

  const handleEmpty = () => {
    if (window.confirm(t('clearDataConfirm', lang))) {
      emptyArchive();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4 animate-fade-in" id="archive-view">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-ink/5 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-ink/5 border border-ink/10 text-ink/75 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full select-none">
            <Archive className="w-3.5 h-3.5" />
            <span>{t('archive', lang)}</span>
          </div>
          <h2 className="text-2xl font-black font-serif italic text-ink uppercase tracking-tight">
            {t('archive', lang)} Vault
          </h2>
          <p className="text-[11px] text-ink/50 font-sans">
            Deleted schedules and logs are safely stored here offline. You can restore them or purge them permanently.
          </p>
        </div>

        {archivedItems.length > 0 && (
          <button
            onClick={handleEmpty}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full font-sans text-[10px] uppercase font-bold tracking-widest transition-all outline-hidden cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('emptyArchiveBtn', lang)}</span>
          </button>
        )}
      </div>

      {archivedItems.length === 0 ? (
        <div className="text-center py-16 bg-editorial-beige/10 border border-ink/5 rounded-3xl space-y-4">
          <div className="w-12 h-12 rounded-full bg-ink/5 flex items-center justify-center mx-auto text-ink/40">
            <Archive className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-ink/70 font-sans uppercase tracking-wider">
              {t('noArchivedItems', lang)}
            </h3>
            <p className="text-xs text-ink/40 font-sans max-w-xs mx-auto">
              Any items you delete from your calendar will temporarily rest in this archive vault.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 font-sans">
          {archivedItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
              className="bg-paper border border-ink/10 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-ink/20 transition-all shadow-xs"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full select-none border border-ink/10 ${
                    item.type === 'task' ? 'bg-indigo-50 text-indigo-700' :
                    item.type === 'reminder' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {item.type}
                  </span>
                  {item.time && (
                    <span className="text-[10px] text-ink/50 bg-ink/5 px-2 py-0.5 rounded-md">
                      {item.time}
                    </span>
                  )}
                  <span className="text-[10px] text-ink/45 font-light">
                    Scheduled: {item.dateStr}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-ink truncate">
                  {item.title}
                </h4>
                {item.description && (
                  <p className="text-[11px] text-ink/60 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                <button
                  onClick={() => restoreItem(item.id)}
                  className="p-2 hover:bg-accent-light text-accent hover:text-accent-hover rounded-xl transition-all outline-hidden cursor-pointer"
                  title={t('restoreBtn', lang)}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteItemPermanently(item.id)}
                  className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all outline-hidden cursor-pointer"
                  title={t('deletePermanentlyBtn', lang)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
