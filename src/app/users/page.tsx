'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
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
import { FormModal } from '@/components/modals/form-modal';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { t, formatRole } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Modal State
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
        title={t('User & RBAC Account Management', 'Pengurusan Pengguna & Akaun RBAC')}
        subtitle={t(
          'Provision and manage AMKOR staff accounts. Exactly 2 roles: Supervisor & Engineer.',
          'Daftar dan urus akaun kakitangan AMKOR. Tepat 2 peranan: Penyelia & Jurutera.'
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-lg hover:bg-[#B69147] transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {t('Provision New User', 'Daftar Pengguna Baharu')}
          </button>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Strict RBAC Notice */}
        <div className="bg-gradient-to-r from-[#0E2A57] to-[#0B1F3F] text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm border border-[#C9A55C]/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 border border-[#C9A55C]/40 text-[#C9A55C] rounded-xl">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                {t('Role-Based Access Control Specification (PRD v1.3)', 'Spesifikasi Kawalan Akses Berasaskan Peranan (PRD v1.3)')}
              </h3>
              <p className="text-xs text-blue-100/80 mt-0.5">
                {t(
                  'Public registration is disabled. Only 2 valid roles exist: Supervisor (Admin) and Engineer (Maintenance Staff + Engineer merged).',
                  'Pendaftaran awam dinyahaktifkan. Hanya 2 peranan sah wujud: Penyelia (Pentadbir) dan Jurutera (Staf Penyelenggaraan + Jurutera digabungkan).'
                )}
              </p>
            </div>
          </div>
          <span className="bg-[#C9A55C] text-[#0B1F3F] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
            {t('SECURITY ENFORCED', 'KESELAMATAN DIKUATKUASA')}
          </span>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder={t('Search staff by name or work email...', 'Cari kakitangan mengikut nama atau e-mel kerja...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-[#C9A55C] outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label={t('Filter by Role', 'Tapis mengikut Peranan')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Roles', 'Semua Peranan')}</option>
                <option value="supervisor">{t('Supervisor Only', 'Penyelia Sahaja')}</option>
                <option value="engineer">{t('Engineer Only', 'Jurutera Sahaja')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>{t('Registered Staff', 'Kakitangan Berdaftar')} ({filteredUsers.length})</span>
            <span className="text-[11px] text-slate-400 font-mono">
              {t('AMKOR Technology Malaysia Directory', 'Direktori AMKOR Technology Malaysia')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-100 dark:bg-[#0B1120] text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">{t('Staff Member', 'Kakitangan')}</th>
                  <th className="py-3 px-4">{t('Role', 'Peranan')}</th>
                  <th className="py-3 px-4">{t('Account Status', 'Status Akaun')}</th>
                  <th className="py-3 px-4">{t('Created Date', 'Tarikh Dicipta')}</th>
                  <th className="py-3 px-4 text-right">{t('Actions', 'Tindakan')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{u.full_name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{u.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                          u.role === 'supervisor'
                            ? 'bg-[#0B1F3F] text-white border-[#0B1F3F]'
                            : 'bg-[#C9A55C]/20 text-[#0B1F3F] dark:text-[#C9A55C] border-[#C9A55C]/50'
                        }`}
                      >
                        {u.role === 'supervisor' ? (
                          <Shield className="w-3 h-3 text-emerald-200" aria-hidden="true" />
                        ) : (
                          <Wrench className="w-3 h-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                        )}
                        {formatRole(u.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {t('Active', 'Aktif')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 font-semibold text-[11px]">
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> {t('Deactivated', 'Dinyahaktifkan')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">
                      {formatDate(u.created_at)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        className="px-2.5 py-1 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded font-semibold transition"
                      >
                        {t('Edit', 'Sunting')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(u)}
                        className={`px-2.5 py-1 rounded font-semibold transition ${
                          u.is_active
                            ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700'
                            : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {u.is_active ? t('Deactivate', 'Nyahaktif') : t('Reactivate', 'Aktifkan Semula')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* USER PROVISION / EDIT MODAL */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        disableClose={submitting}
        maxWidth="md"
        title={editingUser ? t('Update Staff Member', 'Kemas Kini Kakitangan') : t('Provision New Staff Member', 'Daftar Kakitangan Baharu')}
        subtitle={t(
          'Configure name, email, and strictly enforce the supervisor or engineer role.',
          'Tetapkan nama, e-mel, dan kuatkuasakan peranan penyelia atau jurutera secara ketat.'
        )}
        icon={<UsersIcon className="w-4 h-4" aria-hidden="true" />}
      >
        {error && (
          <div className="mb-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSaveUser} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              {t('Full Name *', 'Nama Penuh *')}
            </label>
            <input
              type="text"
              placeholder="e.g. Ahmad Razif bin Yunus"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              {t('Work Email *', 'E-mel Kerja *')}
            </label>
            <input
              type="email"
              placeholder="name@amkor.my"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              {editingUser
                ? t('Reset Password (Optional)', 'Tetapkan Semula Kata Laluan (Pilihan)')
                : t('Initial Password * (Min 8 chars)', 'Kata Laluan Awal * (Min 8 aksara)')}
            </label>
            <input
              type="password"
              placeholder={
                editingUser
                  ? t('Leave blank to keep existing password', 'Biarkan kosong untuk kekalkan kata laluan sedia ada')
                  : t('Minimum 8 characters', 'Minimum 8 aksara')
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!editingUser}
              minLength={password || !editingUser ? 8 : undefined}
              autoComplete="new-password"
              className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              {t('System Role * (Exactly 2 Roles)', 'Peranan Sistem * (Tepat 2 Peranan)')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 rounded-lg border text-xs font-bold cursor-pointer transition flex flex-col items-center gap-1 ${
                  role === 'supervisor'
                    ? 'bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 border-[#0B1F3F] dark:border-[#C9A55C] text-[#0B1F3F] dark:text-[#C9A55C]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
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
                <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>{t('Supervisor (Admin)', 'Penyelia (Pentadbir)')}</span>
              </label>

              <label
                className={`p-3 rounded-lg border text-xs font-bold cursor-pointer transition flex flex-col items-center gap-1 ${
                  role === 'engineer'
                    ? 'bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 border-[#0B1F3F] dark:border-[#C9A55C] text-[#0B1F3F] dark:text-[#C9A55C]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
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
                <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{t('Engineer (Staff)', 'Jurutera (Kakitangan)')}</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="activeCheck"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-[#0B1F3F] focus:ring-[#C9A55C]"
            />
            <label htmlFor="activeCheck" className="text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
              {t('Account is active and authorized to log in', 'Akaun aktif dan dibenarkan untuk log masuk')}
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              {t('Cancel', 'Batal')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-50"
            >
              {submitting
                ? t('Saving...', 'Menyimpan...')
                : editingUser
                ? t('Update Account', 'Kemas Kini Akaun')
                : t('Provision User', 'Daftar Pengguna')}
            </button>
          </div>
        </form>
      </FormModal>
    </Shell>
  );
}
