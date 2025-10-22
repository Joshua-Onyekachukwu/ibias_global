// AI Performance Monitor Service
// Tracks and monitors AI service performance, health, and optimization

import { createPerformanceMetrics, createHealthStatus, createModelHealth, AI_CONSTANTS } from './types.js';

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
 * AI Performance Monitor for tracking model performance and system health
 */
export class AIPerformanceMonitor {
  constructor() {
    this.metrics = [];
    this.healthHistory = [];
    this.alertThresholds = {
      responseTime: AI_CONSTANTS.PERFORMANCE_THRESHOLDS.RESPONSE_TIME,
      memoryUsage: AI_CONSTANTS.PERFORMANCE_THRESHOLDS.MEMORY_USAGE,
      errorRate: AI_CONSTANTS.PERFORMANCE_THRESHOLDS.ERROR_RATE
    };
    this.maxHistorySize = 1000;
    this.monitoringInterval = null;
    this.isMonitoring = false;
  }

  /**
   * Track model performance for a specific operation
   */
  async trackModelPerformance(modelName, operation, operationName = 'inference') {
    const startTime = Date.now();
    const startMemory = this.getMemoryUsage();
    
    try {
      const result = await operation();
      
      const endTime = Date.now();
      const endMemory = this.getMemoryUsage();
      const duration = endTime - startTime;
      const memoryUsed = endMemory.heapUsed - startMemory.heapUsed;
      
      const metrics = createPerformanceMetrics(
        modelName,
        duration,
        memoryUsed,
        true
      );
      
      this.addMetrics(metrics, operationName);
      
      // Check for performance alerts
      this.checkPerformanceAlerts(metrics);
      
      return result;
    } catch (error) {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      const metrics = createPerformanceMetrics(
        modelName,
        duration,
        0,
        false,
        error.message
      );
      
      this.addMetrics(metrics, operationName);
      
      throw error;
    }
  }

  /**
   * Add performance metrics to history
   */
  addMetrics(metrics, operationName = 'unknown') {
    const enhancedMetrics = {
      ...metrics,
      operationName,
      id: generateUUID()
    };
    
    this.metrics.push(enhancedMetrics);
    
    // Maintain history size limit
    if (this.metrics.length > this.maxHistorySize) {
      this.metrics = this.metrics.slice(-this.maxHistorySize);
    }
  }

  /**
   * Get current memory usage
   */
  getMemoryUsage() {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      return process.memoryUsage();
    }
    
