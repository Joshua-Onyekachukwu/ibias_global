// AI Service for IBIAS Platform
// Integrates with Supabase Edge Functions for AI-powered insights

import { supabase } from '../supabase';
import errorHandler from '../../utils/errorHandler';
import performanceMonitor from '../performanceMonitor';

class AIService {
  constructor() {
    this.baseUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get authorization headers for API calls
   */
  async getAuthHeaders() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error('User not authenticated');
    }

    return {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Make authenticated request to AI Edge Function
   */
  async makeRequest(endpoint, data = {}, options = {}) {
    const startTime = performanceMonitor.startTiming(`ai-${endpoint}`);
    
    try {
      const headers = await this.getAuthHeaders();
      const cacheKey = `${endpoint}-${JSON.stringify(data)}`;
      
      // Check cache first
      if (this.cache.has(cacheKey) && !options.skipCache) {
        const cached = this.cache.get(cacheKey);
        if (Date.now() - cached.timestamp < this.cacheTimeout) {
          performanceMonitor.endTiming(`ai-${endpoint}`, startTime);
          return cached.data;
        }
      }

      const response = await fetch(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `AI service error: ${response.status}`);
      }

      const result = await response.json();
      
      // Cache successful responses
      if (result.success && !options.skipCache) {
        this.cache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
      }

      performanceMonitor.endTiming(`ai-${endpoint}`, startTime);
      return result;
    } catch (error) {
      performanceMonitor.endTiming(`ai-${endpoint}`, startTime);
      errorHandler.captureError(error, { context: `ai-${endpoint}`, data });
      throw error;
    }
  }

  /**
   * Generate comprehensive business insights
   */
  async generateInsights(options = {}) {
    const defaultOptions = {
      timeRange: '30d',
      includeForecasts: true,
      includeSegmentation: true,
      includeAnomalies: true,
      dataFilters: {}
    };

    return this.makeRequest('ai-insights', { ...defaultOptions, ...options });
  }

  /**
   * Generate revenue forecast
   */
  async generateRevenueForecast(options = {}) {
    const defaultOptions = {
      forecastHorizon: 30,
      forecastPeriod: 'daily',
      includeSeasonality: true,
      includeConfidenceIntervals: true,
      historicalDataRange: '90d',
      modelType: 'timesfm'
    };

    return this.makeRequest('ai-revenue-forecast', { ...defaultOptions, ...options });
  }

  /**
   * Generate customer segmentation
   */
  async generateCustomerSegmentation(options = {}) {
    const defaultOptions = {
      segmentationType: 'behavioral',
      timeRange: '90d',
      includeChurnRisk: true,
      includeGrowthPotential: true,
      minSegmentSize: 10,
      maxSegments: 8
    };

    return this.makeRequest('ai-customer-segmentation', { ...defaultOptions, ...options });
  }

  /**
   * Generate AI recommendations
   */
  async generateRecommendations(options = {}) {
    const defaultOptions = {
      maxRecommendations: 10,
      minConfidence: 0.6,
      focusAreas: ['revenue', 'customer', 'product', 'marketing', 'operations'],
      timeframe: '30d'
    };

    return this.makeRequest('ai-recommendations', { ...defaultOptions, ...options });
  }

  /**
   * Detect anomalies in business data
   */
  async detectAnomalies(options = {}) {
    const defaultOptions = {
      timeRange: '30d',
      sensitivity: 'medium',
      includeSeasonality: true,
      metrics: ['revenue', 'orders', 'customers', 'conversion_rate']
    };

    return this.makeRequest('ai-anomaly-detection', { ...defaultOptions, ...options });
  }

