import { Routes, Route, Navigate } from 'react-router-dom';
import MarketingLayout from '@/layouts/MarketingLayout';
import HomePage from '@/pages/marketing/HomePage';
import PricingPage from '@/pages/marketing/PricingPage';
import AboutPage from '@/pages/marketing/AboutPage';
import ContactPage from '@/pages/marketing/ContactPage';
import LegalPage from '@/pages/marketing/LegalPage';
import LoginPage from '@/pages/auth/LoginPage';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';
import AdminRoute from '@/features/auth/components/AdminRoute';
import RoleRedirect from '@/features/auth/components/RoleRedirect';
import OnboardingPage from '@/features/auth/pages/OnboardingPage';
import DashboardHome from '@/features/dashboard/pages/DashboardHome';
import SubscribePage from '@/features/subscriptions/pages/SubscribePage';
import AdminHome from '@/features/superadmin/pages/AdminHome';
import AdminLayout from '@/features/superadmin/layouts/AdminLayout';
import AdminPayments from '@/features/superadmin/pages/AdminPayments';
import DashboardLayout from '@/features/dashboard/layouts/DashboardLayout';
   import AdminRestaurants from '@/features/superadmin/pages/AdminRestaurants';


/**
 * Marketing pages use MarketingLayout (navbar + footer).
 * /onboarding, /app and /admin are standalone (no marketing navbar).
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route index element={<HomePage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy" element={<LegalPage kind="privacy" />} />
        <Route path="terms" element={<LegalPage kind="terms" />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="after-login" element={<RoleRedirect />} />
      <Route path="onboarding" element={<OnboardingPage />} />

           <Route
        path="app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
      </Route>

      <Route
        path="app/subscribe"
        element={
          <ProtectedRoute>
            <SubscribePage />
          </ProtectedRoute>
        }
      />

        <Route
        path="admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminHome />} />
        <Route path="payments" element={<AdminPayments />} />
           <Route path="restaurants" element={<AdminRestaurants />} />
      </Route>
    </Routes>
  );
}