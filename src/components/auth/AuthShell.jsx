import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '../shared/BrandLogo';

export default function AuthShell({ title, subtitle, asideTitle, asideText, bullets = [], children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="no-underline" aria-label="DriveSafe AI home">
            <BrandLogo variant="full" size={36} tone="dark" tagline="Detect / Share / Avoid" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#a9bed3] no-underline transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <ArrowLeft size={13} /> Home
          </Link>
        </div>

        <div className="auth-aside-body">
          <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#d6e4f1' }}>
            Road intelligence prototype
          </span>
          <h1>{asideTitle}</h1>
          <p>{asideText}</p>

          <div className="mt-7 space-y-3">
            {bullets.map((bullet) => (
              <div key={bullet.title} className="auth-bullet">
                <span className="auth-bullet-icon">
                  <bullet.icon size={14} />
                </span>
                <div>
                  <div className="text-[12px] font-semibold text-white">{bullet.title}</div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-[#97adc3]">{bullet.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-[10.5px] text-[#8299b0]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#e0a53a]" />
          Demo environment · sample data only · backend not connected
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link to="/" className="mb-6 flex no-underline lg:hidden" aria-label="DriveSafe AI home">
            <BrandLogo variant="full" size={36} tagline="Detect / Share / Avoid" />
          </Link>
          <div className="mb-6">
            <h2 className="text-[22px] font-bold tracking-[-0.03em] text-ink">{title}</h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

