// Конфигурация приложения
export const AppConfig = {
  // Мета информация
  appName: 'Strapi React Starter',
  appDescription: 'A modern React + Strapi + Tailwind starter template',
  
  // API настройки
  api: {
    // Базовый URL Strapi API
    baseUrl: import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337',
    
    // Токен для аутентифицированных запросов
    token: import.meta.env.VITE_STRAPI_API_TOKEN || '',
    
    // Таймауты
    timeout: 30000, // 30 секунд
    
    // Дефолтные параметры для всех запросов
    defaultParams: {
      populate: '*',
      sort: 'createdAt:desc',
    },
    
    // Пути к API
    endpoints: {
      articles: '/api/articles',
      media: '/api/upload/files',
    },
  },
  
  // Настройки пагинации
  pagination: {
    defaultPageSize: 10,
    pageSizes: [10, 20, 50],
  },
  
  // Настройки изображений
  media: {
    imageQuality: 80,
    imageSizes: {
      thumbnail: { width: 150, height: 150 },
      small: { width: 300, height: 300 },
      medium: { width: 600, height: 600 },
      large: { width: 1200, height: 1200 },
    },
    supportedFormats: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  
  // Настройки UI
  ui: {
    theme: {
      primaryColor: '#3B82F6',
      secondaryColor: '#10B981',
      accentColor: '#8B5CF6',
    },
    breakpoints: {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
    },
  },
  
  // Настройки разработки
  dev: {
    enableReactQueryDevtools: import.meta.env.VITE_ENABLE_RQ_DEVTOOLS === 'true',
    logApiCalls: import.meta.env.VITE_LOG_API_CALLS === 'true',
    mockApi: import.meta.env.VITE_MOCK_API === 'true',
  },
} as const;

// Вспомогательные функции
export const ConfigHelpers = {
  getApiUrl(endpoint: string, id?: string | number): string {
    const base = AppConfig.api.baseUrl;
    const path = id ? `${endpoint}/${id}` : endpoint;
    return `${base}${path}`;
  },
  
  getMediaUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${AppConfig.api.baseUrl}${path}`;
  },
  
  getOptimalImageSize(format: keyof typeof AppConfig.media.imageSizes = 'medium') {
    return AppConfig.media.imageSizes[format];
  },
  
  isDev(): boolean {
    return import.meta.env.DEV;
  },
  
  isProd(): boolean {
    return import.meta.env.PROD;
  },
};
