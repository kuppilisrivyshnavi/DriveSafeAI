import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'drivesafe-preferences-v1';

export const THEMES = {
  'midnight-violet': {
    name: 'Midnight Violet',
    shortName: 'Midnight',
    description: 'Low-glare violet surfaces for night driving.',
  },
  'clean-light': {
    name: 'Clean Light',
    shortName: 'Daylight',
    description: 'Bright lavender-white surfaces for daylight use.',
  },
};

const DEFAULTS = {
  theme: 'midnight-violet',
  notificationBadge: true,
  showBoundingBox: true,
  includeNotes: true,
  safetyReminders: true,
  confidenceThreshold: 0.35,
  soundAlerts: false,
  preferredCameraId: '',
};

export const CONFIDENCE_OPTIONS = [
  { value: 0.25, label: '25% — high recall' },
  { value: 0.35, label: '35% — sensitive' },
  { value: 0.5, label: '50% — balanced' },
  { value: 0.75, label: '75% — strict' },
];

const BOOLEAN_KEYS = [
  'notificationBadge',
  'showBoundingBox',
  'includeNotes',
  'safetyReminders',
  'soundAlerts',
];

const THRESHOLD_VALUES = CONFIDENCE_OPTIONS.map((option) => option.value);

const PreferencesContext = createContext(null);

function loadPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULTS,
      ...Object.fromEntries(
        BOOLEAN_KEYS.map((key) => [
          key,
          typeof parsed?.[key] === 'boolean' ? parsed[key] : DEFAULTS[key],
        ])
      ),
      theme: THEMES[parsed?.theme] ? parsed.theme : DEFAULTS.theme,
      confidenceThreshold: THRESHOLD_VALUES.includes(Number(parsed?.confidenceThreshold))
        ? Number(parsed.confidenceThreshold)
        : DEFAULTS.confidenceThreshold,
      preferredCameraId:
        typeof parsed?.preferredCameraId === 'string' && parsed.preferredCameraId.length <= 200
          ? parsed.preferredCameraId
          : DEFAULTS.preferredCameraId,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function usePreferences() {
  return useContext(PreferencesContext);
}

export default function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(loadPreferences);

  useEffect(() => {
    const theme = THEMES[preferences.theme] ? preferences.theme : DEFAULTS.theme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme =
      theme === 'midnight-violet' ? 'dark' : 'light';
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute(
        'content',
        theme === 'midnight-violet' ? '#0b0914' : '#f6f4fb'
      );
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Preferences remain in memory when storage is unavailable.
    }
  }, [preferences]);

  const setPreference = useCallback((key, value) => {
    setPreferences((current) =>
      current[key] === value ? current : { ...current, [key]: value }
    );
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences({ ...DEFAULTS });
  }, []);

  const value = useMemo(
    () => ({ preferences, setPreference, resetPreferences }),
    [preferences, setPreference, resetPreferences]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}