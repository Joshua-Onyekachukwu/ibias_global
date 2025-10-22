/**
 * Creates a memoized version of a function
 * @param {Function} fn - The function to memoize
 * @param {Function} keyFn - Optional function to generate cache key from arguments
 * @returns {Function} Memoized function
 */
export function memoize(fn, keyFn) {
  const cache = new Map();
  
  return function memoized(...args) {
    const key = keyFn ? keyFn(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn.apply(this, args);
    cache.set(key, result);
    
    return result;
  };
}

/**
 * Creates a memoized version of an async function with TTL
 * @param {Function} fn - The async function to memoize
 * @param {number} ttl - Time to live in milliseconds
 * @param {Function} keyFn - Optional function to generate cache key from arguments
 * @returns {Function} Memoized async function
 */
export function memoizeAsync(fn, ttl = 60000, keyFn) {
  const cache = new Map();
  const expirations = new Map();
  
  return async function memoizedAsync(...args) {
    const key = keyFn ? keyFn(...args) : JSON.stringify(args);
    
    const now = Date.now();
    if (cache.has(key) && expirations.get(key) > now) {
      return cache.get(key);
    }
    
    const result = await fn.apply(this, args);
    
    cache.set(key, result);
    expirations.set(key, now + ttl);
    
    return result;
  };
}

/**
 * Creates a debounced function that delays invoking the provided function
 * @param {Function} fn - The function to debounce
 * @param {number} wait - The number of milliseconds to delay
 * @returns {Function} Debounced function
 */
export function debounce(fn, wait = 300) {
  let timeout;
  
  return function debounced(...args) {
    const later = () => {
      clearTimeout(timeout);
      fn.apply(this, args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Creates a throttled function that only invokes the provided function at most once per specified interval
 * @param {Function} fn - The function to throttle
 * @param {number} limit - The time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(fn, limit = 300) {
  let inThrottle;
  
  return function throttled(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}