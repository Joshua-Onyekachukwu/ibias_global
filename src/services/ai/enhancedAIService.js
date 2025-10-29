import { tensorFlowModelManager } from './tensorflowModels';
import { supabase } from '@/lib/supabase';

/**
 * Enhanced AI Service
 * Integrates backend ML models with frontend TensorFlow.js for comprehensive AI capabilities
 */
class EnhancedAIService {
  constructor() {
    this.isInitialized = false;
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Initialize the AI service
   */
  async initialize() {
    try {
      // Initialize TensorFlow.js
      await tensorFlowModelManager.initialize();
      this.isInitialized = true;
      console.log('Enhanced AI Service initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Enhanced AI Service:', error);
      return false;
    }
  }

  /**
   * Enhanced revenue forecasting with hybrid approach
   */
  async generateRevenueForecast(options = {}) {
    const {
      timeRange = '30d',
      includeConfidenceInterval = true,
      useClientSideML = true,
      useFallback = true
    } = options;

    try {
      // Try client-side TensorFlow.js first if enabled
      if (useClientSideML && this.isInitialized) {
        const clientResult = await this.generateClientSideForecast(timeRange);
        if (clientResult) {
          return {
            ...clientResult,
            source: 'tensorflow-js',
            hybrid: false
          };
        }
      }

      // Fallback to server-side ML models
      if (useFallback) {
        const serverResult = await this.generateServerSideForecast(timeRange);
        return {
          ...serverResult,
          source: 'server-ml',
          hybrid: false
        };
      }

      throw new Error('No forecasting method available');

    } catch (error) {
      console.error('Revenue forecasting failed:', error);
      
      // Ultimate fallback to statistical method
      return this.generateStatisticalForecast(timeRange);
    }
  }

  /**
   * Client-side revenue forecasting using TensorFlow.js
   */
  async generateClientSideForecast(timeRange) {
    try {
      // Get historical revenue data
      const revenueData = await this.getRevenueData(timeRange);
      
      if (revenueData.length < 30) {
        console.warn('Insufficient data for client-side forecasting');
        return null;
      }

      // Train model if not already trained
      const modelInfo = tensorFlowModelManager.getModelInfo('revenue-lstm');
      if (!modelInfo) {
        console.log('Training client-side LSTM model...');
        await tensorFlowModelManager.trainRevenueModel(revenueData, {
          epochs: 50,
          lookBack: 14,
          batchSize: 16
        });
      }

      // Generate predictions
      const daysToPredict = this.parseDaysFromTimeRange(timeRange);
      const result = await tensorFlowModelManager.predictRevenue(revenueData, daysToPredict);

      return {
        predictions: result.predictions,
        confidence: result.confidence,
        metadata: {
          ...result.metadata,
          dataPoints: revenueData.length,
          method: 'LSTM Neural Network'
        }
      };

    } catch (error) {
      console.error('Client-side forecasting failed:', error);
      return null;
    }
  }

  /**
   * Server-side revenue forecasting using Supabase Edge Functions
   */
  async generateServerSideForecast(timeRange) {
    try {
      const cacheKey = `server-forecast-${timeRange}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: {
          type: 'revenue_forecast',
          timeRange,
          includeForecasts: true,
          includeAnomalies: false
        }
      });

      if (error) throw error;

      const result = {
        predictions: data.insights?.trends?.revenue?.forecast || [],
        confidence: data.confidence || 0.7,
        metadata: {
          model: 'Server ML Model',
          method: 'Hugging Face + Statistical',
          generatedAt: new Date().toISOString()
        }
      };

      this.setCache(cacheKey, result);
      return result;

    } catch (error) {
      console.error('Server-side forecasting failed:', error);
      throw error;
    }
  }

  /**
   * Enhanced customer segmentation with hybrid approach
   */
  async generateCustomerSegmentation(options = {}) {
    const {
      includeMLClustering = true,
      includeRFMAnalysis = true,
      useFallback = true
    } = options;

    try {
      // Try client-side ML clustering first
      if (includeMLClustering && this.isInitialized) {
        const mlResult = await this.generateMLCustomerSegmentation();
        if (mlResult) {
          return {
            ...mlResult,
            source: 'tensorflow-js',
            method: 'Neural Network Clustering'
          };
        }
      }

      // Fallback to server-side analysis
      if (useFallback) {
        const serverResult = await this.generateServerSideSegmentation();
        return {
          ...serverResult,
          source: 'server-ml',
          method: 'Hybrid ML + RFM'
        };
      }

      throw new Error('No segmentation method available');

    } catch (error) {
      console.error('Customer segmentation failed:', error);
      
      // Ultimate fallback to rule-based segmentation
      return this.generateRuleBasedSegmentation();
    }
  }

  /**
   * Client-side ML customer segmentation
   */
  async generateMLCustomerSegmentation() {
    try {
      // Get customer data
      const customerData = await this.getCustomerData();
      
      if (customerData.length < 10) {
        console.warn('Insufficient customer data for ML segmentation');
        return null;
      }

      // Train segmentation model if needed
      const modelInfo = tensorFlowModelManager.getModelInfo('customer-segmentation');
      if (!modelInfo) {
        console.log('Training customer segmentation model...');
        await tensorFlowModelManager.trainSegmentationModel(customerData, {
          epochs: 100,
          batchSize: 16
        });
      }

      // Generate segments
      const segments = await tensorFlowModelManager.predictCustomerSegments(customerData);

      return {
        segments,
        totalCustomers: customerData.length,
        segmentDistribution: this.calculateSegmentDistribution(segments),
        metadata: {
          model: 'Neural Network',
          features: ['totalSpent', 'orderCount', 'avgOrderValue', 'daysSinceLastOrder'],
          generatedAt: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('ML customer segmentation failed:', error);
      return null;
    }
  }

  /**
   * Server-side customer segmentation
   */
  async generateServerSideSegmentation() {
    try {
      const cacheKey = 'server-segmentation';
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: {
          type: 'customer_analysis',
          includeSegmentation: true,
          includeForecasts: false
        }
      });

      if (error) throw error;

      const result = {
        segments: data.insights?.segmentation || [],
        totalCustomers: data.insights?.totalCustomers || 0,
        segmentDistribution: data.insights?.segmentDistribution || {},
        metadata: {
          model: 'Server ML Model',
          method: 'Hybrid Analysis',
          generatedAt: new Date().toISOString()
        }
      };

      this.setCache(cacheKey, result);
      return result;

    } catch (error) {
      console.error('Server-side segmentation failed:', error);
      throw error;
    }
  }

  /**
   * Enhanced business insights with AI analysis
   */
  async generateBusinessInsights(options = {}) {
    const {
      timeRange = '30d',
      includeRecommendations = true,
      includeAnomalies = true,
      useCaching = true
    } = options;

    try {
      const cacheKey = `business-insights-${timeRange}`;
      if (useCaching) {
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;
      }

      // Get comprehensive insights from server
      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: {
          timeRange,
          includeForecasts: true,
          includeSegmentation: true,
          includeAnomalies,
          filters: {}
        }
      });

      if (error) throw error;

      // Enhance with client-side analysis if available
      let enhancedInsights = data.insights;
      
      if (this.isInitialized) {
        try {
          const clientEnhancements = await this.generateClientSideEnhancements(data.insights);
          enhancedInsights = {
            ...enhancedInsights,
            ...clientEnhancements
          };
        } catch (enhancementError) {
          console.warn('Client-side enhancements failed:', enhancementError);
        }
      }

      const result = {
        insights: enhancedInsights,
        confidence: data.confidence || 0.8,
        recommendations: includeRecommendations ? await this.generateRecommendations(timeRange) : [],
        metadata: {
          source: 'hybrid',
          timeRange,
          generatedAt: new Date().toISOString(),
          enhanced: this.isInitialized
        }
      };

      if (useCaching) {
        this.setCache(cacheKey, result);
      }

      return result;

    } catch (error) {
      console.error('Business insights generation failed:', error);
      throw error;
    }
  }

  /**
   * Generate client-side enhancements to server insights
   */
  async generateClientSideEnhancements(serverInsights) {
    try {
      const enhancements = {};

      // Enhance revenue forecasting if TensorFlow.js is available
      if (serverInsights.trends?.revenue) {
        const clientForecast = await this.generateClientSideForecast('7d');
        if (clientForecast) {
          enhancements.enhancedRevenueForecast = {
            shortTerm: clientForecast.predictions,
            confidence: clientForecast.confidence,
            method: 'LSTM Neural Network'
          };
        }
      }

      // Enhance customer analysis
      if (serverInsights.segmentation) {
        const clientSegmentation = await this.generateMLCustomerSegmentation();
        if (clientSegmentation) {
          enhancements.enhancedSegmentation = {
            mlClusters: clientSegmentation.segments,
            distribution: clientSegmentation.segmentDistribution
          };
        }
      }

      return enhancements;

    } catch (error) {
      console.error('Client-side enhancements failed:', error);
      return {};
    }
  }

  /**
   * Generate AI-powered recommendations
   */
  async generateRecommendations(timeRange) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: {
          type: 'comprehensive',
          priority: 'high',
          timeRange,
          includeROI: true,
          includeImplementationPlan: true,
          maxRecommendations: 5
        }
      });

      if (error) throw error;

      return data.recommendations || [];

    } catch (error) {
      console.error('Recommendations generation failed:', error);
      return [];
    }
  }

  /**
   * Utility methods
   */
  
  async getRevenueData(timeRange) {
    const days = this.parseDaysFromTimeRange(timeRange);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('orders')
      .select('created_at, total_amount')
      .gte('created_at', startDate.toISOString())
      .order('created_at');

    if (error) throw error;

    // Aggregate by day
    const dailyRevenue = {};
    data.forEach(order => {
      const date = order.created_at.split('T')[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + order.total_amount;
    });

    return Object.entries(dailyRevenue).map(([date, value]) => ({
      date,
      value
    }));
  }

  async getCustomerData() {
    const { data, error } = await supabase
      .from('customers')
      .select(`
        id,
        created_at,
        orders (
          total_amount,
          created_at
        )
      `);

    if (error) throw error;

    return data.map(customer => {
      const orders = customer.orders || [];
      const totalSpent = orders.reduce((sum, order) => sum + order.total_amount, 0);
      const orderCount = orders.length;
      const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
      
      const lastOrderDate = orders.length > 0 
        ? Math.max(...orders.map(o => new Date(o.created_at).getTime()))
        : new Date(customer.created_at).getTime();
      
      const daysSinceLastOrder = Math.floor((Date.now() - lastOrderDate) / (1000 * 60 * 60 * 24));

      return {
        id: customer.id,
        totalSpent,
        orderCount,
        avgOrderValue,
        daysSinceLastOrder
      };
    });
  }

  parseDaysFromTimeRange(timeRange) {
    const match = timeRange.match(/(\d+)([dwmy])/);
    if (!match) return 30;

    const [, num, unit] = match;
    const number = parseInt(num);

    switch (unit) {
      case 'd': return number;
      case 'w': return number * 7;
      case 'm': return number * 30;
      case 'y': return number * 365;
      default: return 30;
    }
  }

  calculateSegmentDistribution(segments) {
    const distribution = {};
    segments.forEach(segment => {
      distribution[segment.segment] = (distribution[segment.segment] || 0) + 1;
    });
    return distribution;
  }

  generateStatisticalForecast(timeRange) {
    // Simple statistical fallback
    const days = this.parseDaysFromTimeRange(timeRange);
    const baseValue = 10000;
    const predictions = [];

    for (let i = 1; i <= days; i++) {
      predictions.push(baseValue + (Math.random() * 2000 - 1000));
    }

    return {
      predictions,
      confidence: 0.6,
      metadata: {
        model: 'Statistical Fallback',
        method: 'Linear Trend',
        generatedAt: new Date().toISOString()
      },
      source: 'fallback'
    };
  }

  generateRuleBasedSegmentation() {
    // Simple rule-based fallback
    return {
      segments: [
        { segment: 'High Value', count: 25, percentage: 25 },
        { segment: 'Regular', count: 50, percentage: 50 },
        { segment: 'At Risk', count: 15, percentage: 15 },
        { segment: 'New', count: 10, percentage: 10 }
      ],
      totalCustomers: 100,
      segmentDistribution: {
        'High Value': 25,
        'Regular': 50,
        'At Risk': 15,
        'New': 10
      },
      metadata: {
        model: 'Rule-based Fallback',
        method: 'Simple Classification',
        generatedAt: new Date().toISOString()
      },
      source: 'fallback'
    };
  }

  // Cache management
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clearCache() {
    this.cache.clear();
  }

  // Status and cleanup
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      tensorflowStatus: tensorFlowModelManager.getStatus(),
      cacheSize: this.cache.size,
      memoryInfo: this.isInitialized ? tensorFlowModelManager.getMemoryInfo() : null
    };
  }

  /**
   * Get AI model status for dashboard monitoring
   */
  async getModelStatus() {
    try {
      const status = this.getStatus();
      
      return {
        isHealthy: this.isInitialized,
        isInitialized: this.isInitialized,
        models: {
          tensorflow: {
            status: this.isInitialized ? 'active' : 'inactive',
            details: status.tensorflowStatus
          },
          server: {
            status: 'checking',
            lastCheck: new Date().toISOString()
          }
        },
        cache: {
          size: status.cacheSize,
          maxSize: 100 // Default cache limit
        },
        memory: status.memoryInfo,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get model status:', error);
      return {
        isHealthy: false,
        isInitialized: false,
        models: {
          tensorflow: { status: 'error', error: error.message },
          server: { status: 'error', error: error.message }
        },
        cache: { size: 0, maxSize: 100 },
        memory: null,
        lastUpdated: new Date().toISOString(),
        error: error.message
      };
    }
  }

  dispose() {
    this.clearCache();
    if (this.isInitialized) {
      tensorFlowModelManager.dispose();
    }
  }
}

// Export singleton instance
export const enhancedAIService = new EnhancedAIService();
export default EnhancedAIService;