  /**
   * Get AI health status
   */
  async getHealthStatus() {
    return this.makeRequest('ai-health', {}, { skipCache: true });
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Get cached data for debugging
   */
  getCacheInfo() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      timeout: this.cacheTimeout
    };
  }

  /**
   * Generate mock insights for development/demo
   */
  generateMockInsights() {
    return {
      success: true,
      data: {
        keyInsights: [
          {
            type: 'revenue',
            title: 'Revenue Growth Opportunity',
            description: 'Your revenue has grown 12.5% this month. Consider expanding your top-performing product lines.',
            impact: 'high',
            confidence: 0.85,
            actionItems: [
              'Increase inventory for top products',
              'Launch targeted marketing campaigns',
              'Consider premium pricing for high-demand items'
            ]
          },
          {
            type: 'customer',
            title: 'Customer Retention Alert',
            description: 'Customer retention rate has improved by 8.3%. Focus on nurturing these relationships.',
            impact: 'medium',
            confidence: 0.78,
            actionItems: [
              'Implement loyalty program',
              'Send personalized follow-up emails',
              'Offer exclusive discounts to repeat customers'
            ]
          },
          {
            type: 'conversion',
            title: 'Conversion Rate Optimization',
            description: 'Conversion rate increased to 3.8%. Optimize checkout process for further improvements.',
            impact: 'medium',
            confidence: 0.72,
            actionItems: [
              'Simplify checkout process',
              'Add trust badges',
              'Implement abandoned cart recovery'
            ]
          }
        ],
        performanceMetrics: {
          overallScore: 78,
          revenueHealth: 85,
          customerHealth: 72,
          operationalHealth: 76
        },
        trends: {
          revenue: { direction: 'up', percentage: 12.5 },
          customers: { direction: 'up', percentage: 8.3 },
          conversion: { direction: 'up', percentage: 0.3 }
        },
        recommendations: [
          {
            priority: 'high',
            category: 'revenue',
            title: 'Expand Product Line',
            description: 'Based on current trends, expanding your top-performing product categories could increase revenue by 15-20%.',
            estimatedImpact: '$45,000',
            timeframe: '2-3 months'
          },
          {
            priority: 'medium',
            category: 'marketing',
            title: 'Implement Retargeting Campaign',
            description: 'Target customers who viewed products but didn\'t purchase to recover potential lost sales.',
            estimatedImpact: '$12,000',
            timeframe: '2-4 weeks'
          }
        ]
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        modelVersion: '2.0.0',
        dataQuality: 95
      }
    };
  }

  /**
   * Generate mock revenue forecast for development/demo
   */
  generateMockRevenueForecast() {
    const today = new Date();
    const forecastData = [];
    
    // Generate 30 days of forecast data
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      
      // Simulate realistic revenue forecast with some variance
      const baseRevenue = 2500 + Math.sin(i / 7) * 500; // Weekly pattern
      const variance = (Math.random() - 0.5) * 200;
      const predictedValue = Math.max(0, baseRevenue + variance);
      
      forecastData.push({
        date: date.toISOString().split('T')[0],
        predictedValue: Math.round(predictedValue),
        confidenceInterval: {
          lower: Math.round(predictedValue * 0.85),
          upper: Math.round(predictedValue * 1.15)
        },
        confidence: 0.75 + Math.random() * 0.2
      });
    }

    return {
      success: true,
      data: {
        forecast: forecastData,
        summary: {
          totalForecast: forecastData.reduce((sum, day) => sum + day.predictedValue, 0),
          avgDailyRevenue: forecastData.reduce((sum, day) => sum + day.predictedValue, 0) / forecastData.length,
          growthTrend: 'positive',
          confidence: 0.82
        },
        insights: [
          'Revenue is expected to grow steadily over the next 30 days',
          'Peak revenue days are predicted for weekends',
          'Consider increasing inventory for high-demand periods'
        ]
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        modelType: 'timesfm',
        forecastHorizon: 30
      }
    };
  }

  /**
   * Generate mock customer segmentation for development/demo
   */
  generateMockCustomerSegmentation() {
    return {
      success: true,
      data: {
        segments: [
          {
            id: 'high-value',
            name: 'High-Value Customers',
            description: 'Customers with high lifetime value and frequent purchases',
            customerCount: 1247,
            avgCustomerValue: 850,
            churnRisk: 'low',
            growthPotential: 'high',
            characteristics: ['High AOV', 'Frequent purchases', 'Long tenure'],
            recommendedActions: ['VIP program', 'Exclusive offers', 'Personal account manager']
          },
          {
            id: 'at-risk',
            name: 'At-Risk Customers',
            description: 'Previously active customers showing signs of churn',
            customerCount: 892,
            avgCustomerValue: 320,
            churnRisk: 'high',
            growthPotential: 'medium',
            characteristics: ['Declining activity', 'Price sensitive', 'Support issues'],
            recommendedActions: ['Win-back campaign', 'Discount offers', 'Proactive support']
          },
          {
            id: 'new-customers',
            name: 'New Customers',
            description: 'Recently acquired customers with growth potential',
            customerCount: 2156,
            avgCustomerValue: 180,
            churnRisk: 'medium',
            growthPotential: 'high',
            characteristics: ['Recent signup', 'Exploring products', 'Price conscious'],
            recommendedActions: ['Onboarding sequence', 'Product education', 'First-purchase incentives']
          }
        ],
        insights: [
          'High-value customers represent 15% of your base but 45% of revenue',
          'At-risk segment needs immediate attention to prevent churn',
          'New customers show strong engagement in first 30 days'
        ]
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        segmentationType: 'behavioral',
        totalCustomers: 4295
      }
    };
  }
}

export default new AIService();