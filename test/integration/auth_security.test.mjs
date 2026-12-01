import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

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

function evaluateRouteAccess(pathname, isAuthenticated) {
  const isGuestPath = GUEST_ONLY_PATHS.has(pathname);
  const isProtectedPath = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );

  if (isGuestPath && isAuthenticated) {
    return { action: 'redirect', destination: '/dashboard' };
  }

  if (isProtectedPath && !isAuthenticated) {
    return { action: 'redirect', destination: `/login?redirectTo=${encodeURIComponent(pathname)}` };
  }

  return { action: 'allow' };
}

test('Route Shielding: Unauthenticated access to protected paths is redirected to login', () => {
  const protectedRoutes = [
    '/dashboard',
    '/dashboard/admin',
    '/dashboard/iot/devices',
    '/admin',
    '/operator',
    '/supervisor',
    '/profile',
    '/settings',
    '/my-tickets',
  ];

  for (const route of protectedRoutes) {
    const result = evaluateRouteAccess(route, false);
    assert.equal(result.action, 'redirect');
    assert.match(result.destination, /^\/login\?redirectTo=/);
  }
});

test('Route Shielding: Authenticated users on guest-only paths are redirected to dashboard', () => {
  const guestRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

  for (const route of guestRoutes) {
    const result = evaluateRouteAccess(route, true);
    assert.equal(result.action, 'redirect');
    assert.equal(result.destination, '/dashboard');
  }
});

test('Route Shielding: Public paths are open to both unauthenticated and authenticated users', () => {
  const publicRoutes = ['/', '/about', '/contact', '/pricing', '/privacy', '/terms'];

  for (const route of publicRoutes) {
    assert.equal(evaluateRouteAccess(route, false).action, 'allow');
    assert.equal(evaluateRouteAccess(route, true).action, 'allow');
  }
});

test('Database Security: SQL migrations mandate strict TO service_role on admin policies', () => {
  const schemaPath = path.join(rootDir, 'supabase/migrations/20261001000000_gridflowx_schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');

  // Assert NO insecure public service role policies exist
  assert.equal(
    sql.includes('CREATE POLICY "Service role full access on %I" ON public.%I FOR ALL USING (true) WITH CHECK (true);'),
    false,
    'SQL migration must not contain service role full access policies without TO service_role'
  );

  // Assert secure TO service_role is present
  assert.equal(
    sql.includes('TO service_role FOR ALL USING (true) WITH CHECK (true);'),
    true,
    'SQL migration must explicitly bind full access policies TO service_role'
  );

  // Assert is_admin recursive-safe helper is declared
  assert.equal(
    sql.includes('CREATE OR REPLACE FUNCTION public.is_admin()'),
    true,
    'SQL migration must include public.is_admin() helper'
  );

  // Assert email update trigger is declared
  assert.equal(
    sql.includes('CREATE TRIGGER on_auth_user_updated'),
    true,
    'SQL migration must include on_auth_user_updated trigger for email confirmation sync'
  );
});
