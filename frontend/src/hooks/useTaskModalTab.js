import { useCallback } from 'react';
import { useSettings } from '../context/SettingsContext';

export const MODAL_TABS = [
  'details',
  'checklist',
  'notes',
  'pomodoro',
  'timeline',
  'attachments',
  'activity',
];

export const useTaskModalTab = () => {
  const { settings, updateSettings } = useSettings();
  const activeTab = settings.lastModalTab || 'details';

  const setActiveTab = useCallback(
    (tab) => {
      if (MODAL_TABS.includes(tab)) {
        updateSettings({ lastModalTab: tab });
      }
    },
    [updateSettings]
  );

  return { activeTab, setActiveTab };
};
