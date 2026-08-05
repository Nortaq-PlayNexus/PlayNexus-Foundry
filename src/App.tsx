import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/core/theme';
import ErrorBoundary from '@/components/ErrorBoundary';
import MasterLayout from '@/layouts/MasterLayout';
import { Skeleton } from '@/components/ui/skeleton';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const ForgePage = lazy(() => import('@/features/forge/ForgePage'));
const TemplatesPage = lazy(() => import('@/features/templates/TemplatesPage'));
const LibraryPage = lazy(() => import('@/features/library/LibraryPage'));
const ImportPage = lazy(() => import('@/features/import/ImportPage'));
const DiagnosticsPage = lazy(() => import('@/features/diagnostics/DiagnosticsPage'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function PageFallback() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <HashRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route element={<MasterLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/forge" element={<ForgePage />} />
                  <Route path="/forge/:planId" element={<ForgePage />} />
                  <Route path="/templates" element={<TemplatesPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/import" element={<ImportPage />} />
                  <Route path="/diagnostics" element={<DiagnosticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </HashRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
