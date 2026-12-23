import { RegisterForm } from '../components/RegisterForm';

export function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">
          Create account
        </h1>
        <p className="mt-1 mb-6 text-sm text-slate-600">
          Start tracking your income and expenses.
        </p>
        <RegisterForm />
      </section>
    </main>
  );
}
