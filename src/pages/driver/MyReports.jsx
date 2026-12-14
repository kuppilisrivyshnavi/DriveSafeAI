import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Download, FileText, MapPin, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import { HazardStatusBadge, HazardTypeBadge, SimulatedBadge } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { hazardTypes } from '../../data/mockHazards';
import { downloadTextFile, formatDateTime, toCsv } from '../../utils/format';

export default function MyReports() {
  const { user } = useAuth();
  const { hazards, observations } = useDemoData();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedHazard, setSelectedHazard] = useState(null);

  const myObservations = useMemo(
    () =>
      observations
        .filter((observation) => observation.driver_email === user?.email)
        .sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at)),
    [observations, user?.email]
  );

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return myObservations
      .filter((observation) => typeFilter === 'all' || observation.hazard_type === typeFilter)
      .filter((observation) => {
        if (!needle) return true;
        return [observation.observation_id, observation.hazard_id, observation.location_label, observation.hazard_type]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      })
      .map((observation) => ({
        ...observation,
        hazard: hazards.find((hazard) => hazard.hazard_id === observation.hazard_id),
      }));
  }, [hazards, myObservations, query, typeFilter]);

  const confirmed = myObservations.filter((observation) => observation.match_result === 'existing_hazard_confirmed').length;
  const linkedHazards = new Set(myObservations.map((observation) => observation.hazard_id)).size;

  const handleExport = () => {
    const csv = toCsv(rows, [
      { label: 'Observation ID', value: (row) => row.observation_id },
      { label: 'Hazard ID', value: (row) => row.hazard_id },
      { label: 'Hazard type', key: 'hazard_type' },
      { label: 'Source', key: 'source' },
      { label: 'Confidence', value: (row) => (row.confidence ? Math.round(row.confidence * 100) : '') },
      { label: 'Latitude', key: 'latitude' },
      { label: 'Longitude', key: 'longitude' },
      { label: 'Location label', key: 'location_label' },
      { label: 'Observed at', key: 'observed_at' },
      { label: 'Match result', key: 'match_result' },
    ]);
    downloadTextFile(`drivesafe-observations-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success('Observation CSV exported.');
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="My reports"
        title="Your observations"
        description="Every observation submitted from this prototype account, including whether it created a new hazard or confirmed an existing one."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={!rows.length}>
              <Download size={16} /> Export CSV
            </button>
            <Link to="/driver/detection" className="btn btn-primary">
              <Camera size={16} /> New observation
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="stat-card">
          <div className="stat-label">My observations</div>
          <div className="stat-value">{myObservations.length}</div>
          <div className="stat-hint">Linked to your demo account</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Confirmations</div>
          <div className="stat-value">{confirmed}</div>
          <div className="stat-hint">Attached to existing hazards</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Hazards touched</div>
          <div className="stat-value">{linkedHazards}</div>
          <div className="stat-hint">Unique shared records</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head flex-wrap">
          <div className="toolbar flex-1">
            <div className="input-icon toolbar-search">
              <Search size={14} />
              <input
                className="input"
                placeholder="Search observation, hazard or road…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search my observations"
              />
            </div>
            <select className="select w-auto" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter hazard type">
              <option value="all">All types</option>
              {hazardTypes.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          <SimulatedBadge>Local demo records</SimulatedBadge>
        </div>

        <div className="card-body pt-0">
          {rows.length ? (
            <div className="table-wrap -mx-5 md:-mx-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Observation</th>
                    <th>Hazard</th>
                    <th className="hidden sm:table-cell">Type</th>
                    <th>Match</th>
                    <th className="hidden md:table-cell">Status</th>
                    <th className="hidden lg:table-cell">Observed</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.observation_id}>
                      <td>
                        <div className="mono text-ink">{row.observation_id}</div>
                        <div className="mt-0.5 text-[10px] text-muted">
                          {row.source === 'manual' ? 'Manual report' : 'Camera observation'}
                        </div>
                      </td>
                      <td>
                        <div className="cell-strong mono">{row.hazard_id}</div>
                        <div className="mt-0.5 max-w-[260px] truncate text-[10.5px] text-muted">{row.location_label}</div>
                      </td>
                      <td className="hidden sm:table-cell"><HazardTypeBadge type={row.hazard_type} /></td>
                      <td>
                        <span className={`badge ${row.match_result === 'new_hazard' ? 'badge-info' : 'badge-ok'}`}>
                          {row.match_result === 'new_hazard' ? 'New hazard' : 'Confirmed'}
                        </span>
                      </td>
                      <td className="hidden md:table-cell">
                        {row.hazard ? <HazardStatusBadge status={row.hazard.status} /> : '—'}
                      </td>
                      <td className="hidden lg:table-cell text-[11.5px] text-muted">{formatDateTime(row.observed_at)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="link-button text-[11.5px]"
                          onClick={() => setSelectedHazard(row.hazard)}
                          disabled={!row.hazard}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No observations from this account"
              description="Submit the demo detection to create your first observation. New prototype accounts start with an empty history."
              action={<Link to="/driver/detection" className="btn btn-primary btn-sm">Open live detection</Link>}
            />
          )}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <MapPin size={14} className="mt-0.5 flex-shrink-0 text-brand" />
        <span>
          Observation positions are approximate. A detection bounding box identifies a defect in the image but
          does not provide its real-world coordinates; the recorded point comes from the simulated device GPS.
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

