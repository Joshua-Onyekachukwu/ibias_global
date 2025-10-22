class ErrorHandler {
  constructor() {
    this.errors = [];
    this.maxErrors = 100;
    this.setupGlobalErrorHandling();
  }

  setupGlobalErrorHandling() {
    if (typeof window !== 'undefined') {
      window.addEventListener('error', (event) => {
        this.logError(event.error, {
          type: 'javascript',
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        });
      });

      window.addEventListener('unhandledrejection', (event) => {
        this.logError(event.reason, {
          type: 'promise',
          promise: event.promise
        });
      });
    }
  }

  logError(error, context = {}) {
    const errorEntry = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      message: error?.message || String(error),
      stack: error?.stack,
      context,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'unknown',
      url: typeof window !== 'undefined' ? window.location.href : 'unknown'
    };

    this.errors.push(errorEntry);

    // Keep only the last maxErrors entries
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', errorEntry);
    }

    // In production, you might want to send to an error tracking service
    // this.sendToErrorService(errorEntry);

    return errorEntry.id;
  }

  getErrors(limit = 10) {
    return this.errors.slice(-limit);
  }

  clearErrors() {
    this.errors = [];
  }

  getErrorStats() {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    const oneDayAgo = now - (24 * 60 * 60 * 1000);

    const recentErrors = this.errors.filter(error => 
      new Date(error.timestamp).getTime() > oneHourAgo
    );

    const dailyErrors = this.errors.filter(error => 
      new Date(error.timestamp).getTime() > oneDayAgo
    );

    return {
      total: this.errors.length,
      lastHour: recentErrors.length,
      lastDay: dailyErrors.length,
      mostCommon: this.getMostCommonErrors()
    };
  }

  getMostCommonErrors() {
    const errorCounts = {};
    
    this.errors.forEach(error => {
      const key = error.message || 'Unknown error';
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });

    return Object.entries(errorCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([message, count]) => ({ message, count }));
  }

  // Utility method for handling async operations
  async handleAsync(asyncFn, fallback = null) {
    try {
      return await asyncFn();
    } catch (error) {
      this.logError(error, { context: 'async-handler' });
      return fallback;
    }
  }

  // Utility method for handling sync operations
  handleSync(syncFn, fallback = null) {
    try {
      return syncFn();
    } catch (error) {
      this.logError(error, { context: 'sync-handler' });
      return fallback;
    }
  }
}

export default new ErrorHandler();