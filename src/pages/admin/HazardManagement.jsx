import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Search,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import EmptyState from '../../components/shared/EmptyState';
import { ConfirmDialog } from '../../components/shared/Modal';
import {
  HazardStatusBadge,
  HazardTypeBadge,
  SeverityBadge,
  VerificationBadge,
} from '../../components/shared/Badges';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { hazardTypes, verificationStatuses } from '../../data/mockHazards';
import { downloadTextFile, formatDateTime, toCsv } from '../../utils/format';

const severityRank = { high: 3, medium: 2, low: 1 };

export default function HazardManagement() {
  const { hazards, observations, verifyHazard, markUnderRepair, markRepaired, markInactive, reopenHazard } = useDemoData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [rejectTarget, setRejectTarget] = useState(null);

  const hazardParam = searchParams.get('hazard');

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam) setStatusFilter(statusParam);
  }, [searchParams]);

  const selectedHazard = hazards.find((hazard) => hazard.hazard_id === hazardParam) || null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = hazards
      .filter((hazard) => statusFilter === 'all' || hazard.status === statusFilter)
      .filter((hazard) => typeFilter === 'all' || hazard.hazard_type === typeFilter)
      .filter((hazard) => verificationFilter === 'all' || hazard.verification_status === verificationFilter)
      .filter((hazard) => {
        if (!needle) return true;
        return [hazard.hazard_id, hazard.hazard_type, hazard.location_label, hazard.reported_by, hazard.status]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      });

    return rows.sort((a, b) => {
      if (sort === 'oldest') return new Date(a.first_detected_at) - new Date(b.first_detected_at);
      if (sort === 'severity') return (severityRank[b.severity] || 0) - (severityRank[a.severity] || 0);
      if (sort === 'observations') return (b.observation_count || 0) - (a.observation_count || 0);
      return new Date(b.last_confirmed_at) - new Date(a.last_confirmed_at);
    });
  }, [hazards, query, statusFilter, typeFilter, verificationFilter, sort]);

  const counts = useMemo(
    () => ({
      all: hazards.length,
      pending: hazards.filter((hazard) => hazard.status === 'pending').length,
      active: hazards.filter((hazard) => hazard.status === 'active').length,
      under_repair: hazards.filter((hazard) => hazard.status === 'under_repair').length,
      repaired: hazards.filter((hazard) => hazard.status === 'repaired').length,
      inactive: hazards.filter((hazard) => hazard.status === 'inactive').length,
    }),
    [hazards]
  );

  const openHazard = (hazard) => {
    const next = new URLSearchParams(searchParams);
    next.set('hazard', hazard.hazard_id);
    setSearchParams(next);
  };

  const closeHazard = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('hazard');
    setSearchParams(next);
  };

  const withToast = (action, message) => {
    action();
    toast.success(message);
  };

  const handleReject = () => {
    if (!rejectTarget) return;
    markInactive(rejectTarget.hazard_id, 'Rejected after admin review');
    toast.success(`${rejectTarget.hazard_id} marked inactive.`);
    setRejectTarget(null);
  };

  const handleExport = () => {
    const csv = toCsv(filtered, [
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
      { label: 'First detected', key: 'first_detected_at' },
      { label: 'Last confirmed', key: 'last_confirmed_at' },
      { label: 'Reported by', key: 'reported_by' },
    ]);
    downloadTextFile(`drivesafe-hazards-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success('Filtered hazard CSV exported.');
  };

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
    setVerificationFilter('all');
    setSort('newest');
  };

  const drawerActions = selectedHazard ? (
    <>
      {selectedHazard.status !== 'active' && (
        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => withToast(() => verifyHazard(selectedHazard.hazard_id), `${selectedHazard.hazard_id} verified and set active.`)}
        >
          <ShieldCheck size={14} /> Verify &amp; activate
        </button>
      )}
      {['active', 'pending'].includes(selectedHazard.status) && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => withToast(() => markUnderRepair(selectedHazard.hazard_id), `${selectedHazard.hazard_id} marked under repair.`)}
        >
          <Wrench size={14} /> Under repair
        </button>
      )}
      {selectedHazard.status !== 'repaired' && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => withToast(() => markRepaired(selectedHazard.hazard_id), `${selectedHazard.hazard_id} marked repaired.`)}
        >
          <CheckCircle2 size={14} /> Mark repaired
        </button>
      )}
      {['active', 'pending', 'under_repair'].includes(selectedHazard.status) && (
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => setRejectTarget(selectedHazard)}
        >
          <XCircle size={14} /> Reject / inactive
        </button>
      )}
      {['repaired', 'inactive'].includes(selectedHazard.status) && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => withToast(() => reopenHazard(selectedHazard.hazard_id), `${selectedHazard.hazard_id} reopened for review.`)}
        >
          Reopen hazard
        </button>
      )}
    </>
  ) : null;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · hazard records"
        title="Hazard management"
        description="Verify reports, track repair status and close hazards. Changes immediately affect driver route warnings in this demo."
        actions={
          <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={!filtered.length}>
            <Download size={16} /> Export filtered CSV
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'pending', label: 'Pending', count: counts.pending },
          { value: 'active', label: 'Active', count: counts.active },
          { value: 'under_repair', label: 'Under repair', count: counts.under_repair },
          { value: 'repaired', label: 'Repaired', count: counts.repaired },
          { value: 'inactive', label: 'Inactive', count: counts.inactive },
        ].map((chip) => (
          <button
            key={chip.value}
            type="button"
            className={`filter-chip ${statusFilter === chip.value ? 'active' : ''}`}
            onClick={() => setStatusFilter(chip.value)}
          >
            {chip.label}
            <span className="rounded-full bg-surface/70 px-1.5 text-[10px] font-bold text-soft">{chip.count}</span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-head flex-wrap">
          <div className="toolbar flex-1">
            <div className="input-icon toolbar-search">
              <Search size={14} />
              <input
                className="input"
                placeholder="Search hazard ID, road or reporter…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search hazard records"
              />
            </div>
            <select className="select w-auto" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Hazard type">
              <option value="all">All types</option>
              {hazardTypes.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
            <select className="select w-auto" value={verificationFilter} onChange={(event) => setVerificationFilter(event.target.value)} aria-label="Verification status">
              <option value="all">All verification</option>
              {verificationStatuses.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
            <select className="select w-auto" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort">
              <option value="newest">Newest confirmed</option>
              <option value="oldest">Oldest first</option>
              <option value="severity">Highest severity</option>
              <option value="observations">Most observations</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted">{filtered.length} records</span>
            <button type="button" className="link-button text-[11px]" onClick={resetFilters}>Reset</button>
          </div>
        </div>

        <div className="card-body pt-0">
          {filtered.length ? (
            <div className="table-wrap -mx-5 md:-mx-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hazard</th>
                    <th>Location</th>
                    <th className="hidden sm:table-cell">Type</th>
                    <th>Status</th>
                    <th className="hidden md:table-cell">Severity</th>
                    <th className="hidden 2xl:table-cell">Verification</th>
                    <th className="hidden 2xl:table-cell">Observations</th>
                    <th className="hidden 2xl:table-cell">Last confirmed</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((hazard) => (
                    <tr key={hazard.hazard_id}>
                      <td>
                        <div className="mono font-semibold text-ink">{hazard.hazard_id}</div>
                        <div className="mt-0.5 text-[10px] text-muted">{hazard.reported_by}</div>
                      </td>
                      <td>
                        <div className="max-w-[250px] truncate text-[12px] text-soft">{hazard.location_label}</div>
                      </td>
                      <td className="hidden sm:table-cell"><HazardTypeBadge type={hazard.hazard_type} /></td>
                      <td><HazardStatusBadge status={hazard.status} /></td>
                      <td className="hidden md:table-cell"><SeverityBadge severity={hazard.severity} /></td>
                      <td className="hidden 2xl:table-cell"><VerificationBadge status={hazard.verification_status} /></td>
                      <td className="hidden 2xl:table-cell text-[12px] tabular text-muted">{hazard.observation_count}</td>
                      <td className="hidden 2xl:table-cell text-[11px] text-muted">{formatDateTime(hazard.last_confirmed_at)}</td>
                      <td className="text-right">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => openHazard(hazard)}>
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="No hazards match these filters"
              description="Adjust the status chips, search or dropdown filters to find hazard records."
              action={<button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>Reset filters</button>}
            />
          )}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        Rejecting a hazard sets it inactive, removing it from route warnings. Marking a hazard repaired also
        removes it from active warnings. Reopening returns it to the pending review queue.
      </div>

      <HazardDetailDrawer
        open={Boolean(selectedHazard)}
        hazard={selectedHazard}
        observations={observations}
        onClose={closeHazard}
        onViewOnMap={closeHazard}
        actions={drawerActions}
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-[10.5px] text-muted">Status changes are shared with driver views.</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={closeHazard}>Close</button>
          </div>
        }
      />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleReject}
        title={`Mark ${rejectTarget?.hazard_id || 'hazard'} inactive?`}
        description="The hazard will no longer appear in active route warnings. It remains available in the admin table."
        confirmLabel="Reject & deactivate"
        tone="danger"
      />
    </div>
  );
}


