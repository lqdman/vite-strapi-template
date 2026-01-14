import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/react-query.config';
import ContentList from './components/ContentList';
import { useAppConfig } from './hooks/useStrapi';

function App() {
  const { config } = useAppConfig();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="container mx-auto px-4 py-5">
            <h1 className="text-2xl font-bold text-gray-900">
              {config.appName}
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              {config.appDescription}
            </p>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <ContentList 
            contentType="news"
            columns={3}
            imageFields={{
              cover: 'cover',
              gallery: 'images',
            }}
          />
        </main>

        <footer className="bg-white border-t mt-8">
          <div className="container mx-auto px-4 py-5 text-center text-gray-500 text-sm">
            <p>React + Strapi</p>
          </div>
        </footer>
      </div>

      {config.dev.enableReactQueryDevtools && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}

export default App;