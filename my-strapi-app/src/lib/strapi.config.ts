// Конфигурация для Strapi API
export const STRAPI_CONFIG = {
  // Базовый URL Strapi сервера
  BASE_URL: import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337',
  
  // Ключи API (если нужна аутентификация)
  API_TOKEN: import.meta.env.VITE_STRAPI_API_TOKEN || '',
  
  // Настройки по умолчанию для запросов
  DEFAULT_PARAMS: {
    populate: '*', // По умолчанию получаем все связанные данные
    sort: 'createdAt:desc', // Сортировка по дате создания
  }
} as const;
