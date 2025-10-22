import performanceMonitor from '../services/performanceMonitor';

class ErrorHandler {
  constructor() {
    this.errors = [];
    this.maxErrors = 100; // Maximum number of errors to store
    this.setupGlobalHandlers();
  }

  setupGlobalHandlers() {
    if (typeof window !== 'undefined') {
      // Handle unhandled promise rejections
      window.addEventListener('unhandledrejection', (event) => {
        this.captureError(event.reason, { type: 'unhandledRejection' });
      });

      // Handle global errors
      window.addEventListener('error', (event) => {
        this.captureError(event.error || new Error(event.message), { 
          type: 'globalError',
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        });
        
        // Prevent the error from bubbling up
        event.preventDefault();
      });
    }
  }

  /**
   * Capture and log an error
   * @param {Error} error - The error object
   * @param {Object} context - Additional context about the error
   */
  captureError(error, context = {}) {
    const errorInfo = {
      message: error.message || 'Unknown error',
      stack: error.stack,
      timestamp: new Date().toISOString(),
      context: {
        ...context,
        url: typeof window !== 'undefined' ? window.location.href : null,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null
      }
    };

    // Add to local error log
    this.errors.unshift(errorInfo);
    
    // Trim error log if it gets too large
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(0, this.maxErrors);
    }

    // Log to console
    console.error('Error captured:', errorInfo);

    // Record metric
    performanceMonitor.recordMetric('error-count', 1);

    // In production, send to error tracking service
    this.sendToErrorService(errorInfo);

    return errorInfo;
  }

  /**
   * Send error to external error tracking service
   * @param {Object} errorInfo - Information about the error
   */
  sendToErrorService(errorInfo) {
    // In production, implement integration with error tracking service
    // Example: Sentry, LogRocket, etc.
    if (import.meta.env.PROD) {
      console.log('Would send to error service in production:', errorInfo);
    }
  }

  /**
   * Get all captured errors
   * @returns {Array} List of captured errors
   */
  getErrors() {
    return [...this.errors];
  }

  /**
   * Clear all captured errors
   */
  clearErrors() {
    this.errors = [];
  }

  /**
   * Create a wrapped version of a function that catches errors
   * @param {Function} fn - The function to wrap
   * @param {Object} context - Additional context about the function
   * @returns {Function} The wrapped function
   */
  withErrorHandling(fn, context = {}) {
    return (...args) => {
      try {
        const result = fn(...args);
        
        // Handle promises
        if (result && typeof result.catch === 'function') {
          return result.catch(error => {
            this.captureError(error, context);
            throw error; // Re-throw to allow further handling
          });
        }
        
        return result;
      } catch (error) {
        this.captureError(error, context);
        throw error; // Re-throw to allow further handling
      }
    };
  }
}

export default new ErrorHandler();