import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'taskflow_settings';

const defaultSettings = {
  soundEnabled: false,
  reducedAnimations: false,
  animationsEnabled: true,
  compactMode: false,
  autoSave: true,
  defaultPriority: 'medium',
  defaultCategory: 'General',
  lastModalTab: 'details',
  onboardingComplete: false,
  dailyGoal: 3,
  weeklyGoal: 10,
  pomodoroWork: 25,
  pomodoroShortBreak: 5,
  pomodoroLongBreak: 15,
  recentSearches: [],
  theme: 'light',
};

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback((updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const addRecentSearch = useCallback((term) => {
    if (!term.trim()) return;
    setSettings((prev) => ({
      ...prev,
      recentSearches: [term, ...prev.recentSearches.filter((s) => s !== term)].slice(0, 5),
    }));
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, addRecentSearch }),
    [settings, updateSettings, addRecentSearch]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
