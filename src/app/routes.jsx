import { Routes, Route } from 'react-router-dom';
import MarketingLayout from '@/layouts/MarketingLayout';
import HomePage from '@/pages/marketing/HomePage';
import PricingPage from '@/pages/marketing/PricingPage';
import AboutPage from '@/pages/marketing/AboutPage';
import ContactPage from '@/pages/marketing/ContactPage';
import LegalPage from '@/pages/marketing/LegalPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import NotFoundPage from '@/pages/errors/NotFoundPage';

/**
 * Marketing routes live under MarketingLayout.
 * Future: add <Route path="/app/*" element={<DashboardLayout/>} /> for the restaurant dashboard
 * and <Route path="/admin/*" /> for Super Admin, each with its own layout + route guard.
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
        <Route path="signup" element={<SignupPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
