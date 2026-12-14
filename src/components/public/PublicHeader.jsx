import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../shared/BrandLogo';
import ThemeSwitcher from '../shared/ThemeSwitcher';
import { useAuth } from '../../app/providers/AuthProvider';

export default function PublicHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const workspacePath = user?.role === 'admin' ? '/admin' : '/driver';

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link to="/" className="no-underline" aria-label="DriveSafe AI home">
          <BrandLogo variant="full" size={36} />
        </Link>

        <nav className="public-nav" aria-label="Public navigation">
          <NavLink to="/#how-it-works">How it works</NavLink>
          <NavLink to="/#features">Features</NavLink>
          <NavLink to="/#safety">Safety</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <ThemeSwitcher />
          {user ? (
            <Link to={workspacePath} className="btn btn-primary btn-sm">
              Open workspace
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1 sm:hidden">
          <ThemeSwitcher />
          <button
            type="button"
            className="icon-button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="public-mobile-menu border-t border-line bg-surface px-4 py-3 sm:hidden">
          <nav className="flex flex-col" aria-label="Mobile public navigation">
            {[
              { to: '/#how-it-works', label: 'How it works' },
              { to: '/#features', label: 'Features' },
              { to: '/#safety', label: 'Safety' },
              { to: '/about', label: 'About' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-[13.5px] font-medium text-soft hover:bg-surface-tint"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-line pt-3">
              {user ? (
                <Link to={workspacePath} className="btn btn-primary btn-sm flex-1" onClick={() => setOpen(false)}>
                  Open workspace
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary btn-sm flex-1" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                  <Link to="/signup" className="btn btn-primary btn-sm flex-1" onClick={() => setOpen(false)}>
                    Get started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

