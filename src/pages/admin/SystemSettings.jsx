import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  LogOut,
  Palette,
  Route,
  RotateCcw,
  Server,
  Settings2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import { ThemeChoiceList } from '../../components/shared/ThemeSwitcher';
import { ConfirmDialog } from '../../components/shared/Modal';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { demoArea, demoRoute } from '../../data/demoConfig';
import { hazardTypes } from '../../data/mockHazards';
import { DEDUP_RADIUS_M } from '../../services/hazardService';
import { DEMO_STORAGE_KEY } from '../../services/demoDataAdapter';
import { integrationRows } from '../../config/runtime';
import { downloadTextFile, formatDateTime, formatTime } from '../../utils/format';

export default function SystemSettings() {
  const { hazards, observations, alerts, users, lastUpdated, resetDemo } = useDemoData();
  const { logout } = useAuth();
  const [resetOpen, setResetOpen] = useState(false);

  const storageEstimate = useMemo(() => {
    try {
      const payload = JSON.stringify({ hazards, observations, alerts, users });
      return Math.max(1, Math.round(payload.length / 1024));
    } catch (error) {
      return 0;
    }
  }, [hazards, observations, alerts, users]);

  const exportConfig = () => {
    const content = JSON.stringify(
      {
        demoArea,
        demoRoute,
        dedupRadiusM: DEDUP_RADIUS_M,
        hazardTypes,
        counts: {
          hazards: hazards.length,
          observations: observations.length,
          alerts: alerts.length,
          users: users.length,
        },
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    );
    downloadTextFile('drivesafe-demo-configuration.json', content, 'application/json');
    toast.success('Demo configuration exported.');
  };

  const handleReset = () => {
    resetDemo();
    setResetOpen(false);
    toast.success('Demo data reset to seeded values.');
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · system settings"
        title="Prototype configuration"
        description="Read-only integration status, shared demo settings and local data controls. No server configuration can be changed from this page."
        actions={
          <button type="button" className="btn btn-secondary" onClick={exportConfig}>
            <Download size={16} /> Export config
          </button>
        }
      />

      <div className="card card-pad">
        <div className="flex items-center gap-2">
          <Palette size={15} className="text-brand" />
          <h2 className="card-title">Appearance</h2>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Theme selection is stored on this device and applies to the public site, driver workspace and admin
          workspace.
        </p>
        <ThemeChoiceList className="mt-4" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Integration status</h2>
              <p className="section-note">What is connected, simulated or absent in this environment</p>
            </div>
            <Server size={16} className="text-muted" />
          </div>
          <div className="divide-y divide-line">
            {integrationRows.map((row) => (
              <div key={row.key} className="flex items-start gap-3 px-5 py-3 md:px-6">
                <span className={`mt-0.5 grid h-7 w-7 flex-shrink-0 place-items-center rounded-md ${row.connected ? 'bg-ok-soft text-ok' : row.tone === 'repair' ? 'bg-warn-soft text-warn' : 'bg-surface-tint text-muted'}`}>
                  {row.connected ? <CheckCircle2 size={14} /> : row.tone === 'repair' ? <AlertTriangle size={14} /> : <XCircle size={14} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-ink">{row.name}</div>
                  <div className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{row.detail}</div>
                </div>
                <span className={`badge flex-shrink-0 ${row.connected ? 'badge-ok' : row.tone === 'repair' ? 'badge-simulated' : 'badge-neutral'}`}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Demo configuration</h2>
              <Settings2 size={15} className="text-muted" />
            </div>
            <dl className="detail-list mt-3">
              <div className="detail-row"><dt>Sample area</dt><dd>{demoArea.name}</dd></div>
              <div className="detail-row"><dt>Coordinates</dt><dd className="mono">{demoArea.center.lat.toFixed(4)}, {demoArea.center.lng.toFixed(4)}</dd></div>
              <div className="detail-row"><dt>Observation grouping</dt><dd>{DEDUP_RADIUS_M} m</dd></div>
              <div className="detail-row"><dt>Route corridor</dt><dd>{demoRoute.corridorMeters} m</dd></div>
              <div className="detail-row"><dt>Supported classes</dt><dd>{hazardTypes.length} pavement defects</dd></div>
              <div className="detail-row"><dt>Local storage key</dt><dd className="mono text-[10px]">{DEMO_STORAGE_KEY}</dd></div>
            </dl>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-surface-soft p-2.5 text-[10px] leading-relaxed text-muted">
              <Route size={12} className="mt-0.5 flex-shrink-0" />
              Route matching and distance calculations run locally against the fixed demo route geometry.
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Local data footprint</h2>
              <HardDrive size={15} className="text-muted" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px]">
              <div className="rounded-lg border border-line p-2.5">
                <div className="text-[9.5px] uppercase tracking-wide text-muted">Hazards</div>
                <div className="mt-0.5 font-semibold tabular text-ink">{hazards.length}</div>
              </div>
              <div className="rounded-lg border border-line p-2.5">
                <div className="text-[9.5px] uppercase tracking-wide text-muted">Observations</div>
                <div className="mt-0.5 font-semibold tabular text-ink">{observations.length}</div>
              </div>
              <div className="rounded-lg border border-line p-2.5">
                <div className="text-[9.5px] uppercase tracking-wide text-muted">Alerts</div>
                <div className="mt-0.5 font-semibold tabular text-ink">{alerts.length}</div>
              </div>
              <div className="rounded-lg border border-line p-2.5">
                <div className="text-[9.5px] uppercase tracking-wide text-muted">Approx. size</div>
                <div className="mt-0.5 font-semibold tabular text-ink">{storageEstimate} KB</div>
              </div>
            </div>
            <div className="mt-2 text-[10px] text-muted">
              Last updated {lastUpdated ? formatDateTime(lastUpdated) : '—'}
            </div>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="card-title">Administrator session</h2>
            <p className="section-note">This session is stored locally. Signing out does not reset demo data.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              logout('/login');
              toast.success('Administrator signed out.');
            }}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>

      <div className="card border-danger/30">
        <div className="card-head">
          <div>
            <h2 className="card-title text-danger">Danger zone</h2>
            <p className="section-note">Reset all shared demo records. This affects every driver and admin view.</p>
          </div>
          <AlertTriangle size={17} className="text-danger" />
        </div>
        <div className="card-body">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <Database size={14} /> {hazards.length} hazards · {observations.length} observations · {users.length} users
            </div>
            <button type="button" className="btn btn-danger-ghost" onClick={() => setResetOpen(true)}>
              <RotateCcw size={15} /> Reset demo dataset
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <div className="flex items-start gap-2">
          <ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-ok" />
          <span>
            Production hardening is out of scope: this prototype has no server-side authentication, password
            hashing, authorization checks, audit log, encrypted storage or live model. Settings here cannot turn
            those services on.
          </span>
        </div>
        <div className="mt-2 text-[10px] text-faint">Configuration snapshot generated at {formatTime(new Date())}.</div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset the shared demo dataset?"
        description="All hazard, observation, alert and user changes return to seeded sample values."
        confirmLabel="Reset dataset"
        tone="danger"
      />
    </div>
  );
}



