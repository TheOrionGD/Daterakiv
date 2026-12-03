import React, { useState } from 'react';
import { CalendarItem, ItemType } from '../types';
import { formatHumanDate } from '../utils/dateUtils';
import { 
  Search, 
  Notebook, 
  CheckSquare, 
  Square, 
  Bell, 
  Trash2, 
  Clock, 
  ChevronRight, 
  Smile, 
  AlertCircle, 
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';

interface ItemListProps {
  selectedDateStr: string;
  items: CalendarItem[];
  onToggleComplete: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onEditItem: (item: CalendarItem) => void;
  onSelectDate: (dateStr: string) => void;
}

const COLOR_MAPS: Record<string, { bg: string; border: string; text: string; badgeBg: string; accentBg: string }> = {
  indigo: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-accent/30 hover:bg-accent-light/10', 
    text: 'text-ink', 
    badgeBg: 'bg-indigo-500/5 text-indigo-700 border border-indigo-500/10',
    accentBg: 'bg-indigo-500/60'
  },
  emerald: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-emerald-500/30 hover:bg-emerald-500/5', 
    text: 'text-ink', 
    badgeBg: 'bg-emerald-500/5 text-emerald-700 border border-emerald-500/10',
    accentBg: 'bg-emerald-500/60'
  },
  amber: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-amber-500/30 hover:bg-amber-500/5', 
    text: 'text-ink', 
    badgeBg: 'bg-amber-500/5 text-amber-800 border border-amber-500/10',
    accentBg: 'bg-amber-500/60'
  },
  rose: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-rose-500/30 hover:bg-rose-500/5', 
    text: 'text-ink', 
    badgeBg: 'bg-rose-500/5 text-rose-700 border border-rose-500/10',
    accentBg: 'bg-rose-500/60'
  },
  blue: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-blue-500/30 hover:bg-blue-500/5', 
    text: 'text-ink', 
    badgeBg: 'bg-blue-500/5 text-blue-700 border border-blue-500/10',
    accentBg: 'bg-blue-500/60'
  },
};

