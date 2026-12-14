import React from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { demoArea, demoRoute } from '../../data/demoConfig';
import { downloadTextFile, formatDate, toCsv } from '../../utils/format';

export default function ReportsExports() {
  const { hazards, observations, alerts, users } = useDemoData();

  const download = (name, rows, columns, label) => {
    const csv = toCsv(rows, columns);
    downloadTextFile(`drivesafe-${name}-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success(`${label} exported.`);
  };

  const exportHazards = () =>
    download(
      'hazard-register',
      hazards,
      [
        { label: 'Hazard ID', key: 'hazard_id' },
        { label: 'Type', key: 'hazard_type' },
        { label: 'Status', key: 'status' },
        { label: 'Verification', key: 'verification_status' },
        { label: 'Severity', key: 'severity' },
        { label: 'Confidence', value: (row) => (row.confidence ? Math.round(row.confidence * 100) : '') },
        { label: 'Observations', key: 'observation_count' },
        { label: 'Location', key: 'location_label' },
        { label: 'Latitude', key: 'latitude' },
        { label: 'Longitude', key: 'longitude' },
        { label: 'Accuracy (m)', key: 'location_accuracy_m' },
        { label: 'First detected', key: 'first_detected_at' },
        { label: 'Last confirmed', key: 'last_confirmed_at' },
        { label: 'Reported by', key: 'reported_by' },
        { label: 'Source', key: 'source' },
        { label: 'Notes', key: 'notes' },
      ],
      'Hazard register'
    );

  const exportObservations = () =>
    download(
      'observation-log',
      observations,
      [
        { label: 'Observation ID', key: 'observation_id' },
        { label: 'Hazard ID', key: 'hazard_id' },
        { label: 'Type', key: 'hazard_type' },
        { label: 'Source', key: 'source' },
        { label: 'Confidence', value: (row) => (row.confidence ? Math.round(row.confidence * 100) : '') },
        { label: 'Latitude', key: 'latitude' },
        { label: 'Longitude', key: 'longitude' },
        { label: 'Accuracy (m)', key: 'location_accuracy_m' },
        { label: 'Observed at', key: 'observed_at' },
        { label: 'Match result', key: 'match_result' },
        { label: 'Driver', key: 'driver' },
        { label: 'Driver email', key: 'driver_email' },
      ],
      'Observation log'
    );

  const exportUsers = () =>
    download(
      'user-directory',
      users,
      [
        { label: 'User ID', key: 'id' },
        { label: 'Name', key: 'name' },
        { label: 'Email', key: 'email' },
        { label: 'Role', key: 'role' },
        { label: 'Active', value: (row) => (row.isActive === false ? 'inactive' : 'active') },
        { label: 'Created', key: 'createdAt' },
        { label: 'Last active', key: 'lastActive' },
      ],
      'Demo user directory'
    );

  const exportAlerts = () =>
    download(
      'alert-log',
      alerts,
      [
        { label: 'Alert ID', key: 'alert_id' },
        { label: 'Type', key: 'alert_type' },
        { label: 'Hazard ID', key: 'hazard_id' },
        { label: 'Message', key: 'message' },
        { label: 'Created', key: 'created_at' },
        { label: 'Read', value: (row) => (row.read ? 'yes' : 'no') },
        { label: 'Driver email', key: 'driver_email' },
      ],
      'Alert log'
    );

  const datasets = [
    {
      title: 'Hazard register',
      description: 'All shared demo hazard records, including status, verification, severity, coordinates and notes.',
      count: hazards.length,
      unit: 'hazards',
      icon: AlertTriangle,
      action: exportHazards,
    },
    {
      title: 'Observation log',
      description: 'Every submitted observation with match result, source, approximate position and driver.',
      count: observations.length,
      unit: 'observations',
      icon: Database,
      action: exportObservations,
    },
    {
      title: 'Alert log',
      description: 'In-app demo notifications, including route warnings and immediate detection messages.',
      count: alerts.length,
      unit: 'alerts',
      icon: FileText,
      action: exportAlerts,
    },
    {
      title: 'Demo user directory',
      description: 'Sanitized user records. Passwords and local credentials are never included in exports.',
      count: users.length,
      unit: 'users',
      icon: Users,
      action: exportUsers,
    },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · reports"
        title="Reports &amp; exports"
        description="Download the current local demo dataset as CSV. These are snapshot exports, not scheduled server reports."
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print summary
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {datasets.map((dataset) => {
          const Icon = dataset.icon;
          return (
            <div key={dataset.title} className="card card-pad">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
                  <Icon size={18} />
                </span>
                <span className="badge badge-neutral">{dataset.count} {dataset.unit}</span>
              </div>
              <h2 className="mt-3 text-[14.5px] font-semibold text-ink">{dataset.title}</h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{dataset.description}</p>
              <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={dataset.action} disabled={!dataset.count}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          );
        })}
      </div>

      <div className="card card-pad">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="eyebrow">Snapshot summary</div>
            <h2 className="mt-1 text-[18px] font-bold tracking-[-0.02em] text-ink">
              DriveSafe AI demo data summary
            </h2>
            <p className="mt-1 text-[11.5px] text-muted">
              Generated {formatDate(new Date())} · {demoArea.name} · {demoRoute.corridorMeters} m route corridor
            </p>
          </div>
          <span className="badge badge-pending">Illustrative data</span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Hazards', value: hazards.length, note: `${hazards.filter((hazard) => hazard.status === 'active').length} active` },
            { label: 'Observations', value: observations.length, note: `${observations.filter((item) => item.match_result === 'existing_hazard_confirmed').length} confirmations` },
            { label: 'Alerts', value: alerts.length, note: `${alerts.filter((alert) => !alert.read).length} unread` },
            { label: 'Users', value: users.length, note: `${users.filter((user) => user.isActive !== false).length} active` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-line bg-surface-soft p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">{item.label}</div>
              <div className="mt-1 text-[22px] font-bold tabular text-ink">{item.value}</div>
              <div className="text-[10px] text-muted">{item.note}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge badge-neutral">4 supported pavement classes</span>
          <span className="badge badge-neutral">60 m observation grouping</span>
          <span className="badge badge-neutral">Browser-local persistence</span>
          <span className="badge badge-neutral">No backend connection</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Data dictionary</h2>
            <p className="section-note">Key fields in the demo exports</p>
          </div>
          <FileSpreadsheet size={16} className="text-muted" />
        </div>
        <div className="card-body pt-0">
          <div className="table-wrap -mx-5 md:-mx-6">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Applies to</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['hazard_id', 'Hazards / observations', 'Shared hazard identifier.'],
                  ['observation_id', 'Observations', 'Unique observation submission identifier.'],
                  ['status', 'Hazards', 'active, pending, under_repair, repaired or inactive.'],
                  ['match_result', 'Observations', 'new_hazard or existing_hazard_confirmed.'],
                  ['location_accuracy_m', 'Hazards / observations', 'Approximate device GPS accuracy radius.'],
                  ['distance_ahead_m', 'Route analysis', 'Estimated distance from route origin; computed in browser.'],
                ].map(([field, applies, meaning]) => (
                  <tr key={field}>
                    <td className="mono text-ink">{field}</td>
                    <td className="text-[11.5px] text-muted">{applies}</td>
                    <td className="text-[11.5px] text-soft">{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-ok" />
        <span>
          Exports contain sample data and approximate locations only. Do not present them as verified road
          inspection records. The user export intentionally omits all passwords and tokens.
        </span>
      </div>
    </div>
  );
}


