import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { adminNav, driverNav } from './navConfig';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import BrandLogo from '../shared/BrandLogo';

export default function AppSidebar({ role = 'driver', open = false, collapsed = false, onClose }) {
  const { alerts, hazards } = useDemoData();
  const navigation = role === 'admin' ? adminNav : driverNav;
  const pendingCount = hazards.filter((hazard) => hazard.status === 'pending').length;
  const unread = alerts.filter((alert) => !alert.read).length;

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        role="presentation"
      />
      <aside id="app-sidebar" className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`} aria-label={`${role} navigation`}>
        <div className="sidebar-brand-row">
          <BrandLogo
            variant="full"
            size={38}
            tagline={role === 'admin' ? 'Administration' : 'Driver workspace'}
          />
        </div>

        <div className="sidebar-scroll">
          <div className="sidebar-group-label">{role === 'admin' ? 'Operations' : 'Drive'}</div>
          <nav>
            {navigation.map((item) => {
              const Icon = item.icon;
              const badge =
                item.alertBadge && unread
                  ? unread
                  : role === 'admin' && item.to === '/admin/hazards' && pendingCount
                    ? pendingCount
                    : null;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} strokeWidth={2.1} />
                  <span>{item.label}</span>
                  {badge ? <span className="nav-badge">{badge}</span> : null}
                </NavLink>
              );
            })}
          </nav>

          <div className="sidebar-note mt-6 rounded-lg p-3 text-[11.5px] leading-relaxed">
            <div className="sidebar-note-title mb-1 flex items-center gap-1.5 font-semibold">
              <Sparkles size={12} />
              Try the two-driver demo
            </div>
            Detect a sample hazard, plan the demo route, then mark it repaired as an admin.
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-demo-card">
            <div className="sidebar-demo-title flex items-center gap-2 text-[11.5px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e0a53a]" />
              Demo workspace
            </div>
            <p className="mt-1 text-[10.5px] leading-relaxed">
              Local demo data. Flask, YOLO, MySQL and OSRM are not connected.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
