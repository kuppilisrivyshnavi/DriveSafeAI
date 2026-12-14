import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Camera,
  Database,
  LogOut,
  MapPin,
  Palette,
  Pencil,
  RotateCcw,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import Modal, { ConfirmDialog } from '../../components/shared/Modal';
import { ThemeChoiceList } from '../../components/shared/ThemeSwitcher';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { CONFIDENCE_OPTIONS, usePreferences } from '../../app/providers/PreferencesProvider';
import { formatDate, initials } from '../../utils/format';
import { demoArea, demoRoute } from '../../data/demoConfig';

function PreferenceRow({ title, description, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-line py-3 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <div className="text-[12.5px] font-semibold text-ink">{title}</div>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        className="switch mt-0.5"
        onClick={() => onChange(!checked)}
        disabled={disabled}
      />
    </div>
  );
}

function PreferenceSelect({ title, description, value, onChange, options }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-semibold text-ink">{title}</div>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{description}</p>
      </div>
      <select
        className="select w-full sm:w-[190px]"
        aria-label={title}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

export default function DriverSettings() {
  const { user, logout, updateProfile } = useAuth();
  const { users, observations, hazards, resetDemo, updateUser } = useDemoData();
  const { preferences, setPreference, resetPreferences } = usePreferences();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const account = useMemo(
    () => users.find((item) => item.email?.toLowerCase() === user?.email?.toLowerCase()),
    [users, user?.email]
  );

  const myObservations = observations.filter((observation) => observation.driver_email === user?.email).length;

  const handleSave = async (event) => {
    event.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Use at least 2 characters for your display name.');
      return;
    }
    setSaving(true);
    try {
      updateProfile({ name: name.trim() });
      if (account) updateUser(account.id, { name: name.trim() });
      toast.success('Display name updated in this browser.');
      setEditOpen(false);
    } catch (error) {
      toast.error('Could not update the profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setResetting(true);
    resetDemo();
    setResetting(false);
    setResetOpen(false);
    toast.success('Demo data reset. Your observation history may change.');
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Account settings"
        title="Your prototype profile"
        description="Manage the local demo profile and reset shared sample data. Authentication and storage are prototype-only."
      />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card card-pad">
          <div className="flex flex-wrap items-start gap-4">
            <span className="avatar h-14 w-14 rounded-xl text-[18px]">{initials(user?.name)}</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">{user?.name || 'Demo user'}</h2>
              <div className="mt-0.5 text-[12px] text-muted">{user?.email}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="badge badge-info capitalize">{user?.role}</span>
                <span className="badge badge-neutral">{account ? 'Seeded demo account' : 'Local prototype account'}</span>
                <span className="badge badge-pending">Local session</span>
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setName(user?.name || ''); setEditOpen(true); }}>
              <Pencil size={14} /> Edit name
            </button>
          </div>

          <dl className="detail-list mt-5">
            <div className="detail-row"><dt>Account ID</dt><dd className="mono">{user?.id || '—'}</dd></div>
            <div className="detail-row"><dt>Created</dt><dd>{account?.createdAt ? formatDate(account.createdAt) : 'Local session'}</dd></div>
            <div className="detail-row"><dt>My observations</dt><dd className="tabular">{myObservations}</dd></div>
            <div className="detail-row"><dt>Password</dt><dd>Prototype credentials stored locally — never use a real password</dd></div>
          </dl>

          <div className="mt-5 flex items-start gap-2 rounded-lg bg-surface-soft p-3 text-[11px] leading-relaxed text-muted">
            <ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-ok" />
            This is not production authentication. Accounts, demo data and sessions are stored in this browser
            and there is no server-side password hashing or account recovery.
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <h2 className="card-title">Workspace scope</h2>
            <div className="mt-3 space-y-2.5 text-[11.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-muted"><MapPin size={13} /> Demo area</span>
                <span className="text-right font-medium text-ink">{demoArea.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-muted"><Route size={13} /> Route corridor</span>
                <span className="font-medium text-ink">{demoRoute.corridorMeters} m</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-muted"><Camera size={13} /> Detection</span>
                <span className="font-medium text-ink">Simulated only</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-muted"><Database size={13} /> Storage</span>
                <span className="font-medium text-ink">Browser localStorage</span>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="card-title">Session</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Signing out removes the local session. Demo data remains until you reset it.
            </p>
            <button
              type="button"
              className="btn btn-secondary mt-3 w-full"
              onClick={() => {
                logout('/login');
                toast.success('Signed out of the prototype.');
              }}
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="card card-pad" id="appearance">
        <div className="flex items-center gap-2">
          <Palette size={15} className="text-brand" />
          <h2 className="card-title">Appearance</h2>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Choose a complete workspace theme. The selection applies to public, driver and admin pages and is
          stored on this device.
        </p>
        <ThemeChoiceList className="mt-4" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card card-pad">
          <div className="flex items-center gap-2">
            <Bell size={15} className="text-brand" />
            <h2 className="card-title">Notifications and location</h2>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Display preferences save immediately in this browser. They do not enable email, SMS or
            production services.
          </p>
          <div className="mt-3">
            <PreferenceRow
              title="Unread badge on the notification bell"
              description="Shows or hides the unread count and dot in the top bar. The notification menu and Alert History still show every alert."
              checked={preferences.notificationBadge}
              onChange={(value) => setPreference('notificationBadge', value)}
            />
            <PreferenceRow
              title="Email and SMS alerts"
              description="Not connected. This browser-only prototype has no message delivery service."
              checked={false}
              onChange={() => {}}
              disabled
            />
            <PreferenceRow
              title="Approximate device location"
              description="Fixed to the simulated Hitech City position so every observation can be matched in the demo. Location sharing cannot be changed here."
              checked
              onChange={() => {}}
              disabled
            />
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-brand" />
            <h2 className="card-title">Detection, privacy and safety</h2>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            These controls change what the mock detector and pages display. No live model is connected.
          </p>
          <div className="mt-3">
            <PreferenceRow
              title="Show the simulated bounding box"
              description="Displays the illustrative detection box on the recorded demo or webcam preview after a detection."
              checked={preferences.showBoundingBox}
              onChange={(value) => setPreference('showBoundingBox', value)}
            />
            <PreferenceSelect
              title="Minimum detection confidence"
              description="Simulated detections below this score stay in the queue but cannot be submitted as observations."
              value={preferences.confidenceThreshold}
              onChange={(value) => setPreference('confidenceThreshold', value)}
              options={CONFIDENCE_OPTIONS}
            />
            <PreferenceRow
              title="Sound alert for accepted detections"
              description="Plays a short browser-generated tone when a simulated detection meets the threshold. This is not an alarm or vehicle integration."
              checked={preferences.soundAlerts}
              onChange={(value) => setPreference('soundAlerts', value)}
            />
            <PreferenceRow
              title="Include observation notes in shared records"
              description="When off, new observations are submitted without a note and the note field is disabled on Live Detection. Location and severity are still submitted."
              checked={preferences.includeNotes}
              onChange={(value) => setPreference('includeNotes', value)}
            />
            <PreferenceRow
              title="Show safety reminder banners"
              description="Shows the repeated do-not-drive-and-record reminders on the detection and hazard map pages."
              checked={preferences.safetyReminders}
              onChange={(value) => setPreference('safetyReminders', value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
        <p className="text-[10.5px] leading-relaxed text-muted">
          Preferences are stored separately from demo data and are not removed by a demo reset.
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            resetPreferences();
            toast.success('Display preferences reset.');
          }}
        >
          <RotateCcw size={14} /> Reset preferences
        </button>
      </div>

      <div className="card border-danger/30">
        <div className="card-head">
          <div>
            <h2 className="card-title text-danger">Demo data management</h2>
            <p className="section-note">Reset hazards, observations, alerts and demo user records to the seeded sample values.</p>
          </div>
          <AlertTriangle size={17} className="text-danger" />
        </div>
        <div className="card-body">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="badge badge-neutral">{hazards.length} hazards</span>
              <span className="badge badge-neutral">{observations.length} observations</span>
              <span className="badge badge-neutral">{users.length} demo users</span>
            </div>
            <button type="button" className="btn btn-danger-ghost ml-auto" onClick={() => setResetOpen(true)}>
              <RotateCcw size={15} /> Reset demo data
            </button>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-danger/80">
            Resetting affects the driver and admin views because they share the same local demo store.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <User size={14} className="mt-0.5 flex-shrink-0 text-brand" />
        <span>
          Name changes update this browser session. Seeded demo accounts may revert to their sample name when
          the demo data is reset.
        </span>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit display name"
        description="This changes the name shown in the local prototype only."
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="profile-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save name'}
            </button>
          </>
        }
      >
        <form id="profile-form" onSubmit={handleSave}>
          <div className="field">
            <label htmlFor="profile-name">Display name</label>
            <input
              id="profile-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              autoFocus
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset all demo data?"
        description="Hazards, observations, alerts and users return to seeded values."
        confirmLabel="Reset demo data"
        tone="danger"
        busy={resetting}
      />
    </div>
  );
}


