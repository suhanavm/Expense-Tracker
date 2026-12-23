import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { getSupabaseClient } from '../lib/supabase';
import type {
  TransactionFilters,
  TransactionPayload,
  TransactionWithCategory,
} from '../lib/types';

const transactionColumns =
  'id, user_id, category_id, amount_cents, type, note, receipt_path, date, created_at, category:categories(id, name, color, type)';

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function useTransactions(
  userId: string | undefined,
  filters: TransactionFilters,
) {
  return useQuery({
    queryKey: ['transactions', userId, filters],
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<TransactionWithCategory[]> => {
      let query = getSupabaseClient()
        .from('transactions')
        .select(transactionColumns)
        .eq('user_id', userId as string)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (filters.fromDate) query = query.gte('date', filters.fromDate);
      if (filters.toDate) query = query.lte('date', filters.toDate);
      if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
      if (filters.type) query = query.eq('type', filters.type);

      const search = filters.search.trim();
      if (search) {
        query = query.ilike('note', `%${escapeLikePattern(search)}%`);
      }

      const { data, error } = await query.returns<TransactionWithCategory[]>();
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateTransaction(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: TransactionPayload) => {
      const { data, error } = await getSupabaseClient()
        .from('transactions')
        .insert({
          user_id: userId,
          category_id: payload.categoryId,
          amount_cents: payload.amountCents,
          type: payload.type,
          note: payload.note,
          date: payload.date,
        })
        .select(transactionColumns)
        .single()
        .returns<TransactionWithCategory>();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['transactions', userId],
      });
    },
  });
}

export function useUpdateTransaction(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: TransactionPayload;
    }) => {
      const { data, error } = await getSupabaseClient()
        .from('transactions')
        .update({
          category_id: payload.categoryId,
          amount_cents: payload.amountCents,
          type: payload.type,
          note: payload.note,
          date: payload.date,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select(transactionColumns)
        .single()
        .returns<TransactionWithCategory>();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['transactions', userId],
      });
    },
  });
}

export function useDeleteTransaction(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transactionId: string) => {
      const { error } = await getSupabaseClient()
        .from('transactions')
        .delete()
        .eq('id', transactionId)
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['transactions', userId],
      });
    },
  });
}
