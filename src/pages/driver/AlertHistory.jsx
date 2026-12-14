import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellRing, CheckCheck, Route, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardTypeBadge } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { formatDateTime, relativeTime } from '../../utils/format';

const filters = [
  { value: 'all', label: 'All alerts' },
  { value: 'unread', label: 'Unread' },
  { value: 'route', label: 'Route warnings' },
  { value: 'detection', label: 'Detection alerts' },
];

export default function AlertHistory() {
  const { user } = useAuth();
  const { alerts, hazards, observations, markAlertRead, markAllAlertsRead } = useDemoData();
  const [filter, setFilter] = useState('all');
  const [selectedHazard, setSelectedHazard] = useState(null);

  const myAlerts = useMemo(
    () =>
      alerts
        .filter((alert) => alert.driver_email === user?.email)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [alerts, user?.email]
  );

  const filtered = useMemo(
    () =>
      myAlerts.filter((alert) => {
        if (filter === 'unread') return !alert.read;
        if (filter === 'route') return alert.alert_type === 'advance_route_warning';
        if (filter === 'detection') return alert.alert_type === 'immediate_detection';
        return true;
      }),
    [myAlerts, filter]
  );

  const unread = myAlerts.filter((alert) => !alert.read).length;

  const openAlert = (alert) => {
    markAlertRead(alert.alert_id);
    const hazard = hazards.find((item) => item.hazard_id === alert.hazard_id);
    if (hazard) setSelectedHazard(hazard);
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Notifications"
        title="Alert history"
        description="Review demo detection alerts and route warnings for your account. Alerts are generated locally when you submit an observation."
        actions={
          <>
            <Link to="/driver/route-planner" className="btn btn-secondary">
              <Route size={16} /> Plan route
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => markAllAlertsRead(user?.email)}
              disabled={!unread}
            >
              <CheckCheck size={16} /> Mark all read
            </button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="stat-card">
          <div className="stat-label">Alerts for this account</div>
          <div className="stat-value">{myAlerts.length}</div>
          <div className="stat-hint">Demo notifications</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unread</div>
          <div className="stat-value text-warn">{unread}</div>
          <div className="stat-hint">Highlighted below</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Route warnings</div>
          <div className="stat-value">{myAlerts.filter((alert) => alert.alert_type === 'advance_route_warning').length}</div>
          <div className="stat-hint">Advance warning type</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="segmented">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                className={filter === item.value ? 'active' : ''}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-muted">{filtered.length} shown</span>
        </div>

        <div className="divide-y divide-line">
          {filtered.length ? (
            filtered.map((alert) => {
              const hazard = hazards.find((item) => item.hazard_id === alert.hazard_id);
              const isRoute = alert.alert_type === 'advance_route_warning';
              return (
                <div
                  key={alert.alert_id}
                  className={`flex items-start gap-3 px-5 py-4 transition-colors md:px-6 ${alert.read ? '' : 'bg-surface-soft'}`}
                >
                  <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg ${isRoute ? 'bg-warn-soft text-warn' : 'bg-brand-soft text-brand-strong'}`}>
                    {isRoute ? <Route size={16} /> : <BellRing size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[12.5px] ${alert.read ? 'font-medium text-soft' : 'font-semibold text-ink'}`}>
                        {alert.message}
                      </span>
                      {!alert.read && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-label="Unread" />}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-muted">
                      <span>{isRoute ? 'Advance route warning' : 'Immediate detection alert'}</span>
                      <span>·</span>
                      <span>{formatDateTime(alert.created_at)}</span>
                      <span>·</span>
                      <span>{relativeTime(alert.created_at)}</span>
                      {hazard && (
                        <>
                          <span>·</span>
                          <HazardTypeBadge type={hazard.hazard_type} />
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                    <button
                      type="button"
                      className="link-button text-[11px]"
                      onClick={() => openAlert(alert)}
                    >
                      {hazard ? 'View hazard' : 'Mark read'}
                    </button>
                    {!alert.read && (
                      <button
                        type="button"
                        className="text-[10px] text-faint hover:text-soft"
                        onClick={() => markAlertRead(alert.alert_id)}
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              icon={Bell}
              title={filter === 'unread' ? 'No unread alerts' : 'No alerts match this filter'}
              description="Run the live detection demo or open the route planner to generate new demo activity."
              action={<Link to="/driver/detection" className="btn btn-primary btn-sm">Open live detection</Link>}
            />
          )}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <ShieldCheck size={15} className="mt-0.5 flex-shrink-0 text-ok" />
        <span>
          These notifications are stored in this browser only and are not delivered by SMS, email or push. Route
          warnings are illustrative and must not be relied on while driving.
        </span>
      </div>

      <HazardDetailDrawer
        open={Boolean(selectedHazard)}
        hazard={selectedHazard}
        observations={observations}
        onClose={() => setSelectedHazard(null)}
        onViewOnMap={() => setSelectedHazard(null)}
      />
    </div>
  );
}


