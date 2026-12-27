import { useState, useEffect } from 'react';

export interface Preferences {
  weightUnit: 'kg' | 'lb';
  heightUnit: 'cm' | 'ft';
  weekStart: 'monday' | 'sunday';
  timezone: string;
  compactCards: boolean;
}

const STORAGE_KEY = 'life365_prefs';

const DEFAULT_PREFS: Preferences = {
  weightUnit: 'kg',
  heightUnit: 'cm',
  weekStart: 'monday',
  timezone: 'Asia/Kolkata',
  compactCards: false,
};

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {
      // ignore parse errors
    }
    return DEFAULT_PREFS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  const updatePref = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  return { prefs, updatePref };
}
