import React, { createContext, useContext, useState, useEffect } from 'react';
import { CalendarItem } from '../types';
import { getInitialItems } from '../data/initialData';

export interface ProfileSettings {
  language: 'en' | 'es' | 'fr' | 'de' | 'ja' | 'hi';
  weekStart: 'sun' | 'mon';
  timeFormat: '12h' | '24h';
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  accentColor: 'slate' | 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet' | 'ocean' | 'terracotta';
  settings: ProfileSettings;
}

interface ProfileContextType {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  items: CalendarItem[];
  archivedItems: CalendarItem[];
  activityLogs: { id: string; timestamp: number; action: string }[];
  switchProfile: (id: string) => void;
  createProfile: (profile: Omit<UserProfile, 'id'>) => void;
  updateProfile: (profile: UserProfile) => void;
  deleteProfile: (id: string) => void;
  setItems: React.Dispatch<React.SetStateAction<CalendarItem[]>>;
  addItem: (item: Omit<CalendarItem, 'id' | 'createdAt'>) => void;
  updateItem: (item: CalendarItem) => void;
  deleteItem: (id: string) => void;
  toggleComplete: (id: string) => void;
  clearProfileItems: () => void;
  resetProfileItemsToSamples: () => void;
  logActivity: (action: string) => void;
  restoreItem: (id: string) => void;
  deleteItemPermanently: (id: string) => void;
  emptyArchive: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const PROFILES_KEY = 'calendar_profiles_registry';
const ACTIVE_PROFILE_ID_KEY = 'calendar_active_profile_id';

export const ACCENTS = {
  slate: { primary: '#1e293b', hover: '#0f172a', muted: '#e2e8f0', light: '#f8fafc' },
  indigo: { primary: '#4f46e5', hover: '#4338ca', muted: '#e0e7ff', light: '#eef2ff' },
  emerald: { primary: '#059669', hover: '#047857', muted: '#d1fae5', light: '#ecfdf5' },
  rose: { primary: '#e11d48', hover: '#be123c', muted: '#ffe4e6', light: '#fff1f2' },
  amber: { primary: '#d97706', hover: '#b45309', muted: '#fef3c7', light: '#fffbeb' },
  violet: { primary: '#7c3aed', hover: '#6d28d9', muted: '#ede9fe', light: '#f5f3ff' },
  ocean: { primary: '#0284c7', hover: '#0369a1', muted: '#e0f2fe', light: '#f0f9ff' },
  terracotta: { primary: '#c2410c', hover: '#9a3412', muted: '#ffedd5', light: '#fff7ed' }
};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<CalendarItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<{ id: string; timestamp: number; action: string }[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load profiles from LocalStorage on mount
  useEffect(() => {
    try {
      const storedProfilesStr = localStorage.getItem(PROFILES_KEY);
      const storedActiveId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
      
      let initialProfiles: UserProfile[] = [];
      let initialActiveId = '';

      if (storedProfilesStr) {
        initialProfiles = JSON.parse(storedProfilesStr);
      } else {
        initialProfiles = []; // 100% data-driven registry on mount (empty onboarding state)
        localStorage.setItem(PROFILES_KEY, JSON.stringify([]));
      }

      if (storedActiveId && initialProfiles.some(p => p.id === storedActiveId)) {
        initialActiveId = storedActiveId;
      } else {
        initialActiveId = initialProfiles.length > 0 ? initialProfiles[0].id : '';
        localStorage.setItem(ACTIVE_PROFILE_ID_KEY, initialActiveId);
      }

      setProfiles(initialProfiles);
      setActiveProfileId(initialActiveId);
      setIsLoaded(true);
    } catch (e) {
      console.error('Failed to parse profiles registry', e);
      setProfiles([]);
      setActiveProfileId('');
      setIsLoaded(true);
    }
  }, []);

  // Update active profile items when activeProfileId changes
  useEffect(() => {
    if (!isLoaded) return;
    if (!activeProfileId) {
      setItems([]);
      setArchivedItems([]);
      setActivityLogs([]);
      return;
    }

    const itemsKey = `calendar_items_profile_${activeProfileId}`;
    const archivedKey = `calendar_archived_profile_${activeProfileId}`;
    const logsKey = `calendar_logs_profile_${activeProfileId}`;

    try {
      const storedItemsStr = localStorage.getItem(itemsKey);
      if (storedItemsStr) {
        setItems(JSON.parse(storedItemsStr));
      } else {
        setItems([]);
        localStorage.setItem(itemsKey, JSON.stringify([]));
      }
    } catch (e) {
      console.error(`Failed to load items for profile ${activeProfileId}`, e);
      setItems([]);
    }

    try {
      const storedArchivedStr = localStorage.getItem(archivedKey);
      if (storedArchivedStr) {
        setArchivedItems(JSON.parse(storedArchivedStr));
      } else {
        setArchivedItems([]);
        localStorage.setItem(archivedKey, JSON.stringify([]));
      }
    } catch (e) {
      console.error(`Failed to load archived items for profile ${activeProfileId}`, e);
      setArchivedItems([]);
    }

    try {
      const storedLogsStr = localStorage.getItem(logsKey);
      if (storedLogsStr) {
        setActivityLogs(JSON.parse(storedLogsStr));
      } else {
        setActivityLogs([]);
        localStorage.setItem(logsKey, JSON.stringify([]));
      }
    } catch (e) {
      console.error(`Failed to load logs for profile ${activeProfileId}`, e);
      setActivityLogs([]);
    }
  }, [activeProfileId, isLoaded]);

  // Sync active items to localStorage
  useEffect(() => {
    if (!isLoaded || !activeProfileId) return;
    const itemsKey = `calendar_items_profile_${activeProfileId}`;
    try {
      localStorage.setItem(itemsKey, JSON.stringify(items));
    } catch (e) {
      console.error(`Failed to save items for profile ${activeProfileId}`, e);
    }
  }, [items, activeProfileId, isLoaded]);

  // Sync archived items to localStorage
  useEffect(() => {
    if (!isLoaded || !activeProfileId) return;
    const archivedKey = `calendar_archived_profile_${activeProfileId}`;
    try {
      localStorage.setItem(archivedKey, JSON.stringify(archivedItems));
    } catch (e) {
      console.error(`Failed to save archived items for profile ${activeProfileId}`, e);
    }
  }, [archivedItems, activeProfileId, isLoaded]);

  // Sync activity logs to localStorage
  useEffect(() => {
    if (!isLoaded || !activeProfileId) return;
    const logsKey = `calendar_logs_profile_${activeProfileId}`;
    try {
      localStorage.setItem(logsKey, JSON.stringify(activityLogs));
    } catch (e) {
      console.error(`Failed to save activity logs for profile ${activeProfileId}`, e);
    }
  }, [activityLogs, activeProfileId, isLoaded]);

  // Apply CSS custom properties dynamically based on active accent color
  useEffect(() => {
    if (!isLoaded) return;
    const active = profiles.find(p => p.id === activeProfileId);
    // Onboarding default color: slate
    const colorTheme = active ? active.accentColor : 'slate';
    const accentData = ACCENTS[colorTheme] || ACCENTS.indigo;
    const root = document.documentElement;
    root.style.setProperty('--color-accent-val', accentData.primary);
    root.style.setProperty('--color-accent-hover-val', accentData.hover);
    root.style.setProperty('--color-accent-muted-val', accentData.muted);
    root.style.setProperty('--color-accent-light-val', accentData.light);
  }, [activeProfileId, profiles, isLoaded]);

  const activeProfile = profiles.find(p => p.id === activeProfileId) || null;

  const logActivity = (action: string) => {
    if (!activeProfileId) return;
    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
      action
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const switchProfile = (id: string) => {
    if (profiles.some(p => p.id === id)) {
      setActiveProfileId(id);
      localStorage.setItem(ACTIVE_PROFILE_ID_KEY, id);
    }
  };

  const createProfile = (newProfileData: Omit<UserProfile, 'id'>) => {
    const newId = `profile-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newProfile: UserProfile = {
      ...newProfileData,
      id: newId
    };
    const updated = [...profiles, newProfile];
    setProfiles(updated);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(updated));

    // Initialize logs for this profile
    const initialLog = {
      id: `log-${Date.now()}`,
      timestamp: Date.now(),
      action: `Created profile: ${newProfileData.name}`
    };
    localStorage.setItem(`calendar_logs_profile_${newId}`, JSON.stringify([initialLog]));

    switchProfile(newId);
  };

  const updateProfile = (updatedProfile: UserProfile) => {
    const updated = profiles.map(p => p.id === updatedProfile.id ? updatedProfile : p);
    setProfiles(updated);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(updated));
    logActivity(`Updated profile settings: ${updatedProfile.name}`);
  };

  const deleteProfile = (id: string) => {
    const updated = profiles.filter(p => p.id !== id);
    setProfiles(updated);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(updated));

    // Clear calendar data for deleted profile
    localStorage.removeItem(`calendar_items_profile_${id}`);
    localStorage.removeItem(`calendar_archived_profile_${id}`);
    localStorage.removeItem(`calendar_logs_profile_${id}`);

    // Switch to first remaining profile or reset to onboarding state
    if (activeProfileId === id) {
      const nextId = updated.length > 0 ? updated[0].id : '';
      setActiveProfileId(nextId);
      localStorage.setItem(ACTIVE_PROFILE_ID_KEY, nextId);
    }
  };

  // Calendar item mutators for active profile
  const addItem = (newItemData: Omit<CalendarItem, 'id' | 'createdAt'>) => {
    const newItem: CalendarItem = {
      ...newItemData,
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: Date.now()
    };
    setItems(prev => [newItem, ...prev]);
    logActivity(`Added ${newItemData.type}: ${newItemData.title}`);
  };

  const updateItem = (updatedItem: CalendarItem) => {
    setItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    logActivity(`Updated ${updatedItem.type}: ${updatedItem.title}`);
  };

  const deleteItem = (id: string) => {
    const itemToArchive = items.find(item => item.id === id);
    if (itemToArchive) {
      setItems(prev => prev.filter(item => item.id !== id));
      setArchivedItems(prev => [itemToArchive, ...prev]);
      logActivity(`Archived ${itemToArchive.type}: ${itemToArchive.title}`);
    }
  };

  const toggleComplete = (id: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const nextCompleted = !item.completed;
        logActivity(`${nextCompleted ? 'Completed' : 'Reopened'} task: ${item.title}`);
        return {
          ...item,
          completed: nextCompleted
        };
      }
      return item;
    }));
  };

  const clearProfileItems = () => {
    setItems([]);
    logActivity("Cleared all active calendar items");
  };

  const resetProfileItemsToSamples = () => {
    setItems(getInitialItems());
    logActivity("Reset items to default samples");
  };

  const restoreItem = (id: string) => {
    const itemToRestore = archivedItems.find(item => item.id === id);
    if (itemToRestore) {
      setArchivedItems(prev => prev.filter(item => item.id !== id));
      setItems(prev => [itemToRestore, ...prev]);
      logActivity(`Restored ${itemToRestore.type}: ${itemToRestore.title}`);
    }
  };

  const deleteItemPermanently = (id: string) => {
    const itemToDelete = archivedItems.find(item => item.id === id);
    if (itemToDelete) {
      setArchivedItems(prev => prev.filter(item => item.id !== id));
      logActivity(`Permanently deleted ${itemToDelete.type}: ${itemToDelete.title}`);
    }
  };

  const emptyArchive = () => {
    setArchivedItems([]);
    logActivity("Emptied archive vault");
  };

  return (
    <ProfileContext.Provider value={{
      profiles,
      activeProfile,
      items,
      archivedItems,
      activityLogs,
      switchProfile,
      createProfile,
      updateProfile,
      deleteProfile,
      setItems,
      addItem,
      updateItem,
      deleteItem,
      toggleComplete,
      clearProfileItems,
      resetProfileItemsToSamples,
      logActivity,
      restoreItem,
      deleteItemPermanently,
      emptyArchive
    }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used within ProfileProvider');
  return context;
}
