import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, skipOnboarding = false }) => {
  const { user, userProfile, loading } = useAuth();
  const location = useLocation();

  // Development bypass - allow access to dashboard in development mode
  const isDevelopment = import.meta.env.NODE_ENV === 'development';
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  useEffect(() => {
    console.log('ProtectedRoute: Auth state -', {
      loading,
      user: user ? 'Present' : 'None',
      userProfile: userProfile ? 'Present' : 'None',
      pathname: location.pathname,
      isDevelopment,
      isDashboardRoute
    });
  }, [loading, user, userProfile, location.pathname, isDevelopment, isDashboardRoute]);

  // Show loading spinner while authentication is being determined
  if (loading) {
    console.log('ProtectedRoute: Showing loading spinner');
    return <LoadingSpinner />;
  }

  // Development bypass for dashboard routes
  if (isDevelopment && isDashboardRoute && !user) {
    console.log('ProtectedRoute: Development mode - allowing dashboard access without auth');
    return children;
  }

  // Redirect to auth if no user
  if (!user) {
    console.log('ProtectedRoute: No user, redirecting to auth');
    return <Navigate to="/auth" replace />;
  }

  // Skip onboarding check for specific routes or when explicitly disabled
  const isOnboardingRoute = location.pathname === '/onboarding';
  const shouldSkipOnboarding = skipOnboarding || isOnboardingRoute;

  // Redirect to onboarding if user hasn't completed it
  if (!shouldSkipOnboarding && userProfile && !userProfile.onboarding_completed) {
    console.log('ProtectedRoute: User needs onboarding, redirecting');
    return <Navigate to="/onboarding" replace />;
  }

  console.log('ProtectedRoute: Rendering protected content');
  return children;
};

export default ProtectedRoute;