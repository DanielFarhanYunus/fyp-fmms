'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { User, UserRole } from '@/types';
import { PlusCircle, Search, Shield, Users as UsersIcon, Wrench } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { EmptyState, StatusDot, TableSkeleton, TactileModal } from '@/components/ui/tactile';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('engineer');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    const list = await dataProvider.getUsers();
    setUsers(list);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('engineer');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (u: User) => {
    setEditingUser(u);
    setFullName(u.full_name.replace('[DEMO] ', ''));
    setEmail(u.email);
    setPassword('');
    setRole(u.role);
    setIsActive(u.is_active);
    setError(null);
    setModalOpen(true);
  };

  const handleToggleActive = async (u: User) => {
    if (u.id === currentUser?.id) {
      alert('You cannot deactivate your own logged-in supervisor account.');
      return;
    }
    const newStatus = !u.is_active;
    if (confirm(`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} ${u.full_name}?`)) {
      try {
        const res = await fetch('/api/admin/users', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: u.id, is_active: newStatus }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          alert(data.error || 'Failed to update account status.');
          return;
        }
        await loadUsers();
      } catch {
        alert('Network error while updating account status.');
      }
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim()) {
      setError('Please provide full name and work email.');
      return;
    }

    if (!editingUser && password.length < 8) {
      setError('Initial password must be at least 8 characters.');
      return;
    }

    if (editingUser && password && password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: editingUser ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editingUser ? { id: editingUser.id } : {}),
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          ...(password ? { password } : {}),
          role,
          is_active: isActive,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Failed to save user');
        return;
      }
      setModalOpen(false);
      await loadUsers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="User Management"
        subtitle="Provision and manage Supabase Auth staff credentials across Supervisor and Engineer roles."
        actions={
          <button type="button" onClick={handleOpenCreate} className="tactile-btn-primary">
            <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span>Provision user</span>
          </button>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        {/* Search & Role Filter */}
        <div className="surface-raised tactile-card !p-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-10)] pointer-events-none"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search staff by name or work email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="tactile-well pl-9"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by Role"
              className="tactile-well !w-auto min-w-[160px]"
            >
              <option value="all">All roles</option>
              <option value="supervisor">Supervisor only</option>
              <option value="engineer">Engineer only</option>
            </select>
          </div>
        </div>

        {/* Staff Directory Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
            <span className="tabular-nums">{filteredUsers.length} staff accounts</span>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
              Public sign-up disabled · 2 roles enforced
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={4} columns={5} />
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              icon={<UsersIcon className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No matching staff accounts"
              description="Adjust your search filter or provision a new Supervisor or Engineer user."
            />
          ) : (
            <div className="tactile-table-shell surface-raised overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                    <th className="py-2 px-4 font-medium">Staff member</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Email</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Role</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Created</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)] w-[1%]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className={`h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)] ${
                        !u.is_active ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="py-2.5 px-4 text-[var(--ink-12)] font-medium max-w-[200px] truncate">
                        {u.full_name}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] max-w-[220px] truncate">
                        {u.email}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                        <span
                          className={`tactile-badge capitalize ${
                            u.role === 'supervisor'
                              ? 'bg-[var(--purple-3)] text-[var(--purple-11)]'
                              : 'bg-[var(--green-3)] text-[var(--green-11)]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                        <StatusDot
                          tone={u.is_active ? 'green' : 'neutral'}
                          label={u.is_active ? 'Active' : 'Deactivated'}
                        />
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums whitespace-nowrap">
                        {formatDate(u.created_at)}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            className="tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(u)}
                            className={`tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)] ${
                              u.is_active ? '!text-[var(--red-11)]' : '!text-[var(--green-11)]'
                            }`}
                          >
                            {u.is_active ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Provision / Edit Staff Modal */}
      <TactileModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        width="compact"
        preventBackdropClose={Boolean(fullName || email || password)}
        title={editingUser ? 'Update staff member' : 'Provision staff member'}
        description="Configure staff details, role permissions, and Supabase Auth credentials."
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              className="tactile-btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="user-provision-form"
              disabled={submitting}
              className="tactile-btn-primary w-full sm:w-auto"
            >
              {submitting ? 'Saving…' : editingUser ? 'Save changes' : 'Provision user'}
            </button>
          </>
        }
      >
        <form id="user-provision-form" onSubmit={handleSaveUser} className="space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--red-3)] text-[var(--red-11)] ring-[0.5px] ring-[var(--red-6)] p-3 text-[var(--text-body)]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="staff-fullname"
              className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5"
            >
              Full name
            </label>
            <input
              id="staff-fullname"
              type="text"
              placeholder="Ahmad Razif bin Yunus"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="tactile-well"
            />
          </div>

          <div>
            <label
              htmlFor="staff-email"
              className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5"
            >
              Work email
            </label>
            <input
              id="staff-email"
              type="email"
              placeholder="name@amkor.my"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="tactile-well"
            />
          </div>

          <div>
            <label
              htmlFor="staff-password"
              className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5"
            >
              {editingUser ? (
                <>
                  Reset password <span className="text-[var(--ink-10)]">(optional)</span>
                </>
              ) : (
                'Initial password'
              )}
            </label>
            <input
              id="staff-password"
              type="password"
              placeholder={editingUser ? 'Leave blank to keep existing password' : 'Minimum 8 characters'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!editingUser}
              minLength={password || !editingUser ? 8 : undefined}
              autoComplete="new-password"
              className="tactile-well"
            />
          </div>

          <div>
            <span className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
              System role
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <label
                className={`p-3 rounded-[var(--radius-control)] cursor-pointer transition-colors flex items-center gap-2 text-[var(--text-body)] ${
                  role === 'supervisor'
                    ? 'bg-[var(--ink-3)] dark:bg-[var(--ink-4)] ring-[0.5px] ring-[var(--ink-8)] text-[var(--ink-12)]'
                    : 'bg-[var(--ink-2)] hover:bg-[var(--ink-3)] text-[var(--ink-11)]'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="supervisor"
                  checked={role === 'supervisor'}
                  onChange={() => setRole('supervisor')}
                  className="sr-only"
                />
                <Shield className="w-4 h-4 text-[var(--purple-11)] flex-shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Supervisor</span>
              </label>

              <label
                className={`p-3 rounded-[var(--radius-control)] cursor-pointer transition-colors flex items-center gap-2 text-[var(--text-body)] ${
                  role === 'engineer'
                    ? 'bg-[var(--ink-3)] dark:bg-[var(--ink-4)] ring-[0.5px] ring-[var(--ink-8)] text-[var(--ink-12)]'
                    : 'bg-[var(--ink-2)] hover:bg-[var(--ink-3)] text-[var(--ink-11)]'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="engineer"
                  checked={role === 'engineer'}
                  onChange={() => setRole('engineer')}
                  className="sr-only"
                />
                <Wrench className="w-4 h-4 text-[var(--green-11)] flex-shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Engineer</span>
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer text-[var(--text-body)] text-[var(--ink-12)]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-[var(--ink-6)] accent-[var(--primary-bg)]"
            />
            <span>Account is active and authorized to sign in</span>
          </label>
        </form>
      </TactileModal>
    </Shell>
  );
}
