import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';
import { OnboardingProvider } from './context/OnboardingContext';
import { SubscriptionProvider } from './context/SubscriptionContext';
import ErrorBoundary from './components/ErrorBoundary';
import Landing from './pages/landing/Landing';
import Auth from './pages/auth/Auth';
import AuthCallback from './pages/auth/AuthCallback';
import ResetPassword from './pages/auth/ResetPassword';
import EnhancedDashboard from './pages/dashboard/EnhancedDashboard';
import UnifiedAnalyticsDashboard from './pages/analytics/UnifiedAnalyticsDashboard';
import FastOnboarding from './features/onboarding/FastOnboarding';
import OnboardingDebug from './components/debug/OnboardingDebug';
import Settings from './pages/Settings';
import Integrations from './features/integrations/Integrations';
import Analytics from './features/analytics/Analytics';
import AdvancedAnalytics from './pages/analytics/AdvancedAnalytics';
import AIInsightsEnhanced from './pages/AIInsightsEnhanced';
import Billing from './pages/Billing';
import ProtectedRoute from './components/ProtectedRoute';
import RecommendationTracker from './pages/RecommendationTracker';
import CustomerSegmentationPage from './pages/CustomerSegmentationPage';
import RevenueForecast from './pages/RevenueForecast';
import Reports from './pages/Reports';
import ShopifyCallback from './pages/integrations/ShopifyCallback';
import Footer from './components/Footer';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <AuthProvider>
            <SubscriptionProvider>
              <OnboardingProvider>
                <DashboardProvider>
                  <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/auth/callback" element={<AuthCallback />} />
                    <Route path="/auth/reset-password" element={<ResetPassword />} />
                    <Route path="/onboarding" element={
              <ProtectedRoute>
                <FastOnboarding />
              </ProtectedRoute>
            } />
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <EnhancedDashboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/analytics" element={
                      <ProtectedRoute>
                        <UnifiedAnalyticsDashboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/analytics/basic" element={
                      <ProtectedRoute>
                        <Analytics />
                      </ProtectedRoute>
                    } />
                    <Route path="/analytics/advanced" element={
                      <ProtectedRoute>
                        <AdvancedAnalytics />
                      </ProtectedRoute>
                    } />
                    <Route path="/ai-insights" element={
                      <ProtectedRoute>
                        <AIInsightsEnhanced />
                      </ProtectedRoute>
                    } />
                    <Route path="/integrations" element={
                      <ProtectedRoute>
                        <Integrations />
                      </ProtectedRoute>
                    } />
                    <Route path="/integrations/shopify/callback" element={
                      <ProtectedRoute>
                        <ShopifyCallback />
                      </ProtectedRoute>
                    } />
                    <Route path="/settings" element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    } />
                    <Route path="/billing" element={
                      <ProtectedRoute>
                        <Billing />
                      </ProtectedRoute>
                    } />
                    <Route path="/recommendation-tracker" element={
                      <ProtectedRoute>
                        <RecommendationTracker />
                      </ProtectedRoute>
                    } />
                    <Route path="/customer-segmentation" element={
                      <ProtectedRoute>
                        <CustomerSegmentationPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/revenue-forecast" element={
                      <ProtectedRoute>
                        <RevenueForecast />
                      </ProtectedRoute>
                    } />
                    <Route path="/reports" element={
                      <ProtectedRoute>
                        <Reports />
                      </ProtectedRoute>
                    } />
                  </Routes>
                  <OnboardingDebug />
                  <Toaster 
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      className: 'dark:bg-gray-800 dark:text-white',
                    }}
                  />
                </DashboardProvider>
              </OnboardingProvider>
            </SubscriptionProvider>
          </AuthProvider>
        </div>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;