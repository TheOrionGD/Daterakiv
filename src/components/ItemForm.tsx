import React, { useState, useEffect } from 'react';
import { CalendarItem, ItemType } from '../types';
import { CalendarRange, Clock, Sparkles, Plus, Check, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ItemFormProps {
  selectedDateStr: string;
  onAddItem: (item: Omit<CalendarItem, 'id' | 'createdAt'>) => void;
  onUpdateItem: (item: CalendarItem) => void;
  onDeleteItem: (id: string) => void;
  editingItem: CalendarItem | null;
  onCancelEdit: () => void;
}

const COLORS = [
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
      // Set sensible defaults based on current category
      setTitle('');
      setDescription('');
      setTime('');
      // Set default color based on type
      if (type === 'note') setColor('emerald');
      else if (type === 'task') setColor('indigo');
      else if (type === 'reminder') setColor('rose');
    }
    setError('');
  }, [editingItem, selectedDateStr]);

  // Handle auto-color selection on type change (unless editing)
  const handleTypeChange = (newType: ItemType) => {
    if (editingItem) return; // Keep current edit settings
    setType(newType);
    if (newType === 'note') setColor('emerald');
    else if (newType === 'task') setColor('indigo');
    else if (newType === 'reminder') setColor('rose');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title');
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

  const getPlaceholder = () => {
    switch (type) {
      case 'note':
        return {
          title: 'e.g., Grocery list, Design brainstorming...',
          desc: 'Write down details, descriptions, ideas or meeting logs...'
        };
      case 'task':
        return {
          title: 'e.g., Deploy codebase, Buy groceries...',
          desc: 'Describe what needs to be done. Mark as complete when finished.'
        };
      case 'reminder':
        return {
          title: 'e.g., Doctor checkup, Water the plants...',
          desc: 'Set an alert for a specific time to keep track of critical events.'
        };
    }
  };

  const placeholders = getPlaceholder();

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-5" id="item-form-container">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-black italic text-ink font-serif flex items-center gap-2">
          {editingItem ? (
            <>
              <Sparkles className="w-4 h-4 text-ink/70" />
              <span>Edit {editingItem.type}</span>
            </>
          ) : (
            <>
              <CalendarRange className="w-4 h-4 text-ink/70" />
              <span>Document Entry</span>
            </>
          )}
        </h3>
        {editingItem && (
          <button
            onClick={onCancelEdit}
            className="p-1.5 hover:bg-ink/5 text-ink/40 hover:text-ink rounded-lg transition-all"
            title="Cancel Editing"
            id="btn-cancel-edit"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector Tabs */}
        <div>
          <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2 font-sans">Category Type</label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-editorial-beige/40 border border-ink/10 rounded-xl">
            {(['note', 'task', 'reminder'] as ItemType[]).map((t) => {
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`py-2 text-[10px] font-sans font-bold uppercase tracking-widest rounded-lg transition-all ${
                    active
                      ? 'bg-ink text-paper shadow-sm'
                      : 'text-ink/50 hover:text-ink'
                  }`}
                  id={`type-tab-${t}`}
                >
                  {t}s
                </button>
              );
            })}
          </div>
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="item-title" className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5 font-sans">Title</label>
          <input
            id="item-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder={placeholders.title}
            className={`w-full px-4 py-2.5 bg-paper border rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-ink focus:border-ink transition-all ${
              error ? 'border-red-400 focus:ring-red-400' : 'border-ink/10 focus:bg-ink/[0.01]'
            }`}
          />
          {error && <p className="text-red-500 text-[9px] font-bold mt-1 uppercase tracking-widest font-sans">{error}</p>}
        </div>

        {/* Description Textarea */}
        <div>
          <label htmlFor="item-desc" className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5 font-sans">Description / Details</label>
          <textarea
            id="item-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={placeholders.desc}
            className="w-full px-4 py-2.5 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-ink focus:border-ink focus:bg-ink/[0.01] transition-all resize-none"
          />
        </div>

        {/* Time input (Only for Tasks/Reminders) */}
        {(type === 'reminder' || type === 'task') && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="item-time" className="text-[9px] font-bold uppercase tracking-widest text-ink/50 flex items-center gap-1.5 mb-1.5 font-sans">
                <Clock className="w-3.5 h-3.5 text-ink/40" />
                <span>Set Scheduled Time {type === 'task' ? '(Optional)' : '(Required)'}</span>
              </label>
              <input
                id="item-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required={type === 'reminder'}
                className="w-full px-4 py-2 bg-paper border border-ink/10 rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-ink focus:bg-ink/[0.01] transition-all"
              />
            </div>
          </div>
        )}

        {/* Color Palette */}
        <div>
          <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2 font-sans">Aesthetic Tag Accent</label>
          <div className="flex items-center gap-2">
            {COLORS.map((c) => {
              const active = color === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c.name)}
                  className={`w-6 h-6 rounded-full ${c.bg} relative flex items-center justify-center transition-all ${
                    active ? 'ring-2 ring-offset-2 ring-ink scale-110' : 'hover:scale-105 opacity-85'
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

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {editingItem && (
            <button
              type="button"
              onClick={() => onDeleteItem(editingItem.id)}
              className="px-4 py-2.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-full transition-all flex items-center justify-center gap-1.5 font-bold font-sans text-[10px] uppercase tracking-widest"
              title="Delete Item"
              id="btn-delete-item"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="submit"
            className="flex-1 py-2.5 bg-ink hover:bg-ink/90 text-paper rounded-full font-bold font-sans text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
            id="btn-submit-item"
          >
            {editingItem ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{editingItem ? 'Save Changes' : `Add ${type}`}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
