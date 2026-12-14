import React, { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sun } from 'lucide-react';
import { THEMES, usePreferences } from '../../app/providers/PreferencesProvider';

function ThemePreview({ theme }) {
  return (
    <span className={`theme-preview theme-preview--${theme}`} aria-hidden="true">
      <span className="theme-preview-sidebar" />
      <span className="theme-preview-main">
        <span className="theme-preview-card" />
        <span className="theme-preview-line" />
        <span className="theme-preview-line short" />
      </span>
      <span className="theme-preview-dot" />
    </span>
  );
}

export function ThemeChoiceList({ onSelect, className = '' }) {
  const { preferences, setPreference } = usePreferences();

  return (
    <div className={`theme-choice-grid ${className}`} role="radiogroup" aria-label="Appearance theme">
      {Object.entries(THEMES).map(([key, theme]) => {
        const active = preferences.theme === key;
        const Icon = key === 'midnight-violet' ? Moon : Sun;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            data-theme-choice={key}
            className={`theme-choice ${active ? 'active' : ''}`}
            onClick={() => {
              setPreference('theme', key);
              onSelect?.();
            }}
          >
            <ThemePreview theme={key} />
            <span className="theme-choice-copy">
              <span className="theme-choice-name">
                <Icon size={13} />
                {theme.name}
              </span>
              <span className="theme-choice-note">{theme.description}</span>
            </span>
            <span className="theme-choice-check" aria-hidden="true">
              {active ? <Check size={13} /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function ThemeSwitcher() {
  const { preferences } = usePreferences();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const activeTheme = THEMES[preferences.theme] || THEMES['midnight-violet'];
  const ActiveIcon = preferences.theme === 'midnight-violet' ? Moon : Sun;

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="theme-switcher" ref={rootRef}>
      <button
        type="button"
        className="icon-button theme-switcher-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Change theme. Current theme: ${activeTheme.name}`}
        aria-expanded={open}
        aria-haspopup="true"
        title="Change appearance"
      >
        <ActiveIcon size={18} />
        <span className={`theme-trigger-dot theme-trigger-dot--${preferences.theme}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="theme-switcher-popover" role="dialog" aria-label="Appearance">
          <div className="theme-switcher-heading">
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-ink">
              <Palette size={14} className="text-brand" /> Appearance
            </span>
            <span className="text-[10.5px] text-muted">Saved on this device</span>
          </div>
          <ThemeChoiceList onSelect={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
