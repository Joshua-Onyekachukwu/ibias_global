// AI Gateway Service
// Central gateway for all AI operations with authentication, rate limiting, and error handling

import { supabase } from '../supabase.js';
import { aiOrchestrator } from './orchestrator.js';
import { aiCache } from './cache.js';
import { aiPerformanceMonitor } from './performanceMonitor.js';
import { createAIServiceError, AI_CONSTANTS } from './types.js';

/**
 * AI Gateway Service
 * Provides secure, authenticated access to all AI services
 */
export class AIGateway {
  constructor() {
    this.isInitialized = false;
    this.rateLimiter = new Map();
    this.authCache = new Map();
    this.config = null;
    this.lastError = null;
  }

  /**
   * Initialize the AI Gateway
   */
  async initialize(config = {}) {
    try {
      console.log('Initializing AI Gateway...');
      
      this.config = {
        rateLimit: {
          maxRequests: 100,
          windowMs: 60000, // 1 minute
          ...config.rateLimit
        },
        auth: {
          requireAuth: true,
          cacheTimeout: 300000, // 5 minutes
          ...config.auth
        },
        monitoring: {
          enabled: true,
          logLevel: 'info',
          ...config.monitoring
        },
        ...config
      };

      // Initialize the orchestrator
      await aiOrchestrator.initialize(config.orchestrator);
      
      // Start performance monitoring
      if (this.config.monitoring.enabled) {
        aiPerformanceMonitor.startMonitoring();
      }
      
      this.isInitialized = true;
      console.log('AI Gateway initialized successfully');
      
      return {
        success: true,
        timestamp: new Date().toISOString(),
        config: this.config
      };
    } catch (error) {
      this.lastError = createAIServiceError('GATEWAY_INIT_ERROR', error.message);
      throw this.lastError;
    }
  }

  /**
   * Authenticate and authorize AI requests
   */
  async authenticateRequest(authToken, requiredPermissions = []) {
    if (!this.config.auth.requireAuth) {
      return { success: true, user: null };
    }

    // Check auth cache first
    const cacheKey = `auth_${authToken}`;
    const cached = this.authCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.config.auth.cacheTimeout) {
      return cached.result;
    }

