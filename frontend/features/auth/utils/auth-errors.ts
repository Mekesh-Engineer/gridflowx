/**
 * Maps Supabase Auth errors and codes to clear, user-friendly feedback
 * without exposing internal system details or database traces.
 */
export function mapAuthError(
  codeOrMsg?: string | null,
  message?: string | null,
  defaultMessage = 'An unexpected authentication error occurred. Please try again.'
): string {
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

