import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../shared/BrandLogo';

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-wrap">
        <div className="footer-grid">
          <div>
            <BrandLogo variant="full" size={36} tone="dark" tagline="Detect / Share / Avoid" />
            <p className="mt-3 max-w-[320px] text-[12.5px] leading-relaxed text-[#93a9bf]">
              An intelligent road-hazard detection and geo-spatial warning prototype. Built to show how
              observations can become shared, route-aware warnings.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#cad8e6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e0a53a]" />
              Research prototype
            </div>
          </div>

          <div>
            <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7f95ad]">Product</div>
            <div className="flex flex-col gap-2.5">
              <Link to="/#how-it-works">How it works</Link>
              <Link to="/#features">Features</Link>
              <Link to="/#workflow">Two-vehicle workflow</Link>
              <Link to="/#safety">Safety &amp; accuracy</Link>
            </div>
          </div>

          <div>
            <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7f95ad]">Account</div>
            <div className="flex flex-col gap-2.5">
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Create demo account</Link>
              <Link to="/forgot-password">Forgot password</Link>
              <Link to="/about">About the project</Link>
            </div>
          </div>

          <div>
            <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7f95ad]">Prototype status</div>
            <div className="flex flex-col gap-2.5 text-[12.5px] text-[#93a9bf]">
              <span>Frontend demo data</span>
              <span>Backend not connected</span>
              <span>Camera &amp; GPS simulated</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-[#8098b0] md:flex-row md:items-center md:justify-between">
          <span>© 2026 DriveSafe AI prototype. Sample data only.</span>
          <span>
            Hazard locations and distances are approximate. DriveSafe AI does not replace driver attention.
          </span>
        </div>
      </div>
    </footer>
  );
}

