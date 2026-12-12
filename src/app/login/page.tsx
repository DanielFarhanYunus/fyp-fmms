'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import {
  Shield,
  Wrench,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  AlertTriangle,
  Sun,
  Moon,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

const SUPERVISOR_ONLY_PREFIXES = [
  '/dashboard/supervisor',
  '/equipment/new',
  '/preventive/new',
  '/work-orders/new',
  '/reports',
  '/users',
];

function isSafeRedirectPath(path: string | null, role: 'supervisor' | 'engineer'): path is string {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/login')) {
    return false;
  }
  if (
    role !== 'supervisor' &&
    SUPERVISOR_ONLY_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
  ) {
    return false;
  }
  return true;
}

export default function LoginPage() {
  const { login, user, isLoading, isConfigured } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPath, setNextPath] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errParam = params.get('error');
    const nextParam = params.get('next');

    if (nextParam) {
      setNextPath(nextParam);
    }

    if (errParam === 'inactive') {
      setError('Akaun anda telah dinyahaktifkan. Sila hubungi Facility Supervisor.');
    } else if (errParam === 'unregistered') {
      setError('Akaun Auth tidak berdaftar dalam direktori staf AMKOR FMMS. Hubungi Supervisor.');
    }
  }, []);

  // Redirect automatically if an active authenticated session already exists
  useEffect(() => {
    if (!isLoading && user) {
      const target = isSafeRedirectPath(nextPath, user.role)
        ? nextPath
        : user.role === 'supervisor'
        ? '/dashboard/supervisor'
        : '/dashboard/engineer';
      router.replace(target);
    }
  }, [isLoading, user, nextPath, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await login(email, password);
      if (!result.ok || !result.role) {
        setError(result.error || 'Log masuk gagal. Sila semak e-mel dan kata laluan.');
        setSubmitting(false);
        return;
      }

      const destination = isSafeRedirectPath(nextPath, result.role)
        ? nextPath
        : result.role === 'supervisor'
        ? '/dashboard/supervisor'
        : '/dashboard/engineer';

      router.push(destination);
    } catch {
      setError('Berlaku ralat rangkaian semasa menghubungi perkhidmatan pengesahan.');
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#0B1F3F',
        backgroundImage:
          'radial-gradient(circle at 15% 15%, rgba(29, 99, 184, 0.28) 0%, transparent 45%), radial-gradient(circle at 85% 85%, rgba(201, 165, 92, 0.16) 0%, transparent 45%), linear-gradient(145deg, #0E2A57 0%, #0B1F3F 52%, #07152B 100%)',
      }}
      className="min-h-screen flex flex-col justify-center py-10 sm:px-6 lg:px-8 text-white relative overflow-hidden"
    >
      {/* Subtle gold dot grid accent */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[radial-gradient(#C9A55C_1px,transparent_1px)] [background-size:22px_22px]" />

      {/* Top right theme switcher */}
      <div className="absolute top-4 right-4 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs transition"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" /> Cream Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" /> Dark Mode
            </>
          )}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg z-10 px-4">
        {/* Official Amkor Technology Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center bg-white px-6 py-3.5 rounded-2xl shadow-xl border border-white/80 mb-4">
            <img
              src="/amkor-logo.jpg"
              alt="Amkor Technology Malaysia"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            AMKOR TECHNOLOGY MALAYSIA
          </h1>
          <p className="mt-1 text-sm font-medium text-[#C9A55C]">
            Jabatan Fasiliti / Maintenance &mdash; Telok Panglima Garang, Selangor
          </p>
          <div className="mt-3 inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs text-blue-50 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-[#C9A55C]" aria-hidden="true" />
            <span>Facility Maintenance Management System (FMMS)</span>
            <span className="bg-[#C9A55C] text-[#0B1F3F] text-[10px] px-2 py-0.5 rounded font-mono font-bold">
              SUPABASE AUTH
            </span>
          </div>
        </div>

        {/* Login Box (Warm Cream #F9F6EF surface) */}
        <div className="mt-6 bg-[#F9F6EF] dark:bg-[#111827] py-7 px-6 shadow-2xl rounded-[24px] sm:px-9 text-[#0B1F3F] dark:text-slate-100 border border-white/25 dark:border-slate-800">
          <div className="border-b border-[#E8E2D5] dark:border-slate-800 pb-4 mb-5">
            <h2 className="text-base font-bold text-[#0B1F3F] dark:text-white">
              Log Masuk ke Sistem (Sign In)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Strict RBAC: Akaun hanya dijana oleh Supervisor. Tiada pendaftaran awam.
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs rounded-lg p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Konfigurasi Supabase Auth Diperlukan</p>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  Tetapkan <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
                  <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> pada fail{' '}
                  <code className="font-mono">.env.local</code> atau Vercel Environment Variables untuk mengaktifkan log masuk sebenar.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="work-email" className="block text-[11px] font-bold text-[#0B1F3F] dark:text-slate-300 uppercase tracking-wider">
                Work Email (Emel Kerja)
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="work-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@amkor.my"
                  required
                  disabled={!isConfigured || submitting}
                  className="block w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-[#1E293B] border border-[#DDD5C5] dark:border-slate-700 text-[#0B1F3F] dark:text-white rounded-xl focus:ring-2 focus:ring-[#C9A55C] focus:border-[#C9A55C] outline-none transition disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label htmlFor="work-password" className="block text-[11px] font-bold text-[#0B1F3F] dark:text-slate-300 uppercase tracking-wider">
                Kata Laluan (Password)
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="work-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata laluan akaun anda"
                  required
                  disabled={!isConfigured || submitting}
                  className="block w-full pl-9 pr-10 py-2.5 text-sm bg-white dark:bg-[#1E293B] border border-[#DDD5C5] dark:border-slate-700 text-[#0B1F3F] dark:text-white rounded-xl focus:ring-2 focus:ring-[#C9A55C] focus:border-[#C9A55C] outline-none transition disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#0B1F3F] dark:hover:text-slate-200 transition"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isConfigured || submitting}
              className="w-full mt-2 flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-[#0B1F3F] bg-[#C9A55C] hover:bg-[#B69147] transition disabled:opacity-50"
            >
              {submitting ? 'Mengesahkan Sesi Supabase...' : 'Sign In (Log Masuk)'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Role & Security Architecture Notice */}
          <div className="mt-7 pt-5 border-t border-[#E8E2D5] dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B4A8B] dark:text-[#C9A55C]" aria-hidden="true" />
                Kawalan Akses Rasmi (RBAC &amp; RLS)
              </span>
              <span className="text-[10px] font-mono bg-[#0B1F3F] text-[#F9F6EF] font-semibold px-2 py-0.5 rounded">
                2 ROLES ONLY
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border border-[#E8E2D5] dark:border-slate-800 bg-white dark:bg-[#1E293B]/60">
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-[#0B4A8B] dark:text-[#C9A55C] flex-shrink-0" aria-hidden="true" />
                  <span className="font-bold text-xs text-[#0B1F3F] dark:text-slate-100">Supervisor</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  Pengurusan aset, work orders, PM schedules, laporan PDF/CSV &amp; akaun staf.
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#E8E2D5] dark:border-slate-800 bg-white dark:bg-[#1E293B]/60">
                <div className="flex items-center gap-2">
                  <Wrench className="w-3.5 h-3.5 text-[#C9A55C] flex-shrink-0" aria-hidden="true" />
                  <span className="font-bold text-xs text-[#0B1F3F] dark:text-slate-100">Engineer</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  Lapor kerosakan, laksana tugasan kerja &amp; rekod log penyelenggaraan.
                </p>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 text-center pt-1">
              Belum mempunyai kelayakan atau terlupa kata laluan? Hubungi Facility Supervisor Jabatan Fasiliti.
            </p>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-blue-100/75 font-mono">
          AMKOR Technology Malaysia Sdn. Bhd. &bull; FMMS v1.3
        </div>
      </div>
    </div>
  );
}
