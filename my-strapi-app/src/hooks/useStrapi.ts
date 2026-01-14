import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { strapiService } from '../services/strapi.service';
import { AppConfig } from '../config';

// Базовые опции для всех запросов
const defaultQueryOptions = {
  staleTime: 5 * 60 * 1000,
  gcTime: 10 * 60 * 1000,
  retry: 1,
  refetchOnWindowFocus: false,
};

// Хук для получения списка элементов
export function useStrapiFind<T>(
  contentType: string,
  params: Record<string, any> = {},
  options = {}
) {
  return useQuery({
    queryKey: [contentType, 'find', params],
    queryFn: () => strapiService.find<T>(contentType, params),
    ...defaultQueryOptions,
    ...options
  });
}

// Хук для получения одного элемента
export function useStrapiFindOne<T>(
  contentType: string,
  id: number | string,
  params: Record<string, any> = {},
  options = {}
) {
  return useQuery({
    queryKey: [contentType, 'findOne', id, params],
    queryFn: () => strapiService.findOne<T>(contentType, id, params),
    enabled: !!id,
    ...defaultQueryOptions,
    ...options
  });
}

// Хук для создания элемента
export function useStrapiCreate<T>(
  contentType: string,
  options = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => strapiService.create<T>(contentType, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [contentType] });
    },
    ...options
  });
}

// Хук для обновления элемента
export function useStrapiUpdate<T>(
  contentType: string,
  options = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: any }) =>
      strapiService.update<T>(contentType, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [contentType, 'findOne', variables.id] });
      queryClient.invalidateQueries({ queryKey: [contentType, 'find'] });
    },
    ...options
  });
}

// Хук для удаления элемента
export function useStrapiDelete(
  contentType: string,
  options = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => strapiService.delete(contentType, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [contentType] });
    },
    ...options
  });
}

// Хук для загрузки медиа
export function useStrapiUpload(options = {}) {
  return useMutation({
    mutationFn: (file: File) => strapiService.upload(file),
    ...options
  });
}

// Вспомогательный хук для медиа
export function useStrapiMedia() {
  return {
    getUrl: strapiService.helpers.getMediaUrl,
    formatDate: strapiService.helpers.formatDate,
    getApiUrl: strapiService.helpers.getApiUrl,
  };
}

// Хук для использования конфигурации
export function useAppConfig() {
  return {
    config: AppConfig,
    helpers: {
      isDev: () => AppConfig.dev.enableReactQueryDevtools,
      isProd: () => !AppConfig.dev.enableReactQueryDevtools,
      getApiUrl: strapiService.helpers.getApiUrl,
      getMediaUrl: strapiService.helpers.getMediaUrl,
    }
  };
}
