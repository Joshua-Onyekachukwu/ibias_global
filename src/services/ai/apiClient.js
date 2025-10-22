// AI API Client for Supabase Edge Functions
// Handles all AI-related API calls with proper authentication and error handling

import { supabase } from '../../lib/supabase.js'
import { aiPerformanceMonitor } from './performanceMonitor.js'

class AIApiClient {
  constructor() {
    this.baseUrl = import.meta.env.VITE_SUPABASE_URL + '/functions/v1'
    this.cache = new Map()
    this.pendingRequests = new Map()
  }

  async request(functionName, options = {}) {
    const { body, cache = false, cacheTTL = 300000, timeout = 30000 } = options
    
    const cacheKey = `${functionName}:${JSON.stringify(body)}`
    
    // Return cached response if available and cache is enabled
    if (cache) {
      const cachedResponse = this.getFromCache(cacheKey)
      if (cachedResponse) {
        return cachedResponse
      }
    }

    // Deduplicate in-flight requests
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey)
    }

    const startTime = aiPerformanceMonitor.startTiming(`ai-api-${functionName}`)
    
    const requestPromise = this.executeRequest(functionName, body, timeout)
      .then(response => {
        // Cache successful responses
        if (cache) {
          this.addToCache(cacheKey, response, cacheTTL)
        }
        
        aiPerformanceMonitor.endTiming(`ai-api-${functionName}`, startTime)
        this.pendingRequests.delete(cacheKey)
        return response
      })
      .catch(error => {
        aiPerformanceMonitor.endTiming(`ai-api-${functionName}`, startTime)
        this.pendingRequests.delete(cacheKey)
        throw error
      })
    
    this.pendingRequests.set(cacheKey, requestPromise)
    return requestPromise
  }

  async executeRequest(functionName, body, timeout) {
    try {
      // Get the current session for authentication
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError) {
        throw new Error(`Authentication error: ${sessionError.message}`)
      }

      if (!session) {
        throw new Error('User not authenticated')
      }

      // Create abort controller for timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(`${this.baseUrl}/${functionName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
        },
        body: JSON.stringify(body || {}),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Request failed with status ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'AI service returned an error')
      }

      return data.data
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout')
      }
      console.error(`AI API request failed for ${functionName}:`, error)
      throw error
    }
  }

  // Cache management
  getFromCache(key) {
    const cached = this.cache.get(key)
    if (cached && cached.expiry > Date.now()) {
      aiPerformanceMonitor.recordMetric('ai-api-cache-hits', 1)
      return cached.data
    }
    aiPerformanceMonitor.recordMetric('ai-api-cache-misses', 1)
    return null
  }

  addToCache(key, data, ttl) {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttl
    })
  }

  clearCache(pattern = null) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key)
        }
      }
    } else {
      this.cache.clear()
    }
  }

  // AI Service Methods

  /**
   * Get dashboard insights
   * @param {Object} options - Configuration options
   * @param {string} options.timeRange - Time range for analysis (e.g., '30d', '90d')
   * @param {boolean} options.includeAlerts - Include alerts in response
   * @param {boolean} options.includeRecommendations - Include recommendations
   * @returns {Promise<Object>} Dashboard insights data
   */
  async getDashboardInsights(options = {}) {
    return this.request('ai-insights', {
      body: {
        timeRange: options.timeRange || '30d',
        includeAlerts: options.includeAlerts !== false,
        includeRecommendations: options.includeRecommendations !== false,
        includeMetrics: options.includeMetrics !== false
      },
      cache: true,
      cacheTTL: 600000 // 10 minutes
    })
  }

  /**
   * Generate revenue forecast
   * @param {Object} options - Forecast configuration
   * @param {number} options.forecastDays - Number of days to forecast
   * @param {string} options.timeRange - Historical data range
   * @param {string} options.granularity - Forecast granularity (daily, weekly, monthly)
   * @returns {Promise<Object>} Revenue forecast data
   */
  async getRevenueForecast(options = {}) {
    return this.request('ai-revenue-forecast', {
      body: {
        forecastDays: options.forecastDays || 30,
        timeRange: options.timeRange || '12m',
        granularity: options.granularity || 'daily',
        includeFactors: options.includeFactors !== false,
        includeConfidenceIntervals: options.includeConfidenceIntervals !== false
      },
      cache: true,
      cacheTTL: 1800000 // 30 minutes
    })
  }

  /**
   * Generate customer segmentation
   * @param {Object} options - Segmentation configuration
   * @param {string} options.segmentationType - Type of segmentation (behavioral, demographic, etc.)
   * @param {string} options.timeRange - Data range for analysis
   * @param {boolean} options.includeChurnRisk - Include churn risk analysis
   * @param {number} options.maxSegments - Maximum number of segments
   * @returns {Promise<Object>} Customer segmentation data
   */
  async getCustomerSegmentation(options = {}) {
    return this.request('ai-customer-segmentation', {
      body: {
        segmentationType: options.segmentationType || 'behavioral',
        timeRange: options.timeRange || '90d',
        includeChurnRisk: options.includeChurnRisk !== false,
        includeGrowthPotential: options.includeGrowthPotential !== false,
        minSegmentSize: options.minSegmentSize || 10,
        maxSegments: options.maxSegments || 8
      },
      cache: true,
      cacheTTL: 3600000 // 1 hour
    })
  }

  /**
   * Get actionable recommendations
   * @param {Object} options - Recommendation configuration
   * @param {string} options.recommendationType - Type of recommendations
   * @param {string} options.priority - Priority level (high, medium, low)
   * @param {string} options.category - Recommendation category
   * @param {number} options.maxRecommendations - Maximum number of recommendations
   * @returns {Promise<Object>} Actionable recommendations
   */
  async getRecommendations(options = {}) {
    return this.request('ai-recommendations', {
      body: {
        recommendationType: options.recommendationType || 'all',
        priority: options.priority || 'high',
        category: options.category || 'all',
        timeRange: options.timeRange || '30d',
        includeROI: options.includeROI !== false,
        includeImplementationPlan: options.includeImplementationPlan !== false,
        maxRecommendations: options.maxRecommendations || 10
      },
      cache: true,
      cacheTTL: 1800000 // 30 minutes
    })
  }

  /**
   * Detect anomalies in business metrics
   * @param {Object} options - Anomaly detection configuration
   * @param {Array<string>} options.metrics - Metrics to analyze for anomalies
   * @param {string} options.timeframe - Time range for analysis
   * @param {number} options.sensitivity - Detection sensitivity (0.1-1.0)
   * @param {boolean} options.includeForecast - Include forecast-based anomalies
   * @param {number} options.alertThreshold - Threshold for generating alerts
   * @returns {Promise<Object>} Anomaly detection results
   */
  async getAnomalyDetection(options = {}) {
    return this.request('ai-anomaly-detection', {
      body: {
        metrics: options.metrics || ['revenue', 'orders', 'customers'],
        timeframe: options.timeframe || '30d',
        sensitivity: options.sensitivity || 0.8,
        includeForecast: options.includeForecast !== false,
        alertThreshold: options.alertThreshold || 0.7,
        includeRecommendations: options.includeRecommendations !== false
      },
      cache: true,
      cacheTTL: 300000 // 5 minutes (shorter cache for anomaly detection)
    })
  }

  /**
   * Get AI services health status
   * @returns {Promise<Object>} Health status of all AI services
   */
  async getHealthStatus() {
    return this.request('ai-health', {
      cache: false // Always get fresh health data
    })
  }

  /**
   * Provide feedback on AI recommendations
   * @param {string} recommendationId - ID of the recommendation
   * @param {string} feedback - Feedback type (helpful, not_helpful, implemented, etc.)
   * @param {string} comments - Optional comments
   * @returns {Promise<Object>} Feedback submission result
   */
  async provideFeedback(recommendationId, feedback, comments = '') {
    // This would typically call a feedback endpoint
    // For now, we'll store it in the learning log via the database
    try {
      const { error } = await supabase
        .from('ai_learning_log_enhanced')
        .insert({
          recommendation_id: recommendationId,
          interaction_type: 'feedback',
          action_taken: feedback,
          user_context: { comments },
          session_data: {
            timestamp: new Date().toISOString(),
            source: 'frontend'
          }
        })

      if (error) {
        throw error
      }

      return { success: true }
    } catch (error) {
      console.error('Failed to submit feedback:', error)
      throw error
    }
  }

  /**
   * Mark recommendation as implemented
   * @param {string} recommendationId - ID of the recommendation
   * @param {Object} implementationData - Implementation details
   * @returns {Promise<Object>} Implementation tracking result
   */
  async markRecommendationImplemented(recommendationId, implementationData = {}) {
    try {
      const { error } = await supabase
        .from('ai_recommendations_enhanced')
        .update({
          implementation_status: 'implemented',
          implementation_date: new Date().toISOString(),
          implementation_notes: implementationData.notes || '',
          updated_at: new Date().toISOString()
        })
        .eq('id', recommendationId)

      if (error) {
        throw error
      }

      // Log the implementation
      await this.provideFeedback(recommendationId, 'implemented', implementationData.notes)

      return { success: true }
    } catch (error) {
      console.error('Failed to mark recommendation as implemented:', error)
      throw error
    }
  }
}

export default new AIApiClient()