import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, MapPin, Search, Users, X } from 'lucide-react';
import { adminNav, driverNav } from '../navigation/navConfig';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { HazardStatusBadge, labelize } from '../shared/Badges';

export default function SearchPalette({ open, onClose, role = 'driver' }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { hazards, users } = useDemoData();

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const navItems = role === 'admin' ? adminNav : driverNav;
  const term = query.trim().toLowerCase();

  const pageResults = useMemo(() => {
    if (!term) return navItems.slice(0, 4);
    return navItems.filter((item) => item.label.toLowerCase().includes(term));
  }, [navItems, term]);

  const hazardResults = useMemo(() => {
    const source = term
      ? hazards.filter((hazard) =>
          [
            hazard.hazard_id,
            hazard.hazard_type,
            hazard.location_label,
            hazard.status,
          ]
            .join(' ')
            .toLowerCase()
            .includes(term)
        )
      : hazards.filter((hazard) => hazard.status === 'active').slice(0, 4);
    return source.slice(0, 6);
  }, [hazards, term]);

  const userResults = useMemo(() => {
    if (role !== 'admin' || term.length < 2) return [];
    return users
      .filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(term))
      .slice(0, 4);
  }, [role, users, term]);

  if (!open) return null;

  const go = (path) => {
    onClose();
    navigate(path);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[rgba(12,26,43,0.44)] px-4 pt-[10vh] backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[620px] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[0_24px_80px_rgba(16,36,58,0.28)]"
        role="dialog"
        aria-modal="true"
        aria-label="Search DriveSafe AI"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search hazards, pages or users…"
            className="h-8 flex-1 border-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-faint"
            aria-label="Search"
          />
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {pageResults.length > 0 && (
            <div className="mb-1">
              <div className="menu-label">Pages</div>
              {pageResults.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.to} type="button" className="menu-item" onClick={() => go(item.to)}>
                    <Icon size={15} className="text-muted" />
                    <span>{item.label}</span>
                    <CornerDownLeft size={12} className="ml-auto text-faint" />
                  </button>
                );
              })}
            </div>
          )}

          {hazardResults.length > 0 && (
            <div className="mb-1">
              <div className="menu-label">Hazards</div>
              {hazardResults.map((hazard) => (
                <button
                  key={hazard.hazard_id}
                  type="button"
                  className="menu-item"
                  onClick={() =>
                    go(
                      role === 'admin'
                        ? `/admin/hazards?hazard=${hazard.hazard_id}`
                        : `/driver/hazards?hazard=${hazard.hazard_id}`
                    )
                  }
                >
                  <MapPin size={15} className="text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-ink">
                      {labelize(hazard.hazard_type)}
                      <span className="ml-2 font-normal text-muted">{hazard.hazard_id}</span>
                    </span>
                    <span className="block truncate text-[11px] text-muted">{hazard.location_label}</span>
                  </span>
                  <HazardStatusBadge status={hazard.status} />
                </button>
              ))}
            </div>
          )}

          {userResults.length > 0 && (
            <div>
              <div className="menu-label">Users</div>
              {userResults.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  className="menu-item"
                  onClick={() => go(`/admin/users?user=${encodeURIComponent(user.email)}`)}
                >
                  <Users size={15} className="text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-ink">{user.name}</span>
                    <span className="block truncate text-[11px] text-muted">{user.email}</span>
                  </span>
                  <span className="badge badge-neutral">{labelize(user.role)}</span>
                </button>
              ))}
            </div>
          )}

          {!pageResults.length && !hazardResults.length && !userResults.length && (
            <div className="px-4 py-10 text-center text-[12.5px] text-muted">
              No matching hazards, pages or users in the demo data.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-soft px-4 py-2 text-[10.5px] text-muted">
          <span>Search uses local demo records</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px]">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}

