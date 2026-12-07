'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { DEMO_CREDENTIALS, INITIAL_USERS } from '@/lib/mock-data';
import { dataProvider } from '@/lib/data-provider';
import { Shield, Wrench, Lock, Mail, ArrowRight, AlertCircle, Sun, Moon } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

    const ok = (await login(normalizedEmail)) || (await login(cleanEmail));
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
    <div className="min-h-screen bg-slate-100 dark:bg-[#0F172A] flex flex-col justify-center py-10 sm:px-6 lg:px-8 text-slate-900 dark:text-slate-100 relative overflow-hidden">
      {/* Subtle precision wafer grid accent */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:20px_20px]" />

      {/* Top right theme switcher */}
      <div className="absolute top-4 right-4 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center gap-1.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs hover:border-emerald-500 transition"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" /> Cleanroom Light
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> OLED Dark
            </>
          )}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl z-10 px-4">
        {/* Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-xl shadow-emerald-950/40 mb-3 text-white font-bold text-2xl border border-emerald-400/30">
            AK
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AMKOR TECHNOLOGY MALAYSIA
          </h1>
          <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            Jabatan Fasiliti / Maintenance — Telok Panglima Garang, Selangor
          </p>
          <div className="mt-3 inline-flex items-center gap-2 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 rounded-full text-xs text-slate-700 dark:text-slate-300 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#22c55e]" aria-hidden="true" />
            <span>Facility Maintenance Management System (FMMS)</span>
            <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/35 text-[10px] px-2 py-0.5 rounded font-mono font-semibold">
              OPERATIONAL
            </span>
          </div>
        </div>

        {/* Login Box */}
        <div className="mt-6 bg-white dark:bg-[#111827] py-7 px-6 shadow-2xl rounded-2xl sm:px-9 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Log Masuk ke Sistem (Sign In)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Strict RBAC: Akaun hanya dijana oleh Supervisor. Tiada pendaftaran awam.
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="work-email" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Work Email (Emel Kerja)
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="work-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="supervisor@amkor.my"
                  required
                  className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="work-password" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Kata Laluan (Password)
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="work-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {submitting ? 'Mengesahkan Log Masuk...' : 'Sign In (Log Masuk)'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Quick Staff Access */}
          <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Pilihan Segera: Akses Pantas Kakitangan
              </span>
              <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-semibold px-2 py-0.5 rounded">
                2 ROLES ONLY
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_CREDENTIALS.map((cred) => (
                <div
                  key={cred.email}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#1E293B]/60 hover:border-emerald-500/50 transition text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                >
                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-2">
                      {cred.role === 'supervisor' ? (
                        <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" aria-hidden="true" />
                      ) : (
                        <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                        {cred.name}
                      </span>
                      <span
                        className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
                          cred.role === 'supervisor'
                            ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {cred.role}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {cred.email} &bull; <span className="text-slate-400">Pass:</span> {cred.password}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {cred.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelectDemo(cred.email, cred.password)}
                      className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    >
                      Isi Borang
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDirectLogin(cred.email)}
                      className="text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                    >
                      Login Now <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400 font-mono">
          AMKOR Technology Malaysia Sdn. Bhd. &bull; FMMS v1.3
        </div>
      </div>
    </div>
  );
}
