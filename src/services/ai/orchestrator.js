// AI Orchestrator Service
// Coordinates multiple AI models to generate comprehensive business insights

import { 
  createDashboardInsights, 
  createRecommendation, 
  createAIServiceError, 
  createLearningLoopFeedback,
  AI_CONSTANTS 
} from './types.js';
import { timesFMService } from './timesfm.js';
import { llamaService } from './llama.js';
import { sentimentAnalysisService } from './sentiment.js';
import { openAIService } from './openai.js';
import { aiCache } from './cache.js';
import { aiPerformanceMonitor } from './performanceMonitor.js';

/**
 * AI Orchestrator Service
 * Coordinates multiple AI models to provide comprehensive business intelligence
 */
export class AIOrchestrator {
  constructor() {
    this.isInitialized = false;
    this.services = {
      timesfm: timesFMService,
      llama: llamaService,
      sentiment: sentimentAnalysisService,
      openai: openAIService
    };
    this.learningLoop = {
      enabled: true,
      feedbackHistory: [],
      modelPerformance: {},
      adaptationRules: []
    };
    this.lastError = null;
  }

  /**
   * Initialize all AI services
   */
  async initialize(config = {}) {
    try {
      console.log('Initializing AI Orchestrator...');
      
      // Initialize all services in parallel
      const initPromises = [
        this.services.timesfm.initialize(config.timesfm),
        this.services.llama.initialize(config.llama),
        this.services.sentiment.initialize(config.sentiment),
        this.services.openai.initialize(config.openai)
      ];

      await Promise.all(initPromises);
      
      // Start performance monitoring
      aiPerformanceMonitor.startMonitoring();
      
      this.isInitialized = true;
      console.log('AI Orchestrator initialized successfully');
      
      return { 
        success: true, 
        services: Object.keys(this.services),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.lastError = createAIServiceError('ORCHESTRATOR_INIT_ERROR', error.message);
      throw this.lastError;
    }
  }

  /**
   * Generate comprehensive dashboard insights
   */
  async generateDashboardInsights(businessData, options = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'AI Orchestrator not initialized');
    }

