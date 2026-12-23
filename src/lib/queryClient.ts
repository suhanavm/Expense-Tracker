import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isSessionExpiredError, signOutOnExpiredSession } from './errors';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      void signOutOnExpiredSession(error);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      void signOutOnExpiredSession(error);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) =>
        !isSessionExpiredError(error) && failureCount < 1,
    },
    mutations: {
      retry: false,
    },
  },
});
