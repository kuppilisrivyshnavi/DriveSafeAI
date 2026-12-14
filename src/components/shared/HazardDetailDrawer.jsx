import React from 'react';
import { CalendarClock, Camera, FileText, Layers, MapPin, ShieldCheck } from 'lucide-react';
import Drawer from './Drawer';
import {
  HazardStatusBadge,
  HazardTypeBadge,
  SeverityBadge,
  VerificationBadge,
  labelize,
} from './Badges';
import { formatDateTime } from '../../utils/format';

export default function HazardDetailDrawer({
  open,
  hazard,
  observations = [],
  onClose,
  onViewOnMap,
  actions,
  footer,
}) {
  if (!hazard) return null;

  const related = observations
    .filter((observation) => observation.hazard_id === hazard.hazard_id)
    .sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`${labelize(hazard.hazard_type)} · ${hazard.hazard_id}`}
      subtitle={hazard.location_label}
      footer={footer}
    >
      <div className="flex flex-wrap items-center gap-2">
        <HazardTypeBadge type={hazard.hazard_type} />
        <HazardStatusBadge status={hazard.status} />
        <VerificationBadge status={hazard.verification_status} />
        {hazard.severity && <SeverityBadge severity={hazard.severity} />}
      </div>

      <div className="mt-5 rounded-lg border border-line bg-surface-soft p-4">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
            <MapPin size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-ink">{hazard.location_label}</div>
            <div className="mt-1 text-[11.5px] text-muted">
              {Number(hazard.latitude).toFixed(5)}, {Number(hazard.longitude).toFixed(5)} · approximate
              {Number.isFinite(hazard.location_accuracy_m)
                ? ` · device GPS accuracy ±${Math.round(hazard.location_accuracy_m)} m`
                : ''}
            </div>
            {onViewOnMap && (
              <button type="button" className="link-button mt-2 text-[11.5px]" onClick={onViewOnMap}>
                Show on map
              </button>
            )}
          </div>
        </div>
      </div>

      <dl className="detail-list mt-4">
        <div className="detail-row"><dt>First observed</dt><dd>{formatDateTime(hazard.first_detected_at)}</dd></div>
        <div className="detail-row"><dt>Last confirmed</dt><dd>{formatDateTime(hazard.last_confirmed_at)}</dd></div>
        <div className="detail-row"><dt>Observations</dt><dd className="tabular">{hazard.observation_count || related.length}</dd></div>
        <div className="detail-row">
          <dt>Detection confidence</dt>
          <dd className="tabular">{hazard.confidence ? `${Math.round(hazard.confidence * 100)}%` : 'Manual report'}</dd>
        </div>
        <div className="detail-row"><dt>Source</dt><dd>{hazard.source === 'manual' ? 'Manual driver report' : 'AI observation'}</dd></div>
        <div className="detail-row"><dt>Reported by</dt><dd>{hazard.reported_by || '—'}</dd></div>
      </dl>

      {hazard.notes && (
        <div className="mt-4 rounded-lg border border-line p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <FileText size={12} /> Notes
          </div>
          <p className="text-[12.5px] leading-relaxed text-soft">{hazard.notes}</p>
        </div>
      )}

      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-ink">Observation history</h3>
          <span className="text-[11px] text-muted">{related.length} linked</span>
        </div>
        {related.length ? (
          <div className="space-y-2">
            {related.map((observation) => (
              <div key={observation.observation_id} className="rounded-lg border border-line p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="mono text-ink">{observation.observation_id}</span>
                  <span className={`badge ${observation.match_result === 'new_hazard' ? 'badge-info' : 'badge-ok'}`}>
                    {observation.match_result === 'new_hazard' ? 'New hazard' : 'Confirmation'}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    {observation.source === 'manual' ? <FileText size={11} /> : <Camera size={11} />}
                    {observation.source === 'manual' ? 'Manual' : 'Camera'}
                  </span>
                  <span className="inline-flex items-center gap-1"><CalendarClock size={11} />{formatDateTime(observation.observed_at)}</span>
                  <span>{observation.driver || observation.driver_email}</span>
                  {observation.confidence && <span className="tabular">{Math.round(observation.confidence * 100)}% confidence</span>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-muted">No observation records are linked to this demo hazard yet.</p>
        )}
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <Layers size={14} /> Status timeline
        </div>
        <div className="timeline">
          {(hazard.timeline || []).slice().reverse().map((entry, index) => (
            <div key={`${entry.at}-${index}`} className="timeline-item">
              <div className="flex flex-wrap items-center gap-2">
                <HazardStatusBadge status={entry.status} />
                <span className="text-[11px] text-muted">{formatDateTime(entry.at)}</span>
              </div>
              <p className="mt-1 text-[12px] text-soft">{entry.note}</p>
            </div>
          ))}
        </div>
      </div>

      {actions && <div className="mt-6 flex flex-wrap gap-2">{actions}</div>}

      <div className="mt-6 flex items-start gap-2 rounded-lg bg-surface-soft p-3 text-[11px] leading-relaxed text-muted">
        <ShieldCheck size={14} className="mt-0.5 flex-shrink-0" />
        <span>
          Hazard locations are approximate and based on device GPS or a manual pin. Distances are estimates —
          always drive to road conditions.
        </span>
      </div>
    </Drawer>
  );
}
