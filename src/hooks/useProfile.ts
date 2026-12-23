import { useQuery } from '@tanstack/react-query';
import { getSupabaseClient } from '../lib/supabase';
import type { Profile } from '../lib/types';

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await getSupabaseClient()
        .from('profiles')
        .select('id, name, currency, created_at')
        .eq('id', userId as string)
        .maybeSingle()
        .returns<Profile | null>();

      if (error) throw error;
      return data ?? null;
    },
  });
}
