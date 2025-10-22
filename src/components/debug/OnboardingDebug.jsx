import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOnboarding } from '../../context/OnboardingContext';

const OnboardingDebug = () => {
  const { user, userProfile } = useAuth();
  const { onboardingData } = useOnboarding();

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-4 rounded-lg shadow-lg max-w-sm text-xs z-50">
      <h3 className="font-bold mb-2">Debug Info</h3>
      
      <div className="mb-2">
        <strong>User:</strong>
        <div>ID: {user?.id || 'Not logged in'}</div>
        <div>Email: {user?.email || 'N/A'}</div>
      </div>
      
      <div className="mb-2">
        <strong>Profile:</strong>
        <div>Onboarding Complete: {userProfile?.onboarding_completed ? 'Yes' : 'No'}</div>
        <div>Industry: {userProfile?.industry || 'Not set'}</div>
      </div>
      
      <div>
        <strong>Onboarding Data:</strong>
        <div>Industry: {onboardingData?.industry || 'Not selected'}</div>
        <div>Data Source: {onboardingData?.dataSource || 'Not selected'}</div>
        <div>Goals: {onboardingData?.businessGoals?.length || 0} selected</div>
        <div>Metrics: {onboardingData?.metrics?.length || 0} selected</div>
      </div>
    </div>
  );
};

export default OnboardingDebug;