export default function ItemList({
  selectedDateStr,
  items,
  onToggleComplete,
  onDeleteItem,
  onEditItem,
  onSelectDate
}: ItemListProps) {
  const { activeProfile } = useProfile();
  if (!activeProfile) return null; // Safe guard onboarding state

  const lang = activeProfile.settings.language;
  const timeFormat = activeProfile.settings.timeFormat;

  const [filter, setFilter] = useState<ItemType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Localized time formatter (12h vs 24h)
  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    if (timeFormat === '24h') return timeStr;
    try {
      const [hourStr, minStr] = timeStr.split(':');
      const hour = parseInt(hourStr, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = hour % 12 || 12;
      return `${formattedHour}:${minStr} ${ampm}`;
    } catch (e) {
      return timeStr;
    }
  };

  const isSearching = searchQuery.trim().length > 0;
  
  const filteredItems = items.filter((item) => {
    const matchesSearch = !isSearching || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDate = isSearching || item.date === selectedDateStr;
    const matchesType = filter === 'all' || item.type === filter;

    return matchesSearch && matchesDate && matchesType;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (isSearching && a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }
    
    const aComp = a.completed ? 1 : 0;
    const bComp = b.completed ? 1 : 0;
    if (aComp !== bComp) return aComp - bComp;

    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;

    return b.createdAt - a.createdAt;
  });

  const getItemIcon = (type: ItemType, completed?: boolean) => {
    switch (type) {
      case 'note':
        return <Notebook className="w-3.5 h-3.5 text-ink/70 animate-fade-in" />;
      case 'task':
        return completed ? (
          <CheckSquare className="w-3.5 h-3.5 text-accent cursor-pointer" />
        ) : (
          <Square className="w-3.5 h-3.5 text-ink/30 hover:text-accent transition-colors cursor-pointer" />
        );
      case 'reminder':
        return completed ? (
          <Bell className="w-3.5 h-3.5 text-ink/20 cursor-pointer" />
        ) : (
          <Bell className="w-3.5 h-3.5 text-accent hover:text-accent-hover transition-colors cursor-pointer animate-pulse" />
        );
    }
  };

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-4 sm:p-5 flex flex-col h-full shadow-xs" id="item-list-container">
      {/* Header and Search input alignment */}
      <div className="mb-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5">
          <div>
            <h3 className="font-serif font-black italic text-ink text-base" id="list-heading">
              {isSearching ? t('searchResults', lang) : t('agendaLogs', lang)}
            </h3>
            <p className="text-[10px] uppercase font-sans tracking-widest font-black text-ink/40 mt-1">
              {isSearching 
                ? t('foundMatches', lang, { count: filteredItems.length })
                : `${formatHumanDate(selectedDateStr)}`
              }
            </p>
          </div>

          {/* Clean Category Filters */}
          <div className="flex flex-wrap gap-0.5 bg-editorial-beige/40 border border-ink/10 p-0.5 rounded-xl font-sans text-[8px] sm:text-[8.5px] font-bold uppercase tracking-widest">
            {(['all', 'note', 'task', 'reminder'] as const).map((type) => {
              const active = filter === type;
              return (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-2.5 py-1.5 rounded-lg transition-all outline-hidden ${
                    active 
                      ? 'bg-accent text-paper shadow-sm font-black' 
                      : 'text-ink/50 hover:text-ink'
                  }`}
                  id={`filter-btn-${type}`}
                >
                  {type === 'all' ? t('all', lang) : `${t(type, lang)}s`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative font-sans text-xs">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink/45 w-3.5 h-3.5" />
          <input
            type="text"
            placeholder={t('searchPlaceholder', lang)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-12 py-1.5 sm:py-2 bg-paper border border-ink/10 rounded-xl text-xs text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent focus:bg-accent/5 transition-all shadow-inner"
            id="search-input"
          />
          {isSearching && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[9px] font-sans font-black uppercase tracking-widest text-accent hover:text-accent-hover outline-hidden"
              id="clear-search-btn"
            >
              {t('clearSearch', lang)}
            </button>
          )}
        </div>
      </div>

      {/* Structured Agenda Stream (Tighter max-height on mobile to prevent overflow) */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[280px] sm:max-h-[480px] min-h-[250px]" id="items-stream">
        <AnimatePresence initial={false}>
          {sortedItems.length > 0 ? (
            sortedItems.map((item) => {
              const theme = COLOR_MAPS[item.color] || COLOR_MAPS.indigo;
              const isCompleted = item.completed;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className={`group border rounded-xl p-2.5 sm:p-3.5 flex gap-3.5 items-start transition-all relative overflow-hidden ${theme.bg} ${theme.border}`}
                  id={`item-card-${item.id}`}
                >
                  {/* Category indicator bar */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentBg}`} />

                  {/* Icon checkbox */}
                  <div 
                    onClick={() => {
                      if (item.type !== 'note') {
                        onToggleComplete(item.id);
                      }
                    }}
                    className="mt-0.5 p-0.5 sm:p-1 hover:bg-ink/5 rounded-lg transition-colors shrink-0 animate-fade-in"
                  >
                    {getItemIcon(item.type, isCompleted)}
                  </div>

                  {/* Info details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 
                        className={`text-xs font-bold font-sans tracking-wide text-ink break-words leading-snug ${
                          isCompleted ? 'line-through text-ink/30 decoration-ink/20' : ''
                        }`}
                      >
                        {item.title}
                      </h4>
                      
                      {/* Badge labels */}
                      <div className="flex items-center gap-1 shrink-0 font-sans text-[8px] font-black tracking-widest select-none">
                        {item.time && (
                          <span className="inline-flex items-center gap-1 bg-ink/5 text-ink/65 border border-ink/10 rounded px-1.5 py-0.5">
                            <Clock className="w-3 h-3 text-accent" />
                            {formatTime(item.time)}
                          </span>
                        )}
                        <span className={`uppercase rounded px-1.5 py-0.5 ${theme.badgeBg}`}>
                          {t(item.type, lang)}
                        </span>
                      </div>
                    </div>

                    {item.description && (
                      <p 
                        className={`text-[11px] text-ink/60 mt-1 line-clamp-3 leading-relaxed break-words whitespace-pre-line ${
                          isCompleted ? 'text-ink/30' : ''
                        }`}
                      >
                        {item.description}
                      </p>
                    )}

                    {/* Target Date search tags */}
                    {isSearching && (
                      <button
                        onClick={() => onSelectDate(item.date)}
                        className="mt-2 inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-accent hover:text-accent-hover uppercase tracking-widest bg-accent-light px-2 py-0.5 rounded-md border border-accent/15 transition-all outline-hidden"
                        id={`jump-to-date-${item.id}`}
                      >
                        <span>{t('scheduledAt', lang, { date: formatHumanDate(item.date) })}</span>
                        <ChevronRight className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>

                  {/* Quick actions overlay */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pl-2 self-start shrink-0">
                    <button
                      onClick={() => onEditItem(item)}
                      className="p-1 hover:bg-ink/5 text-ink/45 hover:text-accent border border-transparent hover:border-ink/10 rounded-lg transition-all outline-hidden"
                      title={t('editItemTooltip', lang)}
                      id={`edit-item-btn-${item.id}`}
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1 hover:bg-ink/5 text-ink/35 hover:text-rose-600 border border-transparent hover:border-ink/10 rounded-lg transition-all outline-hidden"
                      title={t('deleteItemTooltip', lang)}
                      id={`delete-item-btn-${item.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-ink/20 rounded-2xl bg-editorial-beige/30"
              id="empty-list-placeholder"
            >
              {isSearching ? (
                <>
                  <AlertCircle className="w-5 h-5 text-ink/30 mb-2" />
                  <p className="text-xs font-bold text-ink font-sans uppercase tracking-widest">{t('noMatches', lang)}</p>
                  <p className="text-[10px] text-ink/50 mt-1 max-w-[200px] leading-relaxed">{t('checkSpelling', lang)}</p>
                </>
              ) : (
                <>
                  <Smile className="w-5 h-5 text-ink/30 mb-2" />
                  <p className="text-xs font-bold text-ink font-sans uppercase tracking-widest">{t('clearSlate', lang)}</p>
                  <p className="text-[9.5px] text-ink/50 mt-1 max-w-[220px] leading-relaxed">
                    {t('noItemsToday', lang, { filter: filter === 'all' ? `${t('notes', lang).toLowerCase()}, ${t('tasks', lang).toLowerCase()}, ${t('reminders', lang).toLowerCase()}` : t(filter, lang).toLowerCase() })}
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
