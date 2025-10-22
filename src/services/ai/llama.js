// Meta Llama 3.3 70B Service
// Advanced business insights and natural language analysis

import { createLlamaConfig, createBusinessInsight, createAIServiceError, AI_CONSTANTS } from './types.js';
import { aiCache } from './cache.js';
import { aiPerformanceMonitor } from './performanceMonitor.js';

/**
 * Llama Service for business insights and natural language analysis
 * Implements Meta Llama 3.3 70B for intelligent business recommendations
 */
export class LlamaService {
  constructor() {
    this.isInitialized = false;
    this.model = null;
    this.config = createLlamaConfig();
    this.lastError = null;
    this.conversationHistory = [];
  }

  /**
   * Initialize the Llama model
   */
  async initialize(config = {}) {
    try {
      this.config = { ...this.config, ...config };
      
      // In a real implementation, this would load the actual Llama model
      // For now, we'll simulate the initialization
      await this.simulateModelLoading();
      
      this.isInitialized = true;
      console.log('Llama service initialized successfully');
      
      return { success: true, modelId: this.config.modelId };
    } catch (error) {
      this.lastError = createAIServiceError('INITIALIZATION_ERROR', error.message);
      throw this.lastError;
    }
  }

  /**
   * Simulate model loading (replace with actual model loading in production)
   */
  async simulateModelLoading() {
    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
    
    // Simulate occasional loading failures
    if (Math.random() < 0.03) {
      throw new Error('Failed to load Llama model');
    }
    
    this.model = {
      name: 'llama-3.3-70b',
      version: '3.3',
      loaded: true,
      maxTokens: this.config.maxTokens,
      temperature: this.config.temperature
    };
  }

  /**
   * Generate business insights from data
   */
  async generateBusinessInsights(data, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Llama service not initialized');
    }

