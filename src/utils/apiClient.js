import performanceMonitor from '../services/performanceMonitor';

class ApiClient {
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || '';
    this.cache = new Map();
    this.pendingRequests = new Map();
  }

  async request(endpoint, options = {}) {
    const { method = 'GET', body, headers = {}, cache = false, cacheTTL = 300000 } = options;
    
    const url = this.baseUrl + endpoint;
    const cacheKey = `${method}:${url}:${JSON.stringify(body)}`;
    
    // Return cached response if available and cache is enabled
    if (cache && method === 'GET') {
      const cachedResponse = this.getFromCache(cacheKey);
      if (cachedResponse) {
        return cachedResponse;
      }
    }

    // Deduplicate in-flight requests
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey);
    }

    const startTime = performanceMonitor.startTiming(`api-${method.toLowerCase()}`);
    
    const requestPromise = this.executeRequest(url, method, body, headers)
      .then(response => {
        // Cache successful GET responses
        if (cache && method === 'GET') {
          this.addToCache(cacheKey, response, cacheTTL);
        }
        
        performanceMonitor.endTiming(`api-${method.toLowerCase()}`, startTime);
        this.pendingRequests.delete(cacheKey);
        return response;
      })
      .catch(error => {
        performanceMonitor.endTiming(`api-${method.toLowerCase()}`, startTime);
        this.pendingRequests.delete(cacheKey);
        throw error;
      });
    
    this.pendingRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }

  async executeRequest(url, method, body, headers) {
    try {
      const requestOptions = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      };

      if (body) {
        requestOptions.body = JSON.stringify(body);
      }

      const response = await fetch(url, requestOptions);
      
      // Handle non-2xx responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      // Parse JSON response
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Cache management
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      performanceMonitor.recordMetric('api-cache-hits', 1);
      return cached.data;
    }
    performanceMonitor.recordMetric('api-cache-misses', 1);
    return null;
  }

  addToCache(key, data, ttl) {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttl
    });
  }

  clearCache(pattern = null) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Convenience methods
  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export default new ApiClient();