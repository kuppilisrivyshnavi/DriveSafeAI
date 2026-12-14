import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download, MapPin, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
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
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import HazardMapView from '../../components/map/HazardMapView';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { demoArea } from '../../data/demoConfig';
import { hazardStatuses, hazardTypes } from '../../data/mockHazards';
import { downloadTextFile, labelize, toCsv } from '../../utils/format';

const STATUS_COLORS = {
  active: 'var(--success)',
  pending: 'var(--warning)',
  under_repair: 'var(--repair)',
  repaired: 'var(--text-muted)',
  inactive: 'var(--text-muted)',
};

function shortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' }).format(date);
}

export default function GeographicAnalytics() {
  const { hazards, observations } = useDemoData();
  const [selectedHazard, setSelectedHazard] = useState(null);

  const typeData = hazardTypes.map((type) => ({
    name: type.short,
    label: type.label,
    count: hazards.filter((hazard) => hazard.hazard_type === type.value).length,
    color: type.color,
  }));

  const statusData = hazardStatuses
    .map((status) => ({
      name: status.label,
      value: hazards.filter((hazard) => hazard.status === status.value).length,
      color: STATUS_COLORS[status.value],
    }))
    .filter((item) => item.value > 0);

  const severityData = ['high', 'medium', 'low'].map((severity) => ({
    name: labelize(severity),
    count: hazards.filter((hazard) => hazard.severity === severity).length,
    color: severity === 'high' ? 'var(--danger)' : severity === 'medium' ? 'var(--warning)' : 'var(--info)',
  }));

  const timelineData = useMemo(() => {
    const grouped = new Map();
    observations.forEach((observation) => {
      const key = shortDate(observation.observed_at);
      grouped.set(key, (grouped.get(key) || 0) + 1);
    });
    return [...grouped.entries()]
      .slice(-7)
      .map(([name, count]) => ({ name, count }));
  }, [observations]);

  const hotspots = useMemo(() => {
    const grouped = new Map();
    hazards.forEach((hazard) => {
      const key = hazard.location_label;
      const current = grouped.get(key) || { location: key, total: 0, active: 0, hazards: [] };
      current.total += 1;
      if (['active', 'under_repair'].includes(hazard.status)) current.active += 1;
      current.hazards.push(hazard);
      grouped.set(key, current);
    });
    return [...grouped.values()].sort((a, b) => b.total - a.total).slice(0, 6);
  }, [hazards]);

  const activeShare = hazards.length
    ? Math.round((hazards.filter((hazard) => hazard.status === 'active').length / hazards.length) * 100)
    : 0;

  const exportSummary = () => {
    const rows = hazards.map((hazard) => ({
      area: demoArea.name,
      hazard_type: hazard.hazard_type,
      status: hazard.status,
      severity: hazard.severity,
      location: hazard.location_label,
      latitude: hazard.latitude,
      longitude: hazard.longitude,
      observations: hazard.observation_count,
    }));
    const csv = toCsv(rows, [
      { label: 'Area', key: 'area' },
      { label: 'Hazard type', key: 'hazard_type' },
      { label: 'Status', key: 'status' },
      { label: 'Severity', key: 'severity' },
      { label: 'Location', key: 'location' },
      { label: 'Latitude', key: 'latitude' },
      { label: 'Longitude', key: 'longitude' },
      { label: 'Observations', key: 'observations' },
    ]);
    downloadTextFile(`drivesafe-geographic-summary-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success('Geographic summary exported.');
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · geographic analytics"
        title="Where are demo hazards concentrated?"
        description="Distribution views built only from the shared local demo dataset. This is not real city-wide road intelligence."
        actions={
          <button type="button" className="btn btn-secondary" onClick={exportSummary}>
            <Download size={16} /> Export summary
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="stat-label">Sample area</div>
          <div className="mt-1 text-[16px] font-bold tracking-[-0.02em] text-ink">{demoArea.name}</div>
          <div className="stat-hint">{demoArea.city}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Shared hazards</div>
          <div className="stat-value">{hazards.length}</div>
          <div className="stat-hint">Across four defect classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active share</div>
          <div className="stat-value">{activeShare}%</div>
          <div className="stat-hint">Of demo hazard records</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Observations</div>
          <div className="stat-value">{observations.length}</div>
          <div className="stat-hint">Linked demo submissions</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card card-pad">
          <h2 className="card-title">Hazards by type</h2>
          <p className="section-note">Four supported pavement classes</p>
          <div className="mt-3 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--surface-tint)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }}
                  formatter={(value, name, props) => [value, props.payload.label]}
                />
                <Bar dataKey="count" radius={[5, 5, 0, 0]}>
                  {typeData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card card-pad">
          <h2 className="card-title">Status split</h2>
          <p className="section-note">Open versus closed records</p>
          <div className="mt-3 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={74} paddingAngle={2}>
                  {statusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1.5">
            {statusData.map((entry) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <h2 className="card-title">Severity mix</h2>
          <p className="section-note">Self-assessed or model-assigned severity</p>
          <div className="mt-3 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData} layout="vertical" margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={64} tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'var(--surface-tint)' }} contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }} />
                <Bar dataKey="count" radius={[0, 5, 5, 0]}>
                  {severityData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="card overflow-hidden">
          <div className="card-head">
            <div>
              <h2 className="card-title">Area map</h2>
              <p className="section-note">All demo hazards and approximate positions; click for details.</p>
            </div>
            <span className="badge badge-pending">Illustrative</span>
          </div>
          <div className="p-3">
            <HazardMapView
              hazards={hazards}
              center={demoArea.center}
              zoom={demoArea.zoom}
              height={420}
              selectedId={selectedHazard?.hazard_id}
              onSelect={setSelectedHazard}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Observation record activity</h2>
              <TrendingUp size={15} className="text-muted" />
            </div>
            <p className="section-note">Recorded demo observations by day</p>
            <div className="mt-3 h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                  <defs>
                    <linearGradient id="obsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--brand-blue)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 11 }} />
                  <Area type="monotone" dataKey="count" stroke="var(--brand-blue)" strokeWidth={2} fill="url(#obsFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">Top reported roads</h2>
              <MapPin size={14} className="text-muted" />
            </div>
            <div className="divide-y divide-line">
              {hotspots.map((spot) => (
                <div key={spot.location} className="flex items-start gap-2 px-4 py-2.5">
                  <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-brand" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11.5px] font-medium text-ink">{spot.location}</div>
                    <div className="mt-0.5 text-[10px] text-muted">
                      {spot.total} hazard{spot.total === 1 ? '' : 's'} · {spot.active} open
                    </div>
                  </div>
                  <span className="badge badge-neutral">{spot.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="safety-banner">
        <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-warn-soft text-warn-ink">
          <AlertTriangle size={16} />
        </div>
        <div>
          <div className="text-[12.5px] font-semibold text-ink">Analytics scope</div>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-secondary">
            Charts reflect a small illustrative dataset, not verified city road conditions. Small counts should
            not be interpreted as safety trends, and positions are approximate device reports.
          </p>
        </div>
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


