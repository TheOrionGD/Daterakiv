/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProfileProvider, useProfile, UserProfile } from './context/ProfileContext';
import FloatingDock, { TabType } from './components/FloatingDock';
import LandingView from './components/LandingView';
import CalendarView from './components/CalendarView';
import ItemForm from './components/ItemForm';
import ItemList from './components/ItemList';
import StatsDashboard from './components/StatsDashboard';
import DashboardView from './components/DashboardView';
import ProfilesView from './components/ProfilesView';
import SettingsView from './components/SettingsView';
import ArchiveView from './components/ArchiveView';
import ActivityLogsView from './components/ActivityLogsView';
import HelpView from './components/HelpView';
import TrendsView from './components/TrendsView';
import FocusView from './components/FocusView';
import { formatDateString } from './utils/dateUtils';
import { Sparkles, UserPlus, Check } from 'lucide-react';
import { t } from './utils/i18n';

const AVATARS = ['✍️', '📅', '🚀', '🌱', '🧘', '🎨', '☕', '💼', '💡', '🌟'];
const ACCENTS_LIST: UserProfile['accentColor'][] = [
  'slate', 'indigo', 'emerald', 'rose', 'amber', 'violet', 'ocean', 'terracotta'
];

function AppContent() {
  const {
    activeProfile,
    items,
    addItem,
    updateItem,
    deleteItem,
    toggleComplete,
    createProfile
  } = useProfile();

  // Navigation dock switches active tab. Home landing view is the default.
  const [activeTab, setActiveTab] = useState<TabType>('landing');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(formatDateString(new Date()));
  const [editingItem, setEditingItem] = useState<any>(null);

  // Onboarding On-First-Load Form state (Enforces 100% data-driven experience)
  const [profileName, setProfileName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('✍️');
  const [profileAccent, setProfileAccent] = useState<UserProfile['accentColor']>('indigo');
  const [onboardingError, setOnboardingError] = useState('');

  const handleSelectDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setEditingItem(null);
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      setOnboardingError('Please provide a profile name');
      return;
    }
    createProfile({
      name: profileName.trim(),
      avatar: profileAvatar,
      accentColor: profileAccent,
      settings: {
        language: 'en', // Default initialization locale
        weekStart: 'sun',
        timeFormat: '12h'
      }
    });
  };

  // If no profile exists, render the premium onboarding registration screen (tightened padding on mobile)
  if (!activeProfile) {
    return (
      <div className="min-h-screen bg-paper text-ink flex flex-col justify-center items-center px-3 py-6 sm:px-4 sm:py-12 font-serif selection:bg-accent selection:text-paper" id="onboarding-root">
        <div className="w-full max-w-md bg-paper border border-ink/10 rounded-3xl p-5 sm:p-8 shadow-xl space-y-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 text-3xl opacity-5 select-none font-sans">
            ✍️
          </div>

          <div className="text-center space-y-1.5 select-none">
            <div className="inline-flex items-center gap-1 bg-accent/10 border border-accent/25 text-accent text-[9px] uppercase font-bold tracking-widest px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Daterakiv System</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black italic text-ink tracking-tight uppercase leading-none">
              Initialize Vault
            </h2>
            <p className="text-[11px] sm:text-xs text-ink/50 font-sans leading-relaxed">
              Create your initial local profile. Your calendar records will remain isolated, client-side, and data-driven.
            </p>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="space-y-4 font-sans text-left">
            <div>
              <label htmlFor="onboarding-name" className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5">
                Profile Name
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={profileName}
                onChange={(e) => {
                  setProfileName(e.target.value);
                  if (onboardingError) setOnboardingError('');
                }}
                placeholder="e.g. John Doe, Work Vault..."
                className="w-full px-4 py-2.5 bg-paper border border-ink/10 rounded-xl text-xs text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent transition-all"
              />
              {onboardingError && <p className="text-red-500 text-[9px] font-bold mt-1 uppercase tracking-widest">{onboardingError}</p>}
            </div>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2">
                Choose Avatar Emoji
              </label>
              <div className="grid grid-cols-5 gap-1.5 bg-editorial-beige/30 p-1.5 border border-ink/10 rounded-xl justify-items-center">
                {AVATARS.map((emoji) => {
                  const active = profileAvatar === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setProfileAvatar(emoji)}
                      className={`text-xl p-1 rounded-lg transition-all hover:scale-105 hover:bg-paper select-none outline-hidden ${active ? 'bg-paper border border-ink/15 scale-110 shadow-xs' : ''
                        }`}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2">
                Choose Theme Accent
              </label>
              <div className="grid grid-cols-4 gap-1.5 bg-editorial-beige/30 p-1.5 border border-ink/10 rounded-xl justify-items-center select-none font-sans">
                {ACCENTS_LIST.map((colorName) => {
                  const active = profileAccent === colorName;
                  const accentHex = colorName === 'slate' ? '#1e293b' :
                    colorName === 'indigo' ? '#4f46e5' :
                      colorName === 'emerald' ? '#059669' :
                        colorName === 'rose' ? '#e11d48' :
                          colorName === 'amber' ? '#d97706' :
                            colorName === 'violet' ? '#7c3aed' :
                              colorName === 'ocean' ? '#0284c7' : '#c2410c';

                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setProfileAccent(colorName)}
                      className={`w-7 h-7 rounded-full border border-ink/10 relative flex items-center justify-center transition-all outline-hidden ${active ? 'ring-2 ring-offset-2 ring-ink scale-110 shadow-sm' : 'hover:scale-105 opacity-85'
                        }`}
                      style={{ backgroundColor: accentHex }}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-accent hover:bg-accent-hover text-paper rounded-full font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xs outline-hidden"
            >
              <UserPlus className="w-4 h-4" />
              <span>Initialize Profile</span>
            </button>
          </form>

          {/* Development Team Credits */}
          <div className="pt-2 text-center select-none border-t border-ink/5 pt-4">
            <p className="text-[9px] font-sans uppercase font-bold tracking-widest text-ink/35">
              Developed by  Arjun | Godfrey 
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink pb-28 font-serif selection:bg-accent selection:text-paper" id="app-root">
      {/* Main Tabbed Content Workspace Frame without structural headers/footers (Tighter horizontal spacing on mobile) */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 pt-4 sm:pt-8 min-h-[500px]">
        {activeTab === 'landing' && (
          <LandingView onEnter={() => setActiveTab('calendar')} />
        )}

        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 animate-fade-in">
            {/* Left Section: Stats Overview & Calendar Grids */}
            <section className="lg:col-span-7 space-y-4 sm:space-y-8" id="left-section">
              <StatsDashboard items={items} />
              <CalendarView
                currentDate={currentDate}
                selectedDateStr={selectedDateStr}
                items={items}
                onSelectDate={handleSelectDate}
                onMonthChange={setCurrentDate}
              />
            </section>

            {/* Right Section: Form Entry Creator & List Stream */}
            <section className="lg:col-span-5 space-y-4 sm:space-y-8" id="right-section">
              <ItemForm
                selectedDateStr={selectedDateStr}
                onAddItem={addItem}
                onUpdateItem={updateItem}
                onDeleteItem={deleteItem}
                editingItem={editingItem}
                onCancelEdit={() => setEditingItem(null)}
              />
              <ItemList
                selectedDateStr={selectedDateStr}
                items={items}
                onToggleComplete={toggleComplete}
                onDeleteItem={deleteItem}
                onEditItem={setEditingItem}
                onSelectDate={handleSelectDate}
              />
            </section>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView onSelectDate={handleSelectDate} setActiveTab={setActiveTab} />
        )}

        {activeTab === 'trends' && (
          <TrendsView />
        )}

        {activeTab === 'focus' && (
          <FocusView />
        )}

        {activeTab === 'archive' && (
          <ArchiveView />
        )}

        {activeTab === 'logs' && (
          <ActivityLogsView />
        )}

        {activeTab === 'profiles' && (
          <ProfilesView />
        )}

        {activeTab === 'settings' && (
          <SettingsView />
        )}

        {activeTab === 'help' && (
          <HelpView />
        )}
      </main>

      {/* Floating Navigation Dock (macOS Style, overlays bottom center) */}
      <FloatingDock activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <AppContent />
    </ProfileProvider>
  );
}
