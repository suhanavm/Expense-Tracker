import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignUp } from '../hooks/useAuthMutations';
import { getFriendlyErrorMessage } from '../lib/errors';
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from '../lib/styles';
import { getFieldErrors } from '../lib/validation';
import { registerSchema } from '../schemas/auth';
import { FormError } from './FormError';

export function RegisterForm() {
  const signUp = useSignUp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );

  function clearFieldError(field: string) {
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error));
      return;
    }

    setFieldErrors({});
    signUp.mutate(result.data, {
      onSuccess: (data) => {
        if (data.session) {
          navigate('/transactions', { replace: true });
          return;
        }
        setConfirmationMessage(
          'Account created. Check your email to confirm your address, then log in.',
        );
      },
      onError: (error) => {
        setFormError(
          getFriendlyErrorMessage(
            error,
            'Unable to create your account. Please try again.',
          ),
        );
      },
    });
  }

  if (confirmationMessage) {
    return (
      <div className="space-y-4">
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {confirmationMessage}
        </div>
        <Link
          to="/login"
          className={`${primaryButtonClass} w-full`}
        >
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormError message={formError} />

      <div>
        <label htmlFor="register-name" className={labelClass}>
          Name
        </label>
        <input
          id="register-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError('name');
          }}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={
            fieldErrors.name ? 'register-name-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.name && (
          <p id="register-name-error" className={fieldErrorClass}>
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="register-email" className={labelClass}>
          Email
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError('email');
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={
            fieldErrors.email ? 'register-email-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.email && (
          <p id="register-email-error" className={fieldErrorClass}>
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="register-password" className={labelClass}>
          Password
        </label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError('password');
            clearFieldError('confirmPassword');
          }}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={
            fieldErrors.password ? 'register-password-error' : undefined
          }
          className={inputClass}
        />
        <p className="mt-1 text-xs text-slate-500">
          Use at least 8 characters.
        </p>
        {fieldErrors.password && (
          <p id="register-password-error" className={fieldErrorClass}>
            {fieldErrors.password}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="register-confirm" className={labelClass}>
          Confirm password
        </label>
        <input
          id="register-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearFieldError('confirmPassword');
          }}
          aria-invalid={Boolean(fieldErrors.confirmPassword)}
          aria-describedby={
            fieldErrors.confirmPassword ? 'register-confirm-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.confirmPassword && (
          <p id="register-confirm-error" className={fieldErrorClass}>
            {fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={signUp.isPending}
        className={`${primaryButtonClass} w-full`}
      >
        {signUp.isPending ? 'Creating account...' : 'Create account'}
      </button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-slate-900 underline underline-offset-2"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
