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
    border: 'border-ink/10 hover:border-ink/20', 
    text: 'text-ink', 
    badgeBg: 'bg-ink/5 text-ink/70',
    accentBg: 'bg-ink/40'
  },
  emerald: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-ink/20', 
    text: 'text-ink', 
    badgeBg: 'bg-emerald-500/5 text-emerald-700',
    accentBg: 'bg-emerald-500/50'
  },
  amber: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-ink/20', 
    text: 'text-ink', 
    badgeBg: 'bg-amber-500/5 text-amber-800',
    accentBg: 'bg-amber-500/50'
  },
  rose: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-ink/20', 
    text: 'text-ink', 
    badgeBg: 'bg-rose-500/5 text-rose-700',
    accentBg: 'bg-rose-500/50'
  },
  blue: { 
    bg: 'bg-paper', 
    border: 'border-ink/10 hover:border-ink/20', 
    text: 'text-ink', 
    badgeBg: 'bg-blue-500/5 text-blue-700',
    accentBg: 'bg-blue-500/50'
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
  const [filter, setFilter] = useState<ItemType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Determine items to display
  const isSearching = searchQuery.trim().length > 0;
  
  const filteredItems = items.filter((item) => {
    // If searching, we search across ALL dates
    const matchesSearch = !isSearching || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDate = isSearching || item.date === selectedDateStr;
    const matchesType = filter === 'all' || item.type === filter;

    return matchesSearch && matchesDate && matchesType;
  });

  // Sort items: incomplete tasks/reminders first, then time, then created timestamp
  const sortedItems = [...filteredItems].sort((a, b) => {
    // If we're searching, sort by date first
    if (isSearching && a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }
    
    // Sort completed items to the bottom
    const aComp = a.completed ? 1 : 0;
    const bComp = b.completed ? 1 : 0;
    if (aComp !== bComp) return aComp - bComp;

    // Sort by time if available
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;

    // Otherwise sort by newest created
    return b.createdAt - a.createdAt;
  });

  const getItemIcon = (type: ItemType, completed?: boolean) => {
    switch (type) {
      case 'note':
        return <Notebook className="w-4 h-4 text-ink/70" />;
      case 'task':
        return completed ? (
          <CheckSquare className="w-4 h-4 text-ink cursor-pointer" />
        ) : (
          <Square className="w-4 h-4 text-ink/30 hover:text-ink transition-colors cursor-pointer" />
        );
      case 'reminder':
        return completed ? (
          <Bell className="w-4 h-4 text-ink/20 cursor-pointer" />
        ) : (
          <Bell className="w-4 h-4 text-ink hover:text-ink transition-colors cursor-pointer" />
        );
    }
  };

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-5 flex flex-col h-full" id="item-list-container">
      {/* Header and Search */}
      <div className="mb-5 space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-serif font-black italic text-ink text-base" id="list-heading">
              {isSearching ? 'Search Results' : 'Agenda & Logs'}
            </h3>
            <p className="text-[10px] uppercase font-sans tracking-widest font-bold text-ink/40 mt-1">
              {isSearching 
                ? `Found ${filteredItems.length} matches across archive` 
                : `${formatHumanDate(selectedDateStr)}`
              }
            </p>
          </div>

          {/* Quick Category Filters */}
          <div className="flex flex-wrap gap-1 bg-editorial-beige/40 border border-ink/10 p-1 rounded-xl">
            {(['all', 'note', 'task', 'reminder'] as const).map((type) => {
              const active = filter === type;
              return (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-3 py-1 text-[9px] font-sans font-bold uppercase tracking-widest rounded-lg transition-all ${
                    active 
                      ? 'bg-ink text-paper shadow-sm' 
                      : 'text-ink/40 hover:text-ink'
                  }`}
                  id={`filter-btn-${type}`}
                >
                  {type === 'all' ? 'All' : `${type}s`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink/45 w-3.5 h-3.5" />
          <input
            type="text"
            placeholder="Search notes, tasks, & reminders across all days..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-ink focus:border-ink focus:bg-ink/[0.01] transition-all"
            id="search-input"
          />
          {isSearching && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[10px] font-sans font-bold uppercase tracking-widest text-ink/40 hover:text-ink"
              id="clear-search-btn"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Items Stream */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[480px] min-h-[250px]" id="items-stream">
        <AnimatePresence initial={false}>
          {sortedItems.length > 0 ? (
            sortedItems.map((item) => {
              const theme = COLOR_MAPS[item.color] || COLOR_MAPS.indigo;
              const isCompleted = item.completed;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`group border rounded-2xl p-4 flex gap-3.5 items-start transition-all ${theme.bg} ${theme.border} relative overflow-hidden`}
                  id={`item-card-${item.id}`}
                >
                  {/* Category Accent Left Indicator Bar */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentBg}`} />

                  {/* Icon Checkbox / Circle */}
                  <div 
                    onClick={() => {
                      if (item.type !== 'note') {
                        onToggleComplete(item.id);
                      }
                    }}
                    className="mt-0.5 p-1 hover:bg-ink/5 rounded-lg transition-colors shrink-0"
                  >
                    {getItemIcon(item.type, isCompleted)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 
                        className={`text-xs font-bold font-sans tracking-wide text-ink break-words ${
                          isCompleted ? 'line-through text-ink/30 decoration-ink/20' : ''
                        }`}
                      >
                        {item.title}
                      </h4>
                      
                      {/* Badge / Metadata */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.time && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-ink/5 text-ink/60 border border-ink/5 rounded-lg px-1.5 py-0.5">
                            <Clock className="w-3 h-3 text-ink/40" />
                            {item.time}
                          </span>
                        )}
                        <span className={`text-[9px] uppercase font-extrabold tracking-widest rounded-md px-1.5 py-0.5 ${theme.badgeBg}`}>
                          {item.type}
                        </span>
                      </div>
                    </div>

                    {item.description && (
                      <p 
                        className={`text-xs text-ink/60 mt-1.5 line-clamp-3 leading-relaxed break-words whitespace-pre-line ${
                          isCompleted ? 'text-ink/30' : ''
                        }`}
                      >
                        {item.description}
                      </p>
                    )}

                    {/* Show Scheduled Date if Searching */}
                    {isSearching && (
                      <button
                        onClick={() => onSelectDate(item.date)}
                        className="mt-2.5 inline-flex items-center gap-1 text-[9px] font-sans font-bold text-ink/80 hover:text-ink uppercase tracking-widest bg-ink/5 px-2.5 py-1 rounded-full border border-ink/10 transition-all"
                        id={`jump-to-date-${item.id}`}
                      >
                        <span>Scheduled: {formatHumanDate(item.date)}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Quick Action Overlay */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pl-2 self-start shrink-0">
                    <button
                      onClick={() => onEditItem(item)}
                      className="p-1.5 hover:bg-ink/5 text-ink/50 hover:text-ink border border-transparent hover:border-ink/10 rounded-lg shadow-xs transition-all"
                      title="Edit Item"
                      id={`edit-item-btn-${item.id}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1.5 hover:bg-ink/5 text-ink/40 hover:text-rose-600 border border-transparent hover:border-ink/10 rounded-lg shadow-xs transition-all"
                      title="Delete Item"
                      id={`delete-item-btn-${item.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
                  <AlertCircle className="w-6 h-6 text-ink/30 mb-2" />
                  <p className="text-xs font-bold text-ink font-sans uppercase tracking-widest">No matches found</p>
                  <p className="text-[10px] text-ink/50 mt-1 max-w-[200px] leading-relaxed">Try checking your spelling or search for other terms.</p>
                </>
              ) : (
                <>
                  <Smile className="w-6 h-6 text-ink/30 mb-2" />
                  <p className="text-xs font-bold text-ink font-sans uppercase tracking-widest">Clear slate for today</p>
                  <p className="text-[10px] text-ink/50 mt-1 max-w-[200px] leading-relaxed">
                    No {filter === 'all' ? 'notes, tasks, or reminders' : filter + 's'} scheduled for this day yet. Add one above!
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
