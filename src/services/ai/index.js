// AI Services Hub - Central export point for all AI-related services
// Provides unified access to AI models, orchestration, and utilities

// Core AI Services
export { timesFMService } from './timesfm.js'
export { llamaService } from './llama.js'
export { sentimentAnalysisService } from './sentiment.js'
export { openAIService } from './openai.js'
export { aiOrchestrator } from './orchestrator.js'

// AI API Client for Edge Functions
export { default as aiApiClient } from './apiClient.js'

// Utilities and Types
export * from './types.js'

// Service Configuration
export const AI_CONFIG = {
  timesfm: {
    model: 'timesfm-1.0-200m',
    contextLength: 512,
    horizonLength: 128,
    timeout: 30000,
    retryAttempts: 3
  },
  llama: {
    model: 'llama-2-7b-chat',
    maxTokens: 2048,
    temperature: 0.7,
    topP: 0.9,
    timeout: 45000,
    retryAttempts: 3
  },
  sentiment: {
    model: 'sentiment-analysis-v1',
    batchSize: 100,
    timeout: 15000,
    retryAttempts: 2
  },
  openai: {
    model: 'gpt-4o-mini',
    maxTokens: 4096,
    temperature: 0.7,
    topP: 0.9,
    timeout: 30000,
    retryAttempts: 3
  }
}

// Exported Services List
export const AVAILABLE_SERVICES = ['timesfm', 'llama', 'sentiment', 'openai']

// AI Service Manager
export class AIServiceManager {
  constructor() {
    this.services = new Map()
    this.initialized = false
  }

  async initialize() {
    if (this.initialized) return

    try {
      // Initialize all AI services
      const initPromises = AVAILABLE_SERVICES.map(async (serviceName) => {
        try {
          const service = await this.getService(serviceName)
          if (service && typeof service.initialize === 'function') {
            await service.initialize()
          }
          return { service: serviceName, status: 'success' }
        } catch (error) {
          console.warn(`Failed to initialize ${serviceName}:`, error)
          return { service: serviceName, status: 'error', error: error.message }
        }
      })

      const results = await Promise.allSettled(initPromises)
      console.log('AI Services initialization results:', results)

      this.initialized = true
    } catch (error) {
      console.error('AI Service Manager initialization failed:', error)
      throw error
    }
  }

  async getService(serviceName) {
    if (!AVAILABLE_SERVICES.includes(serviceName)) {
      throw new Error(`Unknown service: ${serviceName}`)
    }

    if (this.services.has(serviceName)) {
      return this.services.get(serviceName)
    }

    // Dynamically import and cache the service
    let service
    switch (serviceName) {
      case 'timesfm':
        service = (await import('./timesfm.js')).timesFMService
        break
      case 'llama':
        service = (await import('./llama.js')).llamaService
        break
      case 'sentiment':
        service = (await import('./sentiment.js')).sentimentAnalysisService
        break
      case 'openai':
        service = (await import('./openai.js')).openAIService
        break
      default:
        throw new Error(`Service implementation not found: ${serviceName}`)
    }

    this.services.set(serviceName, service)
    return service
  }

  async generateInsights(data, options = {}) {
    if (!this.initialized) {
      await this.initialize()
    }

    const orchestrator = await this.getService('orchestrator')
    return orchestrator.generateDashboardInsights(data, options)
  }

  async forecastRevenue(data, options = {}) {
    if (!this.initialized) {
      await this.initialize()
    }

    const orchestrator = await this.getService('orchestrator')
    return orchestrator.generateRevenueForecast(data, options)
  }

  async segmentCustomers(data, options = {}) {
    if (!this.initialized) {
      await this.initialize()
    }

    const orchestrator = await this.getService('orchestrator')
    return orchestrator.generateCustomerSegmentation(data, options)
  }

  async generateRecommendations(data, options = {}) {
    if (!this.initialized) {
      await this.initialize()
    }

    const orchestrator = await this.getService('orchestrator')
    return orchestrator.generateActionableRecommendations(data, options)
  }

  getHealthStatus() {
    return {
      initialized: this.initialized,
      services: AVAILABLE_SERVICES.map(name => ({
        name,
        loaded: this.services.has(name),
        config: AI_CONFIG[name]
      }))
    }
  }
}

// Export singleton instance
export const aiServiceManager = new AIServiceManager()