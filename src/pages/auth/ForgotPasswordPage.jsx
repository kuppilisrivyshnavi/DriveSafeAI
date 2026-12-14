import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Database, KeyRound, Loader2, Mail, Route, ShieldQuestion } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell';
import { forgotPassword } from '../../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(err.message || 'Could not process the request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={sent ? 'Reset request recorded' : 'Forgot your password?'}
      subtitle={
        sent
          ? 'The prototype has no email service, so nothing was sent.'
          : 'Enter the email used for your prototype account. No message will actually be delivered.'
      }
      asideTitle="Prototype accounts are local to this browser."
      asideText="There is no production password-reset service here. Use the demo buttons on the sign-in page if you just want to explore the workflow."
      bullets={[
        { icon: Database, title: 'Local accounts', text: 'Accounts created from sign-up are stored in this browser only.' },
        { icon: KeyRound, title: 'No real reset', text: 'No reset email is sent and no password is changed by this form.' },
        { icon: Route, title: 'Fastest path', text: 'Return to sign-in and choose a labelled driver or admin demo login.' },
      ]}
    >
      {sent ? (
        <div>
          <div className="flex items-start gap-3 rounded-lg border border-ok/30 bg-ok-soft p-4">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-ok" />
            <div>
              <div className="text-[13px] font-semibold text-ok-ink">Request noted for {email}</div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ok-ink">
                In a production system, a reset link would be emailed. In this prototype, nothing was sent
                and no credential was changed.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-line bg-surface-soft p-3.5">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-ink">
              <ShieldQuestion size={15} className="text-muted" /> Need to keep exploring?
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              Use a labelled demo login. The demo driver and admin accounts are always available in this
              prototype.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link to="/login" className="btn btn-primary flex-1">
              Return to sign in
            </Link>
            <button type="button" className="btn btn-secondary" onClick={() => setSent(false)}>
              Try another email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="form-error-banner" role="alert">
              <Mail size={15} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="field">
            <label htmlFor="forgot-email">Email address</label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              disabled={busy}
            />
          </div>

          <button type="submit" className="btn btn-primary mt-2 w-full" disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
            {busy ? 'Submitting…' : 'Submit reset request'}
          </button>

          <Link
            to="/login"
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted no-underline hover:text-ink"
          >
            <ArrowLeft size={13} /> Back to sign in
          </Link>
        </form>
      )}
    </AuthShell>
  );
}

