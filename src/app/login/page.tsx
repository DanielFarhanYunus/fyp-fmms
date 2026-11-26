'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { DEMO_CREDENTIALS, INITIAL_USERS } from '@/lib/mock-data';
import { dataProvider } from '@/lib/data-provider';
import { Shield, Wrench, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Instant 1-click deterministic login for staff accounts
  const handleDirectLogin = (targetEmail: string) => {
    setError(null);
    setSubmitting(true);
    const normalized = targetEmail.toLowerCase().replace('@amkor-demo.my', '@amkor.my');
    const target =
      INITIAL_USERS.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.email.toLowerCase() === targetEmail.toLowerCase()
      ) || INITIAL_USERS[0];

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('amkor_fmms_active_user', JSON.stringify(target));
        const dest = target.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';
        window.location.href = dest;
      }
    } catch (err) {
      console.error('Direct login failed', err);
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const normalizedEmail = cleanEmail.replace('@amkor-demo.my', '@amkor.my');
    if (!cleanEmail) {
      setError('Sila masukkan alamat emel kerja.');
      return;
    }
    setSubmitting(true);

    // 1. Direct match with initial users
    const matched = INITIAL_USERS.find(
      (u) =>
        (u.email.toLowerCase() === normalizedEmail || u.email.toLowerCase() === cleanEmail) &&
        u.is_active
    );
    if (matched) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('amkor_fmms_active_user', JSON.stringify(matched));
        const dest = matched.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';
        window.location.href = dest;
        return;
      }
    }

    // 2. Fallback check with data provider (for any newly created accounts)
    try {
      const users = await dataProvider.getUsers();
      const dyn = users.find(
        (u) =>
          (u.email.toLowerCase() === normalizedEmail || u.email.toLowerCase() === cleanEmail) &&
          u.is_active
      );
      if (dyn) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('amkor_fmms_active_user', JSON.stringify(dyn));
          const dest = dyn.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';
          window.location.href = dest;
          return;
        }
      }
    } catch (err) {
      console.error(err);
    }

    // 3. Fallback to auth-context login
    const ok = await login(normalizedEmail, password) || await login(cleanEmail, password);
    if (!ok) {
      setError('Emel tidak dijumpai atau akaun tidak aktif. Sila gunakan akaun kakitangan di bawah.');
      setSubmitting(false);
    }
  };

  const handleSelectDemo = (credEmail: string, credPass: string) => {
    setEmail(credEmail);
    setPassword(credPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100 relative overflow-hidden">
      {/* Semiconductor circuit subtle backdrop accent */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="sm:mx-auto sm:w-full sm:max-w-xl z-10 px-4">
        {/* Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-600 shadow-xl shadow-emerald-950/50 mb-3 text-white font-extrabold text-2xl border border-emerald-400/30">
            AK
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            AMKOR TECHNOLOGY MALAYSIA
          </h2>
          <p className="mt-1 text-sm font-medium text-emerald-400">
            Jabatan Fasiliti / Maintenance — Telok Panglima Garang, Selangor
          </p>
          <div className="mt-2 inline-flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-full text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Facility Maintenance Management System (FMMS)</span>
            <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-medium">
              SISTEM OPERASI AKTIF
            </span>
          </div>
        </div>

        {/* Login Box */}
        <div className="mt-6 bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 text-slate-900 border border-slate-100">
          <div className="border-b border-slate-100 pb-4 mb-5">
            <h3 className="text-base font-bold text-slate-900">Log Masuk ke Sistem (Sign In)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict RBAC: Akaun hanya dijana oleh Supervisor. Tiada pendaftaran awam.
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Work Email (Emel Kerja)
              </label>
              <div className="mt-1 relative rounded-lg shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="supervisor@amkor.my"
                  required
                  className="block w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Kata Laluan (Password)
              </label>
              <div className="mt-1 relative rounded-lg shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Mengesahkan Log Masuk...' : 'Sign In (Log Masuk)'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Stakeholder Accounts Quick-Select */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Pilihan Segera: Akses Pantas Kakitangan
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                Pilih peranan untuk log masuk
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_CREDENTIALS.map((cred) => (
                <div
                  key={cred.email}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/50 hover:border-emerald-300 transition text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                >
                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-2">
                      {cred.role === 'supervisor' ? (
                        <Shield className="w-4 h-4 text-purple-700 flex-shrink-0" />
                      ) : (
                        <Wrench className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                      )}
                      <span className="font-bold text-xs text-slate-900 group-hover:text-emerald-900">
                        {cred.name}
                      </span>
                      <span
                        className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${
                          cred.role === 'supervisor'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {cred.role}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      {cred.email} &bull; <span className="text-slate-400">Pass:</span> {cred.password}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                      {cred.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelectDemo(cred.email, cred.password)}
                      className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2 py-1 rounded shadow-xs cursor-pointer hover:bg-slate-50"
                    >
                      Isi Borang
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDirectLogin(cred.email)}
                      className="text-[11px] font-bold text-white bg-emerald-700 hover:bg-emerald-800 px-2.5 py-1 rounded shadow-xs transition flex items-center gap-1 cursor-pointer active:scale-95"
                    >
                      Login Now <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-slate-400 font-mono">
          Final Year Project &bull; BITS UMP &bull; AMKOR Technology Malaysia FMMS v1.3
        </div>
      </div>
    </div>
  );
}
