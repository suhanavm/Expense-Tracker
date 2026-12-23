import { getSupabaseClient } from './supabase';

interface ErrorLike {
  code?: unknown;
  status?: unknown;
  message?: unknown;
}

function asErrorLike(error: unknown): ErrorLike {
  if (error && typeof error === 'object') {
    return error as ErrorLike;
  }
  return {};
}

export function isSessionExpiredError(error: unknown): boolean {
  const e = asErrorLike(error);
  const status = typeof e.status === 'number' ? e.status : null;
  const code = typeof e.code === 'string' ? e.code : '';
  const message = typeof e.message === 'string' ? e.message.toLowerCase() : '';

  if (status === 401) return true;
  if (
    code === 'PGRST301' ||
    code === 'PGRST303' ||
    code === 'bad_jwt' ||
    code === 'refresh_token_not_found' ||
    code === 'session_not_found'
  ) {
    return true;
  }

  return (
    message.includes('jwt expired') ||
    message.includes('invalid refresh token') ||
    message.includes('refresh token not found')
  );
}

export async function signOutOnExpiredSession(error: unknown): Promise<void> {
  if (!isSessionExpiredError(error)) return;

  try {
    await getSupabaseClient().auth.signOut({ scope: 'local' });
  } catch {
    // The protected route will still redirect once the auth listener clears state.
  }
}

export function getFriendlyErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const e = asErrorLike(error);
  const message = typeof e.message === 'string' ? e.message : '';
  const code = typeof e.code === 'string' ? e.code : '';
  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before logging in.';
  }
  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered')
  ) {
    return 'An account with this email already exists.';
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (lower.includes('password')) {
    return 'Password does not meet the requirements.';
  }
  if (isSessionExpiredError(error)) {
    return 'Your session has expired. Please log in again.';
  }
  if (code === '23505') {
    return 'That item already exists.';
  }
  if (code === '23503') {
    return 'The selected category is no longer available.';
  }
  if (code === '42501') {
    return 'You do not have permission to do that.';
  }

  return fallback;
}
