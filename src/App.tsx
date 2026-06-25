/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CalendarItem } from './types';
import { getInitialItems } from './data/initialData';
import { formatDateString } from './utils/dateUtils';
import CalendarView from './components/CalendarView';
import ItemForm from './components/ItemForm';
import ItemList from './components/ItemList';
import StatsDashboard from './components/StatsDashboard';
import { Sparkles, Calendar, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

const LOCAL_STORAGE_KEY = 'calendar_organizer_items';

export default function App() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(formatDateString(new Date()));
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [editingItem, setEditingItem] = useState<CalendarItem | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load items from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      } else {
        const defaults = getInitialItems();
        setItems(defaults);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaults));
      }
    } catch (e) {
      console.error('Failed to load items from localStorage', e);
      // Fallback to empty array
      setItems([]);
    }
    setIsLoaded(true);
  }, []);

  // Sync to LocalStorage on changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error('Failed to save items to localStorage', e);
      }
    }
  }, [items, isLoaded]);

  // Handlers
  const handleAddItem = (newItemData: Omit<CalendarItem, 'id' | 'createdAt'>) => {
    const newItem: CalendarItem = {
      ...newItemData,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now()
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const handleUpdateItem = (updatedItem: CalendarItem) => {
    setItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (editingItem && editingItem.id === id) {
      setEditingItem(null);
    }
  };

  const handleToggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            completed: !item.completed
          };
        }
        return item;
      })
    );
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear ALL notes, tasks, and reminders from your calendar? This cannot be undone.')) {
      setItems([]);
      setEditingItem(null);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset calendar to beautiful initial sample items? Your current items will be replaced.')) {
      const defaults = getInitialItems();
      setItems(defaults);
      setEditingItem(null);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-ink selection:text-paper pb-12 font-serif" id="app-root">
      {/* Top Premium Editorial Header */}
      <header className="border-b border-ink/10 bg-paper/90 sticky top-0 z-40 backdrop-blur-md" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-ink text-paper rounded-full shadow-sm flex items-center justify-center">
              <Calendar className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black font-serif tracking-tighter uppercase text-ink leading-none">
                  Chronicle Archive
                </h1>
                <span className="text-[9px] uppercase font-bold tracking-widest bg-ink/5 text-ink/80 border border-ink/10 rounded-full px-2 py-0.5 flex items-center gap-1 font-sans">
                  <Sparkles className="w-2.5 h-2.5 text-ink/80" />
                  Local Vault
                </span>
              </div>
              <p className="text-[10px] uppercase font-sans tracking-widest font-bold opacity-50 mt-1">Calendar, tasks, & notes database</p>
            </div>
          </div>

          {/* Quick System Utilities */}
          <div className="flex items-center gap-2 font-sans">
            <button
              onClick={handleResetDefaults}
              className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-ink border border-ink/20 hover:bg-ink hover:text-paper rounded-full transition-all flex items-center gap-1.5"
              title="Reset initial example logs"
              id="btn-reset-defaults"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Load Samples</span>
            </button>
            <button
              onClick={handleClearAll}
              className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-ink border border-ink/10 hover:border-ink/30 bg-ink/5 hover:bg-ink hover:text-paper rounded-full transition-all flex items-center gap-1.5"
              title="Wipe calendar data completely"
              id="btn-wipe-data"
            >
              <AlertCircle className="w-3 h-3" />
              <span>Wipe Data</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Dynamic Dual-Column Responsive Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT CONTAINER SECTION - Productivity & Calendar Grid (Spans 7 of 12 columns) */}
          <section className="lg:col-span-7 space-y-8" id="left-section">
            {/* Stats Overview */}
            <StatsDashboard items={items} />

            {/* Interactive Calendar Grid */}
            <CalendarView
              currentDate={currentDate}
              selectedDateStr={selectedDateStr}
              items={items}
              onSelectDate={(dateStr) => {
                setSelectedDateStr(dateStr);
                setEditingItem(null); // Cancel current edit state on date select to avoid confusion
              }}
              onMonthChange={(newDate) => {
                setCurrentDate(newDate);
              }}
            />
          </section>

          {/* RIGHT CONTAINER SECTION - Item Creator Form & Agenda Details Stream (Spans 5 of 12 columns) */}
          <section className="lg:col-span-5 space-y-8" id="right-section">
            {/* Unified Creator & Editor Pane */}
            <ItemForm
              selectedDateStr={selectedDateStr}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              editingItem={editingItem}
              onCancelEdit={() => setEditingItem(null)}
            />

            {/* Agenda Details & Search Stream */}
            <ItemList
              selectedDateStr={selectedDateStr}
              items={items}
              onToggleComplete={handleToggleComplete}
              onDeleteItem={handleDeleteItem}
              onEditItem={(item) => setEditingItem(item)}
              onSelectDate={(dateStr) => {
                setSelectedDateStr(dateStr);
              }}
            />
          </section>
        </div>
      </main>

      {/* Crafted Minimal Page Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-ink/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-center font-sans text-[10px] uppercase tracking-widest font-bold opacity-50" id="main-footer">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Chronicle Workspace</span>
        </div>
        <div>Offline Client-Author Storage</div>
        <div>All Rights Reserved 2026</div>
      </footer>
    </div>
  );
}
