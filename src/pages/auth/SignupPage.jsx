import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Camera, CheckCircle2, Database, Eye, EyeOff, Loader2, ShieldCheck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell';
import { useAuth } from '../../app/providers/AuthProvider';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values, accepted) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  else if (values.name.trim().length < 2) errors.name = 'Use at least 2 characters.';

  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';

  if (!values.password) errors.password = 'Create a password.';
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.';

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.';

  if (!accepted) errors.terms = 'Acknowledge the prototype conditions to continue.';
  return errors;
}

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [accepted, setAccepted] = useState(false);
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const errors = useMemo(() => validate(values, accepted), [values, accepted]);

  const strength = useMemo(() => {
    const password = values.password;
    if (!password) return { score: 0, label: 'No password yet' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
    if (score <= 1) return { score, label: 'Weak — add length and variety' };
    if (score === 2) return { score, label: 'Fair — add length and variety' };
    if (score === 3) return { score, label: 'Good' };
    return { score, label: 'Strong pattern' };
  }, [values.password]);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setError('');
  };

  const blur = (field) => () => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ name: true, email: true, password: true, confirmPassword: true, terms: true });
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    setError('');
    try {
      const user = await signup({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success('Prototype account created. Welcome to DriveSafe AI.');
      navigate(user.role === 'admin' ? '/admin' : '/driver', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create the account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create a demo account"
      subtitle="This creates a local driver account in this browser. No email is sent and no server account is created."
      asideTitle="A safer drive starts before the hazard appears."
      asideText="Join the prototype to explore how a single road observation can become a verified, shared warning for the next driver."
      bullets={[
        { icon: Camera, title: 'Explore detection', text: 'Run the simulated detector on a webcam frame or recorded clip.' },
        { icon: Database, title: 'Shared records', text: 'See how nearby observations confirm one hazard instead of duplicating it.' },
        { icon: ShieldCheck, title: 'Role-based views', text: 'Driver and administrator workspaces use the same demo store.' },
      ]}
    >
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="field">
          <label htmlFor="signup-name">Full name</label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Asha Rao"
            value={values.name}
            onChange={update('name')}
            onBlur={blur('name')}
            aria-invalid={touched.name && Boolean(errors.name)}
            disabled={busy}
          />
          {touched.name && errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="signup-email">Email address</label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={update('email')}
            onBlur={blur('email')}
            aria-invalid={touched.email && Boolean(errors.email)}
            disabled={busy}
          />
          {touched.email && errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="signup-password">Password</label>
          <div className="password-wrap">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={values.password}
              onChange={update('password')}
              onBlur={blur('password')}
              aria-invalid={touched.password && Boolean(errors.password)}
              disabled={busy}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.password && errors.password && <span className="field-error">{errors.password}</span>}
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={`h-1 flex-1 rounded-full ${
                    strength.score >= segment
                      ? strength.score <= 1
                        ? 'bg-danger'
                        : strength.score === 2
                          ? 'bg-warn'
                          : 'bg-ok'
                      : 'bg-line'
                  }`}
                />
              ))}
            </div>
            <span className="min-w-[86px] text-right text-[10px] text-muted">{strength.label}</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-faint">
            Password strength is guidance only. This prototype does not hash credentials; do not reuse a real password.
          </p>
        </div>

        <div className="field">
          <label htmlFor="signup-confirm">Confirm password</label>
          <input
            id="signup-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={values.confirmPassword}
            onChange={update('confirmPassword')}
            onBlur={blur('confirmPassword')}
            aria-invalid={touched.confirmPassword && Boolean(errors.confirmPassword)}
            disabled={busy}
          />
          {touched.confirmPassword && errors.confirmPassword && (
            <span className="field-error">{errors.confirmPassword}</span>
          )}
        </div>

        <label className="check-row items-start">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={accepted}
            onChange={(event) => {
              setAccepted(event.target.checked);
              setTouched((current) => ({ ...current, terms: true }));
            }}
            disabled={busy}
          />
          <span className="leading-relaxed">
            I understand this is a prototype: observations, locations and distances are approximate, and my
            account and demo data are stored locally in this browser.{' '}
            <Link to="/about#status" className="font-semibold text-brand no-underline hover:underline">
              Prototype status
            </Link>
          </span>
        </label>
        {touched.terms && errors.terms && <span className="field-error mt-1 block">{errors.terms}</span>}

        <button type="submit" className="btn btn-primary mt-4 w-full" disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
          {busy ? 'Creating account…' : 'Create demo account'}
        </button>
      </form>

      <div className="mt-4 flex items-start gap-2 rounded-lg bg-surface-soft p-3 text-[10.5px] leading-relaxed text-muted">
        <CheckCircle2 size={13} className="mt-0.5 flex-shrink-0 text-ok" />
        Your account is added to the local prototype user list and can be used immediately. Inactive or
        administrator accounts cannot be created from this form.
      </div>

      <p className="mt-5 text-center text-[12px] text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand no-underline hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
