import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { usePreferences } from '../../app/providers/PreferencesProvider';
import { routeTitles } from '../navigation/navConfig';
import { initials, relativeTime } from '../../utils/format';
import { labelize } from '../shared/Badges';
import SearchPalette from './SearchPalette';
import ThemeSwitcher from '../shared/ThemeSwitcher';
import toast from 'react-hot-toast';

export default function TopBar({ role = 'driver', onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { alerts, markAlertRead, markAllAlertsRead, resetDemo } = useDemoData();
  const { preferences } = usePreferences();
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const topbarRef = useRef(null);

  const title = routeTitles[location.pathname] || (role === 'admin' ? 'Administration' : 'Driver workspace');

  const relevantAlerts = useMemo(() => {
    if (role === 'admin') return alerts;
    return alerts.filter((alert) => alert.driver_email === user?.email);
  }, [alerts, role, user?.email]);

  const unreadCount = relevantAlerts.filter((alert) => !alert.read).length;
  const unread = preferences.notificationBadge ? unreadCount : 0;

  useEffect(() => {
    const handleClick = (event) => {
      if (!topbarRef.current?.contains(event.target)) setOpenMenu(null);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpenMenu(null);
      const targetTag = event.target?.tagName?.toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(targetTag);
      if (!typing && (event.key === '/' || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)))) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const toggleMenu = (name) => setOpenMenu((current) => (current === name ? null : name));

  const openAlert = (alert) => {
    markAlertRead(alert.alert_id);
    setOpenMenu(null);
    navigate(role === 'admin' ? '/admin/monitoring' : '/driver/alerts');
  };

  const handleSignOut = () => {
    setOpenMenu(null);
    logout('/login');
  };

  const handleReset = () => {
    resetDemo();
    setOpenMenu(null);
    toast.success('Demo data reset to seeded sample values');
  };

  return (
    <>
      <header className="topbar" ref={topbarRef}>
        <div className="topbar-left">
          <button
            type="button"
            className="icon-button topbar-toggle"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            aria-controls="app-sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="topbar-heading">
            <div className="topbar-title">{title}</div>
            <div className="topbar-crumb">
              DriveSafe AI / {role === 'admin' ? 'Administration' : 'Driver workspace'}
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="topbar-search hidden md:flex"
            onClick={() => setSearchOpen(true)}
            aria-label="Search DriveSafe AI"
          >
            <Search size={15} />
            <span className="flex-1 text-left text-[12.5px]">Search hazards, pages...</span>
            <kbd>/</kbd>
          </button>

          <button
            type="button"
            className="icon-button md:hidden"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
          >
            <Search size={19} />
          </button>

          <div className="relative">
            <button
              type="button"
              className={`demo-pill ${openMenu === 'demo' ? 'ring-2 ring-brand/20' : ''}`}
              onClick={() => toggleMenu('demo')}
              aria-expanded={openMenu === 'demo'}
              aria-haspopup="menu"
              title="Demo data settings"
            >
              <span className="dot" />
              <span className="label">Demo data</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'demo' && (
              <div className="menu-surface" role="menu">
                <div className="menu-label">Demo mode</div>
                <div className="px-2.5 pb-2 text-[11.5px] leading-relaxed text-muted">
                  This workspace uses local sample data. Flask, YOLO, MySQL, GPS and OSRM are not connected.
                </div>
                <div className="menu-sep" />
                <button type="button" className="menu-item" onClick={handleReset} role="menuitem">
                  <RotateCcw size={15} className="text-muted" /> Reset demo data
                </button>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/about');
                  }}
                  role="menuitem"
                >
                  <Info size={15} className="text-muted" /> About the demo
                </button>
                <div className="menu-sep" />
                <button type="button" className="menu-item text-danger" onClick={handleSignOut} role="menuitem">
                  <LogOut size={15} /> Exit demo &amp; sign out
                </button>
              </div>
            )}
          </div>

          <ThemeSwitcher />

          <div className="relative">
            <button
              type="button"
              className={`icon-button ${unread ? 'has-dot' : ''}`}
              onClick={() => toggleMenu('notifications')}
              aria-label={
                preferences.notificationBadge
                  ? `Notifications${unread ? `, ${unread} unread` : ''}`
                  : 'Notifications, unread badge hidden'
              }
              aria-expanded={openMenu === 'notifications'}
              aria-haspopup="menu"
            >
              <Bell size={19} />
            </button>
            {openMenu === 'notifications' && (
              <div className="menu-surface w-[320px]" role="menu">
                <div className="flex items-center justify-between px-2.5 py-2">
                  <div className="text-[12.5px] font-semibold text-ink">Notifications</div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="link-button text-[11px]"
                      onClick={() => markAllAlertsRead(role === 'admin' ? null : user?.email)}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {!preferences.notificationBadge && (
                  <div className="px-2.5 py-2 text-[10.5px] leading-relaxed text-muted">
                    The unread badge is hidden in Settings. Alerts still appear here and in Alert History.
                  </div>
                )}
                <div className="menu-sep" />
                {relevantAlerts.length ? (
                  relevantAlerts.slice(0, 5).map((alert) => (
                    <button
                      key={alert.alert_id}
                      type="button"
                      className="menu-item items-start"
                      onClick={() => openAlert(alert)}
                      role="menuitem"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${alert.read ? 'bg-line-strong' : 'bg-brand'}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[12px] leading-snug ${alert.read ? 'text-muted' : 'font-medium text-ink'}`}>
                          {alert.message}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] text-faint">
                          {alert.alert_type === 'advance_route_warning' ? 'Route warning' : 'Detection alert'} | {relativeTime(alert.created_at)}
                        </span>
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-6 text-center text-[11.5px] text-muted">
                    No notifications yet.
                  </div>
                )}
                <div className="menu-sep" />
                <button
                  type="button"
                  className="menu-item text-brand-strong"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate(role === 'admin' ? '/admin/monitoring' : '/driver/alerts');
                  }}
                >
                  View all notifications
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              className="user-chip"
              onClick={() => toggleMenu('profile')}
              aria-expanded={openMenu === 'profile'}
              aria-haspopup="menu"
            >
              <span className="avatar">{initials(user?.name)}</span>
              <span className="user-meta min-w-0 text-left">
                <span className="block max-w-[140px] truncate text-[12px] font-semibold text-ink">
                  {user?.name || 'Demo user'}
                </span>
                <span className="block text-[10.5px] text-muted">{labelize(user?.role)}</span>
              </span>
              <ChevronDown size={13} className="hidden text-muted md:block" />
            </button>
            {openMenu === 'profile' && (
              <div className="menu-surface w-[240px]" role="menu">
                <div className="px-2.5 py-2">
                  <div className="text-[12.5px] font-semibold text-ink">{user?.name || 'Demo user'}</div>
                  <div className="mt-0.5 truncate text-[11px] text-muted">{user?.email}</div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-surface-tint px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-soft">
                    <ShieldCheck size={10} /> {labelize(user?.role)}
                  </div>
                </div>
                <div className="menu-sep" />
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate(role === 'admin' ? '/admin/settings' : '/driver/settings');
                  }}
                  role="menuitem"
                >
                  <Settings size={15} className="text-muted" /> Account settings
                </button>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/about');
                  }}
                  role="menuitem"
                >
                  <Info size={15} className="text-muted" /> How it works
                </button>
                <div className="menu-sep" />
                <button type="button" className="menu-item text-danger" onClick={handleSignOut} role="menuitem">
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} role={role} />
    </>
  );
}
