import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Camera, Eye, EyeOff, Loader2, LogIn, Map, Route } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell';
import { useAuth } from '../../app/providers/AuthProvider';
import { demoCredentials } from '../../data/demoConfig';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState('');

  const goToWorkspace = (user) => {
    navigate(user.role === 'admin' ? '/admin' : '/driver', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }
    setBusy(true);
    try {
      const user = await login({ email, password, rememberMe });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      goToWorkspace(user);
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setDemoBusy(role);
    try {
      const user = await login(demoCredentials[role]);
      toast.success(`Signed in with the ${role} demo account.`);
      goToWorkspace(user);
    } catch (err) {
      setError(err.message || 'Demo sign-in failed.');
    } finally {
      setDemoBusy('');
    }
  };

  return (
    <AuthShell
      title="Sign in to your workspace"
      subtitle="Use a demo account or your local prototype credentials. Data stays in this browser."
      asideTitle="Warnings that travel from one vehicle to the next."
      asideText="DriveSafe AI turns a road observation into a shared, location-aware hazard record — then surfaces it to another driver planning a route."
      bullets={[
        { icon: Camera, title: 'Observe', text: 'Use a webcam or recorded road video with the simulated detector.' },
        { icon: Map, title: 'Share', text: 'Confirm or create a hazard in one shared demo store.' },
        { icon: Route, title: 'Warn', text: 'Review active hazards matched to a selected route.' },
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
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={busy || Boolean(demoBusy)}
          />
        </div>

        <div className="field">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password">Password</label>
            <Link to="/forgot-password" className="text-[11.5px] font-semibold text-brand no-underline hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy || Boolean(demoBusy)}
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
        </div>

        <label className="check-row">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            disabled={busy || Boolean(demoBusy)}
          />
          <span>Keep me signed in on this device</span>
        </label>

        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy || Boolean(demoBusy)}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">Or explore instantly</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => handleDemoLogin('driver')}
          disabled={busy || Boolean(demoBusy)}
        >
          {demoBusy === 'driver' ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />}
          Driver demo login
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => handleDemoLogin('admin')}
          disabled={busy || Boolean(demoBusy)}
        >
          {demoBusy === 'admin' ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
          Admin demo login
        </button>
      </div>

      <div className="mt-5 rounded-lg border border-line bg-surface-soft p-3 text-[11px] leading-relaxed text-muted">
        Demo accounts: <span className="mono text-soft">{demoCredentials.driver.email}</span> and{' '}
        <span className="mono text-soft">{demoCredentials.admin.email}</span>. Use the demo buttons above to enter
        without typing a password. These are prototype accounts, not production credentials.
      </div>

      <p className="mt-5 text-center text-[12px] text-muted">
        New to DriveSafe AI?{' '}
        <Link to="/signup" className="font-semibold text-brand no-underline hover:underline">
          Create a demo account
        </Link>
      </p>
    </AuthShell>
  );
}
