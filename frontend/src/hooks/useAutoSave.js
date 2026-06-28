import { useEffect, useRef, useCallback } from 'react';
import { useSettings } from '../context/SettingsContext';

export const useAutoSave = (value, onSave, { enabled = true, delay = 800 } = {}) => {
  const { settings } = useSettings();
  const timerRef = useRef(null);
  const lastSavedRef = useRef(JSON.stringify(value));

  const saveNow = useCallback(async () => {
    const serialized = JSON.stringify(value);
    if (serialized === lastSavedRef.current) return;
    lastSavedRef.current = serialized;
    await onSave(value);
  }, [value, onSave]);

  useEffect(() => {
    if (!enabled || !settings.autoSave) return undefined;
    if (JSON.stringify(value) === lastSavedRef.current) return undefined;

    timerRef.current = setTimeout(() => {
      saveNow();
    }, delay);

    return () => clearTimeout(timerRef.current);
  }, [value, enabled, settings.autoSave, delay, saveNow]);

  return { saveNow };
};