    try {
      // Verify token with Supabase
      const { data: { user }, error } = await supabase.auth.getUser(authToken);
      
      if (error || !user) {
        throw createAIServiceError('AUTH_FAILED', 'Invalid authentication token');
      }

      // Check user permissions if required
      if (requiredPermissions.length > 0) {
        const hasPermissions = await this.checkUserPermissions(user.id, requiredPermissions);
        if (!hasPermissions) {
          throw createAIServiceError('INSUFFICIENT_PERMISSIONS', 'User lacks required permissions');
        }
      }

      const result = { success: true, user };
      
      // Cache the result
      this.authCache.set(cacheKey, {
        result,
        timestamp: Date.now()
      });

      return result;
    } catch (error) {
      const authError = error.code ? error : createAIServiceError('AUTH_ERROR', error.message);
      
      // Cache failed auth for a short time to prevent spam
      this.authCache.set(cacheKey, {
        result: { success: false, error: authError },
        timestamp: Date.now()
      });

      throw authError;
    }
  }

  /**
   * Check rate limiting for requests
   */
  checkRateLimit(userId, operation = 'default') {
    const key = `${userId}_${operation}`;
    const now = Date.now();
    const windowStart = now - this.config.rateLimit.windowMs;

    // Get or create rate limit data
    let rateLimitData = this.rateLimiter.get(key) || { requests: [], windowStart: now };

    // Remove old requests outside the window
    rateLimitData.requests = rateLimitData.requests.filter(timestamp => timestamp > windowStart);

    // Check if limit exceeded
    if (rateLimitData.requests.length >= this.config.rateLimit.maxRequests) {
      throw createAIServiceError('RATE_LIMIT_EXCEEDED', 
        `Rate limit exceeded: ${this.config.rateLimit.maxRequests} requests per ${this.config.rateLimit.windowMs}ms`);
    }

    // Add current request
    rateLimitData.requests.push(now);
    this.rateLimiter.set(key, rateLimitData);

    return {
      success: true,
      remaining: this.config.rateLimit.maxRequests - rateLimitData.requests.length,
      resetTime: windowStart + this.config.rateLimit.windowMs
    };
  }

  /**
   * Process AI request with full pipeline
   */
  async processRequest(requestData, authToken = null) {
    const startTime = Date.now();
    let user = null;

    try {
      // 1. Authentication
      if (authToken) {
        const authResult = await this.authenticateRequest(authToken, requestData.requiredPermissions);
        user = authResult.user;
      }

      // 2. Rate limiting
      if (user) {
        this.checkRateLimit(user.id, requestData.operation);
      }

      // 3. Input validation
      this.validateRequest(requestData);

      // 4. Process request through orchestrator
      const result = await this.routeRequest(requestData, user);

      // 5. Log successful request
      await this.logRequest(requestData, user, result, Date.now() - startTime);

      return {
        success: true,
        data: result,
        metadata: {
          processingTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
          userId: user?.id
        }
      };

    } catch (error) {
      // Log failed request
      await this.logRequest(requestData, user, null, Date.now() - startTime, error);
      
      throw error;
    }
  }

  /**
   * Route request to appropriate AI service
   */
  async routeRequest(requestData, user) {
    const { operation, data, options = {} } = requestData;

    // Add user context to options
    const enhancedOptions = {
      ...options,
      userId: user?.id,
      userEmail: user?.email,
      timestamp: new Date().toISOString()
    };

    switch (operation) {
      case 'revenue_forecast':
        return await aiOrchestrator.generateRevenueForecast(data, enhancedOptions);
      
      case 'customer_segmentation':
        return await aiOrchestrator.generateCustomerSegmentation(data, enhancedOptions);
      
      case 'recommendations':
        return await aiOrchestrator.generateRecommendations(data, enhancedOptions);
      
      case 'anomaly_detection':
        return await aiOrchestrator.detectAnomalies(data, enhancedOptions);
      
      case 'dashboard_insights':
        return await aiOrchestrator.generateDashboardInsights(data, enhancedOptions);
      
      case 'feedback_analysis':
        return await aiOrchestrator.analyzeCustomerFeedback(data, enhancedOptions);
      
      default:
        throw createAIServiceError('INVALID_OPERATION', `Unknown operation: ${operation}`);
    }
  }

  /**
   * Validate request data
   */
  validateRequest(requestData) {
    if (!requestData || typeof requestData !== 'object') {
      throw createAIServiceError('INVALID_REQUEST', 'Request data must be an object');
    }

    if (!requestData.operation) {
      throw createAIServiceError('MISSING_OPERATION', 'Operation is required');
    }

    if (!requestData.data) {
      throw createAIServiceError('MISSING_DATA', 'Data is required');
    }

    // Validate operation-specific requirements
    this.validateOperationData(requestData.operation, requestData.data);
  }

  /**
   * Validate operation-specific data
   */
  validateOperationData(operation, data) {
    switch (operation) {
      case 'revenue_forecast':
        if (!Array.isArray(data.revenue) || data.revenue.length === 0) {
          throw createAIServiceError('INVALID_REVENUE_DATA', 'Revenue data must be a non-empty array');
        }
        break;
      
      case 'customer_segmentation':
        if (!Array.isArray(data.customers) || data.customers.length === 0) {
          throw createAIServiceError('INVALID_CUSTOMER_DATA', 'Customer data must be a non-empty array');
        }
        break;
      
      case 'recommendations':
        if (!data.businessData || typeof data.businessData !== 'object') {
          throw createAIServiceError('INVALID_BUSINESS_DATA', 'Business data is required for recommendations');
        }
        break;
      
      case 'anomaly_detection':
        if (!Array.isArray(data.metrics) || data.metrics.length === 0) {
          throw createAIServiceError('INVALID_METRICS_DATA', 'Metrics data must be a non-empty array');
        }
        break;
    }
  }

  /**
   * Check user permissions
   */
  async checkUserPermissions(userId, requiredPermissions) {
    try {
      // Get user profile with permissions
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('permissions, subscription_tier')
        .eq('id', userId)
        .single();

      if (error || !profile) {
        return false;
      }

      const userPermissions = profile.permissions || [];
      const subscriptionTier = profile.subscription_tier || 'free';

      // Check if user has all required permissions
      const hasPermissions = requiredPermissions.every(permission => 
        userPermissions.includes(permission) || 
        AI_CONSTANTS.SUBSCRIPTION_PERMISSIONS[subscriptionTier]?.includes(permission)
      );

      return hasPermissions;
    } catch (error) {
      console.error('Error checking user permissions:', error);
      return false;
    }
  }

  /**
   * Log request for monitoring and analytics
   */
  async logRequest(requestData, user, result, processingTime, error = null) {
    try {
      const logEntry = {
        user_id: user?.id,
        operation: requestData.operation,
        processing_time: processingTime,
        success: !error,
        error_message: error?.message,
        error_code: error?.code,
        timestamp: new Date().toISOString(),
        metadata: {
          dataSize: JSON.stringify(requestData.data).length,
          options: requestData.options,
          resultSize: result ? JSON.stringify(result).length : 0
        }
      };

      // Store in Supabase for analytics
      await supabase
        .from('ai_request_logs')
        .insert([logEntry]);

      // Update performance metrics
      aiPerformanceMonitor.recordMetric('ai_request_duration', processingTime);
      aiPerformanceMonitor.recordMetric('ai_request_count', 1);
      
      if (error) {
        aiPerformanceMonitor.recordMetric('ai_request_errors', 1);
      }

    } catch (logError) {
      console.error('Failed to log AI request:', logError);
      // Don't throw here to avoid masking the original error
    }
  }

  /**
   * Get gateway status and health
   */
  async getStatus() {
    return {
      isInitialized: this.isInitialized,
      config: this.config,
      orchestratorStatus: await aiOrchestrator.getStatus(),
      rateLimitStats: this.getRateLimitStats(),
      authCacheSize: this.authCache.size,
      lastError: this.lastError,
      uptime: Date.now() - (this.initTime || Date.now()),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get rate limiting statistics
   */
  getRateLimitStats() {
    const stats = {
      totalUsers: this.rateLimiter.size,
      activeWindows: 0,
      totalRequests: 0
    };

    const now = Date.now();
    const windowStart = now - this.config.rateLimit.windowMs;

    for (const [key, data] of this.rateLimiter.entries()) {
      const activeRequests = data.requests.filter(timestamp => timestamp > windowStart);
      if (activeRequests.length > 0) {
        stats.activeWindows++;
        stats.totalRequests += activeRequests.length;
      }
    }

    return stats;
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache() {
    const now = Date.now();
    
    // Clear expired auth cache
    for (const [key, data] of this.authCache.entries()) {
      if (now - data.timestamp > this.config.auth.cacheTimeout) {
        this.authCache.delete(key);
      }
    }

    // Clear expired rate limit data
    const windowStart = now - this.config.rateLimit.windowMs;
    for (const [key, data] of this.rateLimiter.entries()) {
      data.requests = data.requests.filter(timestamp => timestamp > windowStart);
      if (data.requests.length === 0) {
        this.rateLimiter.delete(key);
      }
    }
  }
}

// Export singleton instance
export const aiGateway = new AIGateway();

// Auto-cleanup expired cache every 5 minutes
setInterval(() => {
  if (aiGateway.isInitialized) {
    aiGateway.clearExpiredCache();
  }
}, 300000);