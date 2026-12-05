import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

import { PublicLayout } from './layouts/PublicLayout';
import { ClientLayout } from './layouts/ClientLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { PackagesPage } from './pages/public/PackagesPage';
import { PackageDetailsPage } from './pages/public/PackageDetailsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { ContactPage } from './pages/public/ContactPage';
import { BookEventPage } from './pages/public/BookEventPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';

// Client Dashboard Pages
import { ClientOverviewPage } from './pages/client/ClientOverviewPage';
import { ClientBookingsPage } from './pages/client/ClientBookingsPage';
import { ClientGuestsPage } from './pages/client/ClientGuestsPage';
import { ClientPaymentsPage } from './pages/client/ClientPaymentsPage';
import { ClientInvoicesPage } from './pages/client/ClientInvoicesPage';
import { ClientNotificationsPage } from './pages/client/ClientNotificationsPage';
import { ClientProfilePage } from './pages/client/ClientProfilePage';

// Admin Panel Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminCalendarPage } from './pages/admin/AdminCalendarPage';
import { AdminPackagesPage } from './pages/admin/AdminPackagesPage';
import { AdminClientsPage } from './pages/admin/AdminClientsPage';
import { AdminVendorsPage } from './pages/admin/AdminVendorsPage';
import { AdminWorkOrdersPage } from './pages/admin/AdminWorkOrdersPage';
import { AdminGuestsPage } from './pages/admin/AdminGuestsPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminExpensesPage } from './pages/admin/AdminExpensesPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:packageId" element={<PackageDetailsPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/book" element={<BookEventPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Protected Client Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <ClientLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<ClientOverviewPage />} />
                <Route path="bookings" element={<ClientBookingsPage />} />
                <Route path="guests" element={<ClientGuestsPage />} />
                <Route path="payments" element={<ClientPaymentsPage />} />
                <Route path="invoices" element={<ClientInvoicesPage />} />
                <Route path="notifications" element={<ClientNotificationsPage />} />
                <Route path="profile" element={<ClientProfilePage />} />
              </Route>

              {/* Protected Admin Panel */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="events" element={<AdminEventsPage />} />
                <Route path="calendar" element={<AdminCalendarPage />} />
                <Route path="packages" element={<AdminPackagesPage />} />
                <Route path="clients" element={<AdminClientsPage />} />
                <Route path="vendors" element={<AdminVendorsPage />} />
                <Route path="work-orders" element={<AdminWorkOrdersPage />} />
                <Route path="guests" element={<AdminGuestsPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                <Route path="expenses" element={<AdminExpensesPage />} />
                <Route path="notifications" element={<AdminNotificationsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
