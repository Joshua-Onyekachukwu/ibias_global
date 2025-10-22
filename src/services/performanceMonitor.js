class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.observers = [];
    this.setupPerformanceObserver();
  }

  setupPerformanceObserver() {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.recordMetric(entry.name, entry.duration);
          }
        });
        
        observer.observe({ entryTypes: ['measure', 'navigation'] });
        this.observers.push(observer);
      } catch (error) {
        console.error('Performance observer setup failed:', error);
      }
    }
  }

  startTiming(label) {
    if (typeof window !== 'undefined' && window.performance) {
      try {
        window.performance.mark(`${label}-start`);
      } catch (error) {
        console.error('Performance mark error:', error);
      }
    }
    return Date.now();
  }

  endTiming(label, startTime) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    if (typeof window !== 'undefined' && window.performance) {
      try {
        window.performance.mark(`${label}-end`);
        window.performance.measure(label, `${label}-start`, `${label}-end`);
      } catch (error) {
        console.error('Performance measure error:', error);
      }
    }
    
    this.recordMetric(label, duration);
    return duration;
  }

  recordMetric(name, value) {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const values = this.metrics.get(name);
    values.push({
      value,
      timestamp: Date.now()
    });
    
    // Keep only last 100 measurements
    if (values.length > 100) {
      values.shift();
    }
    
    this.metrics.set(name, values);
  }

  getMetricSummary(name) {
    const values = this.metrics.get(name) || [];
    if (values.length === 0) return null;
    
    const recentValues = values.map(v => v.value);
    const sum = recentValues.reduce((a, b) => a + b, 0);
    const avg = sum / recentValues.length;
    const min = Math.min(...recentValues);
    const max = Math.max(...recentValues);
    
    return {
      average: avg,
      min,
      max,
      count: recentValues.length,
      latest: recentValues[recentValues.length - 1]
    };
  }

  // Cache management
  setCache(key, data, ttl = 300000) { // 5 minutes default
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttl);
  }

  getCache(key) {
    const expiry = this.cacheExpiry.get(key);
    if (!expiry || Date.now() > expiry) {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  clearCache(pattern = null) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
          this.cacheExpiry.delete(key);
        }
      }
    } else {
      this.cache.clear();
      this.cacheExpiry.clear();
    }
  }

  // Memory usage monitoring
  getMemoryUsage() {
    if (typeof window !== 'undefined' && window.performance && window.performance.memory) {
      return {
        used: window.performance.memory.usedJSHeapSize,
        total: window.performance.memory.totalJSHeapSize,
        limit: window.performance.memory.jsHeapSizeLimit
      };
    }
    return null;
  }

  // Performance report
  getPerformanceReport() {
    const report = {
      timestamp: new Date().toISOString(),
      metrics: {},
      memory: this.getMemoryUsage(),
      cache: {
        size: this.cache.size,
        hitRate: this.calculateCacheHitRate()
      }
    };

    for (const [name, values] of this.metrics.entries()) {
      report.metrics[name] = this.getMetricSummary(name);
    }

    return report;
  }

  calculateCacheHitRate() {
    // Simplified cache hit rate calculation
    const hits = this.metrics.get('cache-hits') || [];
    const misses = this.metrics.get('cache-misses') || [];
    const totalRequests = hits.length + misses.length;
    
    return totalRequests > 0 ? (hits.length / totalRequests) * 100 : 0;
  }

  // Cleanup
  destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics.clear();
    this.cache.clear();
    this.cacheExpiry.clear();
  }
}

export default new PerformanceMonitor();