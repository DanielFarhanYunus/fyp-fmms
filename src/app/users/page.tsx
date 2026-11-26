'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { User, UserRole } from '@/types';
import {
  Users as UsersIcon,
  PlusCircle,
  Shield,
  Wrench,
  Search,
  CheckCircle2,
  XCircle,
  Edit2,
  AlertCircle,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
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
    setRole('engineer');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (u: User) => {
    setEditingUser(u);
    setFullName(u.full_name.replace('[DEMO] ', ''));
    setEmail(u.email);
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
      await dataProvider.updateUser(u.id, { is_active: newStatus });
      await loadUsers();
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim()) {
      setError('Please provide full name and work email.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        await dataProvider.updateUser(editingUser.id, {
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          role,
          is_active: isActive,
        });
      } else {
        await dataProvider.createUser({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          role,
          is_active: isActive,
        });
      }
      setModalOpen(false);
      await loadUsers();
    } catch (err: any) {
      setError(err?.message || 'Failed to save user');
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
        title="User & RBAC Account Management"
        subtitle="Provision and manage AMKOR staff accounts. Exactly 2 roles: Supervisor & Engineer."
        actions={
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Provision New User
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Strict RBAC Notice */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-900/50 text-purple-300 rounded-lg">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Role-Based Access Control Specification (PRD v1.3)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Public registration is disabled. Only 2 valid roles exist: <strong>Supervisor (Admin)</strong> and <strong>Engineer (Maintenance Staff + Engineer merged)</strong>.
              </p>
            </div>
          </div>
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            SECURITY ENFORCED
          </span>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff by name or work email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Roles</option>
                <option value="supervisor">Supervisor Only</option>
                <option value="engineer">Engineer Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Registered Staff ({filteredUsers.length})</span>
            <span className="text-[11px] text-slate-400">AMKOR Technology Malaysia Directory</span>
          </div>

          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-[10px] font-bold uppercase text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{u.full_name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{u.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        u.role === 'supervisor'
                          ? 'bg-purple-100 text-purple-800 border-purple-200'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {u.role === 'supervisor' ? (
                        <Shield className="w-3 h-3 text-purple-700" />
                      ) : (
                        <Wrench className="w-3 h-3 text-emerald-700" />
                      )}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {u.is_active ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-semibold text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> Deactivated
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500">
                    {formatDate(u.created_at)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(u)}
                      className="px-2.5 py-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded font-semibold transition"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      className={`px-2.5 py-1 rounded font-semibold transition ${
                        u.is_active
                          ? 'text-rose-600 hover:bg-rose-50 bg-slate-50 border border-slate-200'
                          : 'text-emerald-700 hover:bg-emerald-50 bg-slate-50 border border-slate-200'
                      }`}
                    >
                      {u.is_active ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER PROVISION / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingUser ? 'Update Staff Member' : 'Provision New Staff Member'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Configure name, email, and strictly enforce the supervisor or engineer role.
            </p>

            {error && (
              <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ahmad Razif bin Yunus"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  placeholder="name@amkor.my"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  System Role * (Exactly 2 Roles)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`p-3 rounded-lg border text-xs font-bold cursor-pointer transition flex flex-col items-center gap-1 ${
                      role === 'supervisor'
                        ? 'bg-purple-50 border-purple-500 text-purple-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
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
                    <Shield className="w-4 h-4 text-purple-700" />
                    <span>Supervisor (Admin)</span>
                  </label>

                  <label
                    className={`p-3 rounded-lg border text-xs font-bold cursor-pointer transition flex flex-col items-center gap-1 ${
                      role === 'engineer'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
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
                    <Wrench className="w-4 h-4 text-emerald-700" />
                    <span>Engineer (Staff)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="activeCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Account is active and authorized to log in
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingUser ? 'Update Account' : 'Provision User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
