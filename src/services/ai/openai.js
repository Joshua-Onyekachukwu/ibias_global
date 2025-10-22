// OpenAI Service Integration
// Provides OpenAI API integration with error handling, monitoring, and fallback mechanisms

import { createAIServiceError, AI_CONSTANTS, ERROR_CODES } from './types.js';
import { aiCache } from './cache.js';
import { aiPerformanceMonitor } from './performanceMonitor.js';

/**
 * OpenAI Service Class
 * Handles all OpenAI API interactions with proper error handling and monitoring
 */
export class OpenAIService {
  constructor() {
    this.isInitialized = false;
    this.apiKey = null;
    this.baseURL = 'https://api.openai.com/v1';
    this.config = null;
    this.requestCount = 0;
    this.errorCount = 0;
    this.lastError = null;
    this.rateLimitInfo = {
      remaining: null,
      resetTime: null,
      limit: null
    };
  }

  /**
   * Initialize OpenAI service
   */
  async initialize(config = {}) {
    try {
      console.log('Initializing OpenAI Service...');
      
      // Get API key from environment (support both browser and Node.js)
      this.apiKey = config.apiKey;
      
      if (!this.apiKey) {
        // Try different environment variable sources
        try {
          // Try import.meta.env first (Vite/browser environment)
          if (typeof window !== 'undefined' && import.meta && import.meta.env) {
            this.apiKey = import.meta.env.VITE_OPENAI_API_KEY;
          }
        } catch (e) {
          // import.meta not available
        }
        
        if (!this.apiKey && typeof process !== 'undefined' && process.env) {
          this.apiKey = process.env.VITE_OPENAI_API_KEY;
        }
        
        // No fallback API key - must be provided via environment variables
      }
      }
      
      if (!this.apiKey) {
        throw createAIServiceError('OpenAI API key not found', null, ERROR_CODES.MODEL_LOAD_ERROR);
      }

      this.config = {
        model: 'gpt-4o-mini',
        maxTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        frequencyPenalty: 0,
        presencePenalty: 0,
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 1000,
        ...config
      };

      // Test the API connection
      await this.testConnection();
      
      this.isInitialized = true;
      console.log('OpenAI Service initialized successfully');
      
      return {
        success: true,
        model: this.config.model,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.lastError = error;
      throw error;
    }
  }

  /**
   * Test OpenAI API connection
   */
  async testConnection() {
    try {
      const response = await this.makeRequest('/models', {
        method: 'GET'
      });
      
      if (!response.data || !Array.isArray(response.data)) {
        throw createAIServiceError('Invalid response from OpenAI API', null, ERROR_CODES.MODEL_LOAD_ERROR);
      }
      
      return true;
    } catch (error) {
      throw createAIServiceError('Failed to connect to OpenAI API', error, ERROR_CODES.MODEL_LOAD_ERROR);
    }
  }

  /**
   * Generate business insights using OpenAI
   */
  async generateBusinessInsights(businessData, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('OpenAI service not initialized', null, ERROR_CODES.INFERENCE_ERROR);
    }

