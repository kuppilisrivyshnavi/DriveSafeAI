import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Crosshair,
  Filter,
  ListFilter,
  Map as MapIcon,
  Route,
  Search,
  X,
} from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import HazardMapView from '../../components/map/HazardMapView';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardStatusBadge, HazardTypeBadge } from '../../components/shared/Badges';
import EmptyState from '../../components/shared/EmptyState';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { usePreferences } from '../../app/providers/PreferencesProvider';
import { demoArea } from '../../data/demoConfig';
import { hazardStatuses, hazardTypes } from '../../data/mockHazards';
import { relativeTime } from '../../utils/format';

export default function HazardMap() {
  const { hazards, observations } = useDemoData();
  const { preferences } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fitKey, setFitKey] = useState(0);

  const selectedId = searchParams.get('hazard');
  const selectedHazard = hazards.find((hazard) => hazard.hazard_id === selectedId) || null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return hazards
      .filter((hazard) => typeFilter === 'all' || hazard.hazard_type === typeFilter)
      .filter((hazard) => statusFilter === 'all' || hazard.status === statusFilter)
      .filter((hazard) => {
        if (!needle) return true;
        return [hazard.hazard_id, hazard.location_label, hazard.hazard_type, hazard.status]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => new Date(b.last_confirmed_at) - new Date(a.last_confirmed_at));
  }, [hazards, query, typeFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      total: hazards.length,
      active: hazards.filter((hazard) => hazard.status === 'active').length,
      pending: hazards.filter((hazard) => hazard.status === 'pending').length,
      closed: hazards.filter((hazard) => ['repaired', 'inactive'].includes(hazard.status)).length,
    }),
    [hazards]
  );

  const openHazard = (hazard) => setSearchParams({ hazard: hazard.hazard_id });
  const closeHazard = () => setSearchParams({});

  const resetFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
  };

  const hasFilters = query || typeFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Hazard map · exploration view"
        title="Reported hazards around Hitech City–Gachibowli"
        description="Explore all shared demo hazards by type and status. This is an area view; use the route planner to see which hazards affect a specific journey."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFitKey((value) => value + 1)}>
              <Crosshair size={16} /> Recenter map
            </button>
            <Link to="/driver/route-planner" className="btn btn-primary">
              <Route size={16} /> Plan a route
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Shared hazards', value: counts.total, tone: 'text-ink' },
          { label: 'Active', value: counts.active, tone: 'text-ok' },
          { label: 'Pending review', value: counts.pending, tone: 'text-warn' },
          { label: 'Repaired / inactive', value: counts.closed, tone: 'text-muted' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-surface px-4 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">{item.label}</div>
            <div className={`mt-1 text-[22px] font-bold tabular ${item.tone}`}>{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.75fr)]">
        <div className="card overflow-hidden">
          <div className="card-head">
            <div>
              <h2 className="card-title">Map view</h2>
              <p className="section-note">
                {demoArea.name} · illustrative coordinates · click a marker for details
              </p>
            </div>
            <span className="badge badge-pending">OpenStreetMap</span>
          </div>
          <div className="p-3">
            <HazardMapView
              hazards={filtered}
              center={demoArea.center}
              zoom={demoArea.zoom}
              selectedId={selectedId}
              onSelect={openHazard}
              height={560}
              fitKey={fitKey}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="card-head">
              <div className="flex items-center gap-2">
                <ListFilter size={15} className="text-muted" />
                <h2 className="card-title">Hazard list</h2>
              </div>
              <span className="text-[11px] font-medium text-muted">{filtered.length} shown</span>
            </div>
            <div className="card-body">
              <div className="field">
                <div className="input-icon">
                  <Search size={14} />
                  <input
                    className="input"
                    placeholder="Search ID, road or type…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Search hazards"
                  />
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <select className="select" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter hazard type">
                  <option value="all">All types</option>
                  {hazardTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
                <select className="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter status">
                  <option value="all">All statuses</option>
                  {hazardStatuses.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>

              {hasFilters && (
                <button type="button" className="link-button mt-2 text-[11px]" onClick={resetFilters}>
                  Clear filters
                </button>
              )}
            </div>

            <div className="hazard-list">
              {filtered.length ? (
                filtered.map((hazard) => (
                  <button
                    key={hazard.hazard_id}
                    type="button"
                    className={`hazard-list-item ${selectedId === hazard.hazard_id ? 'selected' : ''}`}
                    onClick={() => openHazard(hazard)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <HazardTypeBadge type={hazard.hazard_type} />
                      <HazardStatusBadge status={hazard.status} />
                    </div>
                    <div className="mt-2 text-[12px] font-medium text-ink">{hazard.location_label}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-muted">
                      <span className="mono">{hazard.hazard_id}</span>
                      <span>·</span>
                      <span>{hazard.observation_count} obs.</span>
                      <span>·</span>
                      <span>{relativeTime(hazard.last_confirmed_at)}</span>
                    </div>
                  </button>
                ))
              ) : (
                <EmptyState
                  icon={Filter}
                  title="No matching hazards"
                  description="Adjust the search or filters to see more of the demo dataset."
                  action={
                    hasFilters ? (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                        Reset filters
                      </button>
                    ) : null
                  }
                />
              )}
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <MapIcon size={15} className="text-brand" />
              <h2 className="card-title">About this map</h2>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Markers use approximate observation positions. The blue circle around a selected hazard shows
              the reported device GPS accuracy, not a confirmed hazard boundary.
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Repaired and inactive hazards can still be explored here, but they are excluded from route
              warnings.
            </p>
          </div>
        </div>
      </div>

      {preferences.safetyReminders && (
        <div className="safety-banner">
          <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-warn-soft text-warn-ink">
            <AlertTriangle size={16} />
          </div>
          <div>
            <div className="text-[12.5px] font-semibold text-ink">Map data is illustrative</div>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-secondary">
              This demo uses a sample area in Hyderabad. Hazard positions, road labels and distances are not
              verified reports and must not be used for real driving decisions.
            </p>
          </div>
        </div>
      )}

      <HazardDetailDrawer
        open={Boolean(selectedHazard)}
        hazard={selectedHazard}
        observations={observations}
        onClose={closeHazard}
        onViewOnMap={closeHazard}
        footer={
          selectedHazard ? (
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[10.5px] text-muted">Press Esc to close</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={closeHazard}>
                <X size={14} /> Close
              </button>
            </div>
          ) : null
        }
      />
    </div>
  );
}


