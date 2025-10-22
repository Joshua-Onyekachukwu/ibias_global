import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

const OnboardingContext = createContext();

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

export const OnboardingProvider = ({ children }) => {
  const { updateUserProfile } = useAuth();
  const [onboardingData, setOnboardingData] = useState({
    industry: '',
    businessGoals: [],
    dataSource: '',
    metrics: [],
    preferences: {
      dashboardLayout: 'default',
      reportFrequency: 'weekly',
      notificationTypes: ['insights', 'alerts'],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  });

  const updateOnboardingData = (updates) => {
    setOnboardingData(prev => ({
      ...prev,
      ...updates
    }));
  };

  const completeOnboarding = async () => {
    try {
      // Save onboarding data to user profile
      await updateUserProfile({
        onboardingCompleted: true,
        onboardingData,
        industry: onboardingData.industry,
        businessGoals: onboardingData.businessGoals,
        preferredMetrics: onboardingData.metrics,
        preferences: onboardingData.preferences
      });

      // Generate personalized dashboard configuration
      const dashboardConfig = generateDashboardConfig(onboardingData);
      
      // Save dashboard configuration
      await saveDashboardConfig(dashboardConfig);

      return { success: true };
    } catch (error) {
      console.error('Onboarding completion error:', error);
      return { success: false, error: error.message };
    }
  };

  const generateDashboardConfig = (data) => {
    const { industry, businessGoals, metrics } = data;
    
    // Industry-specific widget recommendations
    const industryWidgets = {
      ecommerce: [
        { type: 'revenue-chart', priority: 1 },
        { type: 'conversion-funnel', priority: 2 },
        { type: 'product-performance', priority: 3 },
        { type: 'customer-segments', priority: 4 }
      ],
      healthcare: [
        { type: 'patient-analytics', priority: 1 },
        { type: 'outcome-metrics', priority: 2 },
        { type: 'resource-utilization', priority: 3 },
        { type: 'compliance-dashboard', priority: 4 }
      ],
      retail: [
        { type: 'foot-traffic', priority: 1 },
        { type: 'inventory-levels', priority: 2 },
        { type: 'sales-performance', priority: 3 },
        { type: 'customer-journey', priority: 4 }
      ],
      finance: [
        { type: 'portfolio-performance', priority: 1 },
        { type: 'risk-metrics', priority: 2 },
        { type: 'transaction-volume', priority: 3 },
        { type: 'compliance-monitoring', priority: 4 }
      ]
    };

    // Goal-based widget additions
    const goalWidgets = {
      'reduce-churn': [
        { type: 'churn-prediction', priority: 1 },
        { type: 'customer-health', priority: 2 }
      ],
      'increase-revenue': [
        { type: 'revenue-forecast', priority: 1 },
        { type: 'upsell-opportunities', priority: 2 }
      ],
      'optimize-marketing': [
        { type: 'campaign-performance', priority: 1 },
        { type: 'attribution-analysis', priority: 2 }
      ],
      'forecast-sales': [
        { type: 'sales-forecast', priority: 1 },
        { type: 'pipeline-analysis', priority: 2 }
      ],
      'improve-operations': [
        { type: 'operational-efficiency', priority: 1 },
        { type: 'process-optimization', priority: 2 }
      ]
    };

    // Combine widgets based on selections
    let recommendedWidgets = industryWidgets[industry] || [];
    
    businessGoals.forEach(goal => {
      if (goalWidgets[goal]) {
        recommendedWidgets = [...recommendedWidgets, ...goalWidgets[goal]];
      }
    });

    // Add metric-specific widgets
    metrics.forEach(metric => {
      const metricWidget = getMetricWidget(metric);
      if (metricWidget) {
        recommendedWidgets.push(metricWidget);
      }
    });

    // Remove duplicates and sort by priority
    const uniqueWidgets = recommendedWidgets.reduce((acc, widget) => {
      const existing = acc.find(w => w.type === widget.type);
      if (!existing || existing.priority > widget.priority) {
        return [...acc.filter(w => w.type !== widget.type), widget];
      }
      return acc;
    }, []);

    return {
      layout: 'grid',
      widgets: uniqueWidgets.sort((a, b) => a.priority - b.priority).slice(0, 8),
      preferences: data.preferences,
      industry,
      goals: businessGoals,
      metrics
    };
  };

  const getMetricWidget = (metric) => {
    const metricWidgets = {
      'revenue': { type: 'revenue-chart', priority: 1 },
      'conversion-rate': { type: 'conversion-funnel', priority: 2 },
      'customer-lifetime-value': { type: 'clv-analysis', priority: 3 },
      'churn-rate': { type: 'churn-analysis', priority: 4 },
      'average-order-value': { type: 'aov-trends', priority: 5 },
      'customer-acquisition-cost': { type: 'cac-analysis', priority: 6 },
      'gross-margin': { type: 'margin-analysis', priority: 7 },
      'inventory-turnover': { type: 'inventory-metrics', priority: 8 }
    };

    return metricWidgets[metric];
  };

  const saveDashboardConfig = async (config) => {
    // In production, save to Firestore
    localStorage.setItem('dashboardConfig', JSON.stringify(config));
  };

  const getPersonalizedInsights = () => {
    const { industry, businessGoals } = onboardingData;
    
    const insights = {
      ecommerce: [
        "Focus on cart abandonment reduction to boost conversions",
        "Implement personalized product recommendations",
        "Monitor seasonal trends for inventory planning"
      ],
      healthcare: [
        "Track patient satisfaction scores for quality improvement",
        "Monitor resource utilization for cost optimization",
        "Implement predictive analytics for patient outcomes"
      ],
      retail: [
        "Optimize store layout based on foot traffic patterns",
        "Implement dynamic pricing strategies",
        "Focus on omnichannel customer experience"
      ],
      finance: [
        "Implement real-time fraud detection systems",
        "Optimize portfolio allocation based on risk metrics",
        "Monitor regulatory compliance continuously"
      ]
    };

    const goalInsights = {
      'reduce-churn': "Set up automated alerts for at-risk customers",
      'increase-revenue': "Focus on upselling to existing customers",
      'optimize-marketing': "Implement attribution modeling for better ROI",
      'forecast-sales': "Use historical data for accurate predictions",
      'improve-operations': "Identify bottlenecks in your processes"
    };

    let personalizedInsights = insights[industry] || [];
    businessGoals.forEach(goal => {
      if (goalInsights[goal]) {
        personalizedInsights.push(goalInsights[goal]);
      }
    });

    return personalizedInsights;
  };

  const value = {
    onboardingData,
    updateOnboardingData,
    completeOnboarding,
    generateDashboardConfig,
    getPersonalizedInsights
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};