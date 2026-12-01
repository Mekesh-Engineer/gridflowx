import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// ============================================================================
// Next.js Edge Middleware — Supabase Auth Session Shield & Security Gateway
// ============================================================================

const GUEST_ONLY_PATHS = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]);

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/admin',
  '/operator',
  '/supervisor',
  '/profile',
  '/settings',
  '/my-tickets',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Static assets and internal next routes bypass edge middleware
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth/callback') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // 2. Prepare baseline response with security headers (OWASP Top 10 hardening)
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');

  // 3. Initialize Supabase SSR client for cookie extraction and refresh
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://esdsdkxwgjwambmomcha.supabase.co';
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'sb_publishable_4bylAPK4v_2RjPWN9Rx_wg_0wLu54Dd';

  let user = null;

  try {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (authError) {
    // If Supabase is temporarily unreachable, allow graceful continuation
    console.warn('[Middleware] Supabase getUser non-fatal check error:', authError);
  }

  const isGuestPath = GUEST_ONLY_PATHS.has(pathname);
  const isProtectedPath = PROTECTED_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/'));

  // 4. Authenticated users visiting guest-only paths are redirected to dashboard
  if (isGuestPath && user) {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // 5. Unauthenticated users visiting protected paths are redirected to login with safe return URL
  if (isProtectedPath && !user) {
    const loginUrl = new URL('/login', request.url);
    // Sanitize destination to prevent open redirect vulnerabilities
    const safeRedirect = pathname.startsWith('/') && !pathname.startsWith('//') ? pathname : '/dashboard';
    loginUrl.searchParams.set('redirectTo', safeRedirect);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg).*)',
  ],
};
