import { ConnectionStatus } from '../components/ConnectionStatus';
import { useSupabaseConnection } from '../hooks/useSupabaseConnection';

export function HomePage() {
  const connection = useSupabaseConnection();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">
          Expense Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Foundation is ready. Database connectivity check:
        </p>
        <div className="mt-6">
          <ConnectionStatus state={connection} />
        </div>
      </section>
    </main>
  );
}
