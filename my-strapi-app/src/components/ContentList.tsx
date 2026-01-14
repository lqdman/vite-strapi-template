import { useStrapiFind } from '../hooks/useStrapi';
import { useStrapiMedia } from '../hooks/useStrapi';

interface ContentListProps {
  contentType: string;
  title?: string;
  description?: string;
  columns?: 1 | 2 | 3 | 4;
  apiParams?: Record<string, any>;
  renderItem?: (item: any) => React.ReactNode;
  showHeader?: boolean;
  showCount?: boolean;
  autoPopulate?: boolean;
  imageFields?: {
    cover?: string;
    gallery?: string;
    secondary?: string[];
  };
}

interface BaseContent {
  id: number;
  [key: string]: any;
}

const ContentList = ({
  contentType = 'articles',
  title,
  description,
  columns = 3,
  apiParams = {},
  renderItem,
  showHeader = true,
  showCount = true,
  autoPopulate = true,
  imageFields = {},
}: ContentListProps) => {
  const { getUrl, formatDate } = useStrapiMedia();
  
  const finalApiParams = {
    ...apiParams,
    ...(autoPopulate && !apiParams.populate && { populate: '*' }),
  };
  
  const { data, isLoading, isError } = useStrapiFind<BaseContent>(
    contentType,
    finalApiParams
  );

  const displayTitle = title || contentType.charAt(0).toUpperCase() + contentType.slice(1);
  const displayDescription = description || `Content from ${contentType}`;

  // Функция для поиска изображений
  const findImagesInItem = (item: any): any[] => {
    const images: any[] = [];
    
    const addImage = (img: any) => {
      if (!img) return;
      
      // Strapi v4 формат с data
      if (img.data) {
        // Массив медиа (галерея)
        if (Array.isArray(img.data)) {
          img.data.forEach((media: any) => {
            if (media?.attributes) {
              images.push(media.attributes);
            } else if (media?.url) {
              images.push(media);
            }
          });
        }
        // Одиночное изображение
        else if (img.data?.attributes) {
          images.push(img.data.attributes);
        }
        // Простой объект
        else if (img.data?.url) {
          images.push(img.data);
        }
      }
      // Прямой attributes
      else if (img.attributes) {
        images.push(img.attributes);
      }
      // Простой объект с url
      else if (img.url) {
        images.push(img);
      }
      // Если это уже массив изображений
      else if (Array.isArray(img)) {
        img.forEach((subImg) => addImage(subImg));
      }
    };
    
    const { cover, gallery, secondary = [] } = imageFields;
    const itemData = item.attributes || item;
    
    // Поле обложки
    if (cover && itemData[cover]) {
      addImage(itemData[cover]);
    }
    
    // Поле галереи
    if (gallery && itemData[gallery]) {
      addImage(itemData[gallery]);
    }
    
    // Дополнительные поля
    secondary.forEach(field => {
      if (itemData[field]) {
        addImage(itemData[field]);
      }
    });
    
    return images;
  };

  // Находим заголовок
  const findTitle = (item: any): string => {
    const titleFields = ['title', 'name', 'heading', 'headline'];
    
    const search = (obj: any, depth = 0): any => {
      if (depth > 3) return null;
      
      if (obj && typeof obj === 'object') {
        for (const field of titleFields) {
          if (obj[field] !== undefined && obj[field] !== null) {
            return obj[field];
          }
        }
        
        for (const key in obj) {
          if (obj[key] && typeof obj[key] === 'object') {
            const result = search(obj[key], depth + 1);
            if (result) return result;
          }
        }
      }
      
      return null;
    };
    
    const found = search(item.attributes || item);
    return found ? String(found) : `Item #${item.id}`;
  };

  // Находим контент
  const findContent = (item: any): string => {
    const contentFields = ['content', 'description', 'body', 'text'];
    
    const search = (obj: any, depth = 0): any => {
      if (depth > 3) return null;
      
      if (obj && typeof obj === 'object') {
        for (const field of contentFields) {
          if (obj[field] !== undefined && obj[field] !== null) {
            return obj[field];
          }
        }
        
        for (const key in obj) {
          if (obj[key] && typeof obj[key] === 'object') {
            const result = search(obj[key], depth + 1);
            if (result) return result;
          }
        }
      }
      
      return null;
    };
    
    const found = search(item.attributes || item);
    return found ? String(found) : '';
  };

  // Находим главную картинку
  const findMainImage = (item: any): any => {
    const { cover } = imageFields;
    const itemData = item.attributes || item;
    
    // Если указано поле cover
    if (cover && itemData[cover]) {
      const coverField = itemData[cover];
      
      if (coverField.data) {
        if (Array.isArray(coverField.data) && coverField.data[0]?.attributes) {
          return coverField.data[0].attributes;
        } else if (coverField.data?.attributes) {
          return coverField.data.attributes;
        } else if (coverField.data?.url) {
          return coverField.data;
        }
      } else if (coverField.attributes) {
        return coverField.attributes;
      } else if (coverField.url) {
        return coverField;
      }
    }
    
    // Если cover не найден, берем первую из общего массива
    const allImages = findImagesInItem(item);
    return allImages.length > 0 ? allImages[0] : null;
  };

  // Находим дату
  const findDate = (item: any): string => {
    const dateFields = ['publishedAt', 'createdAt', 'updatedAt', 'date'];
    
    const search = (obj: any, depth = 0): any => {
      if (depth > 3) return null;
      
      if (obj && typeof obj === 'object') {
        for (const field of dateFields) {
          if (obj[field] !== undefined && obj[field] !== null) {
            return obj[field];
          }
        }
        
        for (const key in obj) {
          if (obj[key] && typeof obj[key] === 'object') {
            const result = search(obj[key], depth + 1);
            if (result) return result;
          }
        }
      }
      
      return null;
    };
    
    const found = search(item.attributes || item);
    return found ? String(found) : item.createdAt || new Date().toISOString();
  };

  // Дефолтный рендер
  const defaultRenderItem = (item: BaseContent) => {
    const itemTitle = findTitle(item);
    const itemContent = findContent(item);
    const mainImage = findMainImage(item);
    const itemDate = findDate(item);
    const allImages = findImagesInItem(item);
    const galleryImages = allImages.slice(1);
    
    return (
      <article className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
        {mainImage ? (
          <div className="h-48 overflow-hidden">
            <img
              src={getUrl(
                mainImage.formats?.medium?.url || 
                mainImage.formats?.small?.url || 
                mainImage.url
              )}
              alt={mainImage.alternativeText || itemTitle}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
            <div className="text-4xl text-gray-300">📄</div>
          </div>
        )}
        
        <div className="p-5">
          <div className="text-sm text-gray-500 mb-2">
            {formatDate(itemDate, 'short')}
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
            {itemTitle}
          </h3>
          
          {itemContent && (
            <div
              className="text-gray-700 line-clamp-3 text-sm mb-4"
              dangerouslySetInnerHTML={{
                __html: itemContent.substring(0, 200) + (itemContent.length > 200 ? '...' : '')
              }}
            />
          )}
          
          {galleryImages.length > 0 && (
            <div className="mt-4 mb-4">
              <div className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                <span>🖼️</span>
                <span>{galleryImages.length} more image{galleryImages.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="flex-shrink-0">
                    <img
                      src={getUrl(
                        img.formats?.thumbnail?.url || 
                        img.formats?.small?.url || 
                        img.url
                      )}
                      alt={`Gallery ${idx + 1}`}
                      className="w-16 h-16 object-cover rounded border border-gray-200"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <a
            href={`/${contentType}/${item.slug || item.id}`}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            Read more
            <span className="ml-1">→</span>
          </a>
        </div>
      </article>
    );
  };

  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-3"></div>
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error loading content</h2>
        <p className="text-gray-600">Cannot load {contentType}</p>
      </div>
    );
  }

  const items: BaseContent[] = data.data || [];

  return (
    <div>
      {showHeader && (
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900">{displayTitle}</h2>
          {displayDescription && (
            <p className="text-gray-600 mt-1">
              {displayDescription}
            </p>
          )}
          {showCount && items.length > 0 && (
            <div className="text-sm text-gray-500 mt-2">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </div>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-6">📝</div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">No content yet</h2>
          <p className="text-gray-600">Create content in Strapi</p>
        </div>
      ) : (
        <div className={`grid ${gridClasses[columns]} gap-6`}>
          {items.map((item) => (
            renderItem ? renderItem(item) : defaultRenderItem(item)
          ))}
        </div>
      )}
    </div>
  );
};

export default ContentList;