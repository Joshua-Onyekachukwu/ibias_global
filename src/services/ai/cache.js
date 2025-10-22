// AI Cache Service
// Intelligent caching for AI results with TTL and memory management

import { createCacheEntry, AI_CONSTANTS } from './types.js';

/**
 * AI Cache Service for managing model results and performance optimization
 */
export class AICache {
  constructor(maxSize = 1000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.hitCount = 0;
    this.missCount = 0;
    this.lastCleanup = Date.now();
    this.cleanupInterval = 300000; // 5 minutes
  }

  /**
   * Get cached result or generate new one
   */
  async getCachedResult(key, generator, ttl = AI_CONSTANTS.CACHE_TTL.INSIGHTS) {
    try {
      // Check if cleanup is needed
      this.performPeriodicCleanup();

      const cached = this.cache.get(key);
      
      if (cached && this.isValidCacheEntry(cached)) {
        this.hitCount++;
        return cached.data;
      }

      // Cache miss - generate new result
      this.missCount++;
      const result = await generator();
      
      // Store in cache
      this.set(key, result, ttl);
      
      return result;
    } catch (error) {
      console.error('Cache operation failed:', error);
      // Fallback to direct generation
      return await generator();
    }
  }

  /**
   * Set cache entry with TTL
   */
  set(key, data, ttl = AI_CONSTANTS.CACHE_TTL.INSIGHTS) {
    try {
      // Ensure cache size limit
      if (this.cache.size >= this.maxSize) {
        this.evictOldestEntries(Math.floor(this.maxSize * 0.1)); // Remove 10%
      }

      const entry = createCacheEntry(data, ttl);
      this.cache.set(key, entry);
      
      return true;
    } catch (error) {
      console.error('Failed to set cache entry:', error);
      return false;
    }
  }

  /**
   * Get cache entry
   */
  get(key) {
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.missCount++;
      return null;
    }

    if (!this.isValidCacheEntry(entry)) {
      this.cache.delete(key);
      this.missCount++;
      return null;
    }

