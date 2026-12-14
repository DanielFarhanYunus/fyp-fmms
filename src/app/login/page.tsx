'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import {
  Shield,
  Wrench,
  Lock,
  User,
  AlertCircle,
  AlertTriangle,
  Sun,
  Moon,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

const SUPERVISOR_ONLY_PREFIXES = [
  '/dashboard/supervisor',
  '/equipment/new',
  '/preventive/new',
  '/work-orders/new',
  '/reports',
  '/users',
];

const REMEMBER_EMAIL_KEY = 'amkor_fmms_remember_email';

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
  const [rememberEmail, setRememberEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetHint, setShowResetHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPath, setNextPath] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRememberEmail(true);
      }
    } catch {
      // Ignore storage access restrictions
    }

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
      try {
        if (rememberEmail && email.trim()) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage write errors
      }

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
        background:
          'radial-gradient(circle at 18% 15%, #0D7DE5 0%, #0263C7 38%, #044694 72%, #082756 100%)',
      }}
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 pt-14 sm:p-6 lg:p-10 relative overflow-hidden"
    >
      {/* Subtle ambient depth glows on outer backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #60B6FF 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-24 w-[480px] h-[480px] rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, #061A3A 0%, transparent 70%)' }}
      />

      {/* Top-right theme switcher */}
      <div className="absolute top-4 right-4 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold text-white shadow-sm transition"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#F0DFB3]" aria-hidden="true" /> Light Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#F0DFB3]" aria-hidden="true" /> Dark Mode
            </>
          )}
        </button>
      </div>

      {/* Main Split Floating Card */}
      <div className="relative z-10 w-full max-w-[980px] bg-white dark:bg-[#0F172A] rounded-[28px] shadow-[0_32px_80px_-16px_rgba(4,24,62,0.58)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* ============================================================
            LEFT HERO PANEL — Sweeping Curved Blue Field + 3D Spheres
        ============================================================= */}
        <div className="relative lg:col-span-6 overflow-hidden flex flex-col justify-between p-8 sm:p-10 lg:p-12 text-white min-h-[280px] lg:min-h-[580px] bg-white dark:bg-[#0F172A]">
          {/* Sweeping main curved blue dome extending across left panel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-[132%] h-[112%] lg:w-[120%] lg:h-[106%] rounded-full"
            style={{
              background:
                'radial-gradient(circle at 28% 24%, #1182EE 0%, #0467CE 48%, #074693 84%, #08306B 100%)',
              boxShadow: 'inset -18px -20px 44px rgba(5, 29, 71, 0.35)',
            }}
          />

          {/* Sculpted 3D Sphere #1 — Bottom Left */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -bottom-16 -left-14 w-56 h-56 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #2596FF 0%, #066FD9 46%, #064491 84%, #07295E 100%)',
              boxShadow: '18px -8px 34px rgba(4, 24, 62, 0.32)',
            }}
          />

          {/* Sculpted 3D Sphere #2 — Floating Lower Center-Right */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute bottom-7 right-6 w-48 h-48 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #2B9BFF 0%, #066DD6 48%, #06428F 84%, #07285D 100%)',
              boxShadow: '0 22px 42px -8px rgba(4, 29, 74, 0.45)',
            }}
          />

          {/* Foreground Brand & Welcome Copy */}
          <div className="relative z-10">
            <div className="inline-flex items-center bg-white px-4 py-2 rounded-xl shadow-md mb-7">
              <img
                src="/amkor-logo.jpg"
                alt="Amkor Technology Malaysia"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-none text-white">
              WELCOME
            </h1>
            <p className="mt-2.5 text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-blue-100">
              AMKOR FACILITIES MAINTENANCE
            </p>
            <p className="mt-4 text-xs sm:text-[13.5px] leading-relaxed text-blue-50/90 max-w-[320px]">
              Centralised web-based Facilities Maintenance Management System (FMMS) for 24/7 plant utility operations at Telok Panglima Garang, Selangor.
            </p>
          </div>

          {/* Compact System Pill (stays clean inside the blue dome) */}
          <div className="relative z-10 mt-5 lg:mt-0">
            <div className="inline-flex items-center gap-2 bg-[#072659]/75 backdrop-blur-md border border-white/25 px-3.5 py-1.5 rounded-full text-[11px] font-medium text-blue-50 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
              <span>Supabase Auth &bull; 24/7 Plant Access</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            RIGHT FORM PANEL — Crisp White Sign In Surface
        ============================================================= */}
        <div className="relative lg:col-span-6 bg-white dark:bg-[#0F172A] px-7 py-8 sm:px-11 sm:py-10 lg:px-12 lg:py-11 flex flex-col justify-center overflow-hidden">
          {/* Signature Bottom-Right Peeking 3D Sphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -bottom-16 -right-14 w-36 h-36 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 30% 28%, #2898FF 0%, #056AD2 55%, #063F8A 100%)',
              boxShadow: '-8px -8px 24px rgba(4, 42, 102, 0.22)',
            }}
          />

          <div className="relative z-10 w-full max-w-[380px] mx-auto">
            <div className="mb-6">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F3F] dark:text-white">
                Sign in
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Enter your AMKOR work email and password to access your role-scoped workspace.
              </p>
            </div>

            {!isConfigured && (
              <div className="mb-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs rounded-xl p-3 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-semibold">Konfigurasi Supabase Auth Diperlukan</p>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    Tetapkan <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
                    <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-xl p-3 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Work Email Input */}
              <div>
                <label htmlFor="work-email" className="sr-only">
                  Work Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#0B1F3F] dark:text-slate-300">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <input
                    id="work-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work Email (nama@amkor.my)"
                    required
                    disabled={!isConfigured || submitting}
                    className="block w-full h-12 pl-11 pr-4 text-sm bg-slate-100 dark:bg-slate-800/90 border border-transparent focus:border-[#0467CE] focus:bg-white dark:focus:bg-slate-800 text-[#0B1F3F] dark:text-white placeholder:text-slate-400 rounded-xl focus:ring-2 focus:ring-[#0467CE]/20 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password Input with crisp SHOW / HIDE text toggle */}
              <div>
                <label htmlFor="work-password" className="sr-only">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#0B1F3F] dark:text-slate-300">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <input
                    id="work-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    disabled={!isConfigured || submitting}
                    className="block w-full h-12 pl-11 pr-16 text-sm bg-slate-100 dark:bg-slate-800/90 border border-transparent focus:border-[#0467CE] focus:bg-white dark:focus:bg-slate-800 text-[#0B1F3F] dark:text-white placeholder:text-slate-400 rounded-xl focus:ring-2 focus:ring-[#0467CE]/20 outline-none transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[11px] font-extrabold tracking-wider uppercase text-[#074693] dark:text-sky-400 hover:text-[#0B1F3F] dark:hover:text-sky-300 transition"
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot password info toggle */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#074693] focus:ring-[#0467CE]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowResetHint((prev) => !prev)}
                  className="font-semibold text-[#074693] dark:text-sky-400 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {showResetHint && (
                <div className="bg-blue-50 dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700 text-[#0B1F3F] dark:text-slate-200 text-[11.5px] rounded-xl px-3.5 py-2.5 leading-relaxed">
                  Untuk tetapan semula kata laluan atau pendaftaran akaun baharu, sila hubungi <strong>Facility Supervisor</strong> Jabatan Fasiliti AMKOR.
                </div>
              )}

              {/* Primary Deep Navy Sign In Button */}
              <button
                type="submit"
                disabled={!isConfigured || submitting}
                className="w-full h-12 mt-1 flex justify-center items-center gap-2 rounded-xl bg-[#093E7A] hover:bg-[#073163] active:scale-[0.99] text-white text-sm font-bold shadow-md shadow-[#093E7A]/25 transition disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </button>
            </form>

            {/* Divider + 2-Role RBAC Strip (No Public Sign Up per FR1 / SQ8) */}
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Strict RBAC &bull; 2 Roles
              </span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60">
                <div className="w-7 h-7 rounded-lg bg-[#093E7A]/10 dark:bg-sky-500/15 flex items-center justify-center text-[#093E7A] dark:text-sky-400 flex-shrink-0">
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0B1F3F] dark:text-white leading-tight">Supervisor</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Full admin &amp; PM</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60">
                <div className="w-7 h-7 rounded-lg bg-[#C9A55C]/15 flex items-center justify-center text-[#9A752C] dark:text-[#C9A55C] flex-shrink-0">
                  <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0B1F3F] dark:text-white leading-tight">Engineer</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">On-site tasks</div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-[11px] text-slate-500 dark:text-slate-400 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#093E7A] dark:text-sky-400 flex-shrink-0" aria-hidden="true" />
              <span>Accounts are provisioned by Facilities Supervisor only.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Footer */}
      <div className="relative z-10 mt-5 text-center text-[11px] text-blue-100/80 font-mono">
        AMKOR Technology Malaysia Sdn. Bhd. &bull; FMMS v1.3
      </div>
    </div>
  );
}
