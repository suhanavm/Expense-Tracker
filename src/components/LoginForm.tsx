import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSignIn } from '../hooks/useAuthMutations';
import { getFriendlyErrorMessage } from '../lib/errors';
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from '../lib/styles';
import { getFieldErrors } from '../lib/validation';
import { loginSchema } from '../schemas/auth';
import { FormError } from './FormError';

interface LoginLocationState {
  from?: string;
}

export function LoginForm() {
  const signIn = useSignIn();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error));
      return;
    }

    setFieldErrors({});
    signIn.mutate(result.data, {
      onSuccess: () => {
        const from = (location.state as LoginLocationState | null)?.from;
        const destination =
          from && from.startsWith('/') && !from.startsWith('//')
            ? from
            : '/transactions';
        navigate(destination, { replace: true });
      },
      onError: (error) => {
        setFormError(
          getFriendlyErrorMessage(error, 'Unable to log in. Please try again.'),
        );
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormError message={formError} />

      <div>
        <label htmlFor="login-email" className={labelClass}>
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setFieldErrors((current) => ({ ...current, email: '' }));
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
          className={inputClass}
        />
        {fieldErrors.email && (
          <p id="login-email-error" className={fieldErrorClass}>
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className={labelClass}>
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setFieldErrors((current) => ({ ...current, password: '' }));
          }}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={
            fieldErrors.password ? 'login-password-error' : undefined
          }
          className={inputClass}
        />
        {fieldErrors.password && (
          <p id="login-password-error" className={fieldErrorClass}>
            {fieldErrors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={signIn.isPending}
        className={`${primaryButtonClass} w-full`}
      >
        {signIn.isPending ? 'Logging in...' : 'Log in'}
      </button>

      <p className="text-center text-sm text-slate-600">
        New here?{' '}
        <Link
          to="/register"
          className="font-medium text-slate-900 underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
