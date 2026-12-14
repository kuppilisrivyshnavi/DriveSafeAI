import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  Database,
  MapPin,
  RefreshCw,
  Route,
  Server,
  Wifi,
  WifiOff,
} from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import HazardMapView from '../../components/map/HazardMapView';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardTypeBadge, SimulatedBadge } from '../../components/shared/Badges';
import EmptyState from '../../components/shared/EmptyState';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { integrationRows } from '../../config/runtime';
import { demoArea } from '../../data/demoConfig';
import { formatDateTime, relativeTime } from '../../utils/format';

const BADGE_TONE = {
  ok: 'badge-ok',
  repair: 'badge-simulated',
  danger: 'badge-neutral',
  neutral: 'badge-neutral',
};

export default function LiveMonitoring() {
  const { hazards, observations } = useDemoData();
  const [selectedHazard, setSelectedHazard] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [paused, setPaused] = useState(false);

  const events = useMemo(
    () =>
      observations
        .slice()
        .sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at))
        .slice(0, 10),
    [observations]
  );

  const activeHazards = hazards.filter((hazard) => ['active', 'under_repair'].includes(hazard.status));
  const pending = hazards.filter((hazard) => hazard.status === 'pending').length;

  const refresh = () => {
    setLastRefresh(new Date());
    setPaused(false);
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · simulated monitoring"
        title="Live monitoring"
        description="A snapshot of demo observations and hazard records. There is no WebSocket feed, camera network or live inference connected."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setPaused((value) => !value)}>
              {paused ? <Wifi size={16} /> : <WifiOff size={16} />} {paused ? 'Resume view' : 'Pause view'}
            </button>
            <button type="button" className="btn btn-primary" onClick={refresh}>
              <RefreshCw size={16} /> Refresh snapshot
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warn/30 bg-warn-soft px-4 py-3">
        <div className="flex items-center gap-2 text-[11.5px] text-warn-ink">
          <span className={`h-2 w-2 rounded-full ${paused ? 'bg-line-strong' : 'animate-pulse bg-warn'}`} />
          Monitoring is {paused ? 'paused (visual only)' : 'showing a local snapshot'} · last refreshed {formatDateTime(lastRefresh)}
        </div>
        <SimulatedBadge>No live services</SimulatedBadge>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="card overflow-hidden">
          <div className="card-head">
            <div>
              <h2 className="card-title">Active hazard map</h2>
              <p className="section-note">Active and under-repair records in the demo area</p>
            </div>
            <span className="badge badge-ok">{activeHazards.length} active / in repair</span>
          </div>
          <div className="p-3">
            <HazardMapView
              hazards={activeHazards}
              center={demoArea.center}
              zoom={demoArea.zoom}
              height={360}
              selectedId={selectedHazard?.hazard_id}
              onSelect={setSelectedHazard}
              showInactive={false}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Snapshot totals</h2>
              <Activity size={15} className="text-muted" />
            </div>
            <div className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><AlertTriangle size={13} /> Active hazards</span>
                <span className="font-semibold tabular text-ink">{hazards.filter((hazard) => hazard.status === 'active').length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><Camera size={13} /> Observations</span>
                <span className="font-semibold tabular text-ink">{observations.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><Database size={13} /> Pending review</span>
                <span className="font-semibold tabular text-ink">{pending}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted"><Route size={13} /> Under repair</span>
                <span className="font-semibold tabular text-ink">{hazards.filter((hazard) => hazard.status === 'under_repair').length}</span>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Integration status</h2>
              <Server size={15} className="text-muted" />
            </div>
            <div className="mt-3 space-y-2">
              {integrationRows.map((system) => (
                <div key={system.key} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium text-ink">{system.name}</div>
                    <div className="text-[9.5px] text-muted">{system.detail}</div>
                  </div>
                  <span className={`badge flex-shrink-0 ${BADGE_TONE[system.tone] || BADGE_TONE.neutral}`}>
                    {system.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Detection feed</h2>
            <p className="section-note">Newest demo observations, whether camera-based or manual</p>
          </div>
          <span className="text-[11px] text-muted">{events.length} recent events</span>
        </div>
        <div className="card-body pt-0">
          {events.length ? (
            <div className="divide-y divide-line">
              {events.map((observation) => {
                const hazard = hazards.find((item) => item.hazard_id === observation.hazard_id);
                return (
                  <div key={observation.observation_id} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-surface-tint text-soft">
                      {observation.source === 'manual' ? <MapPin size={14} /> : <Camera size={14} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <HazardTypeBadge type={observation.hazard_type} />
                        <span className="mono text-[10.5px] text-muted">{observation.observation_id}</span>
                        <span className={`badge ${observation.match_result === 'new_hazard' ? 'badge-info' : 'badge-ok'}`}>
                          {observation.match_result === 'new_hazard' ? 'New hazard' : 'Confirmation'}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-muted">
                        {observation.location_label} · {observation.driver} · {relativeTime(observation.observed_at)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="link-button text-[11px]"
                      onClick={() => hazard && setSelectedHazard(hazard)}
                      disabled={!hazard}
                    >
                      {observation.hazard_id || '—'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Camera}
              title="No observations in the demo feed"
              description="Submit an observation from the driver workspace to populate monitoring."
            />
          )}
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

