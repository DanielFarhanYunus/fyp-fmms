import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from './client';
import { resolveUserProfile } from './profile';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/requests',
  '/work-orders',
  '/preventive',
  '/equipment',
  '/reports',
  '/users',
  '/notifications',
];

const SUPERVISOR_ONLY_PREFIXES = [
  '/dashboard/supervisor',
  '/equipment/new',
  '/preventive/new',
  '/work-orders/new',
  '/reports',
  '/users',
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let API handlers enforce JSON auth/RBAC responses themselves
  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request });
  }

  const isProtected = matchesPrefix(pathname, PROTECTED_PREFIXES);
  const isLoginRoute = pathname === '/login';
  const isRootRoute = pathname === '/';

  // If Supabase env vars are not yet configured, force protected routes to /login
  if (!isSupabaseConfigured()) {
    if (isProtected || isRootRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    if (isProtected || isRootRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      if (isProtected) {
        loginUrl.searchParams.set('next', pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const profile = await resolveUserProfile(supabase, authUser);

  // Authenticated auth user without an active FMMS profile cannot access protected routes
  if (!profile || !profile.is_active) {
    if (isProtected || isRootRoute) {
      await supabase.auth.signOut();
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('error', !profile ? 'unregistered' : 'inactive');
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const defaultDashboard =
    profile.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';

  if (isRootRoute || isLoginRoute) {
    const destUrl = request.nextUrl.clone();
    destUrl.pathname = defaultDashboard;
    destUrl.search = '';
    const redirectResponse = NextResponse.redirect(destUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  if (
    profile.role !== 'supervisor' &&
    matchesPrefix(pathname, SUPERVISOR_ONLY_PREFIXES)
  ) {
    const engUrl = request.nextUrl.clone();
    engUrl.pathname = '/dashboard/engineer';
    const redirectResponse = NextResponse.redirect(engUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}