    // Browser fallback
    return {
      heapUsed: performance.memory?.usedJSHeapSize || 0,
      heapTotal: performance.memory?.totalJSHeapSize || 0,
      external: 0,
      rss: 0
    };
  }

  /**
   * Check for performance alerts
   */
  checkPerformanceAlerts(metrics) {
    const alerts = [];
    
    if (metrics.duration > this.alertThresholds.responseTime) {
      alerts.push({
        type: 'high_response_time',
        severity: 'warning',
        message: `High response time: ${metrics.duration}ms (threshold: ${this.alertThresholds.responseTime}ms)`,
        modelName: metrics.modelName,
        timestamp: metrics.timestamp
      });
    }
    
    if (metrics.memoryUsed > this.alertThresholds.memoryUsage) {
      alerts.push({
        type: 'high_memory_usage',
        severity: 'warning',
        message: `High memory usage: ${(metrics.memoryUsed / (1024 * 1024)).toFixed(2)}MB`,
        modelName: metrics.modelName,
        timestamp: metrics.timestamp
      });
    }
    
    if (!metrics.success) {
      alerts.push({
        type: 'operation_failure',
        severity: 'error',
        message: `Operation failed: ${metrics.error}`,
        modelName: metrics.modelName,
        timestamp: metrics.timestamp
      });
    }
    
    // Emit alerts (in a real app, this would integrate with alerting system)
    alerts.forEach(alert => this.emitAlert(alert));
    
    return alerts;
  }

  /**
   * Emit performance alert
   */
  emitAlert(alert) {
    console.warn(`AI Performance Alert [${alert.severity.toUpperCase()}]:`, alert.message);
    
    // In a real implementation, this would:
    // - Send to monitoring service (DataDog, New Relic, etc.)
    // - Trigger notifications (Slack, email, etc.)
    // - Log to centralized logging system
  }

  /**
   * Get system health status
   */
  async getSystemHealth() {
    try {
      const modelHealth = await this.checkModelHealth();
      const resourceHealth = this.checkResourceHealth();
      const performanceHealth = this.checkPerformanceHealth();
      
      const overall = this.calculateOverallHealth([
        modelHealth.status,
        resourceHealth.status,
        performanceHealth.status
      ]);
      
      const healthStatus = createHealthStatus(
        overall,
        modelHealth,
        resourceHealth,
        performanceHealth
      );
      
      this.addHealthHistory(healthStatus);
      
      return healthStatus;
    } catch (error) {
      console.error('Failed to get system health:', error);
      return createHealthStatus('unhealthy', [], {}, {});
    }
  }

  /**
   * Check health of all loaded models
   */
  async checkModelHealth() {
    // This would integrate with the model loader to check each model
    const mockModels = ['timesfm', 'llama', 'sentiment'];
    const modelHealthChecks = [];
    
    for (const modelName of mockModels) {
      try {
        const startTime = Date.now();
        await this.testModelInference(modelName);
        const responseTime = Date.now() - startTime;
        
        modelHealthChecks.push(createModelHealth(
          modelName,
          'healthy',
          responseTime
        ));
      } catch (error) {
        modelHealthChecks.push(createModelHealth(
          modelName,
          'unhealthy',
          0,
          error.message
        ));
      }
    }
    
    const healthyCount = modelHealthChecks.filter(m => m.status === 'healthy').length;
    const status = healthyCount === mockModels.length ? 'healthy' : 
                  healthyCount > 0 ? 'degraded' : 'unhealthy';
    
    return {
      status,
      models: modelHealthChecks,
      summary: {
        total: mockModels.length,
        healthy: healthyCount,
        unhealthy: mockModels.length - healthyCount
      }
    };
  }

  /**
   * Test model inference for health check
   */
  async testModelInference(modelName) {
    // Mock health check - in real implementation, this would test actual model
    await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
    
    // Simulate occasional failures for testing
    if (Math.random() < 0.05) { // 5% failure rate
      throw new Error(`Health check failed for ${modelName}`);
    }
    
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  /**
   * Check resource health (CPU, memory, disk)
   */
  checkResourceHealth() {
    const memory = this.getMemoryUsage();
    const memoryUsageMB = memory.heapUsed / (1024 * 1024);
    const memoryLimitMB = this.alertThresholds.memoryUsage / (1024 * 1024);
    
    let status = 'healthy';
    const issues = [];
    
    if (memoryUsageMB > memoryLimitMB * 0.8) {
      status = 'degraded';
      issues.push(`High memory usage: ${memoryUsageMB.toFixed(2)}MB`);
    }
    
    if (memoryUsageMB > memoryLimitMB) {
      status = 'unhealthy';
      issues.push(`Memory usage exceeds limit: ${memoryUsageMB.toFixed(2)}MB`);
    }
    
    return {
      status,
      issues,
      metrics: {
        memoryUsageMB: memoryUsageMB.toFixed(2),
        memoryLimitMB: memoryLimitMB.toFixed(2),
        memoryUsagePercent: ((memoryUsageMB / memoryLimitMB) * 100).toFixed(1)
      }
    };
  }

  /**
   * Check performance health based on recent metrics
   */
  checkPerformanceHealth() {
    const recentMetrics = this.getRecentMetrics(300000); // Last 5 minutes
    
    if (recentMetrics.length === 0) {
      return {
        status: 'unknown',
        message: 'No recent performance data available'
      };
    }
    
    const avgResponseTime = recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length;
    const errorRate = recentMetrics.filter(m => !m.success).length / recentMetrics.length;
    const successRate = (1 - errorRate) * 100;
    
    let status = 'healthy';
    const issues = [];
    
    if (avgResponseTime > this.alertThresholds.responseTime * 0.8) {
      status = 'degraded';
      issues.push(`High average response time: ${avgResponseTime.toFixed(0)}ms`);
    }
    
    if (errorRate > this.alertThresholds.errorRate) {
      status = 'unhealthy';
      issues.push(`High error rate: ${(errorRate * 100).toFixed(1)}%`);
    }
    
    return {
      status,
      issues,
      metrics: {
        avgResponseTime: avgResponseTime.toFixed(0),
        errorRate: (errorRate * 100).toFixed(1),
        successRate: successRate.toFixed(1),
        totalOperations: recentMetrics.length
      }
    };
  }

  /**
   * Calculate overall health status
   */
  calculateOverallHealth(statuses) {
    const healthyCount = statuses.filter(s => s === 'healthy').length;
    const unhealthyCount = statuses.filter(s => s === 'unhealthy').length;
    
    if (unhealthyCount > 0) return 'unhealthy';
    if (healthyCount === statuses.length) return 'healthy';
    return 'degraded';
  }

  /**
   * Add health status to history
   */
  addHealthHistory(healthStatus) {
    this.healthHistory.push(healthStatus);
    
    // Maintain history size limit
    if (this.healthHistory.length > this.maxHistorySize) {
      this.healthHistory = this.healthHistory.slice(-this.maxHistorySize);
    }
  }

  /**
   * Get recent metrics within time window
   */
  getRecentMetrics(timeWindowMs = 300000) {
    const cutoffTime = Date.now() - timeWindowMs;
    return this.metrics.filter(m => 
      new Date(m.timestamp).getTime() > cutoffTime
    );
  }

  /**
   * Get performance statistics
   */
  getPerformanceStats(timeWindowMs = 3600000) { // Default 1 hour
    const recentMetrics = this.getRecentMetrics(timeWindowMs);
    
    if (recentMetrics.length === 0) {
      return {
        totalOperations: 0,
        avgResponseTime: 0,
        successRate: 0,
        errorRate: 0
      };
    }
    
    const successfulOps = recentMetrics.filter(m => m.success);
    const failedOps = recentMetrics.filter(m => !m.success);
    
    const avgResponseTime = successfulOps.length > 0 
      ? successfulOps.reduce((sum, m) => sum + m.duration, 0) / successfulOps.length
      : 0;
    
    const successRate = (successfulOps.length / recentMetrics.length) * 100;
    const errorRate = (failedOps.length / recentMetrics.length) * 100;
    
    // Group by model
    const modelStats = {};
    recentMetrics.forEach(m => {
      if (!modelStats[m.modelName]) {
        modelStats[m.modelName] = {
          operations: 0,
          successes: 0,
          failures: 0,
          totalDuration: 0
        };
      }
      
      modelStats[m.modelName].operations++;
      if (m.success) {
        modelStats[m.modelName].successes++;
        modelStats[m.modelName].totalDuration += m.duration;
      } else {
        modelStats[m.modelName].failures++;
      }
    });
    
    // Calculate per-model averages
    Object.keys(modelStats).forEach(modelName => {
      const stats = modelStats[modelName];
      stats.avgResponseTime = stats.successes > 0 
        ? stats.totalDuration / stats.successes 
        : 0;
      stats.successRate = (stats.successes / stats.operations) * 100;
    });
    
    return {
      timeWindow: timeWindowMs,
      totalOperations: recentMetrics.length,
      successfulOperations: successfulOps.length,
      failedOperations: failedOps.length,
      avgResponseTime: avgResponseTime.toFixed(0),
      successRate: successRate.toFixed(1),
      errorRate: errorRate.toFixed(1),
      modelStats,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring(intervalMs = 60000) { // Default 1 minute
    if (this.isMonitoring) {
      console.warn('Monitoring is already running');
      return;
    }
    
    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.getSystemHealth();
      } catch (error) {
        console.error('Monitoring check failed:', error);
      }
    }, intervalMs);
    
    console.log(`Started AI performance monitoring (interval: ${intervalMs}ms)`);
  }

  /**
   * Stop continuous monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
    console.log('Stopped AI performance monitoring');
  }

  /**
   * Export performance data
   */
  exportPerformanceData() {
    return {
      metrics: this.metrics,
      healthHistory: this.healthHistory,
      stats: this.getPerformanceStats(),
      exportedAt: new Date().toISOString()
    };
  }

  /**
   * Clear performance history
   */
  clearHistory() {
    this.metrics = [];
    this.healthHistory = [];
  }

  /**
   * Get monitoring status
   */
  getMonitoringStatus() {
    return {
      isMonitoring: this.isMonitoring,
      metricsCount: this.metrics.length,
      healthHistoryCount: this.healthHistory.length,
      lastHealthCheck: this.healthHistory.length > 0 
        ? this.healthHistory[this.healthHistory.length - 1].timestamp
        : null,
      uptime: this.isMonitoring ? 'Active' : 'Inactive'
    };
  }

  /**
   * Start timing an operation
   */
  startTiming(operationName) {
    return {
      operationName,
      startTime: Date.now(),
      startMemory: this.getMemoryUsage()
    };
  }

  /**
   * End timing an operation and record metrics
   */
  endTiming(operationName, timingData) {
    const endTime = Date.now();
    const endMemory = this.getMemoryUsage();
    const duration = endTime - timingData.startTime;
    const memoryUsed = endMemory.heapUsed - timingData.startMemory.heapUsed;

    const metrics = createPerformanceMetrics(
      operationName,
      duration,
      memoryUsed,
      true
    );

    this.addMetrics(metrics, operationName);
    return metrics;
  }

  /**
   * Record a simple metric
   */
  recordMetric(operationName, duration, success = true, error = null) {
    const metrics = createPerformanceMetrics(
      operationName,
      duration,
      0,
      success,
      error
    );

    this.addMetrics(metrics, operationName);
    return metrics;
  }
}

// Create singleton instance
export const aiPerformanceMonitor = new AIPerformanceMonitor();