import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/public/PublicLayout';
import { CrmLayout } from './components/crm/CrmLayout';
import { ProtectedRoute } from './components/crm/ProtectedRoute';
import { PageLoader } from './components/common/Skeleton';

// Single-page public landing website + route-split CRM modules
const HomePage = lazy(() => import('./pages/public/HomePage'));

const CrmLoginPage = lazy(() => import('./pages/crm/CrmLoginPage'));
const CrmDashboardPage = lazy(() => import('./pages/crm/CrmDashboardPage'));
const CrmLeadsPage = lazy(() => import('./pages/crm/CrmLeadsPage'));
const CrmLeadDetailPage = lazy(() => import('./pages/crm/CrmLeadDetailPage'));
const CrmFollowUpsPage = lazy(() => import('./pages/crm/CrmFollowUpsPage'));
const CrmApplicationsPage = lazy(() => import('./pages/crm/CrmApplicationsPage'));
const CrmStudentsPage = lazy(() => import('./pages/crm/CrmStudentsPage'));
const CrmUniversitiesPage = lazy(() => import('./pages/crm/CrmUniversitiesPage'));
const CrmTeamPage = lazy(() => import('./pages/crm/CrmTeamPage'));
const CrmReportsPage = lazy(() => import('./pages/crm/CrmReportsPage'));
const CrmSettingsPage = lazy(() => import('./pages/crm/CrmSettingsPage'));

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SiteContentProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Single-Page Public Landing Website */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                </Route>

                {/* CRM Routes (Separate layout, protected authentication) */}
                <Route path="/CRM" element={<Navigate to="/CRM/dashboard" replace />} />
                <Route path="/crm/*" element={<Navigate to="/CRM/dashboard" replace />} />
                <Route path="/CRM/login" element={<CrmLoginPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route element={<CrmLayout />}>
                    <Route path="/CRM/dashboard" element={<CrmDashboardPage />} />
                    <Route path="/CRM/leads" element={<CrmLeadsPage />} />
                    <Route path="/CRM/leads/:id" element={<CrmLeadDetailPage />} />
                    <Route path="/CRM/followups" element={<CrmFollowUpsPage />} />
                    <Route path="/CRM/applications" element={<CrmApplicationsPage />} />
                    <Route path="/CRM/students" element={<CrmStudentsPage />} />
                    <Route path="/CRM/universities" element={<CrmUniversitiesPage />} />
                    <Route path="/CRM/reports" element={<CrmReportsPage />} />

                    <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} />}>
                      <Route path="/CRM/team" element={<CrmTeamPage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                      <Route path="/CRM/settings" element={<CrmSettingsPage />} />
                    </Route>
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </SiteContentProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
