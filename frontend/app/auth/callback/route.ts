import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * ============================================================================
 * Supabase Auth Callback Route Handler (/auth/callback)
 * ============================================================================
 * Handles OAuth (Google, GitHub), Magic Links, and Email Verification redirects
 * by exchanging the authorization code (PKCE) for a secure Supabase session
 * and properly attaching session cookies to the redirect response.
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/dashboard';
  const error = requestUrl.searchParams.get('error');
  const errorDescription = requestUrl.searchParams.get('error_description');

  // If Supabase or the OAuth provider returned an error query param
  if (error) {
    console.error('Auth callback provider error:', error, errorDescription);
    const loginErrorUrl = new URL('/login', requestUrl.origin);
    loginErrorUrl.searchParams.set('error', errorDescription || error);
    return NextResponse.redirect(loginErrorUrl);
  }

  // Sanitize target redirect path (strict protection against open redirects)
  const isSafeRelative = next.startsWith('/') && !next.startsWith('//');
  const targetPath = isSafeRelative ? next : '/dashboard';

  // If a PKCE auth code is present, exchange it for a session
  if (code) {
    try {
      const forwardedHost = request.headers.get('x-forwarded-host');
      const isLocalEnv = process.env.NODE_ENV === 'development';

      let redirectUrl: string;
      if (!isLocalEnv && forwardedHost) {
        redirectUrl = `https://${forwardedHost}${targetPath}`;
      } else {
        redirectUrl = new URL(targetPath, requestUrl.origin).toString();
      }

      const response = NextResponse.redirect(redirectUrl);

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://esdsdkxwgjwambmomcha.supabase.co';
      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        'sb_publishable_4bylAPK4v_2RjPWN9Rx_wg_0wLu54Dd';

      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            const cookieHeader = request.headers.get('cookie') ?? '';
            return cookieHeader.split('; ').filter(Boolean).map(c => {
              const [name, ...val] = c.split('=');
              return { name, value: val.join('=') };
            });
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      });

      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

      if (!exchangeError) {
        return response;
      }

      console.error('Auth code exchange error:', exchangeError.message);
      const loginRedirect = new URL('/login', requestUrl.origin);
      loginRedirect.searchParams.set('error', exchangeError.message);
      return NextResponse.redirect(loginRedirect);
    } catch (err: any) {
      console.error('Unexpected error during auth code exchange:', err);
      const fallbackUrl = new URL('/login', requestUrl.origin);
      fallbackUrl.searchParams.set('error', 'Authentication exchange failed');
      return NextResponse.redirect(fallbackUrl);
    }
  }

  // Fallback: If no code or error is present, route to sanitized target
  return NextResponse.redirect(new URL(targetPath, requestUrl.origin));
}
