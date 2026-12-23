import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSupabaseClient } from '../lib/supabase';
import type { Category } from '../lib/types';
import type { CategoryFormValues } from '../schemas/category';

export function useCategories(userId: string | undefined) {
  return useQuery({
    queryKey: ['categories', userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await getSupabaseClient()
        .from('categories')
        .select('id, user_id, name, type, color')
        .eq('user_id', userId as string)
        .order('name', { ascending: true })
        .returns<Category[]>();

      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateCategory(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: CategoryFormValues) => {
      const { data, error } = await getSupabaseClient()
        .from('categories')
        .insert({
          user_id: userId,
          name: values.name,
          type: values.type,
          color: values.color,
        })
        .select('id, user_id, name, type, color')
        .single()
        .returns<Category>();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories', userId] });
    },
  });
}

export function useUpdateCategory(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: CategoryFormValues;
    }) => {
      const { data, error } = await getSupabaseClient()
        .from('categories')
        .update({
          name: values.name,
          type: values.type,
          color: values.color,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, user_id, name, type, color')
        .single()
        .returns<Category>();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories', userId] });
      void queryClient.invalidateQueries({ queryKey: ['transactions', userId] });
    },
  });
}

export function useDeleteCategory(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryId: string) => {
      const { error } = await getSupabaseClient()
        .from('categories')
        .delete()
        .eq('id', categoryId)
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories', userId] });
      void queryClient.invalidateQueries({ queryKey: ['transactions', userId] });
    },
  });
}
