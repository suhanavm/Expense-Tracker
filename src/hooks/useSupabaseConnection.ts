import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type ConnectionState =
  | { status: 'loading' }
  | { status: 'connected' }
  | { status: 'unconfigured'; message: string }
  | { status: 'error'; message: string };

export function useSupabaseConnection(): ConnectionState {
  const [state, setState] = useState<ConnectionState>(
    isSupabaseConfigured
      ? { status: 'loading' }
      : {
          status: 'unconfigured',
          message:
            'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to connect.',
        },
  );

  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;
    const client = supabase;

    async function checkConnection() {
      const { error } = await client.from('profiles').select('id').limit(1);
      if (cancelled) return;

      if (error) {
        setState({
          status: 'error',
          message: 'Could not reach the database. Check your Supabase values and migrations.',
        });
      } else {
        setState({ status: 'connected' });
      }
    }

    void checkConnection();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
