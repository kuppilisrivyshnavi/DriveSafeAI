import React from 'react';
import { hazardTypes, hazardStatuses } from '../../data/mockHazards';

const statusClass = {
  active: 'badge-active',
  pending: 'badge-pending',
  under_repair: 'badge-repair',
  repaired: 'badge-repaired',
  inactive: 'badge-inactive',
  verified: 'badge-verified',
  unverified: 'badge-unverified',
  low: 'badge-info',
  medium: 'badge-pending',
  high: 'badge-danger',
};

export function HazardTypeBadge({ type }) {
  const meta = hazardTypes.find((item) => item.value === type);
  return (
    <span className="badge badge-outline" style={{ color: meta?.color || '#657487' }}>
      <span className="badge-dot" style={{ background: meta?.color || '#657487' }} />
      {meta?.label || labelize(type)}
    </span>
  );
}

export function HazardStatusBadge({ status }) {
  const meta = hazardStatuses.find((item) => item.value === status);
  return (
    <span className={`badge ${statusClass[status] || 'badge-neutral'}`}>
      <span className="badge-dot" />
      {meta?.label || labelize(status)}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  return (
    <span className={`badge ${statusClass[severity] || 'badge-neutral'}`}>
      {labelize(severity)}
    </span>
  );
}

export function VerificationBadge({ status }) {
  return (
    <span className={`badge ${statusClass[status] || 'badge-neutral'}`}>
      {labelize(status)}
    </span>
  );
}

export function DemoBadge({ children = 'Demo data' }) {
  return <span className="badge badge-pending">{children}</span>;
}

export function SimulatedBadge({ children = 'Simulated' }) {
  return <span className="badge badge-simulated">{children}</span>;
}

export function labelize(value) {
  if (!value) return '—';
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
