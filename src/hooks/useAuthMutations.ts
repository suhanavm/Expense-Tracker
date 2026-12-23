import { useMutation } from '@tanstack/react-query';
import { getSupabaseClient } from '../lib/supabase';
import type { LoginValues, RegisterValues } from '../schemas/auth';

export function useSignIn() {
  return useMutation({
    mutationFn: async (values: LoginValues) => {
      const { data, error } = await getSupabaseClient().auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: async (values: RegisterValues) => {
      const { data, error } = await getSupabaseClient().auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: { name: values.name },
        },
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useSignOut() {
  return useMutation({
    mutationFn: async () => {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
    },
  });
}
