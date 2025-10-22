// AI Service Types and Configurations
// Defines data structures and configurations for AI services

/**
 * UUID generation utility with browser compatibility
 */
const generateUUID = () => {
  // Check if crypto.randomUUID is available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Configuration for TimesFM forecasting model
 */
export const TimesFMConfig = {
  modelId: 'google/timesfm-1.0-200m',
  contextLength: 512,
  defaultHorizonLength: 30,
  defaultFrequency: 'daily',
  defaultConfidence: 0.9
};

/**
 * Configuration for Llama 3.3 business insights model
 */
export const LlamaConfig = {
  modelId: 'meta-llama/Llama-3.3-70B-Instruct',
  maxTokens: 4096,
  temperature: 0.7,
  topP: 0.9,
  systemPrompt: 'You are an expert business intelligence analyst specializing in e-commerce analytics and insights.'
};

/**
 * Create Llama configuration with custom options
 */
export const createLlamaConfig = (options = {}) => ({
  ...LlamaConfig,
  ...options
});

/**
 * Create AI service error structure
 */

export const createAIServiceError = (message, code, details = null) => ({
  message,
  code,
  details,
  timestamp: new Date().toISOString()
});

/**
 * Configuration for sentiment analysis models
 */
export const SentimentConfig = {
  modelId: 'alperiox/llama3.2-1b-4bit-lora-sentiment-analysis',
  batchSize: 10,
  confidenceThreshold: 0.7
};

/**
 * Forecast result structure
 */
export const createForecastResult = (forecast, confidence, anomalies, metadata) => ({
  forecast,
  confidence,
  anomalies,
  metadata: {
    modelVersion: metadata.modelVersion || 'timesfm-1.0-200m',
    timestamp: metadata.timestamp || new Date().toISOString(),
    horizonDays: metadata.horizonDays || 30,
    ...metadata
  }
});

/**
 * Business insight structure
 */
export const createBusinessInsight = (title, description, type, impact, confidence, recommendations) => ({
  id: generateUUID(),
  title,
  description,
  type, // 'revenue', 'customer', 'product', 'marketing'
  impact, // 'high', 'medium', 'low'
  confidence, // 0.0 to 1.0
  recommendations: recommendations || [],
  timestamp: new Date().toISOString()
});

/**
 * Sentiment analysis result structure
 */
export const createSentimentResult = (text, sentiment, confidence, timestamp) => ({
  text,
  sentiment, // 'POSITIVE', 'NEGATIVE', 'NEUTRAL'
  confidence, // 0.0 to 1.0
  timestamp: timestamp || new Date().toISOString()
});

/**
 * Overall sentiment summary structure
 */
export const createOverallSentiment = (score, distribution, totalReviews) => ({
  score, // -1.0 to 1.0
  distribution, // { positive, negative, neutral }
  totalReviews,
  timestamp: new Date().toISOString()
});

/**
 * AI service error types
 */
export class AIServiceError extends Error {
  constructor(message, originalError = null, code = 'AI_SERVICE_ERROR') {
    super(message);
    this.name = 'AIServiceError';
    this.code = code;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

export class ModelLoadError extends AIServiceError {
  constructor(modelId, originalError) {
    super(`Failed to load model: ${modelId}`, originalError, 'MODEL_LOAD_ERROR');
    this.modelId = modelId;
  }
}

export class InferenceError extends AIServiceError {
  constructor(operation, originalError) {
    super(`Inference failed for operation: ${operation}`, originalError, 'INFERENCE_ERROR');
    this.operation = operation;
  }
}

/**
 * Cache entry structure
 */
export const createCacheEntry = (data, ttl = 3600000) => ({
  data,
  timestamp: Date.now(),
  ttl,
  expiresAt: Date.now() + ttl
});

/**
 * Performance metrics structure
 */
export const createPerformanceMetrics = (modelName, duration, memoryUsed, success, error = null) => ({
  modelName,
  duration,
  memoryUsed,
  success,
  error,
  timestamp: new Date().toISOString()
});

/**
 * Health status structure
 */
export const createHealthStatus = (overall, models, resources, performance) => ({
  overall, // 'healthy', 'degraded', 'unhealthy'
  models,
  resources,
  performance,
  timestamp: new Date().toISOString()
});

/**
 * Model health structure
 */
export const createModelHealth = (name, status, responseTime, error = null) => ({
  name,
  status, // 'healthy', 'unhealthy'
  responseTime,
  error,
  lastCheck: new Date().toISOString()
});

/**
 * Dashboard insights structure
 */
export const createDashboardInsights = (forecast, insights, sentiment, recommendations) => ({
  forecast,
  insights,
  sentiment,
  recommendations,
  generatedAt: new Date().toISOString()
});

/**
 * AI Constants for Phase 1 Implementation
 */
/**
 * Create TimesFM configuration with custom options
 */
export const createTimesFMConfig = (options = {}) => ({
  ...TimesFMConfig,
  horizonLength: options.horizonLength || TimesFMConfig.defaultHorizonLength,
  frequency: options.frequency || TimesFMConfig.defaultFrequency,
  confidence: options.confidence || TimesFMConfig.defaultConfidence,
  ...options
});

/**
 * Revenue forecast structure
 */
export const createRevenueForecast = (predictions, accuracy, confidence, metadata = {}) => ({
  id: generateUUID(),
  predictions,
  accuracy,
  confidence,
  metadata: {
    modelVersion: metadata.modelVersion || 'timesfm-1.0',
    forecastHorizon: metadata.forecastHorizon || 30,
    dataPoints: metadata.dataPoints || 0,
    timestamp: new Date().toISOString(),
    ...metadata
  }
});

/**
 * Customer segment structure
 */
export const createCustomerSegment = (segmentName, customers, characteristics, score, metadata = {}) => ({
  id: generateUUID(),
  segmentName,
  customers,
  characteristics,
  score,
  metadata: {
    modelVersion: metadata.modelVersion || 'segmentation-1.0',
    totalCustomers: customers.length,
    timestamp: new Date().toISOString(),
    ...metadata
  }
});

/**
 * AI recommendation structure
 */
export const createRecommendation = (type, title, description, confidence, impact, actionItems = [], metadata = {}) => ({
  id: generateUUID(),
  type,
  title,
  description,
  confidence,
  impact,
  actionItems,
  status: 'pending',
  priority: impact.priority || 'medium',
  estimatedValue: impact.estimatedValue || 0,
  timeToImplement: impact.timeToImplement || 'unknown',
  metadata: {
    modelVersion: metadata.modelVersion || 'recommendation-1.0',
    timestamp: new Date().toISOString(),
    ...metadata
  }
});

/**
 * Anomaly detection result structure
 */
export const createAnomalyDetection = (metric, value, expectedValue, score, severity, description, metadata = {}) => ({
  id: generateUUID(),
  metric,
  value,
  expectedValue,
  score,
  severity,
  description,
  status: 'open',
  detectedAt: new Date().toISOString(),
  metadata: {
    modelVersion: metadata.modelVersion || 'anomaly-1.0',
    threshold: metadata.threshold || 0.8,
    ...metadata
  }
});

/**
 * Learning loop feedback structure
 */
export const createLearningLoopFeedback = (modelType, inputData, outputData, userFeedback, accuracy = null) => ({
  id: generateUUID(),
  modelType,
  inputData,
  outputData,
  userFeedback,
  accuracy,
  learningWeight: 1.0,
  timestamp: new Date().toISOString()
});

/**
 * AI model registry entry
 */
export const createAIModel = (name, type, version, config, status = 'active') => ({
  id: generateUUID(),
  name,
  type,
  version,
  status,
  config,
  accuracyScore: null,
  lastTrained: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

/**
 * Validation helpers
 */
export const validateRevenueForecastData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    throw new AIServiceError('Revenue data must be a non-empty array', null, 'INVALID_REVENUE_DATA');
  }
  
  const requiredFields = ['date', 'revenue'];
  data.forEach((item, index) => {
    requiredFields.forEach(field => {
      if (!(field in item)) {
        throw new AIServiceError(`Missing required field '${field}' at index ${index}`, null, 'MISSING_FIELD');
      }
    });
  });
  
  return true;
};

export const validateCustomerData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    throw new AIServiceError('Customer data must be a non-empty array', null, 'INVALID_CUSTOMER_DATA');
  }
  
  const requiredFields = ['id', 'totalSpent', 'orderCount', 'lastOrderDate'];
  data.forEach((item, index) => {
    requiredFields.forEach(field => {
      if (!(field in item)) {
        throw new AIServiceError(`Missing required field '${field}' at index ${index}`, null, 'MISSING_FIELD');
      }
    });
  });
  
  return true;
};

/**
 * Error code constants
 */
export const ERROR_CODES = {
  // Authentication errors
  AUTH_FAILED: 'AUTH_FAILED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Rate limiting errors
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Validation errors
  INVALID_REQUEST: 'INVALID_REQUEST',
  MISSING_OPERATION: 'MISSING_OPERATION',
  MISSING_DATA: 'MISSING_DATA',
  INVALID_REVENUE_DATA: 'INVALID_REVENUE_DATA',
  INVALID_CUSTOMER_DATA: 'INVALID_CUSTOMER_DATA',
  
  // Service errors
  GATEWAY_INIT_ERROR: 'GATEWAY_INIT_ERROR',
  ORCHESTRATOR_INIT_ERROR: 'ORCHESTRATOR_INIT_ERROR',
  MODEL_LOAD_ERROR: 'MODEL_LOAD_ERROR',
  INFERENCE_ERROR: 'INFERENCE_ERROR',
  
  // Operation errors
  DASHBOARD_INSIGHTS_ERROR: 'DASHBOARD_INSIGHTS_ERROR',
  RECOMMENDATIONS_ERROR: 'RECOMMENDATIONS_ERROR',
  FORECAST_ERROR: 'FORECAST_ERROR',
  SEGMENTATION_ERROR: 'SEGMENTATION_ERROR',
  ANOMALY_DETECTION_ERROR: 'ANOMALY_DETECTION_ERROR'
};

/**
 * Anomaly point structure
 */
export const createAnomalyPoint = (index, value, type, severity, description) => ({
  index,
  value,
  type, // 'spike', 'dip', 'trend_break'
  severity, // 'low', 'medium', 'high'
  description,
  detectedAt: new Date().toISOString()
});

/**
 * Learning loop feedback structure
 */
export const createFeedback = (predictionId, actualOutcome, userFeedback, accuracy) => ({
  id: generateUUID(),
  predictionId,
  actualOutcome,
  userFeedback,
  accuracy, // calculated accuracy score
  timestamp: new Date().toISOString()
});

/**
 * Model update info structure
 */
export const createUpdateInfo = (modelId, currentVersion, availableVersion, updateType, description) => ({
  modelId,
  currentVersion,
  availableVersion,
  updateType, // 'patch', 'minor', 'major'
  description,
  releaseDate: new Date().toISOString()
});

/**
 * Improvement suggestion structure
 */
export const createImprovementSuggestion = (type, priority, description, metrics) => ({
  id: generateUUID(),
  type, // 'accuracy_improvement', 'user_experience', 'performance'
  priority, // 'high', 'medium', 'low'
  description,
  metrics,
  createdAt: new Date().toISOString()
});

// Export all constants and utilities
export const AI_CONSTANTS = {
  CACHE_TTL: {
    FORECAST: 3600000, // 1 hour
    INSIGHTS: 1800000, // 30 minutes
    SENTIMENT: 7200000, // 2 hours
    HEALTH: 300000 // 5 minutes
  },
  BATCH_SIZES: {
    SENTIMENT: 10,
    INSIGHTS: 5,
    FORECAST: 1
  },
  CONFIDENCE_THRESHOLDS: {
    HIGH: 0.8,
    MEDIUM: 0.6,
    LOW: 0.4
  },
  PERFORMANCE_THRESHOLDS: {
    RESPONSE_TIME: 5000, // 5 seconds
    MEMORY_USAGE: 8 * 1024 * 1024 * 1024, // 8GB
    ERROR_RATE: 0.05 // 5%
  }
};