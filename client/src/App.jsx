import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AdminLayout } from './components/AdminLayout.jsx';

import { LandingPage } from './pages/LandingPage.jsx';
import { PublicGreetingPage } from './pages/PublicGreetingPage.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AdminOverviewPage } from './pages/AdminOverviewPage.jsx';
import { AdminRecipientsPage } from './pages/AdminRecipientsPage.jsx';
import { AdminBulkImportPage } from './pages/AdminBulkImportPage.jsx';
import { AdminGreetingsPage } from './pages/AdminGreetingsPage.jsx';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Experience */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/greetings/:slug" element={<PublicGreetingPage />} />

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="recipients" element={<AdminRecipientsPage />} />
              <Route path="import" element={<AdminBulkImportPage />} />
              <Route path="greetings" element={<AdminGreetingsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