    const cacheKey = `openai_insights_${JSON.stringify({ businessData, context })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'openai',
      async () => {
        try {
          const prompt = this.buildBusinessInsightsPrompt(businessData, context);
          const response = await this.generateCompletion(prompt, {
            maxTokens: 2048,
            temperature: 0.7
          });

          const insights = this.parseBusinessInsights(response.content);
          aiCache.set(cacheKey, insights, AI_CONSTANTS.CACHE_TTL.DASHBOARD);
          
          return insights;
        } catch (error) {
          throw createAIServiceError('Failed to generate business insights', error, ERROR_CODES.INFERENCE_ERROR);
        }
      },
      'business_insights'
    );
  }

  /**
   * Generate revenue forecasting insights
   */
  async generateRevenueForecastInsights(revenueData, forecastResults, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('OpenAI service not initialized', null, ERROR_CODES.INFERENCE_ERROR);
    }

    const cacheKey = `openai_forecast_insights_${JSON.stringify({ revenueData, forecastResults })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'openai',
      async () => {
        try {
          const prompt = this.buildForecastInsightsPrompt(revenueData, forecastResults, context);
          const response = await this.generateCompletion(prompt, {
            maxTokens: 1024,
            temperature: 0.5
          });

          const insights = this.parseForecastInsights(response.content);
          aiCache.set(cacheKey, insights, AI_CONSTANTS.CACHE_TTL.FORECASTS);
          
          return insights;
        } catch (error) {
          throw createAIServiceError('Failed to generate forecast insights', error, ERROR_CODES.FORECAST_ERROR);
        }
      },
      'forecast_insights'
    );
  }

  /**
   * Generate customer segmentation insights
   */
  async generateSegmentationInsights(customerData, segments, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('OpenAI service not initialized', null, ERROR_CODES.INFERENCE_ERROR);
    }

    const cacheKey = `openai_segmentation_insights_${JSON.stringify({ customerData, segments })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'openai',
      async () => {
        try {
          const prompt = this.buildSegmentationInsightsPrompt(customerData, segments, context);
          const response = await this.generateCompletion(prompt, {
            maxTokens: 1536,
            temperature: 0.6
          });

          const insights = this.parseSegmentationInsights(response.content);
          aiCache.set(cacheKey, insights, AI_CONSTANTS.CACHE_TTL.CUSTOMER_SEGMENTS);
          
          return insights;
        } catch (error) {
          throw createAIServiceError('Failed to generate segmentation insights', error, ERROR_CODES.SEGMENTATION_ERROR);
        }
      },
      'segmentation_insights'
    );
  }

  /**
   * Generate actionable recommendations
   */
  async generateRecommendations(businessData, goals = {}, context = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('OpenAI service not initialized', null, ERROR_CODES.INFERENCE_ERROR);
    }

    const cacheKey = `openai_recommendations_${JSON.stringify({ businessData, goals, context })}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'openai',
      async () => {
        try {
          const prompt = this.buildRecommendationsPrompt(businessData, goals, context);
          const response = await this.generateCompletion(prompt, {
            maxTokens: 2048,
            temperature: 0.8
          });

          const recommendations = this.parseRecommendations(response.content);
          aiCache.set(cacheKey, recommendations, AI_CONSTANTS.CACHE_TTL.RECOMMENDATIONS);
          
          return recommendations;
        } catch (error) {
          throw createAIServiceError('Failed to generate recommendations', error, ERROR_CODES.RECOMMENDATIONS_ERROR);
        }
      },
      'recommendations'
    );
  }

  /**
   * Generate completion using OpenAI API
   */
  async generateCompletion(prompt, options = {}) {
    const requestOptions = {
      model: options.model || this.config.model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert business intelligence analyst specializing in e-commerce analytics. Provide actionable insights based on data analysis.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: options.maxTokens || this.config.maxTokens,
      temperature: options.temperature || this.config.temperature,
      top_p: options.topP || this.config.topP,
      frequency_penalty: options.frequencyPenalty || this.config.frequencyPenalty,
      presence_penalty: options.presencePenalty || this.config.presencePenalty
    };

    const response = await this.makeRequest('/chat/completions', {
      method: 'POST',
      body: JSON.stringify(requestOptions)
    });

    if (!response.choices || response.choices.length === 0) {
      throw createAIServiceError('No completion generated', null, ERROR_CODES.INFERENCE_ERROR);
    }

    return {
      content: response.choices[0].message.content,
      usage: response.usage,
      model: response.model
    };
  }

  /**
   * Make HTTP request to OpenAI API with retry logic
   */
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    let lastError = null;
    
    for (let attempt = 0; attempt < this.config.retryAttempts; attempt++) {
      try {
        this.requestCount++;
        
        const response = await fetch(url, {
          ...options,
          headers,
          signal: AbortSignal.timeout(this.config.timeout)
        });

        // Update rate limit info from headers
        this.updateRateLimitInfo(response.headers);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw createAIServiceError(
            errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`,
            null,
            this.mapHttpStatusToErrorCode(response.status)
          );
        }

        const data = await response.json();
        return data;

      } catch (error) {
        lastError = error;
        this.errorCount++;
        
        // Don't retry on certain errors
        if (error.code === ERROR_CODES.AUTH_FAILED || 
            error.code === ERROR_CODES.RATE_LIMIT_EXCEEDED ||
            attempt === this.config.retryAttempts - 1) {
          break;
        }

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, this.config.retryDelay * (attempt + 1)));
      }
    }

    this.lastError = lastError;
    throw lastError;
  }

  /**
   * Build business insights prompt
   */
  buildBusinessInsightsPrompt(businessData, context) {
    const { industry = 'e-commerce', businessType = 'online retail', goals = [] } = context;
    
    return `
Analyze the following business data and provide comprehensive insights:

Business Context:
- Industry: ${industry}
- Business Type: ${businessType}
- Goals: ${goals.join(', ') || 'General growth and optimization'}

Business Data:
${JSON.stringify(businessData, null, 2)}

Please provide:
1. Key performance insights (3-5 main points)
2. Growth opportunities identified
3. Risk factors to monitor
4. Specific actionable recommendations
5. Predicted trends based on the data

Format your response as a structured JSON object with the following structure:
{
  "insights": [
    {
      "title": "Insight Title",
      "description": "Detailed description",
      "impact": "high|medium|low",
      "confidence": 0.85,
      "category": "revenue|customer|product|marketing"
    }
  ],
  "opportunities": ["opportunity 1", "opportunity 2"],
  "risks": ["risk 1", "risk 2"],
  "recommendations": [
    {
      "title": "Recommendation Title",
      "description": "Detailed description",
      "priority": "high|medium|low",
      "estimatedImpact": "Description of expected impact",
      "timeframe": "Implementation timeframe"
    }
  ],
  "trends": ["trend 1", "trend 2"]
}
`;
  }

  /**
   * Build forecast insights prompt
   */
  buildForecastInsightsPrompt(revenueData, forecastResults, context) {
    return `
Analyze the revenue forecast results and provide insights:

Historical Revenue Data:
${JSON.stringify(revenueData.slice(-12), null, 2)}

Forecast Results:
${JSON.stringify(forecastResults, null, 2)}

Provide insights about:
1. Forecast accuracy and reliability
2. Seasonal patterns identified
3. Growth trajectory analysis
4. Risk factors in the forecast
5. Recommendations for revenue optimization

Format as JSON with insights, patterns, risks, and recommendations.
`;
  }

  /**
   * Build segmentation insights prompt
   */
  buildSegmentationInsightsPrompt(customerData, segments, context) {
    return `
Analyze customer segmentation results and provide insights:

Customer Segments:
${JSON.stringify(segments, null, 2)}

Sample Customer Data:
${JSON.stringify(customerData.slice(0, 10), null, 2)}

Provide insights about:
1. Segment characteristics and value
2. Customer lifecycle patterns
3. Retention and churn risks
4. Cross-selling opportunities
5. Personalization strategies

Format as JSON with segment analysis, opportunities, and strategies.
`;
  }

  /**
   * Build recommendations prompt
   */
  buildRecommendationsPrompt(businessData, goals, context) {
    return `
Generate actionable business recommendations based on the data:

Business Data:
${JSON.stringify(businessData, null, 2)}

Business Goals:
${JSON.stringify(goals, null, 2)}

Context:
${JSON.stringify(context, null, 2)}

Generate 5-8 specific, actionable recommendations covering:
1. Revenue optimization
2. Customer acquisition and retention
3. Operational efficiency
4. Product/service improvements
5. Marketing strategies

Format as JSON array of recommendations with title, description, priority, impact, and implementation steps.
`;
  }

  /**
   * Parse business insights response
   */
  parseBusinessInsights(content) {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(content);
      return parsed;
    } catch (error) {
      // Fallback to text parsing
      return {
        insights: [
          {
            title: 'AI Analysis',
            description: content,
            impact: 'medium',
            confidence: 0.7,
            category: 'general'
          }
        ],
        opportunities: [],
        risks: [],
        recommendations: [],
        trends: []
      };
    }
  }

  /**
   * Parse forecast insights response
   */
  parseForecastInsights(content) {
    try {
      return JSON.parse(content);
    } catch (error) {
      return {
        insights: [{ title: 'Forecast Analysis', description: content }],
        patterns: [],
        risks: [],
        recommendations: []
      };
    }
  }

  /**
   * Parse segmentation insights response
   */
  parseSegmentationInsights(content) {
    try {
      return JSON.parse(content);
    } catch (error) {
      return {
        segmentAnalysis: [{ title: 'Segmentation Analysis', description: content }],
        opportunities: [],
        strategies: []
      };
    }
  }

  /**
   * Parse recommendations response
   */
  parseRecommendations(content) {
    try {
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : parsed.recommendations || [];
    } catch (error) {
      return [
        {
          title: 'AI Recommendation',
          description: content,
          priority: 'medium',
          impact: 'To be determined',
          implementation: ['Review and analyze the recommendation']
        }
      ];
    }
  }

  /**
   * Update rate limit information from response headers
   */
  updateRateLimitInfo(headers) {
    this.rateLimitInfo = {
      remaining: parseInt(headers.get('x-ratelimit-remaining-requests')) || null,
      resetTime: headers.get('x-ratelimit-reset-requests') || null,
      limit: parseInt(headers.get('x-ratelimit-limit-requests')) || null
    };
  }

  /**
   * Map HTTP status codes to error codes
   */
  mapHttpStatusToErrorCode(status) {
    switch (status) {
      case 401:
        return ERROR_CODES.AUTH_FAILED;
      case 429:
        return ERROR_CODES.RATE_LIMIT_EXCEEDED;
      case 400:
        return ERROR_CODES.INVALID_REQUEST;
      default:
        return ERROR_CODES.INFERENCE_ERROR;
    }
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      model: this.config?.model,
      requestCount: this.requestCount,
      errorCount: this.errorCount,
      errorRate: this.requestCount > 0 ? (this.errorCount / this.requestCount) * 100 : 0,
      rateLimitInfo: this.rateLimitInfo,
      lastError: this.lastError,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Reset statistics
   */
  resetStats() {
    this.requestCount = 0;
    this.errorCount = 0;
    this.lastError = null;
  }
}

// Export singleton instance
export const openAIService = new OpenAIService();