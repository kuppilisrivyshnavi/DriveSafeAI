import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '../../components/shared/BrandLogo';
import { useAuth } from '../../app/providers/AuthProvider';

export default function ErrorPage({ code, title, description, icon: Icon, tone = 'brand' }) {
  const { user } = useAuth();
  const workspace = user?.role === 'admin' ? '/admin' : '/driver';

  return (
    <div className="error-page">
      <Link to="/" className="no-underline" aria-label="DriveSafe AI home">
        <BrandLogo variant="full" size={40} tagline="Detect / Share / Avoid" />
      </Link>

      <div className="error-panel">
        <div className={`error-icon ${tone}`}>
          <Icon size={26} />
        </div>
        <div className="error-number">{code}</div>
        <h1 className="error-title">{title}</h1>
        <p className="error-description">{description}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {user ? (
            <>
              <Link to={workspace} className="btn btn-primary">Go to my workspace</Link>
              <Link to="/" className="btn btn-secondary">Public home</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">Sign in</Link>
              <Link to="/" className="btn btn-secondary">Back to home</Link>
            </>
          )}
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted no-underline hover:text-ink"
        >
          <ArrowLeft size={13} /> DriveSafe AI prototype
        </Link>
      </div>

      <p className="mt-8 max-w-[460px] text-center text-[10.5px] leading-relaxed text-faint">
        This is a prototype application. If a protected page is not available for your role, sign in with the
        matching demo account.
      </p>
    </div>
  );
}

