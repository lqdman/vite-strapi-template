import { QueryClient } from '@tanstack/react-query';

// Конфигурация React Query
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 минут
      gcTime: 10 * 60 * 1000, // 10 минут (было cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
