import { NextResponse } from 'next/server';

/**
 * Compatibility alias redirecting /api/auth/callback to /auth/callback
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const targetUrl = new URL('/auth/callback', requestUrl.origin);
  targetUrl.search = requestUrl.search;
  return NextResponse.redirect(targetUrl);
}
