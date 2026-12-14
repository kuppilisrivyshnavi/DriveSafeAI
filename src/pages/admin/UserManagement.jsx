import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  Mail,
  Pencil,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import Modal, { ConfirmDialog } from '../../components/shared/Modal';
import EmptyState from '../../components/shared/EmptyState';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { downloadTextFile, formatDate, formatDateTime, initials, labelize, relativeTime, toCsv } from '../../utils/format';

export default function UserManagement() {
  const { users, observations, updateUser } = useDemoData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editTarget, setEditTarget] = useState(null);
  const [nameValue, setNameValue] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);

  const userParam = searchParams.get('user');
  const viewedUser = users.find((user) => user.email === userParam) || null;

  useEffect(() => {
    if (userParam) {
      const match = users.find((user) => user.email === userParam);
      if (match) setNameValue(match.name);
    }
  }, [userParam, users]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users
      .filter((user) => roleFilter === 'all' || user.role === roleFilter)
      .filter((user) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'active') return user.isActive !== false;
        return user.isActive === false;
      })
      .filter((user) => !needle || `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(needle))
      .sort((a, b) => (a.isActive === false) - (b.isActive === false));
  }, [users, query, roleFilter, statusFilter]);

  const counts = {
    total: users.length,
    active: users.filter((user) => user.isActive !== false).length,
    admins: users.filter((user) => user.role === 'admin').length,
    drivers: users.filter((user) => user.role === 'driver').length,
  };

  const openUser = (user) => setSearchParams({ user: user.email });
  const closeUser = () => setSearchParams({});

  const startEdit = (user) => {
    setEditTarget(user);
    setNameValue(user.name);
  };

  const saveName = (event) => {
    event.preventDefault();
    if (!editTarget) return;
    if (!nameValue.trim() || nameValue.trim().length < 2) {
      toast.error('Use at least 2 characters for the name.');
      return;
    }
    updateUser(editTarget.id, { name: nameValue.trim() });
    toast.success(`${editTarget.name} renamed to ${nameValue.trim()}.`);
    setEditTarget(null);
  };

  const confirmToggle = () => {
    if (!toggleTarget) return;
    const nextActive = toggleTarget.isActive === false;
    updateUser(toggleTarget.id, { isActive: nextActive });
    toast.success(`${toggleTarget.name} ${nextActive ? 'activated' : 'deactivated'}.`);
    setToggleTarget(null);
  };

  const exportUsers = () => {
    const rows = filtered.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.isActive === false ? 'inactive' : 'active',
      created: user.createdAt,
      lastActive: user.lastActive,
      linkedObservations: observations.filter((observation) => observation.driver_email === user.email).length,
    }));
    const csv = toCsv(rows, [
      { label: 'User ID', key: 'id' },
      { label: 'Name', key: 'name' },
      { label: 'Email', key: 'email' },
      { label: 'Role', key: 'role' },
      { label: 'Account state', key: 'active' },
      { label: 'Created', key: 'created' },
      { label: 'Last active', key: 'lastActive' },
      { label: 'Linked observations', key: 'linkedObservations' },
    ]);
    downloadTextFile(`drivesafe-demo-users-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success('Demo user directory exported without credentials.');
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Administration · user directory"
        title="User management"
        description="Review and manage seeded demo accounts. Passwords are never displayed or exported."
        actions={
          <button type="button" className="btn btn-secondary" onClick={exportUsers} disabled={!filtered.length}>
            <Download size={16} /> Export directory
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Demo users', value: counts.total, icon: Users },
          { label: 'Active', value: counts.active, icon: UserCheck },
          { label: 'Drivers', value: counts.drivers, icon: Users },
          { label: 'Administrators', value: counts.admins, icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-xl border border-line bg-surface px-4 py-3">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-muted">
                {item.label} <Icon size={13} />
              </div>
              <div className="mt-1 text-[22px] font-bold tabular text-ink">{item.value}</div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-head flex-wrap">
          <div className="toolbar flex-1">
            <div className="input-icon toolbar-search">
              <Search size={14} />
              <input
                className="input"
                placeholder="Search name, email or role…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search demo users"
              />
            </div>
            <select className="select w-auto" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter role">
              <option value="all">All roles</option>
              <option value="driver">Drivers</option>
              <option value="admin">Administrators</option>
            </select>
            <select className="select w-auto" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter account state">
              <option value="all">All states</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <span className="text-[11px] text-muted">{filtered.length} users</span>
        </div>

        <div className="card-body pt-0">
          {filtered.length ? (
            <div className="table-wrap -mx-5 md:-mx-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>State</th>
                    <th className="hidden md:table-cell">Linked observations</th>
                    <th className="hidden lg:table-cell">Last active</th>
                    <th className="hidden xl:table-cell">Created</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => {
                    const linked = observations.filter((observation) => observation.driver_email === user.email).length;
                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <span className="avatar h-8 w-8 rounded-lg text-[10px]">{initials(user.name)}</span>
                            <div className="min-w-0">
                              <div className="cell-strong text-[12.5px]">{user.name}</div>
                              <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                                <Mail size={10} /> {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td><span className="badge badge-info capitalize">{user.role}</span></td>
                        <td>
                          <span className={`badge ${user.isActive === false ? 'badge-inactive' : 'badge-ok'}`}>
                            {user.isActive === false ? 'Inactive' : 'Active'}
                          </span>
                        </td>
                        <td className="hidden md:table-cell text-[12px] tabular text-muted">{linked}</td>
                        <td className="hidden lg:table-cell text-[11px] text-muted">{relativeTime(user.lastActive)}</td>
                        <td className="hidden xl:table-cell text-[11px] text-muted">{formatDate(user.createdAt)}</td>
                        <td className="text-right">
                          <button type="button" className="link-button text-[11.5px]" onClick={() => openUser(user)}>
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No users match these filters"
              description="Adjust the search, role or account state filters."
            />
          )}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-4 text-[11px] leading-relaxed text-muted">
        <ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-ok" />
        <span>
          This directory contains seeded demo users only. Accounts created from the local sign-up form are
          stored separately in this browser, and no credential or password field is available to the admin UI.
        </span>
      </div>

      <Modal
        open={Boolean(viewedUser)}
        onClose={closeUser}
        title={viewedUser?.name || 'Demo user'}
        description="Seeded prototype account. Sensitive credentials are not shown."
        footer={
          viewedUser ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={closeUser}>Close</button>
              <button type="button" className="btn btn-secondary" onClick={() => startEdit(viewedUser)}>
                <Pencil size={14} /> Edit name
              </button>
              <button
                type="button"
                className={`btn ${viewedUser.isActive === false ? 'btn-primary' : 'btn-danger-ghost'}`}
                onClick={() => setToggleTarget(viewedUser)}
              >
                {viewedUser.isActive === false ? <UserCheck size={14} /> : <UserX size={14} />}
                {viewedUser.isActive === false ? 'Activate account' : 'Deactivate account'}
              </button>
            </>
          ) : null
        }
      >
        {viewedUser && (
          <div>
            <div className="flex items-center gap-3">
              <span className="avatar h-11 w-11 rounded-xl text-[13px]">{initials(viewedUser.name)}</span>
              <div>
                <div className="text-[13px] font-semibold text-ink">{viewedUser.email}</div>
                <div className="mt-1 flex gap-1.5">
                  <span className="badge badge-info capitalize">{viewedUser.role}</span>
                  <span className={`badge ${viewedUser.isActive === false ? 'badge-inactive' : 'badge-ok'}`}>
                    {viewedUser.isActive === false ? 'Inactive' : 'Active'}
                  </span>
                </div>
              </div>
            </div>
            <dl className="detail-list mt-4">
              <div className="detail-row"><dt>User ID</dt><dd className="mono">{viewedUser.id}</dd></div>
              <div className="detail-row"><dt>Created</dt><dd>{formatDate(viewedUser.createdAt)}</dd></div>
              <div className="detail-row"><dt>Last active</dt><dd>{formatDateTime(viewedUser.lastActive)}</dd></div>
              <div className="detail-row">
                <dt>Linked observations</dt>
                <dd className="tabular">{observations.filter((observation) => observation.driver_email === viewedUser.email).length}</dd>
              </div>
              <div className="detail-row"><dt>Password</dt><dd>Not displayed — prototype credential</dd></div>
            </dl>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit demo user name"
        description="This changes the seeded directory entry used across the demo."
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditTarget(null)}>Cancel</button>
            <button type="submit" form="rename-user-form" className="btn btn-primary">Save name</button>
          </>
        }
      >
        <form id="rename-user-form" onSubmit={saveName}>
          <div className="field">
            <label htmlFor="user-name">Display name</label>
            <input
              id="user-name"
              className="input"
              value={nameValue}
              onChange={(event) => setNameValue(event.target.value)}
              maxLength={60}
            />
          </div>
          <p className="mt-2 text-[10.5px] text-muted">
            {editTarget?.email} · {labelize(editTarget?.role)}
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
        title={toggleTarget?.isActive === false ? 'Activate this account?' : 'Deactivate this account?'}
        description={
          toggleTarget?.isActive === false
            ? 'The demo account will be allowed to sign in again.'
            : 'The demo account will no longer be able to sign in. Its hazard records are unaffected.'
        }
        confirmLabel={toggleTarget?.isActive === false ? 'Activate' : 'Deactivate'}
        tone={toggleTarget?.isActive === false ? 'primary' : 'danger'}
      />
    </div>
  );
}

