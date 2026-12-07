'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { SegmentedToggle } from '@/components/ui/tactile';
import { Sun, Moon, Eye, EyeOff, Loader2 } from 'lucide-react';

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
  const { theme, setTheme } = useTheme();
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
      setError('Your account has been deactivated. Contact your Facility Supervisor.');
    } else if (errParam === 'unregistered') {
      setError('This Auth account is not registered in the AMKOR FMMS staff directory.');
    }
  }, []);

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
        setError(result.error || 'Sign in failed. Check your email and password.');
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
      setError('Network error while contacting authentication service.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--ground)] text-[var(--ink-12)] flex flex-col justify-between px-5 py-8">
      {/* Top Bar */}
      <div className="w-full max-w-[1200px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-[var(--radius-control)] bg-[var(--primary-bg)] text-[var(--primary-fg)] inline-flex items-center justify-center text-[11px] font-medium shadow-[var(--shadow-primary)]">
            AK
          </span>
          <span className="text-[var(--text-body)] text-[var(--ink-11)]">
            AMKOR Technology Malaysia
          </span>
        </div>

        <SegmentedToggle
          value={theme}
          onChange={setTheme}
          ariaLabel="Appearance theme"
          options={[
            { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" strokeWidth={1.8} /> },
            { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" strokeWidth={1.8} /> },
          ]}
        />
      </div>

      {/* Centered Sign-In Column (440px per layout-and-hierarchy §2) */}
      <div className="w-full max-w-[440px] mx-auto my-8">
        <div className="mb-6">
          <h1 className="text-[var(--text-section)] leading-[var(--leading-section)] tracking-[var(--tracking-label)] text-[var(--ink-12)] font-medium">
            Sign in to <span className="text-[var(--ink-12)]">AMKOR FMMS</span>
          </h1>
          <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-1">
            Facility Maintenance Management · Telok Panglima Garang
          </p>
        </div>

        <div className="surface-overlay bg-[var(--overlay)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-6 sm:p-8 space-y-5">
          {!isConfigured && (
            <div
              role="status"
              className="rounded-[var(--radius-container)] bg-[var(--amber-3)] text-[var(--amber-11)] ring-[0.5px] ring-[var(--amber-6)] p-3.5 space-y-1 text-[var(--text-body)] leading-[var(--leading-body)]"
            >
              <p className="font-medium">Supabase configuration required</p>
              <p className="text-[var(--text-meta)] leading-[var(--leading-meta)] opacity-90">
                Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local or Vercel to sign in.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--red-3)] text-[var(--red-11)] ring-[0.5px] ring-[var(--red-6)] p-3 text-[var(--text-body)] leading-[var(--leading-body)]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="work-email"
                className="block text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-12)] mb-1.5"
              >
                Work email
              </label>
              <input
                id="work-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@amkor.my"
                required
                disabled={!isConfigured || submitting}
                className="tactile-well"
              />
            </div>

            <div>
              <label
                htmlFor="work-password"
                className="block text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-12)] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="work-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  disabled={!isConfigured || submitting}
                  className="tactile-well pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[var(--radius-control)] inline-flex items-center justify-center text-[var(--ink-10)] hover:text-[var(--ink-12)] touch-target"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isConfigured || submitting}
              className="tactile-btn-primary w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          <div className="pt-4 relative">
            <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
            <p className="text-[var(--text-meta)] leading-[var(--leading-meta)] text-[var(--ink-10)]">
              Access is restricted to active Supervisor and Engineer accounts managed by Facility Administration.
            </p>
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="w-full max-w-[1200px] mx-auto text-center text-[var(--text-meta)] text-[var(--ink-10)] hidden sm:block">
        AMKOR Technology Malaysia Sdn. Bhd. · Facility Maintenance Management System
      </div>
    </div>
  );
}
