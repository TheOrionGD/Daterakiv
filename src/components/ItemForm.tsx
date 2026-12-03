import React, { useState, useEffect } from 'react';
import { CalendarItem, ItemType } from '../types';
import { CalendarRange, Clock, Sparkles, Plus, Check, Trash2, X } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';

interface ItemFormProps {
  selectedDateStr: string;
  onAddItem: (item: Omit<CalendarItem, 'id' | 'createdAt'>) => void;
  onUpdateItem: (item: CalendarItem) => void;
  onDeleteItem: (id: string) => void;
  editingItem: CalendarItem | null;
  onCancelEdit: () => void;
}

const TAG_COLORS = [
  { name: 'indigo', label: 'Indigo', bg: 'bg-indigo-500', text: 'text-indigo-600', border: 'border-indigo-300' },
  { name: 'emerald', label: 'Emerald', bg: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-300' },
  { name: 'amber', label: 'Amber', bg: 'bg-amber-500', text: 'text-amber-600', border: 'border-amber-300' },
  { name: 'rose', label: 'Rose', bg: 'bg-rose-500', text: 'text-rose-600', border: 'border-rose-300' },
  { name: 'blue', label: 'Blue', bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-300' }
];

export default function ItemForm({
  selectedDateStr,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  editingItem,
  onCancelEdit
}: ItemFormProps) {
  const { activeProfile } = useProfile();
  if (!activeProfile) return null; // Safe guard onboarding state

  const lang = activeProfile.settings.language;

  const [type, setType] = useState<ItemType>('note');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState('');
  const [color, setColor] = useState('indigo');
  const [error, setError] = useState('');

  // Sync with editing item
  useEffect(() => {
    if (editingItem) {
      setType(editingItem.type);
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setTime(editingItem.time || '');
      setColor(editingItem.color);
    } else {
      setTitle('');
      setDescription('');
      setTime('');
      if (type === 'note') setColor('emerald');
      else if (type === 'task') setColor('indigo');
      else if (type === 'reminder') setColor('rose');
    }
    setError('');
  }, [editingItem, selectedDateStr]);

  // Handle auto-color selection on type change (unless editing)
  const handleTypeChange = (newType: ItemType) => {
    if (editingItem) return;
    setType(newType);
    if (newType === 'note') setColor('emerald');
    else if (newType === 'task') setColor('indigo');
    else if (newType === 'reminder') setColor('rose');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('errorTitleRequired', lang));
      return;
    }

    const itemData = {
      type,
      title: title.trim(),
      description: description.trim(),
      date: selectedDateStr,
      time: (type === 'reminder' || (type === 'task' && time)) ? time : undefined,
      color,
      completed: editingItem ? editingItem.completed : false
    };

    if (editingItem) {
      onUpdateItem({
        ...editingItem,
        ...itemData
      });
    } else {
      onAddItem(itemData);
    }

    // Reset Form
    setTitle('');
    setDescription('');
    setTime('');
    setError('');
  };

  const getLocalizedPlaceholder = () => {
    switch (type) {
      case 'note':
        return {
          title: t('placeholders.noteTitle', lang),
          desc: t('placeholders.noteDesc', lang)
        };
      case 'task':
        return {
          title: t('placeholders.taskTitle', lang),
          desc: t('placeholders.taskDesc', lang)
        };
      case 'reminder':
        return {
          title: t('placeholders.reminderTitle', lang),
          desc: t('placeholders.reminderDesc', lang)
        };
    }
  };

  const placeholders = getLocalizedPlaceholder();

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-4 sm:p-5 shadow-xs" id="item-form-container">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm sm:text-base font-black italic text-ink font-serif flex items-center gap-2">
          {editingItem ? (
            <>
              <Sparkles className="w-4 h-4 text-accent animate-pulse" />
              <span>{t('editItem', lang, { type: t(editingItem.type, lang) })}</span>
            </>
          ) : (
            <>
              <CalendarRange className="w-4 h-4 text-ink/75" />
              <span>{t('documentEntry', lang)}</span>
            </>
          )}
        </h3>
        {editingItem && (
          <button
            onClick={onCancelEdit}
            className="p-1 hover:bg-ink/5 text-ink/40 hover:text-ink rounded-lg transition-all outline-hidden"
            title="Cancel"
            id="btn-cancel-edit"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Type Selector Tabs (compact text-8.5px on mobile) */}
        <div>
          <label className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5 font-sans">
            {t('categoryType', lang)}
          </label>
          <div className="grid grid-cols-3 gap-0.5 p-0.5 bg-editorial-beige/40 border border-ink/10 rounded-xl">
            {(['note', 'task', 'reminder'] as ItemType[]).map((tCode) => {
              const active = type === tCode;
              return (
                <button
                  key={tCode}
                  type="button"
                  onClick={() => handleTypeChange(tCode)}
                  className={`py-2 text-[8.5px] sm:text-[9px] font-sans font-bold uppercase tracking-widest rounded-lg transition-all outline-hidden ${
                    active
                      ? 'bg-accent text-paper shadow-sm font-black'
                      : 'text-ink/50 hover:text-ink'
                  }`}
                  id={`type-tab-${tCode}`}
                >
                  {t(tCode, lang)}s
                </button>
              );
            })}
          </div>
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="item-title" className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1 font-sans">
            {t('titleLabel', lang)}
          </label>
          <input
            id="item-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder={placeholders.title}
            className={`w-full px-3 py-2 sm:py-2.5 bg-paper border rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent transition-all ${
              error ? 'border-red-400 focus:ring-red-400' : 'border-ink/10 focus:bg-accent/5'
            }`}
          />
          {error && <p className="text-red-500 text-[9px] font-bold mt-1 uppercase tracking-widest font-sans">{error}</p>}
        </div>

        {/* Description Textarea */}
        <div>
          <label htmlFor="item-desc" className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1 font-sans">
            {t('descLabel', lang)}
          </label>
          <textarea
            id="item-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={placeholders.desc}
            className="w-full px-3 py-2 sm:py-2.5 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent focus:bg-accent/5 transition-all resize-none"
          />
        </div>

        {/* Time input */}
        {(type === 'reminder' || type === 'task') && (
          <div>
            <label htmlFor="item-time" className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-widest text-ink/50 flex items-center gap-1.5 mb-1 font-sans">
              <Clock className="w-3.5 h-3.5 text-ink/40" />
              <span>
                {t('schedTimeLabel', lang)} {type === 'task' ? t('optional', lang) : t('required', lang)}
              </span>
            </label>
            <input
              id="item-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required={type === 'reminder'}
              className="w-full px-3 py-1.5 sm:py-2 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent transition-all"
            />
          </div>
        )}

        {/* Aesthetic Color tags */}
        <div>
          <label className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5 font-sans">
            {t('aestheticTag', lang)}
          </label>
          <div className="flex items-center gap-2 select-none">
            {TAG_COLORS.map((c) => {
              const active = color === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c.name)}
                  className={`w-5.5 h-5.5 rounded-full ${c.bg} relative flex items-center justify-center transition-all outline-hidden ${
                    active ? 'ring-2 ring-offset-2 ring-ink scale-110 shadow-xs' : 'hover:scale-105 opacity-85'
                  }`}
                  title={c.label}
                  id={`color-picker-${c.name}`}
                >
                  {active && <Check className="w-3 h-3 text-white stroke-[3px]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-2 pt-1">
          {editingItem && (
            <button
              type="button"
              onClick={() => onDeleteItem(editingItem.id)}
              className="px-3.5 py-2 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-full transition-all flex items-center justify-center gap-1 font-bold font-sans text-[8.5px] sm:text-[9px] uppercase tracking-widest outline-hidden"
              title="Delete"
              id="btn-delete-item"
            >
              <Trash2 className="w-3 h-3" />
              <span>{t('delete', lang)}</span>
            </button>
          )}

          <button
            type="submit"
            className="flex-1 py-2 bg-accent hover:bg-accent-hover text-paper rounded-full font-bold font-sans text-[8.5px] sm:text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 outline-hidden shadow-xs"
            id="btn-submit-item"
          >
            {editingItem ? <Check className="w-3 h-3 font-black" /> : <Plus className="w-3 h-3 font-black" />}
            <span>
              {editingItem 
                ? t('saveChanges', lang) 
                : t('addType', lang, { type: t(type, lang) })
              }
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