    this.hitCount++;
    return entry.data;
  }

  /**
   * Check if cache entry is still valid
   */
  isValidCacheEntry(entry) {
    return entry && entry.expiresAt > Date.now();
  }

  /**
   * Generate cache key from input data
   */
  generateCacheKey(prefix, input) {
    try {
      const inputString = typeof input === 'string' ? input : JSON.stringify(input);
      const hash = this.simpleHash(inputString);
      return `${prefix}:${hash}`;
    } catch (error) {
      console.error('Failed to generate cache key:', error);
      return `${prefix}:${Date.now()}:${Math.random()}`;
    }
  }

  /**
   * Simple hash function for cache keys
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Clear expired entries
   */
  clearExpired() {
    const now = Date.now();
    let removedCount = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (!this.isValidCacheEntry(entry)) {
        this.cache.delete(key);
        removedCount++;
      }
    }

    return removedCount;
  }

  /**
   * Evict oldest entries to maintain size limit
   */
  evictOldestEntries(count) {
    const entries = Array.from(this.cache.entries());
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
    
    for (let i = 0; i < Math.min(count, entries.length); i++) {
      this.cache.delete(entries[i][0]);
    }
  }

  /**
   * Perform periodic cleanup
   */
  performPeriodicCleanup() {
    const now = Date.now();
    if (now - this.lastCleanup > this.cleanupInterval) {
      this.clearExpired();
      this.lastCleanup = now;
    }
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear();
    this.hitCount = 0;
    this.missCount = 0;
  }

  /**
   * Clear cache entries by prefix
   */
  clearByPrefix(prefix) {
    let removedCount = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
        removedCount++;
      }
    }
    return removedCount;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const totalRequests = this.hitCount + this.missCount;
    const hitRate = totalRequests > 0 ? (this.hitCount / totalRequests) * 100 : 0;
    
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitCount: this.hitCount,
      missCount: this.missCount,
      hitRate: hitRate.toFixed(2) + '%',
      memoryUsage: this.estimateMemoryUsage(),
      lastCleanup: new Date(this.lastCleanup).toISOString()
    };
  }

  /**
   * Estimate memory usage (rough calculation)
   */
  estimateMemoryUsage() {
    let totalSize = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      // Rough estimation: key size + data size
      totalSize += key.length * 2; // UTF-16 characters
      totalSize += JSON.stringify(entry).length * 2;
    }
    
    return {
      bytes: totalSize,
      mb: (totalSize / (1024 * 1024)).toFixed(2),
      entries: this.cache.size
    };
  }

  /**
   * Warm up cache with common queries
   */
  async warmUp(warmUpQueries = []) {
    const results = [];
    
    for (const query of warmUpQueries) {
      try {
        const result = await this.getCachedResult(
          query.key,
          query.generator,
          query.ttl
        );
        results.push({ key: query.key, success: true, result });
      } catch (error) {
        results.push({ key: query.key, success: false, error: error.message });
      }
    }
    
    return results;
  }

  /**
   * Export cache data for backup
   */
  exportCache() {
    const data = {};
    for (const [key, entry] of this.cache.entries()) {
      if (this.isValidCacheEntry(entry)) {
        data[key] = entry;
      }
    }
    return data;
  }

  /**
   * Import cache data from backup
   */
  importCache(data) {
    let importedCount = 0;
    
    for (const [key, entry] of Object.entries(data)) {
      if (this.isValidCacheEntry(entry)) {
        this.cache.set(key, entry);
        importedCount++;
      }
    }
    
    return importedCount;
  }

  /**
   * Get cache health status
   */
  getHealthStatus() {
    const stats = this.getStats();
    const hitRate = parseFloat(stats.hitRate);
    const memoryUsageMB = parseFloat(stats.memoryUsage.mb);
    
    let status = 'healthy';
    const issues = [];
    
    if (hitRate < 50) {
      status = 'degraded';
      issues.push('Low cache hit rate');
    }
    
    if (memoryUsageMB > 500) { // 500MB threshold
      status = 'degraded';
      issues.push('High memory usage');
    }
    
    if (stats.size >= this.maxSize * 0.9) {
      status = 'degraded';
      issues.push('Cache near capacity');
    }
    
    return {
      status,
      issues,
      stats,
      recommendations: this.getOptimizationRecommendations(stats)
    };
  }

  /**
   * Get optimization recommendations
   */
  getOptimizationRecommendations(stats) {
    const recommendations = [];
    const hitRate = parseFloat(stats.hitRate);
    
    if (hitRate < 30) {
      recommendations.push('Consider increasing cache TTL for frequently accessed data');
    }
    
    if (stats.size >= this.maxSize * 0.8) {
      recommendations.push('Consider increasing cache size or reducing TTL');
    }
    
    if (parseFloat(stats.memoryUsage.mb) > 200) {
      recommendations.push('Monitor memory usage and consider cache cleanup');
    }
    
    return recommendations;
  }
}

// Create singleton instance
export const aiCache = new AICache();

// Export cache utilities
export const cacheUtils = {
  /**
   * Create cache key for forecast requests
   */
  createForecastKey: (historicalData, horizonDays, frequency) => {
    return aiCache.generateCacheKey('forecast', {
      dataHash: aiCache.simpleHash(JSON.stringify(historicalData)),
      horizonDays,
      frequency
    });
  },

  /**
   * Create cache key for business insights
   */
  createInsightsKey: (businessData) => {
    return aiCache.generateCacheKey('insights', {
      dataHash: aiCache.simpleHash(JSON.stringify(businessData)),
      timestamp: Math.floor(Date.now() / (1000 * 60 * 30)) // 30-minute buckets
    });
  },

  /**
   * Create cache key for sentiment analysis
   */
  createSentimentKey: (texts) => {
    return aiCache.generateCacheKey('sentiment', {
      textHash: aiCache.simpleHash(JSON.stringify(texts)),
      count: texts.length
    });
  },

  /**
   * Create cache key for customer segmentation
   */
  createSegmentationKey: (customerData, criteria) => {
    return aiCache.generateCacheKey('segmentation', {
      dataHash: aiCache.simpleHash(JSON.stringify(customerData)),
      criteria: aiCache.simpleHash(JSON.stringify(criteria))
    });
  }
};