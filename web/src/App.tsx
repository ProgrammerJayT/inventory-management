import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp, Spin } from 'antd';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/query-client';
import { AuthProvider } from './contexts';
import ProtectedRoute from './components/ProtectedRoute';
import { AppLayout } from './layouts';

// Eager-load login (first screen users see)
import { LoginPage } from './pages/Login';

// Lazy-load all authenticated pages
const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage'));
const SuppliersPage = lazy(() => import('./pages/Suppliers/SuppliersPage'));
const RawMaterialsPage = lazy(() => import('./pages/RawMaterials/RawMaterialsPage'));
const StorageLocationsPage = lazy(() => import('./pages/StorageLocations/StorageLocationsPage'));
const StockPage = lazy(() => import('./pages/Stock/StockPage'));
const ProductionAreasPage = lazy(() => import('./pages/ProductionAreas/ProductionAreasPage'));
const MaterialIssuesPage = lazy(() => import('./pages/MaterialIssues/MaterialIssuesPage'));
const StockTakesPage = lazy(() => import('./pages/StockTakes/StockTakesPage'));
const ReconciliationPage = lazy(() => import('./pages/Reconciliation/ReconciliationPage'));

const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
    <Spin size="large" />
  </div>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#2e7d32',
            borderRadius: 6,
          },
        }}
      >
        <AntApp>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route
                    element={
                      <ProtectedRoute>
                        <AppLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/suppliers" element={<SuppliersPage />} />
                    <Route path="/raw-materials" element={<RawMaterialsPage />} />
                    <Route path="/storage-locations" element={<StorageLocationsPage />} />
                    <Route path="/stock" element={<StockPage />} />
                    <Route path="/production-areas" element={<ProductionAreasPage />} />
                    <Route path="/material-issues" element={<MaterialIssuesPage />} />
                    <Route path="/stock-takes" element={<StockTakesPage />} />
                    <Route path="/reconciliation" element={<ReconciliationPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </AntApp>
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