    const cacheKey = `orchestrator_dashboard_${JSON.stringify({ 
      data: this.hashBusinessData(businessData), 
      options 
    })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'orchestrator',
      async () => {
        try {
          const insights = await this.generateComprehensiveInsights(businessData, options);
          aiCache.set(cacheKey, insights, AI_CONSTANTS.CACHE_TTL.DASHBOARD);
          return insights;
        } catch (error) {
          throw createAIServiceError('DASHBOARD_INSIGHTS_ERROR', error.message);
        }
      },
      'dashboard_insights'
    );
  }

  /**
   * Generate actionable recommendations
   */
  async generateActionableRecommendations(businessData, goals = {}, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'AI Orchestrator not initialized');
    }

    const cacheKey = `orchestrator_recommendations_${JSON.stringify({ 
      data: this.hashBusinessData(businessData), 
      goals, 
      context 
    })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'orchestrator',
      async () => {
        try {
          const recommendations = await this.createIntelligentRecommendations(businessData, goals, context);
          aiCache.set(cacheKey, recommendations, AI_CONSTANTS.CACHE_TTL.RECOMMENDATIONS);
          return recommendations;
        } catch (error) {
          throw createAIServiceError('RECOMMENDATIONS_ERROR', error.message);
        }
      },
      'actionable_recommendations'
    );
  }

  /**
   * Analyze customer feedback comprehensively
   */
  async analyzeCustomerFeedback(reviews, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'AI Orchestrator not initialized');
    }

    const cacheKey = `orchestrator_feedback_${JSON.stringify({ 
      reviews: this.hashReviews(reviews), 
      context 
    })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'orchestrator',
      async () => {
        try {
          const analysis = await this.performComprehensiveFeedbackAnalysis(reviews, context);
          aiCache.set(cacheKey, analysis, AI_CONSTANTS.CACHE_TTL.SENTIMENT);
          return analysis;
        } catch (error) {
          throw createAIServiceError('FEEDBACK_ANALYSIS_ERROR', error.message);
        }
      },
      'feedback_analysis'
    );
  }

  /**
   * Generate comprehensive business insights
   */
  async generateComprehensiveInsights(businessData, options) {
    const insights = {
      revenue: null,
      customers: null,
      sentiment: null,
      business: null,
      forecasts: null,
      recommendations: [],
      alerts: [],
      summary: null
    };

    // Parallel execution of different analysis types
    const analysisPromises = [];

    // Revenue forecasting with TimesFM
    if (businessData.revenue && businessData.revenue.length > 0) {
      analysisPromises.push(
        this.services.timesfm.forecastRevenue(businessData.revenue, {
          horizonLength: options.forecastHorizon || 12,
          confidence: options.confidence || 0.95
        }).then(forecast => {
          insights.revenue = forecast;
          insights.forecasts = { revenue: forecast };
        }).catch(error => {
          console.warn('Revenue forecasting failed:', error.message);
          insights.alerts.push({
            type: 'warning',
            service: 'timesfm',
            message: 'Revenue forecasting unavailable',
            timestamp: new Date().toISOString()
          });
        })
      );
    }

    // Customer analysis
    if (businessData.customers && businessData.customers.length > 0) {
      analysisPromises.push(
        this.services.timesfm.forecastCustomers(businessData.customers, {
          horizonLength: options.forecastHorizon || 12
        }).then(forecast => {
          insights.customers = forecast;
          if (!insights.forecasts) insights.forecasts = {};
          insights.forecasts.customers = forecast;
        }).catch(error => {
          console.warn('Customer forecasting failed:', error.message);
          insights.alerts.push({
            type: 'warning',
            service: 'timesfm',
            message: 'Customer forecasting unavailable',
            timestamp: new Date().toISOString()
          });
        })
      );
    }

    // Business insights with Llama
    if (businessData) {
      analysisPromises.push(
        this.services.llama.generateBusinessInsights(businessData, options.context || {}).then(businessInsights => {
          insights.business = businessInsights;
        }).catch(error => {
          console.warn('Business insights failed:', error.message);
          insights.alerts.push({
            type: 'warning',
            service: 'llama',
            message: 'Business insights unavailable',
            timestamp: new Date().toISOString()
          });
        })
      );
    }

    // Sentiment analysis
    if (businessData.reviews && businessData.reviews.length > 0) {
      analysisPromises.push(
        this.services.sentiment.analyzeCustomerReviews(businessData.reviews).then(sentimentAnalysis => {
          insights.sentiment = sentimentAnalysis;
        }).catch(error => {
          console.warn('Sentiment analysis failed:', error.message);
          insights.alerts.push({
            type: 'warning',
            service: 'sentiment',
            message: 'Sentiment analysis unavailable',
            timestamp: new Date().toISOString()
          });
        })
      );
    }

    // Wait for all analyses to complete
    await Promise.allSettled(analysisPromises);

    // Generate cross-model recommendations
    insights.recommendations = await this.generateCrossModelRecommendations(insights, businessData);

    // Create executive summary
    insights.summary = this.createExecutiveSummary(insights);

    // Apply learning loop improvements
    if (this.learningLoop.enabled) {
      insights = await this.applyLearningLoopImprovements(insights, businessData);
    }

    return createDashboardInsights(
      insights.summary,
      insights.recommendations,
      insights.forecasts || {},
      insights.sentiment,
      insights.business,
      {
        generatedAt: new Date().toISOString(),
        services: Object.keys(this.services),
        alerts: insights.alerts,
        confidence: this.calculateOverallConfidence(insights),
        version: '1.0.0'
      }
    );
  }

  /**
   * Create intelligent recommendations
   */
  async createIntelligentRecommendations(businessData, goals, context) {
    const recommendations = [];

    // Get recommendations from Llama service
    try {
      const llamaRecommendations = await this.services.llama.generateRecommendations(businessData, goals);
      recommendations.push(...llamaRecommendations.recommendations.map(rec => ({
        ...rec,
        source: 'llama',
        confidence: 0.85
      })));
    } catch (error) {
      console.warn('Llama recommendations failed:', error.message);
    }

    // Generate forecast-based recommendations
    if (businessData.revenue) {
      try {
        const revenueForecast = await this.services.timesfm.forecastRevenue(businessData.revenue);
        const forecastRecommendations = this.generateForecastRecommendations(revenueForecast);
        recommendations.push(...forecastRecommendations);
      } catch (error) {
        console.warn('Forecast recommendations failed:', error.message);
      }
    }

    // Generate sentiment-based recommendations
    if (businessData.reviews) {
      try {
        const sentimentAnalysis = await this.services.sentiment.analyzeCustomerReviews(businessData.reviews);
        const sentimentRecommendations = this.generateSentimentRecommendations(sentimentAnalysis);
        recommendations.push(...sentimentRecommendations);
      } catch (error) {
        console.warn('Sentiment recommendations failed:', error.message);
      }
    }

    // Prioritize and deduplicate recommendations
    const prioritizedRecommendations = this.prioritizeRecommendations(recommendations, goals);

    return {
      recommendations: prioritizedRecommendations,
      totalRecommendations: recommendations.length,
      highPriority: prioritizedRecommendations.filter(r => r.priority === 'high').length,
      categories: this.categorizeRecommendations(prioritizedRecommendations),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Perform comprehensive feedback analysis
   */
  async performComprehensiveFeedbackAnalysis(reviews, context) {
    // Get sentiment analysis
    const sentimentAnalysis = await this.services.sentiment.analyzeCustomerReviews(reviews, context);

    // Get Llama insights on the feedback
    const llamaAnalysis = await this.services.llama.analyzeCustomerFeedback(reviews, context);

    // Combine insights
    const combinedAnalysis = {
      sentiment: sentimentAnalysis,
      insights: llamaAnalysis,
      actionItems: this.generateFeedbackActionItems(sentimentAnalysis, llamaAnalysis),
      priorityAreas: this.identifyPriorityAreas(sentimentAnalysis),
      trends: this.analyzeFeedbackTrends(reviews),
      recommendations: this.generateFeedbackRecommendations(sentimentAnalysis, llamaAnalysis),
      metadata: {
        totalReviews: reviews.length,
        analysisDate: new Date().toISOString(),
        services: ['sentiment', 'llama']
      }
    };

    return combinedAnalysis;
  }

  /**
   * Generate cross-model recommendations
   */
  async generateCrossModelRecommendations(insights, businessData) {
    const recommendations = [];

    // Revenue + Sentiment correlation
    if (insights.revenue && insights.sentiment) {
      const revenueGrowth = this.calculateRevenueGrowth(insights.revenue);
      const sentimentScore = insights.sentiment.overall.score;

      if (revenueGrowth > 0.1 && sentimentScore > 0.3) {
        recommendations.push(createRecommendation(
          'scale_success',
          'Scale Current Success',
          'Strong revenue growth combined with positive sentiment indicates successful strategies',
          'high',
          'medium',
          '2-4 weeks',
          ['Increase marketing budget', 'Expand successful product lines', 'Hire additional staff'],
          { revenueGrowth, sentimentScore }
        ));
      } else if (revenueGrowth < -0.05 && sentimentScore < -0.2) {
        recommendations.push(createRecommendation(
          'urgent_intervention',
          'Urgent Business Intervention Required',
          'Declining revenue combined with negative sentiment requires immediate action',
          'high',
          'high',
          '1-2 weeks',
          ['Conduct customer interviews', 'Review product quality', 'Implement retention campaigns'],
          { revenueGrowth, sentimentScore }
        ));
      }
    }

    // Customer forecast + Business insights correlation
    if (insights.customers && insights.business) {
      const customerTrend = insights.customers.trend;
      const businessInsights = insights.business.insights;

      const acquisitionInsights = businessInsights.filter(i => 
        i.id.includes('customer') || i.id.includes('acquisition')
      );

      if (customerTrend.direction === 'decreasing' && acquisitionInsights.length > 0) {
        recommendations.push(createRecommendation(
          'customer_acquisition_focus',
          'Focus on Customer Acquisition',
          'Declining customer trends require enhanced acquisition strategies',
          'high',
          'medium',
          '3-6 weeks',
          ['Optimize marketing channels', 'Improve onboarding process', 'Launch referral program'],
          { customerTrend, relatedInsights: acquisitionInsights.length }
        ));
      }
    }

    return recommendations;
  }

  /**
   * Generate forecast-based recommendations
   */
  generateForecastRecommendations(forecast) {
    const recommendations = [];

    if (forecast.trend.direction === 'increasing' && forecast.trend.strength > 0.1) {
      recommendations.push(createRecommendation(
        'capitalize_growth',
        'Capitalize on Growth Trend',
        'Strong positive forecast indicates opportunity to accelerate growth',
        'high',
        'medium',
        '2-4 weeks',
        ['Increase inventory', 'Expand marketing', 'Consider new markets'],
        { trendStrength: forecast.trend.strength, source: 'timesfm' }
      ));
    } else if (forecast.trend.direction === 'decreasing') {
      recommendations.push(createRecommendation(
        'address_decline',
        'Address Declining Trend',
        'Forecast shows declining trend that needs attention',
        'high',
        'high',
        '1-2 weeks',
        ['Analyze decline causes', 'Implement retention strategies', 'Review pricing'],
        { trendDirection: forecast.trend.direction, source: 'timesfm' }
      ));
    }

    return recommendations;
  }

  /**
   * Generate sentiment-based recommendations
   */
  generateSentimentRecommendations(sentimentAnalysis) {
    const recommendations = [];

    if (sentimentAnalysis.overall.score < -0.3) {
      recommendations.push(createRecommendation(
        'improve_satisfaction',
        'Improve Customer Satisfaction',
        'Negative sentiment requires immediate attention to customer concerns',
        'high',
        'high',
        '1-3 weeks',
        ['Address negative feedback', 'Improve customer service', 'Enhance product quality'],
        { sentimentScore: sentimentAnalysis.overall.score, source: 'sentiment' }
      ));
    }

    // Aspect-specific recommendations
    if (sentimentAnalysis.aspectAnalysis) {
      sentimentAnalysis.aspectAnalysis.forEach(aspect => {
        if (aspect.averageSentiment < -0.3 && aspect.count > 5) {
          recommendations.push(createRecommendation(
            `improve_${aspect.aspect}`,
            `Improve ${aspect.aspect}`,
            `${aspect.aspect} receives negative feedback in multiple reviews`,
            'medium',
            'medium',
            '2-4 weeks',
            [`Focus on ${aspect.aspect} improvements`, `Train staff on ${aspect.aspect}`, `Monitor ${aspect.aspect} metrics`],
            { aspect: aspect.aspect, sentiment: aspect.averageSentiment, mentions: aspect.count, source: 'sentiment' }
          ));
        }
      });
    }

    return recommendations;
  }

  /**
   * Create executive summary
   */
  createExecutiveSummary(insights) {
    const summary = {
      overallHealth: 'unknown',
      keyMetrics: {},
      criticalAlerts: [],
      opportunities: [],
      risks: []
    };

    // Calculate overall health
    const healthFactors = [];
    
    if (insights.revenue) {
      const revenueHealth = insights.revenue.trend.direction === 'increasing' ? 1 : 
                           insights.revenue.trend.direction === 'stable' ? 0.5 : 0;
      healthFactors.push(revenueHealth);
      summary.keyMetrics.revenueGrowth = insights.revenue.trend.direction;
    }

    if (insights.sentiment) {
      const sentimentHealth = insights.sentiment.overall.score > 0.1 ? 1 : 
                             insights.sentiment.overall.score > -0.1 ? 0.5 : 0;
      healthFactors.push(sentimentHealth);
      summary.keyMetrics.customerSentiment = insights.sentiment.overall.label;
    }

    if (insights.customers) {
      const customerHealth = insights.customers.trend.direction === 'increasing' ? 1 : 
                            insights.customers.trend.direction === 'stable' ? 0.5 : 0;
      healthFactors.push(customerHealth);
      summary.keyMetrics.customerTrend = insights.customers.trend.direction;
    }

    // Calculate overall health score
    if (healthFactors.length > 0) {
      const avgHealth = healthFactors.reduce((sum, val) => sum + val, 0) / healthFactors.length;
      summary.overallHealth = avgHealth > 0.7 ? 'excellent' : 
                             avgHealth > 0.5 ? 'good' : 
                             avgHealth > 0.3 ? 'fair' : 'poor';
    }

    // Identify opportunities and risks
    if (insights.business && insights.business.insights) {
      insights.business.insights.forEach(insight => {
        if (insight.type === 'positive') {
          summary.opportunities.push(insight.title);
        } else if (insight.type === 'negative' || insight.type === 'warning') {
          summary.risks.push(insight.title);
        }
      });
    }

    // Critical alerts
    summary.criticalAlerts = insights.alerts.filter(alert => alert.type === 'error');

    return summary;
  }

  /**
   * Apply learning loop improvements
   */
  async applyLearningLoopImprovements(insights, businessData) {
    // This would implement machine learning improvements based on feedback
    // For now, we'll simulate basic improvements
    
    if (this.learningLoop.feedbackHistory.length > 10) {
      // Adjust confidence scores based on historical accuracy
      const avgAccuracy = this.calculateHistoricalAccuracy();
      
      if (insights.revenue) {
        insights.revenue.performance.accuracy *= avgAccuracy;
      }
      
      if (insights.business) {
        insights.business.confidence *= avgAccuracy;
      }
    }

    return insights;
  }

  /**
   * Calculate historical accuracy for learning loop
   */
  calculateHistoricalAccuracy() {
    if (this.learningLoop.feedbackHistory.length === 0) return 1;
    
    const recentFeedback = this.learningLoop.feedbackHistory.slice(-10);
    const avgRating = recentFeedback.reduce((sum, fb) => sum + fb.rating, 0) / recentFeedback.length;
    
    return Math.max(0.5, Math.min(1.2, avgRating / 5)); // Normalize to 0.5-1.2 range
  }

  /**
   * Record feedback for learning loop
   */
  recordFeedback(insightId, rating, comments = '') {
    const feedback = createLearningLoopFeedback(insightId, rating, comments);
    this.learningLoop.feedbackHistory.push(feedback);
    
    // Keep only recent feedback (last 100 entries)
    if (this.learningLoop.feedbackHistory.length > 100) {
      this.learningLoop.feedbackHistory = this.learningLoop.feedbackHistory.slice(-100);
    }
    
    return feedback;
  }

  /**
   * Generate feedback action items
   */
  generateFeedbackActionItems(sentimentAnalysis, llamaAnalysis) {
    const actionItems = [];

    // High priority items from sentiment analysis
    if (sentimentAnalysis.overall.score < -0.3) {
      actionItems.push({
        priority: 'high',
        category: 'Customer Satisfaction',
        action: 'Address negative customer sentiment immediately',
        timeline: '1 week',
        owner: 'Customer Success Team'
      });
    }

    // Aspect-specific action items
    if (sentimentAnalysis.aspectAnalysis) {
      sentimentAnalysis.aspectAnalysis.forEach(aspect => {
        if (aspect.averageSentiment < -0.2 && aspect.count > 3) {
          actionItems.push({
            priority: 'medium',
            category: aspect.aspect,
            action: `Improve ${aspect.aspect} based on customer feedback`,
            timeline: '2-3 weeks',
            owner: 'Operations Team'
          });
        }
      });
    }

    return actionItems.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Identify priority areas from feedback
   */
  identifyPriorityAreas(sentimentAnalysis) {
    const priorityAreas = [];

    if (sentimentAnalysis.aspectAnalysis) {
      sentimentAnalysis.aspectAnalysis
        .filter(aspect => aspect.averageSentiment < -0.1 && aspect.count > 2)
        .sort((a, b) => a.averageSentiment - b.averageSentiment)
        .slice(0, 3)
        .forEach(aspect => {
          priorityAreas.push({
            area: aspect.aspect,
            severity: aspect.averageSentiment < -0.3 ? 'high' : 'medium',
            mentions: aspect.count,
            sentiment: aspect.averageSentiment
          });
        });
    }

    return priorityAreas;
  }

  /**
   * Analyze feedback trends over time
   */
  analyzeFeedbackTrends(reviews) {
    // Simple trend analysis - in production, this would be more sophisticated
    const sortedReviews = reviews.sort((a, b) => new Date(a.date) - new Date(b.date));
    const recentReviews = sortedReviews.slice(-Math.floor(reviews.length / 2));
    const olderReviews = sortedReviews.slice(0, Math.floor(reviews.length / 2));

    const recentAvgRating = recentReviews.reduce((sum, r) => sum + (r.rating || 3), 0) / recentReviews.length;
    const olderAvgRating = olderReviews.reduce((sum, r) => sum + (r.rating || 3), 0) / olderReviews.length;

    const trend = recentAvgRating > olderAvgRating ? 'improving' : 
                 recentAvgRating < olderAvgRating ? 'declining' : 'stable';

    return {
      trend,
      recentAvgRating: Math.round(recentAvgRating * 10) / 10,
      olderAvgRating: Math.round(olderAvgRating * 10) / 10,
      change: Math.round((recentAvgRating - olderAvgRating) * 10) / 10
    };
  }

  /**
   * Generate feedback recommendations
   */
  generateFeedbackRecommendations(sentimentAnalysis, llamaAnalysis) {
    const recommendations = [];

    // Combine recommendations from both analyses
    if (sentimentAnalysis.insights) {
      sentimentAnalysis.insights.forEach(insight => {
        if (insight.type === 'improvement_opportunity') {
          recommendations.push({
            category: 'Customer Experience',
            priority: insight.severity === 'high' ? 'high' : 'medium',
            title: `Improve ${insight.theme}`,
            description: insight.description,
            actions: [`Focus on ${insight.theme} improvements`],
            source: 'sentiment_analysis'
          });
        }
      });
    }

    if (llamaAnalysis.recommendations) {
      llamaAnalysis.recommendations.forEach(rec => {
        recommendations.push({
          ...rec,
          source: 'llama_analysis'
        });
      });
    }

    return recommendations;
  }

  /**
   * Prioritize recommendations based on goals and impact
   */
  prioritizeRecommendations(recommendations, goals) {
    return recommendations
      .map(rec => ({
        ...rec,
        priorityScore: this.calculatePriorityScore(rec, goals)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 10); // Top 10 recommendations
  }

  /**
   * Calculate priority score for recommendations
   */
  calculatePriorityScore(recommendation, goals) {
    let score = 0;

    // Base priority score
    const priorityScores = { high: 3, medium: 2, low: 1 };
    score += priorityScores[recommendation.priority] || 1;

    // Goal alignment bonus
    if (goals.increaseRevenue && recommendation.category === 'Revenue') score += 2;
    if (goals.acquireCustomers && recommendation.category === 'Customer Acquisition') score += 2;
    if (goals.improveEfficiency && recommendation.category === 'Operational Efficiency') score += 2;

    // Confidence bonus
    if (recommendation.confidence > 0.8) score += 1;

    // Source reliability bonus
    if (recommendation.source === 'llama') score += 0.5;
    if (recommendation.source === 'timesfm') score += 0.3;

    return score;
  }

  /**
   * Categorize recommendations
   */
  categorizeRecommendations(recommendations) {
    const categories = {};
    
    recommendations.forEach(rec => {
      const category = rec.category || 'General';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(rec);
    });

    return categories;
  }

  /**
   * Calculate revenue growth from forecast
   */
  calculateRevenueGrowth(revenueForecast) {
    if (!revenueForecast.predictions || revenueForecast.predictions.length < 2) return 0;
    
    const recent = revenueForecast.predictions.slice(-3);
    const earlier = revenueForecast.predictions.slice(0, 3);
    
    const recentAvg = recent.reduce((sum, p) => sum + p.value, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, p) => sum + p.value, 0) / earlier.length;
    
    return (recentAvg - earlierAvg) / earlierAvg;
  }

  /**
   * Calculate overall confidence across all insights
   */
  calculateOverallConfidence(insights) {
    const confidenceScores = [];
    
    if (insights.revenue && insights.revenue.performance) {
      confidenceScores.push(insights.revenue.performance.accuracy / 100);
    }
    
    if (insights.sentiment && insights.sentiment.overall) {
      confidenceScores.push(insights.sentiment.overall.confidence);
    }
    
    if (insights.business && insights.business.confidence) {
      confidenceScores.push(insights.business.confidence);
    }

    if (confidenceScores.length === 0) return 0.5;
    
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  /**
   * Hash business data for caching
   */
  hashBusinessData(data) {
    const keys = ['revenue', 'customers', 'products', 'reviews'];
    const hash = keys.map(key => {
      if (data[key] && Array.isArray(data[key])) {
        return `${key}:${data[key].length}`;
      }
      return `${key}:0`;
    }).join('|');
    
    return hash;
  }

  /**
   * Hash reviews for caching
   */
  hashReviews(reviews) {
    return `reviews:${reviews.length}:${reviews.slice(0, 3).map(r => (r.text || '').substring(0, 10)).join('|')}`;
  }

  /**
   * Get orchestrator status
   */
  getStatus() {
    const serviceStatuses = {};
    Object.keys(this.services).forEach(serviceName => {
      serviceStatuses[serviceName] = this.services[serviceName].getStatus();
    });

    return {
      isInitialized: this.isInitialized,
      services: serviceStatuses,
      learningLoop: {
        enabled: this.learningLoop.enabled,
        feedbackCount: this.learningLoop.feedbackHistory.length,
        avgAccuracy: this.calculateHistoricalAccuracy()
      },
      performance: aiPerformanceMonitor.getPerformanceStats(),
      lastError: this.lastError,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get system health across all services
   */
  async getSystemHealth() {
    return await aiPerformanceMonitor.getSystemHealth();
  }

  /**
   * Enable/disable learning loop
   */
  setLearningLoopEnabled(enabled) {
    this.learningLoop.enabled = enabled;
    return this.learningLoop.enabled;
  }

  /**
   * Clear all caches
   */
  clearCaches() {
    aiCache.clear();
    return { success: true, timestamp: new Date().toISOString() };
  }

  /**
   * Cleanup all resources
   */
  cleanup() {
    // Stop monitoring
    aiPerformanceMonitor.stopMonitoring();
    
    // Cleanup all services
    Object.values(this.services).forEach(service => {
      if (service.cleanup) service.cleanup();
    });
    
    // Clear caches
    aiCache.clear();
    
    // Reset state
    this.isInitialized = false;
    this.lastError = null;
    this.learningLoop.feedbackHistory = [];
  }
}

// Create singleton instance
export const aiOrchestrator = new AIOrchestrator();