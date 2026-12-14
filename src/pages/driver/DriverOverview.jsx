import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Camera,
  Map,
  MapPin,
  Route,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import StatCard from '../../components/shared/StatCard';
import EmptyState from '../../components/shared/EmptyState';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardTypeBadge, SeverityBadge } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { analyzeRoute } from '../../services/routeService';
import { formatDate, relativeTime } from '../../utils/format';
import DemoWalkthrough from '../../components/public/DemoWalkthrough';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DriverOverview() {
  const { user } = useAuth();
  const { hazards, observations, alerts } = useDemoData();
  const [selectedHazard, setSelectedHazard] = useState(null);
  const navigate = useNavigate();

  const route = useMemo(() => analyzeRoute({ hazards }).data, [hazards]);

  const myObservations = useMemo(
    () =>
      observations
        .filter((observation) => observation.driver_email === user?.email)
        .sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at)),
    [observations, user?.email]
  );

  const activeHazards = hazards.filter((hazard) => hazard.status === 'active').length;
  const pendingHazards = hazards.filter((hazard) => hazard.status === 'pending').length;
  const unreadAlerts = alerts.filter((alert) => alert.driver_email === user?.email && !alert.read).length;

  const recentObservations = myObservations.slice(0, 4);
  const warnings = route.warnings.slice(0, 3);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow={`Driver workspace · ${formatDate(new Date())}`}
        title={`${greeting()}, ${user?.name?.split(' ')[0] || 'driver'}.`}
        description="Review shared hazards, run a simulated detection, or check what lies ahead on the demo route."
        actions={
          <>
            <Link to="/driver/route-planner" className="btn btn-secondary">
              <Route size={16} /> Plan a route
            </Link>
            <Link to="/driver/detection" className="btn btn-primary">
              <Camera size={16} /> Start detection
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active hazards"
          value={activeHazards}
          hint="Shared demo dataset"
          icon={AlertTriangle}
          tone="warn"
        />
        <StatCard
          label="Warnings on demo route"
          value={route.active_hazards_ahead}
          hint={`${route.distance_km} km · ${route.corridor_m} m corridor`}
          icon={Route}
          tone="brand"
        />
        <StatCard
          label="My observations"
          value={myObservations.length}
          hint="Linked to your demo account"
          icon={Camera}
          tone="neutral"
        />
        <StatCard
          label="Unread alerts"
          value={unreadAlerts}
          hint="In-app demo notifications"
          icon={Bell}
          tone={unreadAlerts ? 'danger' : 'ok'}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Route watch</h2>
              <p className="section-note">Default demo journey · shared hazards only</p>
            </div>
            <Link to="/driver/route-planner" className="btn btn-secondary btn-sm">
              Open planner <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card-body">
            <div className="route-mini">
              <div className="route-mini-points">
                <div className="route-endpoint">
                  <span className="route-dot start" />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">From</div>
                    <div className="text-[12.5px] font-medium text-ink">{route.origin.label}</div>
                  </div>
                </div>
                <div className="route-line" />
                <div className="route-endpoint">
                  <span className="route-dot end" />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">To</div>
                    <div className="text-[12.5px] font-medium text-ink">{route.destination.label}</div>
                  </div>
                </div>
              </div>
              <div className="route-mini-stats">
                <div>
                  <div className="text-[18px] font-bold tabular text-ink">{route.distance_km} km</div>
                  <div className="text-[10px] uppercase tracking-wide text-muted">Illustrative distance</div>
                </div>
                <div>
                  <div className="text-[18px] font-bold tabular text-ink">~{route.estimated_time_min} min</div>
                  <div className="text-[10px] uppercase tracking-wide text-muted">Estimate, not live traffic</div>
                </div>
                <div>
                  <div className="text-[18px] font-bold tabular text-warn">{warnings.length}</div>
                  <div className="text-[10px] uppercase tracking-wide text-muted">Warnings ahead</div>
                </div>
              </div>
            </div>

            <div className="mt-4">
              {warnings.length ? (
                <div className="space-y-2">
                  {warnings.map((warning) => (
                    <button
                      key={warning.hazard_id}
                      type="button"
                      className="warning-row w-full text-left"
                      onClick={() => setSelectedHazard(hazards.find((hazard) => hazard.hazard_id === warning.hazard_id))}
                    >
                      <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-warn-soft text-warn">
                        <AlertTriangle size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold text-ink">{warning.message}</span>
                          <SeverityBadge severity={warning.severity} />
                        </span>
                        <span className="mt-0.5 block text-[10.5px] text-muted">
                          {warning.hazard_id} · matched to route within {route.corridor_m} m
                        </span>
                      </span>
                      <ArrowRight size={15} className="flex-shrink-0 text-faint" />
                    </button>
                  ))}
                  <p className="pt-1 text-[10.5px] leading-relaxed text-faint">
                    Distances are approximate and based on the demo route geometry. Repaired and inactive
                    hazards are excluded.
                  </p>
                </div>
              ) : (
                <EmptyState
                  icon={ShieldCheck}
                  title="No active warnings on the demo route"
                  description="Either the route is clear in the demo dataset, or all matched hazards have been repaired or marked inactive."
                  action={
                    <Link to="/driver/hazards" className="btn btn-secondary btn-sm">
                      Explore hazard map
                    </Link>
                  }
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Workspace actions</h2>
              <TrendingUp size={16} className="text-muted" />
            </div>
            <div className="mt-3 grid gap-2">
              {[
                { to: '/driver/detection', icon: Camera, label: 'Run live detection', note: 'Simulated camera pipeline' },
                { to: '/driver/hazards', icon: Map, label: 'Browse hazard map', note: 'Filter by type and status' },
                { to: '/driver/reports', icon: MapPin, label: 'Review my reports', note: `${myObservations.length} linked observations` },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex items-center gap-3 rounded-lg border border-line p-3 no-underline transition-colors hover:bg-surface-soft"
                  >
                    <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-surface-tint text-soft">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-semibold text-ink">{action.label}</span>
                      <span className="mt-0.5 block text-[10.5px] text-muted">{action.note}</span>
                    </span>
                    <ArrowRight size={14} className="text-faint" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="card-title">Dataset status</h2>
            <div className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">Active hazards</span>
                <span className="font-semibold text-ink tabular">{activeHazards}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Pending verification</span>
                <span className="font-semibold text-ink tabular">{pendingHazards}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Hazards on demo route</span>
                <span className="font-semibold text-ink tabular">{route.total_hazards_on_route}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Total shared hazards</span>
                <span className="font-semibold text-ink tabular">{hazards.length}</span>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-surface-soft p-2.5 text-[10px] leading-relaxed text-muted">
              <ShieldCheck size={12} className="mt-0.5 flex-shrink-0" />
              Sample data for Hyderabad. Not real verified reports.
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Recent observations</h2>
            <p className="section-note">Your latest demo observations and how they were matched</p>
          </div>
          <Link to="/driver/reports" className="btn btn-ghost btn-sm">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="card-body pt-0">
          {recentObservations.length ? (
            <div className="table-wrap -mx-5 md:-mx-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Observation</th>
                    <th>Hazard</th>
                    <th className="hidden sm:table-cell">Source</th>
                    <th>Result</th>
                    <th className="hidden md:table-cell">Observed</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recentObservations.map((observation) => {
                    const hazard = hazards.find((item) => item.hazard_id === observation.hazard_id);
                    return (
                      <tr key={observation.observation_id}>
                        <td>
                          <span className="mono text-ink">{observation.observation_id}</span>
                        </td>
                        <td><HazardTypeBadge type={observation.hazard_type} /></td>
                        <td className="hidden sm:table-cell text-[12px] text-muted">
                          {observation.source === 'manual' ? 'Manual report' : 'Camera'}
                        </td>
                        <td>
                          <span className={`badge ${observation.match_result === 'new_hazard' ? 'badge-info' : 'badge-ok'}`}>
                            {observation.match_result === 'new_hazard' ? 'New hazard' : 'Confirmed existing'}
                          </span>
                        </td>
                        <td className="hidden md:table-cell text-[12px] text-muted">{relativeTime(observation.observed_at)}</td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="link-button text-[11.5px]"
                            onClick={() => setSelectedHazard(hazard)}
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Camera}
              title="No observations from this account yet"
              description="Run the live detection demo to create your first shared observation."
              action={<Link to="/driver/detection" className="btn btn-primary btn-sm">Open live detection</Link>}
            />
          )}
        </div>
      </div>

      <DemoWalkthrough compact />

      <HazardDetailDrawer
        open={Boolean(selectedHazard)}
        hazard={selectedHazard}
        observations={observations}
        onClose={() => setSelectedHazard(null)}
        onViewOnMap={() => {
          const hazardId = selectedHazard?.hazard_id;
          setSelectedHazard(null);
          if (hazardId) navigate(`/driver/hazards?hazard=${hazardId}`);
        }}
      />
    </div>
  );
}