    const cacheKey = `llama_insights_${JSON.stringify({ data: this.hashData(data), context })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'llama',
      async () => {
        try {
          const insights = await this.analyzeBusinessData(data, context);
          aiCache.set(cacheKey, insights, AI_CONSTANTS.CACHE_TTL.INSIGHTS);
          return insights;
        } catch (error) {
          throw createAIServiceError('INSIGHT_GENERATION_ERROR', error.message);
        }
      },
      'business_insights'
    );
  }

  /**
   * Analyze customer feedback and reviews
   */
  async analyzeCustomerFeedback(reviews, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Llama service not initialized');
    }

    const cacheKey = `llama_feedback_${JSON.stringify({ reviews: this.hashData(reviews), context })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'llama',
      async () => {
        try {
          const analysis = await this.processCustomerFeedback(reviews, context);
          aiCache.set(cacheKey, analysis, AI_CONSTANTS.CACHE_TTL.INSIGHTS);
          return analysis;
        } catch (error) {
          throw createAIServiceError('FEEDBACK_ANALYSIS_ERROR', error.message);
        }
      },
      'feedback_analysis'
    );
  }

  /**
   * Generate actionable recommendations
   */
  async generateRecommendations(businessData, goals = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Llama service not initialized');
    }

    const cacheKey = `llama_recommendations_${JSON.stringify({ data: this.hashData(businessData), goals })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'llama',
      async () => {
        try {
          const recommendations = await this.createActionableRecommendations(businessData, goals);
          aiCache.set(cacheKey, recommendations, AI_CONSTANTS.CACHE_TTL.RECOMMENDATIONS);
          return recommendations;
        } catch (error) {
          throw createAIServiceError('RECOMMENDATION_ERROR', error.message);
        }
      },
      'recommendations'
    );
  }

  /**
   * Core business data analysis
   */
  async analyzeBusinessData(data, context) {
    // Simulate Llama processing time
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const insights = [];

    // Revenue Analysis
    if (data.revenue) {
      insights.push(...this.analyzeRevenueData(data.revenue, context));
    }

    // Customer Analysis
    if (data.customers) {
      insights.push(...this.analyzeCustomerData(data.customers, context));
    }

    // Product Analysis
    if (data.products) {
      insights.push(...this.analyzeProductData(data.products, context));
    }

    // Market Analysis
    if (data.market) {
      insights.push(...this.analyzeMarketData(data.market, context));
    }

    // Operational Analysis
    if (data.operations) {
      insights.push(...this.analyzeOperationalData(data.operations, context));
    }

    return {
      insights,
      summary: this.generateInsightsSummary(insights),
      confidence: this.calculateInsightsConfidence(insights),
      timestamp: new Date().toISOString(),
      model: 'llama-3.3-70b'
    };
  }

  /**
   * Analyze revenue data patterns
   */
  analyzeRevenueData(revenueData, context) {
    const insights = [];
    
    // Calculate revenue trends
    const recentRevenue = revenueData.slice(-6); // Last 6 months
    const previousRevenue = revenueData.slice(-12, -6); // Previous 6 months
    
    const recentAvg = recentRevenue.reduce((sum, r) => sum + r.value, 0) / recentRevenue.length;
    const previousAvg = previousRevenue.reduce((sum, r) => sum + r.value, 0) / previousRevenue.length;
    const growthRate = ((recentAvg - previousAvg) / previousAvg) * 100;

    if (growthRate > 15) {
      insights.push(createBusinessInsight(
        'revenue_growth_strong',
        'Strong Revenue Growth Detected',
        `Your revenue has grown by ${growthRate.toFixed(1)}% in the last 6 months compared to the previous period. This indicates strong market traction and effective business strategies.`,
        'positive',
        'high',
        ['Continue current marketing strategies', 'Consider scaling operations', 'Invest in customer retention'],
        { growthRate, period: '6 months' }
      ));
    } else if (growthRate < -10) {
      insights.push(createBusinessInsight(
        'revenue_decline_concern',
        'Revenue Decline Requires Attention',
        `Revenue has declined by ${Math.abs(growthRate).toFixed(1)}% in recent months. This trend needs immediate attention to identify and address underlying causes.`,
        'negative',
        'high',
        ['Analyze customer churn reasons', 'Review pricing strategy', 'Enhance product offerings', 'Increase marketing efforts'],
        { growthRate, period: '6 months' }
      ));
    }

    // Seasonality analysis
    const seasonalPattern = this.detectSeasonalPatterns(revenueData);
    if (seasonalPattern.strength > 0.3) {
      insights.push(createBusinessInsight(
        'revenue_seasonality',
        'Seasonal Revenue Patterns Identified',
        `Your business shows ${seasonalPattern.strength > 0.6 ? 'strong' : 'moderate'} seasonal patterns with peak performance in ${seasonalPattern.peakMonth}. Plan inventory and marketing accordingly.`,
        'neutral',
        'medium',
        ['Prepare for seasonal fluctuations', 'Adjust inventory planning', 'Plan seasonal marketing campaigns'],
        seasonalPattern
      ));
    }

    return insights;
  }

  /**
   * Analyze customer data patterns
   */
  analyzeCustomerData(customerData, context) {
    const insights = [];
    
    // Customer acquisition trends
    const recentCustomers = customerData.slice(-3); // Last 3 months
    const avgNewCustomers = recentCustomers.reduce((sum, c) => sum + (c.newCustomers || 0), 0) / recentCustomers.length;
    
    if (avgNewCustomers > 100) {
      insights.push(createBusinessInsight(
        'customer_acquisition_strong',
        'Strong Customer Acquisition',
        `You're acquiring an average of ${Math.round(avgNewCustomers)} new customers per month. This indicates effective marketing and strong product-market fit.`,
        'positive',
        'high',
        ['Scale successful acquisition channels', 'Implement referral programs', 'Focus on customer onboarding'],
        { avgNewCustomers, period: '3 months' }
      ));
    }

    // Customer lifetime value analysis
    if (customerData.some(c => c.ltv)) {
      const avgLTV = customerData.reduce((sum, c) => sum + (c.ltv || 0), 0) / customerData.length;
      const avgCAC = customerData.reduce((sum, c) => sum + (c.cac || 0), 0) / customerData.length;
      const ltvCacRatio = avgLTV / avgCAC;

      if (ltvCacRatio > 3) {
        insights.push(createBusinessInsight(
          'ltv_cac_healthy',
          'Healthy LTV:CAC Ratio',
          `Your LTV:CAC ratio of ${ltvCacRatio.toFixed(1)}:1 indicates a healthy and sustainable business model. You're generating strong returns on customer acquisition investments.`,
          'positive',
          'high',
          ['Increase marketing spend', 'Expand to new channels', 'Optimize conversion funnels'],
          { ltvCacRatio, avgLTV, avgCAC }
        ));
      } else if (ltvCacRatio < 2) {
        insights.push(createBusinessInsight(
          'ltv_cac_concern',
          'LTV:CAC Ratio Needs Improvement',
          `Your LTV:CAC ratio of ${ltvCacRatio.toFixed(1)}:1 is below the healthy threshold of 3:1. Focus on increasing customer lifetime value or reducing acquisition costs.`,
          'negative',
          'high',
          ['Improve customer retention', 'Increase average order value', 'Optimize marketing efficiency', 'Enhance product value'],
          { ltvCacRatio, avgLTV, avgCAC }
        ));
      }
    }

    return insights;
  }

  /**
   * Analyze product performance data
   */
  analyzeProductData(productData, context) {
    const insights = [];
    
    // Top performing products
    const sortedProducts = productData.sort((a, b) => (b.revenue || 0) - (a.revenue || 0));
    const topProducts = sortedProducts.slice(0, 3);
    const topRevenue = topProducts.reduce((sum, p) => sum + (p.revenue || 0), 0);
    const totalRevenue = productData.reduce((sum, p) => sum + (p.revenue || 0), 0);
    const topProductsShare = (topRevenue / totalRevenue) * 100;

    if (topProductsShare > 70) {
      insights.push(createBusinessInsight(
        'product_concentration_risk',
        'High Product Concentration Risk',
        `Your top 3 products generate ${topProductsShare.toFixed(1)}% of total revenue. This concentration creates risk if these products face challenges.`,
        'warning',
        'medium',
        ['Diversify product portfolio', 'Develop new product lines', 'Reduce dependency on top products'],
        { topProductsShare, topProducts: topProducts.map(p => p.name) }
      ));
    }

    // Product performance trends
    productData.forEach(product => {
      if (product.trend && product.trend.growth > 50) {
        insights.push(createBusinessInsight(
          'product_high_growth',
          `High Growth Product: ${product.name}`,
          `${product.name} is experiencing exceptional growth of ${product.trend.growth.toFixed(1)}%. Consider increasing investment and marketing focus on this product.`,
          'positive',
          'medium',
          ['Increase inventory for this product', 'Expand marketing for this product', 'Analyze success factors'],
          { productName: product.name, growth: product.trend.growth }
        ));
      }
    });

    return insights;
  }

  /**
   * Analyze market data and trends
   */
  analyzeMarketData(marketData, context) {
    const insights = [];
    
    // Market share analysis
    if (marketData.marketShare) {
      const share = marketData.marketShare;
      if (share > 20) {
        insights.push(createBusinessInsight(
          'market_leader',
          'Strong Market Position',
          `With ${share.toFixed(1)}% market share, you're in a strong competitive position. Focus on defending and expanding this leadership.`,
          'positive',
          'high',
          ['Defend market position', 'Expand into adjacent markets', 'Increase barriers to entry'],
          { marketShare: share }
        ));
      } else if (share < 5) {
        insights.push(createBusinessInsight(
          'market_opportunity',
          'Market Share Growth Opportunity',
          `Your current market share of ${share.toFixed(1)}% indicates significant room for growth. Focus on differentiation and customer acquisition.`,
          'neutral',
          'medium',
          ['Improve product differentiation', 'Increase marketing efforts', 'Analyze competitor strategies'],
          { marketShare: share }
        ));
      }
    }

    return insights;
  }

  /**
   * Analyze operational data
   */
  analyzeOperationalData(operationsData, context) {
    const insights = [];
    
    // Efficiency metrics
    if (operationsData.efficiency) {
      const efficiency = operationsData.efficiency;
      if (efficiency > 85) {
        insights.push(createBusinessInsight(
          'operational_excellence',
          'High Operational Efficiency',
          `Your operational efficiency of ${efficiency.toFixed(1)}% is excellent. This gives you a competitive advantage and higher profit margins.`,
          'positive',
          'medium',
          ['Maintain current processes', 'Share best practices', 'Consider automation opportunities'],
          { efficiency }
        ));
      } else if (efficiency < 60) {
        insights.push(createBusinessInsight(
          'operational_improvement',
          'Operational Efficiency Opportunity',
          `Operational efficiency of ${efficiency.toFixed(1)}% has room for improvement. Focus on process optimization and waste reduction.`,
          'warning',
          'medium',
          ['Analyze process bottlenecks', 'Implement lean practices', 'Consider automation', 'Train staff on efficiency'],
          { efficiency }
        ));
      }
    }

    return insights;
  }

  /**
   * Process customer feedback and reviews
   */
  async processCustomerFeedback(reviews, context) {
    // Simulate Llama processing time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    const analysis = {
      overallSentiment: this.calculateOverallSentiment(reviews),
      themes: this.extractFeedbackThemes(reviews),
      actionableInsights: this.generateFeedbackInsights(reviews),
      recommendations: this.generateFeedbackRecommendations(reviews),
      timestamp: new Date().toISOString(),
      model: 'llama-3.3-70b'
    };

    return analysis;
  }

  /**
   * Calculate overall sentiment from reviews
   */
  calculateOverallSentiment(reviews) {
    const sentiments = reviews.map(review => {
      // Simple sentiment analysis based on keywords
      const text = review.text.toLowerCase();
      let score = 0;
      
      // Positive keywords
      const positiveWords = ['great', 'excellent', 'amazing', 'love', 'perfect', 'fantastic', 'wonderful', 'outstanding'];
      const negativeWords = ['terrible', 'awful', 'hate', 'horrible', 'worst', 'disappointing', 'useless', 'broken'];
      
      positiveWords.forEach(word => {
        if (text.includes(word)) score += 1;
      });
      
      negativeWords.forEach(word => {
        if (text.includes(word)) score -= 1;
      });
      
      return Math.max(-1, Math.min(1, score));
    });

    const avgSentiment = sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length;
    
    return {
      score: avgSentiment,
      label: avgSentiment > 0.2 ? 'positive' : avgSentiment < -0.2 ? 'negative' : 'neutral',
      confidence: Math.abs(avgSentiment),
      totalReviews: reviews.length
    };
  }

  /**
   * Extract common themes from feedback
   */
  extractFeedbackThemes(reviews) {
    const themes = [
      { name: 'Product Quality', mentions: 0, sentiment: 0 },
      { name: 'Customer Service', mentions: 0, sentiment: 0 },
      { name: 'Shipping & Delivery', mentions: 0, sentiment: 0 },
      { name: 'Pricing', mentions: 0, sentiment: 0 },
      { name: 'User Experience', mentions: 0, sentiment: 0 }
    ];

    reviews.forEach(review => {
      const text = review.text.toLowerCase();
      
      // Product Quality
      if (text.includes('quality') || text.includes('product') || text.includes('item')) {
        themes[0].mentions++;
        themes[0].sentiment += review.rating > 3 ? 1 : -1;
      }
      
      // Customer Service
      if (text.includes('service') || text.includes('support') || text.includes('help')) {
        themes[1].mentions++;
        themes[1].sentiment += review.rating > 3 ? 1 : -1;
      }
      
      // Shipping & Delivery
      if (text.includes('shipping') || text.includes('delivery') || text.includes('fast') || text.includes('slow')) {
        themes[2].mentions++;
        themes[2].sentiment += review.rating > 3 ? 1 : -1;
      }
      
      // Pricing
      if (text.includes('price') || text.includes('cost') || text.includes('expensive') || text.includes('cheap')) {
        themes[3].mentions++;
        themes[3].sentiment += review.rating > 3 ? 1 : -1;
      }
      
      // User Experience
      if (text.includes('easy') || text.includes('difficult') || text.includes('website') || text.includes('app')) {
        themes[4].mentions++;
        themes[4].sentiment += review.rating > 3 ? 1 : -1;
      }
    });

    return themes.map(theme => ({
      ...theme,
      avgSentiment: theme.mentions > 0 ? theme.sentiment / theme.mentions : 0,
      relevance: theme.mentions / reviews.length
    })).filter(theme => theme.mentions > 0);
  }

  /**
   * Generate actionable insights from feedback
   */
  generateFeedbackInsights(reviews) {
    const insights = [];
    const themes = this.extractFeedbackThemes(reviews);
    
    themes.forEach(theme => {
      if (theme.avgSentiment < -0.5 && theme.relevance > 0.2) {
        insights.push({
          type: 'improvement_opportunity',
          theme: theme.name,
          severity: 'high',
          description: `${theme.name} is frequently mentioned negatively in customer feedback`,
          impact: 'Customer satisfaction and retention may be affected',
          urgency: 'high'
        });
      } else if (theme.avgSentiment > 0.5 && theme.relevance > 0.3) {
        insights.push({
          type: 'strength',
          theme: theme.name,
          severity: 'positive',
          description: `${theme.name} is a strong point frequently praised by customers`,
          impact: 'Leverage this strength for competitive advantage',
          urgency: 'medium'
        });
      }
    });

    return insights;
  }

  /**
   * Generate recommendations from feedback
   */
  generateFeedbackRecommendations(reviews) {
    const recommendations = [];
    const themes = this.extractFeedbackThemes(reviews);
    
    themes.forEach(theme => {
      if (theme.avgSentiment < -0.3) {
        switch (theme.name) {
          case 'Product Quality':
            recommendations.push({
              category: 'Product',
              priority: 'high',
              action: 'Improve quality control processes',
              description: 'Implement stricter quality assurance measures',
              expectedImpact: 'Reduced negative reviews and returns'
            });
            break;
          case 'Customer Service':
            recommendations.push({
              category: 'Service',
              priority: 'high',
              action: 'Enhance customer service training',
              description: 'Provide additional training for support staff',
              expectedImpact: 'Improved customer satisfaction scores'
            });
            break;
          case 'Shipping & Delivery':
            recommendations.push({
              category: 'Operations',
              priority: 'medium',
              action: 'Optimize shipping processes',
              description: 'Review and improve delivery times and communication',
              expectedImpact: 'Faster delivery and better customer experience'
            });
            break;
        }
      }
    });

    return recommendations;
  }

  /**
   * Create actionable business recommendations
   */
  async createActionableRecommendations(businessData, goals) {
    // Simulate Llama processing time
    await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 1800));

    const recommendations = [];

    // Revenue optimization recommendations
    if (goals.increaseRevenue) {
      recommendations.push(...this.generateRevenueRecommendations(businessData));
    }

    // Customer acquisition recommendations
    if (goals.acquireCustomers) {
      recommendations.push(...this.generateCustomerAcquisitionRecommendations(businessData));
    }

    // Operational efficiency recommendations
    if (goals.improveEfficiency) {
      recommendations.push(...this.generateEfficiencyRecommendations(businessData));
    }

    return {
      recommendations,
      priorityActions: recommendations.filter(r => r.priority === 'high').slice(0, 3),
      estimatedImpact: this.calculateRecommendationImpact(recommendations),
      timeline: this.generateImplementationTimeline(recommendations),
      timestamp: new Date().toISOString(),
      model: 'llama-3.3-70b'
    };
  }

  /**
   * Generate revenue optimization recommendations
   */
  generateRevenueRecommendations(businessData) {
    const recommendations = [];
    
    recommendations.push({
      id: 'revenue_pricing_optimization',
      category: 'Revenue',
      title: 'Optimize Pricing Strategy',
      description: 'Analyze competitor pricing and customer willingness to pay to optimize your pricing strategy',
      priority: 'high',
      effort: 'medium',
      timeline: '2-4 weeks',
      expectedImpact: '10-15% revenue increase',
      actions: [
        'Conduct competitor pricing analysis',
        'Survey customers on price sensitivity',
        'Test different pricing tiers',
        'Implement dynamic pricing where appropriate'
      ]
    });

    recommendations.push({
      id: 'revenue_upsell_crosssell',
      category: 'Revenue',
      title: 'Implement Upselling and Cross-selling',
      description: 'Increase average order value through strategic product recommendations',
      priority: 'high',
      effort: 'medium',
      timeline: '3-6 weeks',
      expectedImpact: '8-12% AOV increase',
      actions: [
        'Analyze purchase patterns',
        'Create product bundles',
        'Implement recommendation engine',
        'Train sales team on upselling techniques'
      ]
    });

    return recommendations;
  }

  /**
   * Generate customer acquisition recommendations
   */
  generateCustomerAcquisitionRecommendations(businessData) {
    const recommendations = [];
    
    recommendations.push({
      id: 'customer_referral_program',
      category: 'Customer Acquisition',
      title: 'Launch Referral Program',
      description: 'Leverage satisfied customers to acquire new customers through referrals',
      priority: 'high',
      effort: 'medium',
      timeline: '4-6 weeks',
      expectedImpact: '20-30% increase in new customers',
      actions: [
        'Design referral incentive structure',
        'Build referral tracking system',
        'Create marketing materials',
        'Launch and promote program'
      ]
    });

    return recommendations;
  }

  /**
   * Generate efficiency recommendations
   */
  generateEfficiencyRecommendations(businessData) {
    const recommendations = [];
    
    recommendations.push({
      id: 'efficiency_automation',
      category: 'Operational Efficiency',
      title: 'Automate Repetitive Tasks',
      description: 'Identify and automate manual processes to improve efficiency',
      priority: 'medium',
      effort: 'high',
      timeline: '6-12 weeks',
      expectedImpact: '15-25% efficiency improvement',
      actions: [
        'Audit current processes',
        'Identify automation opportunities',
        'Select automation tools',
        'Implement and train staff'
      ]
    });

    return recommendations;
  }

  /**
   * Detect seasonal patterns in data
   */
  detectSeasonalPatterns(data) {
    // Simple seasonal pattern detection
    const monthlyData = {};
    data.forEach(item => {
      const month = new Date(item.date).getMonth();
      if (!monthlyData[month]) monthlyData[month] = [];
      monthlyData[month].push(item.value);
    });

    const monthlyAverages = {};
    Object.keys(monthlyData).forEach(month => {
      monthlyAverages[month] = monthlyData[month].reduce((sum, val) => sum + val, 0) / monthlyData[month].length;
    });

    const values = Object.values(monthlyAverages);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const strength = Math.sqrt(variance) / mean;

    const peakMonth = Object.keys(monthlyAverages).reduce((a, b) => 
      monthlyAverages[a] > monthlyAverages[b] ? a : b
    );

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return {
      strength,
      peakMonth: monthNames[parseInt(peakMonth)],
      pattern: monthlyAverages
    };
  }

  /**
   * Generate insights summary
   */
  generateInsightsSummary(insights) {
    const positive = insights.filter(i => i.type === 'positive').length;
    const negative = insights.filter(i => i.type === 'negative').length;
    const neutral = insights.filter(i => i.type === 'neutral').length;
    const warnings = insights.filter(i => i.type === 'warning').length;

    return {
      total: insights.length,
      positive,
      negative,
      neutral,
      warnings,
      highPriority: insights.filter(i => i.priority === 'high').length,
      overallTone: positive > negative ? 'optimistic' : negative > positive ? 'concerning' : 'balanced'
    };
  }

  /**
   * Calculate insights confidence
   */
  calculateInsightsConfidence(insights) {
    if (insights.length === 0) return 0;
    
    const avgConfidence = insights.reduce((sum, insight) => {
      const priorityWeight = insight.priority === 'high' ? 1 : insight.priority === 'medium' ? 0.8 : 0.6;
      return sum + priorityWeight;
    }, 0) / insights.length;

    return Math.min(1, avgConfidence);
  }

  /**
   * Calculate recommendation impact
   */
  calculateRecommendationImpact(recommendations) {
    const highImpact = recommendations.filter(r => r.priority === 'high').length;
    const mediumImpact = recommendations.filter(r => r.priority === 'medium').length;
    const lowImpact = recommendations.filter(r => r.priority === 'low').length;

    return {
      high: highImpact,
      medium: mediumImpact,
      low: lowImpact,
      total: recommendations.length,
      score: (highImpact * 3 + mediumImpact * 2 + lowImpact * 1) / recommendations.length
    };
  }

  /**
   * Generate implementation timeline
   */
  generateImplementationTimeline(recommendations) {
    const timeline = {
      immediate: recommendations.filter(r => r.timeline.includes('1-2')).length,
      shortTerm: recommendations.filter(r => r.timeline.includes('2-4') || r.timeline.includes('3-6')).length,
      mediumTerm: recommendations.filter(r => r.timeline.includes('6-12')).length,
      longTerm: recommendations.filter(r => r.timeline.includes('12+')).length
    };

    return timeline;
  }

  /**
   * Hash data for caching
   */
  hashData(data) {
    return JSON.stringify(data).substring(0, 100);
  }

  /**
   * Get model status and health
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      modelLoaded: this.model !== null,
      lastError: this.lastError,
      config: this.config,
      model: this.model,
      conversationHistory: this.conversationHistory.length
    };
  }

  /**
   * Update model configuration
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    return this.config;
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    this.model = null;
    this.isInitialized = false;
    this.lastError = null;
    this.conversationHistory = [];
  }
}

// Create singleton instance
export const llamaService = new LlamaService();