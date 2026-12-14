import React, { useId } from 'react';

export default function BrandLogo({
  variant = 'full',
  size = 40,
  tone = 'default',
  tagline,
  className = '',
  ariaLabel = 'DriveSafe AI',
}) {
  const unique = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `brand-gradient-${unique}`;
  const shineId = `brand-shine-${unique}`;
  const showWordmark = variant !== 'icon';
  const showTagline = variant === 'full' && Boolean(tagline);

  return (
    <span
      className={`brand-lockup brand-lockup--${variant} ${tone === 'dark' ? 'brand-lockup--on-dark' : ''} ${className}`}
      aria-label={ariaLabel}
    >
      <svg
        className="brand-lockup-mark"
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradientId} x1="7" y1="4" x2="42" y2="45" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--logo-start)" />
            <stop offset="0.52" stopColor="var(--logo-mid)" />
            <stop offset="1" stopColor="var(--logo-end)" />
          </linearGradient>
          <linearGradient id={shineId} x1="12" y1="7" x2="36" y2="31" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" stopOpacity="0.26" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="45" height="45" rx="13" fill={`url(#${gradientId})`} />
        <rect x="1.5" y="1.5" width="45" height="45" rx="13" fill={`url(#${shineId})`} />
        <path
          d="M24 8.4c-7.1 0-12.9 5.6-12.9 12.5 0 8.7 12.9 19.4 12.9 19.4s12.9-10.7 12.9-19.4C36.9 14 31.1 8.4 24 8.4Z"
          fill="#ffffff"
          fillOpacity="0.97"
        />
        <path
          d="M18.7 29.5c.7-4.9 2.7-8.9 5.8-12"
          stroke="#7c3aed"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M24.2 30.5c2.1-4.1 4.7-7.4 7.9-9.8"
          stroke="#a855f7"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M20.1 31.2c.1-1 .3-2 .6-2.9M22.8 24.1c.6-1.2 1.3-2.4 2.1-3.5M26.5 18.3c.6-1 1.3-1.9 2.1-2.8"
          stroke="#e879f9"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="24" cy="21" r="2.35" fill="#ffffff" />
        <circle cx="24" cy="21" r="1.1" fill="#7c3aed" />
        <circle cx="38.4" cy="9.2" r="2.7" fill="#e879f9" />
      </svg>

      {showWordmark && (
        <span className="brand-lockup-copy">
          <span className="brand-wordmark">
            DriveSafe <span className="brand-ai">AI</span>
          </span>
          {showTagline && <span className="brand-tagline">{tagline}</span>}
        </span>
      )}
    </span>
  );
}
