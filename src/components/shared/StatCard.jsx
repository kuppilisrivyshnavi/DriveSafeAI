import React from 'react';

const tones = {
  brand: 'bg-brand-soft text-brand-strong',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  ok: 'bg-ok-soft text-ok',
  repair: 'bg-repair-soft text-repair',
  neutral: 'bg-surface-tint text-soft',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand' }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="stat-label">{label}</div>
          <div className="stat-value">{value}</div>
        </div>
        {Icon && (
          <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg ${tones[tone] || tones.brand}`}>
            <Icon size={17} />
          </span>
        )}
      </div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

