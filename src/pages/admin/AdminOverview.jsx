import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Database,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '../../components/shared/PageHeader';
import StatCard from '../../components/shared/StatCard';
import HazardMapView from '../../components/map/HazardMapView';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardTypeBadge } from '../../components/shared/Badges';
import EmptyState from '../../components/shared/EmptyState';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { getIntegrationRow, statusStripKeys } from '../../config/runtime';
import { demoArea } from '../../data/demoConfig';
import { hazardStatuses, hazardTypes } from '../../data/mockHazards';
import { relativeTime } from '../../utils/format';

const STATUS_TONE = {
  ok: 'text-ok',
  danger: 'text-danger',
  repair: 'text-repair',
  neutral: 'text-muted',
};

const STATUS_COLORS = {
  active: 'var(--success)',
  pending: 'var(--warning)',
  under_repair: 'var(--repair)',
  repaired: 'var(--text-muted)',
  inactive: 'var(--border-strong)',
};

export default function AdminOverview() {
  const { hazards, observations, alerts, users } = useDemoData();
  const [selectedHazard, setSelectedHazard] = useState(null);

  const active = hazards.filter((hazard) => hazard.status === 'active').length;
  const pending = hazards.filter((hazard) => hazard.status === 'pending').length;
  const underRepair = hazards.filter((hazard) => hazard.status === 'under_repair').length;
  const repaired = hazards.filter((hazard) => hazard.status === 'repaired').length;
  const activeUsers = users.filter((user) => user.isActive !== false).length;
  const unreadAlerts = alerts.filter((alert) => !alert.read).length;

  const typeData = useMemo(
    () =>
      hazardTypes.map((type) => ({
        name: type.short,
        full: type.label,
        count: hazards.filter((hazard) => hazard.hazard_type === type.value).length,
        color: type.color,
      })),
    [hazards]
  );

  const statusData = useMemo(
    () =>
      hazardStatuses
        .map((status) => ({
          name: status.label,
          value: hazards.filter((hazard) => hazard.status === status.value).length,
          color: STATUS_COLORS[status.value],
        }))
        .filter((item) => item.value > 0),
    [hazards]
  );

  const pendingHazards = hazards
    .filter((hazard) => hazard.status === 'pending')
    .sort((a, b) => new Date(a.first_detected_at) - new Date(b.first_detected_at))
    .slice(0, 5);

  const recentObservations = observations
    .slice()
    .sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at))
    .slice(0, 5);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration"
        title="Operations overview"
        description="A sample-data view of hazard verification, repair status and shared observations. No backend or live feed is connected."
        actions={
          <>
            <Link to="/admin/analytics" className="btn btn-secondary">
              <Activity size={16} /> Analytics
            </Link>
            <Link to="/admin/hazards" className="btn btn-primary">
              <ClipboardList size={16} /> Manage hazards
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active hazards" value={active} hint="Excluded if repaired/inactive" icon={AlertTriangle} tone="ok" />
        <StatCard label="Pending verification" value={pending} hint="Needs admin review" icon={ClipboardList} tone="warn" />
        <StatCard label="Under repair" value={underRepair} hint="Still warns on routes" icon={Wrench} tone="repair" />
        <StatCard label="Observations" value={observations.length} hint="Shared demo records" icon={Database} tone="brand" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Hazard map snapshot</h2>
              <p className="section-note">{demoArea.name} · all demo hazard statuses shown</p>
            </div>
            <Link to="/admin/hazards" className="btn btn-ghost btn-sm">Open management <ArrowRight size={14} /></Link>
          </div>
          <div className="p-3">
            <HazardMapView
              hazards={hazards}
              center={demoArea.center}
              zoom={demoArea.zoom}
              height={340}
              selectedId={selectedHazard?.hazard_id}
              onSelect={setSelectedHazard}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Needs attention</h2>
              <span className="badge badge-pending">{pending} pending</span>
            </div>
            <div className="mt-3 space-y-2">
              {pendingHazards.length ? (
                pendingHazards.map((hazard) => (
                  <button
                    key={hazard.hazard_id}
                    type="button"
                    className="flex w-full items-start gap-2.5 rounded-lg border border-line p-2.5 text-left transition-colors hover:bg-surface-soft"
                    onClick={() => setSelectedHazard(hazard)}
                  >
                    <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-md bg-warn-soft text-warn">
                      <AlertTriangle size={13} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-semibold text-ink">{hazard.location_label}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
                        <span className="mono">{hazard.hazard_id}</span>
                        <span>·</span>
                        <span>{relativeTime(hazard.first_detected_at)}</span>
                      </span>
                    </span>
                    <HazardTypeBadge type={hazard.hazard_type} />
                  </button>
                ))
              ) : (
                <EmptyState
                  icon={CheckCircle2}
                  title="No hazards waiting for review"
                  description="The demo queue is clear."
                />
              )}
            </div>
            <Link to="/admin/hazards?status=pending" className="btn btn-secondary btn-sm mt-3 w-full">
              Review verification queue
            </Link>
          </div>

          <div className="card card-pad">
            <h2 className="card-title">Directory &amp; alerts</h2>
            <div className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><Users size={13} /> Active demo users</span>
                <span className="font-semibold text-ink">{activeUsers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><Database size={13} /> Total demo users</span>
                <span className="font-semibold text-ink">{users.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><AlertTriangle size={13} /> Unread alerts</span>
                <span className="font-semibold text-ink">{unreadAlerts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><ShieldCheck size={13} /> Repaired hazards</span>
                <span className="font-semibold text-ink">{repaired}</span>
              </div>
            </div>
            <Link to="/admin/users" className="btn btn-secondary btn-sm mt-3 w-full">
              Manage users
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card card-pad">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="card-title">Hazards by type</h2>
              <p className="section-note">Four supported pavement defect classes</p>
            </div>
            <span className="badge badge-neutral">Demo data</span>
          </div>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--surface-tint)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }}
                  formatter={(value, name, props) => [value, props.payload.full]}
                />
                <Bar dataKey="count" radius={[5, 5, 0, 0]}>
                  {typeData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="card-title">Status distribution</h2>
              <p className="section-note">Includes repaired and inactive records</p>
            </div>
            <span className="badge badge-neutral">{hazards.length} total</span>
          </div>
          <div className="mt-2 grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
            <div className="h-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={46} outerRadius={72} paddingAngle={2}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5">
              {statusData.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
                    {entry.name}
                  </span>
                  <span className="font-semibold tabular text-ink">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Latest observations</h2>
            <p className="section-note">Newest shared records across demo drivers</p>
          </div>
          <Link to="/admin/monitoring" className="btn btn-ghost btn-sm">Live monitoring <ArrowRight size={14} /></Link>
        </div>
        <div className="card-body pt-0">
          <div className="table-wrap -mx-5 md:-mx-6">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Observation</th>
                  <th>Location</th>
                  <th className="hidden sm:table-cell">Type</th>
                  <th className="hidden md:table-cell">Driver</th>
                  <th>Matched hazard</th>
                  <th className="hidden lg:table-cell">Observed</th>
                </tr>
              </thead>
              <tbody>
                {recentObservations.map((observation) => {
                  const hazard = hazards.find((item) => item.hazard_id === observation.hazard_id);
                  return (
                    <tr key={observation.observation_id}>
                      <td className="mono text-ink">{observation.observation_id}</td>
                      <td>
                        <div className="max-w-[260px] truncate text-[11.5px] text-soft">{observation.location_label}</div>
                      </td>
                      <td className="hidden sm:table-cell"><HazardTypeBadge type={observation.hazard_type} /></td>
                      <td className="hidden md:table-cell text-[11.5px] text-muted">{observation.driver}</td>
                      <td>
                        <button
                          type="button"
                          className="link-button text-[11.5px]"
                          onClick={() => hazard && setSelectedHazard(hazard)}
                        >
                          {observation.hazard_id || '—'}
                        </button>
                      </td>
                      <td className="hidden lg:table-cell text-[11px] text-muted">{relativeTime(observation.observed_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="status-strip">
        {statusStripKeys.map(getIntegrationRow).filter(Boolean).map((item) => (
          <div key={item.key} className="status-cell">
            <span className="status-icon"><Database size={14} /></span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">{item.name}</div>
              <div className={`truncate text-[12px] font-semibold ${STATUS_TONE[item.tone] || STATUS_TONE.neutral}`}>{item.status}</div>
            </div>
          </div>
        ))}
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

