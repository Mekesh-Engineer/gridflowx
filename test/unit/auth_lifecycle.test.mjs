import test from 'node:test';
import assert from 'node:assert/strict';

// Import or re-implement pure mapping functions to test behavior
function mapAuthError(codeOrMsg, message, defaultMessage = 'An unexpected authentication error occurred. Please try again.') {
  const code = (codeOrMsg || '').toLowerCase();
  const msg = (message || '').toLowerCase();
  const combined = `${code} ${msg}`.trim();

  if (
    combined.includes('invalid login') ||
    combined.includes('invalid_grant') ||
    combined.includes('invalid credential') ||
    combined.includes('invalid_credentials') ||
    combined.includes('wrong-password') ||
    combined.includes('user-not-found')
  ) {
    return 'Invalid email or password.';
  }

  if (
    combined.includes('user already registered') ||
    combined.includes('email-already-in-use') ||
    combined.includes('already exists') ||
    combined.includes('user_already_exists')
  ) {
    return 'An account with this email already exists.';
  }

  if (
    combined.includes('email not confirmed') ||
    combined.includes('email_not_confirmed') ||
    combined.includes('unconfirmed email')
  ) {
    return 'Please confirm your email address before logging in.';
  }

  if (
    combined.includes('rate limit') ||
    combined.includes('too many requests') ||
    combined.includes('too-many-requests') ||
    combined.includes('over_email_send_rate_limit')
  ) {
    return 'Too many attempts. Please wait a few moments before trying again.';
  }

  if (
    combined.includes('weak-password') ||
    combined.includes('weak_password') ||
    combined.includes('password should be at least')
  ) {
    return 'Password must be at least 8 characters with required complexity.';
  }

  if (
    combined.includes('token is expired') ||
    combined.includes('otp_expired') ||
    combined.includes('invalid or expired')
  ) {
    return 'This verification or password reset link has expired. Please request a new one.';
  }

  if (
    combined.includes('network') ||
    combined.includes('fetch failed') ||
    combined.includes('failed to fetch')
  ) {
    return 'Network connection error. Please check your internet connection.';
  }

  return message || codeOrMsg || defaultMessage;
}

function sanitizeRedirectUrl(next, defaultPath = '/dashboard') {
  if (!next || typeof next !== 'string') return defaultPath;
  const isSafeRelative = next.startsWith('/') && !next.startsWith('//') && !next.includes('\\');
  return isSafeRelative ? next : defaultPath;
}

test('Auth Lifecycle: Correctly maps invalid credentials error across code and message', () => {
  assert.equal(
    mapAuthError('invalid_credentials', 'Invalid login credentials'),
    'Invalid email or password.'
  );
  assert.equal(
    mapAuthError(null, 'Invalid login credentials'),
    'Invalid email or password.'
  );
  assert.equal(
    mapAuthError('invalid_grant', null),
    'Invalid email or password.'
  );
});

test('Auth Lifecycle: Correctly maps user already registered error', () => {
  assert.equal(
    mapAuthError('user_already_exists', 'User already registered'),
    'An account with this email already exists.'
  );
});

test('Auth Lifecycle: Correctly maps email confirmation requirement', () => {
  assert.equal(
    mapAuthError('email_not_confirmed', 'Email not confirmed'),
    'Please confirm your email address before logging in.'
  );
});

test('Auth Lifecycle: Correctly maps rate limit and throttle errors', () => {
  assert.equal(
    mapAuthError('over_email_send_rate_limit', 'For security purposes, you can only request this once every 60 seconds'),
    'Too many attempts. Please wait a few moments before trying again.'
  );
});

test('Auth Lifecycle: Correctly maps expired tokens and recovery links', () => {
  assert.equal(
    mapAuthError('otp_expired', 'Token has expired or is invalid'),
    'This verification or password reset link has expired. Please request a new one.'
  );
});

test('Auth Lifecycle: Redirect sanitization permits valid local paths and blocks open redirects', () => {
  assert.equal(sanitizeRedirectUrl('/dashboard'), '/dashboard');
  assert.equal(sanitizeRedirectUrl('/dashboard/supervisor'), '/dashboard/supervisor');
  assert.equal(sanitizeRedirectUrl('/profile'), '/profile');
  assert.equal(sanitizeRedirectUrl('/reset-password'), '/reset-password');

  // Open redirect attack vectors
  assert.equal(sanitizeRedirectUrl('//attacker.com'), '/dashboard');
  assert.equal(sanitizeRedirectUrl('https://evil.com'), '/dashboard');
  assert.equal(sanitizeRedirectUrl('javascript:alert(1)'), '/dashboard');
  assert.equal(sanitizeRedirectUrl('/\\attacker.com'), '/dashboard');
  assert.equal(sanitizeRedirectUrl(null), '/dashboard');
  assert.equal(sanitizeRedirectUrl(''), '/dashboard');
});
