import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Page Imports
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import GuestsPage from './pages/GuestsPage';
import RoomsPage from './pages/RoomsPage';
import ReservationsPage from './pages/ReservationsPage';
import PaymentsPage from './pages/PaymentsPage';
import InvoicesPage from './pages/InvoicesPage';
import ExpensesPage from './pages/ExpensesPage';
import HousekeepingPage from './pages/HousekeepingPage';
import MaintenancePage from './pages/MaintenancePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

// Guest Pages
import GuestLoginPage from './pages/GuestLoginPage';
import GuestDashboardPage from './pages/GuestDashboardPage';

// Food Module Pages
import FoodMenuPage from './pages/FoodMenuPage';
import FoodOrderPage from './pages/FoodOrderPage';
import FoodOrdersPage from './pages/FoodOrdersPage';

// ✅ Import the 404 Page
import NotFoundPage from './pages/NotFoundPage';
import NotificationsPage from './pages/NotificationsPage';

// Layout Component
import Layout from './components/common/Layout';
import { useI18n } from './i18n';

// Protected Route Component (for staff)
const ProtectedRoute = ({ children }) => {
    const { t } = useI18n();
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center">
        <div className="hqb-text-center">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-12 hqb-w-12 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading...")}</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="hqb-min-h-screen hqb-bg-gray-50">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Guest Routes (public) */}
            <Route path="/guest/login" element={<GuestLoginPage />} />
            <Route path="/guest/dashboard" element={<GuestDashboardPage />} />
            
            {/* Protected Routes (staff only) */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/guests" element={
              <ProtectedRoute>
                <Layout>
                  <GuestsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/rooms" element={
              <ProtectedRoute>
                <Layout>
                  <RoomsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/reservations" element={
              <ProtectedRoute>
                <Layout>
                  <ReservationsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/payments" element={
              <ProtectedRoute>
                <Layout>
                  <PaymentsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/invoices" element={
              <ProtectedRoute>
                <Layout>
                  <InvoicesPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/expenses" element={
              <ProtectedRoute>
                <Layout>
                  <ExpensesPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/housekeeping" element={
              <ProtectedRoute>
                <Layout>
                  <HousekeepingPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/maintenance" element={
              <ProtectedRoute>
                <Layout>
                  <MaintenancePage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/reports" element={
              <ProtectedRoute>
                <Layout>
                  <ReportsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout>
                  <SettingsPage />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Food Module Routes */}
            <Route path="/food/menu" element={
              <ProtectedRoute>
                <Layout>
                  <FoodMenuPage />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/food/place-order" element={
              <ProtectedRoute>
                <Layout>
                  <FoodOrderPage />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/food/orders" element={
              <ProtectedRoute>
                <Layout>
                  <FoodOrdersPage />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/notifications" element={
              <ProtectedRoute>
                <Layout>
                  <NotificationsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* ✅ Catch all - Show the 404 page instead of redirecting */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
