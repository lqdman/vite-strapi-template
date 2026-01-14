import axios from 'axios';
import qs from 'qs';
import { AppConfig, ConfigHelpers } from '../config';

// Создаём axios instance с настройками из конфига
const strapiApi = axios.create({
  baseURL: AppConfig.api.baseUrl,
  headers: {
    'Content-Type': 'application/json',
    ...(AppConfig.api.token && {
      'Authorization': `Bearer ${AppConfig.api.token}`
    })
  },
  timeout: AppConfig.api.timeout,
  paramsSerializer: (params) => {
    return qs.stringify(params, { encodeValuesOnly: true });
  }
});

// Логирование в dev режиме
if (AppConfig.dev.logApiCalls) {
  strapiApi.interceptors.request.use(
    (config) => {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params);
      return config;
    },
    (error) => {
      console.error('[API Request Error]', error);
      return Promise.reject(error);
    }
  );

  strapiApi.interceptors.response.use(
    (response) => {
      console.log(`[API Response] ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error('[API Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message
      });
      return Promise.reject(error);
    }
  );
}

// Типы для Strapi ответов
export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiEntity<T> {
  id: number;
  attributes: T;
}

// Основной сервис для работы со Strapi
export const strapiService = {
  // Получение списка элементов
  async find<T>(
    contentType: string,
    params: Record<string, any> = {}
  ): Promise<StrapiResponse<T[]>> {
    const endpoint = `${AppConfig.api.endpoints.articles.replace('articles', contentType)}`;
    const response = await strapiApi.get(endpoint, {
      params: {
        ...AppConfig.api.defaultParams,
        ...params
      }
    });
    return response.data;
  },

  // Получение одного элемента по ID
  async findOne<T>(
    contentType: string,
    id: number | string,
    params: Record<string, any> = {}
  ): Promise<StrapiResponse<T>> {
    const endpoint = `${AppConfig.api.endpoints.articles.replace('articles', contentType)}/${id}`;
    const response = await strapiApi.get(endpoint, {
      params: {
        ...AppConfig.api.defaultParams,
        ...params
      }
    });
    return response.data;
  },

  // Создание элемента
  async create<T>(
    contentType: string,
    data: any
  ): Promise<StrapiResponse<T>> {
    const endpoint = AppConfig.api.endpoints.articles.replace('articles', contentType);
    const response = await strapiApi.post(endpoint, {
      data
    });
    return response.data;
  },

  // Обновление элемента
  async update<T>(
    contentType: string,
    id: number | string,
    data: any
  ): Promise<StrapiResponse<T>> {
    const endpoint = `${AppConfig.api.endpoints.articles.replace('articles', contentType)}/${id}`;
    const response = await strapiApi.put(endpoint, {
      data
    });
    return response.data;
  },

  // Удаление элемента
  async delete(
    contentType: string,
    id: number | string
  ): Promise<void> {
    const endpoint = `${AppConfig.api.endpoints.articles.replace('articles', contentType)}/${id}`;
    await strapiApi.delete(endpoint);
  },

  // Загрузка файла
  async upload(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('files', file);
    
    const response = await strapiApi.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Получить медиа по ID
  async getMedia(id: number | string): Promise<any> {
    const response = await strapiApi.get(`/api/upload/files/${id}`);
    return response.data;
  },

  // Вспомогательные функции
  helpers: {
    // Получить URL медиа
    getMediaUrl: ConfigHelpers.getMediaUrl,
    
    // Получить URL API endpoint
    getApiUrl(endpoint: string, id?: string | number): string {
      return ConfigHelpers.getApiUrl(endpoint, id);
    },
    
    // Форматировать дату из Strapi
    formatDate(dateString: string, format: 'short' | 'long' = 'short'): string {
      const date = new Date(dateString);
      if (format === 'short') {
        return date.toLocaleDateString();
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
  },
};

export default strapiService;
