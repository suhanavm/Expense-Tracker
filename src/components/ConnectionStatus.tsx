import type { ConnectionState } from '../hooks/useSupabaseConnection';

interface ConnectionStatusProps {
  state: ConnectionState;
}

const styles: Record<ConnectionState['status'], string> = {
  loading: 'bg-slate-100 text-slate-700',
  connected: 'bg-emerald-50 text-emerald-800',
  unconfigured: 'bg-amber-50 text-amber-800',
  error: 'bg-red-50 text-red-800',
};

const labels: Record<ConnectionState['status'], string> = {
  loading: 'Checking database connection...',
  connected: 'Connected to Supabase',
  unconfigured: 'Supabase not configured',
  error: 'Database connection failed',
};

export function ConnectionStatus({ state }: ConnectionStatusProps) {
  return (
    <div
      role="status"
      className={`rounded-lg px-4 py-3 text-sm ${styles[state.status]}`}
    >
      <p className="font-medium">{labels[state.status]}</p>
      {'message' in state && (
        <p className="mt-1 break-words opacity-90">{state.message}</p>
      )}
    </div>
  );
}
