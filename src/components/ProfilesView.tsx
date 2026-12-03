import React, { useState, useRef } from 'react';
import { useProfile, UserProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { Trash2, UserPlus, Download, Upload, Check, AlertCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

const AVATARS = ['✍️', '📅', '🚀', '🌱', '🧘', '🎨', '☕', '💼', '💡', '🌟'];
const ACCENTS_LIST: UserProfile['accentColor'][] = [
  'slate', 'indigo', 'emerald', 'rose', 'amber', 'violet', 'ocean', 'terracotta'
];

export default function ProfilesView() {
  const {
    profiles,
    activeProfile,
    items,
    switchProfile,
    createProfile,
    deleteProfile,
    updateProfile
  } = useProfile();

  const lang = activeProfile.settings.language;

  // New Profile Form State
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('✍️');
  const [newAccent, setNewAccent] = useState<UserProfile['accentColor']>('indigo');
  const [formError, setFormError] = useState('');

  // Import State
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFormError(t('errorTitleRequired', lang));
      return;
    }

    createProfile({
      name: newName.trim(),
      avatar: newAvatar,
      accentColor: newAccent,
      settings: {
        language: lang, // Inherit current language
        weekStart: 'sun',
        timeFormat: '12h'
      }
    });

    // Reset form
    setNewName('');
    setNewAvatar('✍️');
    setNewAccent('indigo');
    setFormError('');
  };

  // Export current profile data
  const handleExportData = () => {
    try {
      const exportObject = {
        version: '1.0.0',
        exportedAt: Date.now(),
        profile: {
          name: activeProfile.name,
          avatar: activeProfile.avatar,
          accentColor: activeProfile.accentColor,
          settings: activeProfile.settings
        },
        items: items
      };

      const dataStr = JSON.stringify(exportObject, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

      const exportFileDefaultName = `${activeProfile.name.toLowerCase().replace(/\s+/g, '_')}_daterakiv_backup.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (e) {
      console.error('Failed to export profile data', e);
    }
  };

  // Import profile data from JSON backup file
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportStatus(null);
    const fileReader = new FileReader();
    const files = e.target.files;
    
    if (!files || files.length === 0) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Basic schema verification
        if (!parsed.profile || !Array.isArray(parsed.items)) {
          setImportStatus({
            type: 'error',
            message: t('importError', lang)
          });
          return;
        }

        // Import as a new profile to avoid overwriting existing profile data
        const importedProfileName = `Imported: ${parsed.profile.name}`;
        
        // Create new profile context registry
        const tempId = `profile-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        const newProfile: UserProfile = {
          id: tempId,
          name: importedProfileName,
          avatar: parsed.profile.avatar || '💡',
          accentColor: parsed.profile.accentColor || 'indigo',
          settings: parsed.profile.settings || { language: 'en', weekStart: 'sun', timeFormat: '12h' }
        };

        // Write calendar items directly to localStorage using the new profile ID
        const itemsKey = `calendar_items_profile_${tempId}`;
        localStorage.setItem(itemsKey, JSON.stringify(parsed.items));

        // Registry profiles update
        const storedProfilesStr = localStorage.getItem('calendar_profiles_registry');
        let currentRegistry: UserProfile[] = [];
        if (storedProfilesStr) {
          currentRegistry = JSON.parse(storedProfilesStr);
        }
        currentRegistry.push(newProfile);
        localStorage.setItem('calendar_profiles_registry', JSON.stringify(currentRegistry));

        // Switch to the newly imported profile immediately (reloads active items)
        switchProfile(tempId);
        
        setImportStatus({
          type: 'success',
          message: t('importSuccess', lang)
        });

        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } catch (err) {
        console.error('Failed to parse import data', err);
        setImportStatus({
          type: 'error',
          message: t('importError', lang)
        });
      }
    };

    fileReader.readAsText(files[0]);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteActiveProfile = () => {
    if (profiles.length <= 1) {
      alert('You must keep at least one profile.');
      return;
    }

    if (window.confirm(t('deleteProfileConfirm', lang))) {
      deleteProfile(activeProfile.id);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="profiles-view">
      {/* LEFT COLUMN: Manage Profiles & Data Portability */}
      <div className="lg:col-span-7 space-y-8">
        
        {/* Active Profile Status */}
        <section className="bg-paper border border-ink/10 rounded-2xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 shrink-0 text-3xl opacity-10 select-none">
            {activeProfile.avatar}
          </div>

          <h3 className="font-serif font-black italic text-ink text-base mb-6 border-b border-ink/10 pb-3 flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-accent animate-pulse" />
            <span>{t('activeProfileLabel', lang)}</span>
          </h3>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="text-4xl bg-editorial-beige/40 p-4 border border-ink/15 rounded-2xl shadow-sm select-none">
              {activeProfile.avatar}
            </div>

            <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
              <h4 className="text-lg font-serif font-bold text-ink leading-tight truncate">
                {activeProfile.name}
              </h4>
              <p className="text-[10px] uppercase font-sans tracking-widest font-black text-ink/40">
                Language: {activeProfile.settings.language.toUpperCase()} | Calendar Records: {items.length}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-2">
                <span className="text-[8px] uppercase font-black tracking-widest text-ink/50 font-sans">Accent tag:</span>
                <span className="inline-block w-3.5 h-3.5 rounded-full border border-ink/10 relative shadow-xs" style={{ backgroundColor: `var(--color-accent-val)` }} />
                <span className="text-[9px] uppercase font-bold text-accent font-sans">{activeProfile.accentColor}</span>
              </div>
            </div>

            {profiles.length > 1 && (
              <button
                onClick={handleDeleteActiveProfile}
                className="px-4 py-2.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-full transition-all flex items-center justify-center gap-1.5 font-bold font-sans text-[10px] uppercase tracking-widest shrink-0 self-center"
                id="btn-delete-profile"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('deleteProfileBtn', lang)}</span>
              </button>
            )}
          </div>
        </section>

        {/* Switch Profile Selection */}
        <section className="bg-paper border border-ink/10 rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-serif font-black italic text-ink text-base mb-4">
            {t('profilesHeader', lang)}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profiles.map((p) => {
              const isActive = p.id === activeProfile.id;
              return (
                <div
                  key={p.id}
                  className={`border rounded-2xl p-4 flex justify-between items-center transition-all ${
                    isActive
                      ? 'border-accent bg-accent-light'
                      : 'border-ink/10 hover:border-ink/30 hover:bg-editorial-beige/10'
                  }`}
                  id={`profile-card-${p.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl select-none">{p.avatar}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-sans text-ink leading-tight truncate">{p.name}</div>
                      <div className="text-[8px] uppercase tracking-widest text-ink/40 font-black font-sans mt-0.5">
                        Accent: {p.accentColor}
                      </div>
                    </div>
                  </div>

                  {isActive ? (
                    <span className="text-[9px] uppercase font-black tracking-widest text-accent border border-accent/20 bg-accent/5 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 select-none">
                      <Check className="w-3 h-3" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => switchProfile(p.id)}
                      className="px-3.5 py-1 text-[9px] font-bold uppercase tracking-widest text-ink border border-ink/20 hover:bg-ink hover:text-paper rounded-full transition-all shrink-0"
                      id={`btn-switch-profile-${p.id}`}
                    >
                      {t('switchProfileBtn', lang)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Backup & Portability Section */}
        <section className="bg-paper border border-ink/10 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="font-serif font-black italic text-ink text-base">
            {t('backupRestore', lang)}
          </h3>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Export data button */}
            <button
              onClick={handleExportData}
              className="flex-1 py-2.5 bg-ink hover:bg-ink/90 text-paper rounded-full font-bold font-sans text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-transparent shadow-xs"
              id="btn-export-profile"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('exportData', lang)}</span>
            </button>

            {/* Import data file trigger */}
            <button
              onClick={triggerFileInput}
              className="flex-1 py-2.5 bg-paper hover:bg-ink hover:text-paper text-ink border border-ink/20 hover:border-transparent rounded-full font-bold font-sans text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xs"
              id="btn-import-trigger"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t('importData', lang)}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportData}
              accept=".json"
              className="hidden"
            />
          </div>

          {/* Import Status Toast banner */}
          {importStatus && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3.5 rounded-xl border flex items-start gap-2.5 font-sans text-xs ${
                importStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{importStatus.message}</span>
            </motion.div>
          )}
        </section>

      </div>

      {/* RIGHT COLUMN: Create Profile Form */}
      <div className="lg:col-span-5">
        <section className="bg-paper border border-ink/10 rounded-2xl p-5 shadow-xs">
          <h3 className="font-serif font-black italic text-ink text-base mb-4 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-ink/75" />
            <span>{t('createNewProfile', lang)}</span>
          </h3>

          <form onSubmit={handleCreateProfile} className="space-y-5">
            {/* Input Name */}
            <div>
              <label htmlFor="new-profile-name" className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-1.5 font-sans">
                {t('profileName', lang)}
              </label>
              <input
                id="new-profile-name"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="e.g. John Doe, Work Planner..."
                className={`w-full px-4 py-2.5 bg-paper border rounded-xl text-xs font-sans text-ink focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent transition-all ${
                  formError ? 'border-red-400 focus:ring-red-400' : 'border-ink/10'
                }`}
              />
              {formError && <p className="text-red-500 text-[9px] font-bold mt-1 uppercase tracking-widest font-sans">{formError}</p>}
            </div>

            {/* Avatar picker */}
            <div>
              <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2 font-sans">
                {t('chooseAvatar', lang)}
              </label>
              <div className="grid grid-cols-5 gap-2 bg-editorial-beige/30 p-2 border border-ink/10 rounded-xl">
                {AVATARS.map((emoji) => {
                  const active = newAvatar === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewAvatar(emoji)}
                      className={`text-xl p-2 rounded-lg transition-all hover:scale-105 hover:bg-paper select-none ${
                        active ? 'bg-paper border border-ink/15 scale-110 shadow-xs' : ''
                      }`}
                      id={`avatar-selector-${emoji}`}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Theme Color picker */}
            <div>
              <label className="text-[9px] font-bold uppercase tracking-widest text-ink/50 block mb-2 font-sans">
                {t('chooseAccent', lang)}
              </label>
              <div className="grid grid-cols-4 gap-2 bg-editorial-beige/30 p-2 border border-ink/10 rounded-xl justify-items-center">
                {ACCENTS_LIST.map((colorName) => {
                  const active = newAccent === colorName;
                  // Look up primary hex for inline preview rendering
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
                      onClick={() => setNewAccent(colorName)}
                      className={`w-7 h-7 rounded-full border border-ink/10 relative flex items-center justify-center transition-all ${
                        active ? 'ring-2 ring-offset-2 ring-ink scale-110 shadow-sm' : 'hover:scale-105 opacity-85'
                      }`}
                      title={colorName}
                      id={`accent-selector-${colorName}`}
                      style={{ backgroundColor: accentHex }}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="w-full py-2.5 bg-accent hover:bg-accent-hover text-paper rounded-full font-bold font-sans text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xs"
              id="btn-submit-profile"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t('createProfileBtn', lang)}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
