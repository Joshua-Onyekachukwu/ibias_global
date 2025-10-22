import performanceMonitor from './performanceMonitor';

class DataValidationService {
  constructor() {
    this.validationRules = new Map();
    this.errorLog = [];
    this.setupValidationRules();
  }

  setupValidationRules() {
    // Revenue validation rules
    this.validationRules.set('revenue', {
      type: 'number',
      min: 0,
      max: 10000000,
      required: true,
      format: 'currency'
    });

    // Customer count validation
    this.validationRules.set('customers', {
      type: 'number',
      min: 0,
      max: 1000000,
      required: true,
      format: 'integer'
    });

    // Conversion rate validation
    this.validationRules.set('conversionRate', {
      type: 'number',
      min: 0,
      max: 100,
      required: true,
      format: 'percentage'
    });

    // Growth rate validation
    this.validationRules.set('growthRate', {
      type: 'number',
      min: -100,
      max: 1000,
      required: false,
      format: 'percentage'
    });

    // Analytics data validation
    this.validationRules.set('analytics', {
      type: 'object',
      required: true,
      properties: {
        revenue: { ref: 'revenue' },
        customers: { ref: 'customers' },
        conversionRate: { ref: 'conversionRate' }
      }
    });
  }

  validateData(data, type) {
    const startTime = performanceMonitor.startTiming(`validation-${type}`);
    
    try {
      const rule = this.validationRules.get(type);
      if (!rule) return { isValid: true, errors: [], warnings: [] };

      const errors = [];
      const warnings = [];

      // Object validation
      if (rule.type === 'object') {
        if (!data || typeof data !== 'object') {
          errors.push(`${type} must be an object`);
          return { isValid: false, errors, warnings };
        }

        // Validate required properties
        if (rule.properties) {
          for (const [propName, propRule] of Object.entries(rule.properties)) {
            if (propRule.required && (data[propName] === undefined || data[propName] === null)) {
              errors.push(`${propName} is required in ${type}`);
            }

            // Validate property using referenced rule
            if (propRule.ref && data[propName] !== undefined) {
              const refRule = this.validationRules.get(propRule.ref);
              if (refRule) {
                const propValidation = this.validateProperty(propName, data[propName], refRule);
                errors.push(...propValidation.errors);
                warnings.push(...propValidation.warnings);
              }
            }
          }
        }

        return { 
          isValid: errors.length === 0, 
          errors, 
          warnings 
        };
      }

      // Simple property validation
      const value = data[type];
      const propertyValidation = this.validateProperty(type, value, rule);
      
      return propertyValidation;
    } catch (error) {
      console.error('Validation error:', error);
      return { 
        isValid: false, 
        errors: ['Validation process failed'], 
        warnings: [] 
      };
    } finally {
      performanceMonitor.endTiming(`validation-${type}`, startTime);
    }
  }

  validateProperty(name, value, rule) {
    const errors = [];
    const warnings = [];

    // Check if required
    if (rule.required && (value === null || value === undefined)) {
      errors.push(`${name} is required`);
      return { isValid: false, errors, warnings };
    }

    // Skip further validation if value is not provided and not required
    if (value === null || value === undefined) {
      return { isValid: true, errors, warnings };
    }

    // Check type
    if (rule.type === 'number' && typeof value !== 'number') {
      errors.push(`${name} must be a number`);
    }

    // Check range for numbers
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(`${name} must be at least ${rule.min}`);
      }

      if (rule.max !== undefined && value > rule.max) {
        errors.push(`${name} must be at most ${rule.max}`);
      }

      // Format-specific validations
      if (rule.format === 'percentage' && (value < 0 || value > 100)) {
        warnings.push(`${name} is outside normal percentage range (0-100%)`);
      }

      if (rule.format === 'currency' && value < 0) {
        warnings.push(`${name} is negative, which is unusual for currency values`);
      }
    }

    // Check for anomalies
    const anomalies = this.detectAnomalies(name, value);
    if (anomalies.length > 0) {
      warnings.push(...anomalies);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  detectAnomalies(name, value) {
    const warnings = [];
    
    // Simple anomaly detection based on historical data
    const historicalData = this.getHistoricalData(name);
    
    if (historicalData.length > 0) {
      const average = historicalData.reduce((sum, val) => sum + val, 0) / historicalData.length;
      const standardDeviation = Math.sqrt(
        historicalData.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / historicalData.length
      );

      // Check for outliers (more than 3 standard deviations from mean)
      if (Math.abs(value - average) > 3 * standardDeviation) {
        warnings.push(`${name} value ${value} is unusually ${value > average ? 'high' : 'low'} compared to historical data`);
      }

      // Check for sudden spikes or drops
      const lastValue = historicalData[historicalData.length - 1];
      if (lastValue) {
        const changePercent = Math.abs((value - lastValue) / lastValue) * 100;
        
        if (changePercent > 50) {
          warnings.push(`${name} has changed by ${changePercent.toFixed(1)}% since last update`);
        }
      }
    }

    return warnings;
  }

  getHistoricalData(name) {
    // In production, fetch from database
    // For now, return mock historical data
    const mockData = {
      revenue: [95000, 98000, 102000, 105000, 110000],
      customers: [2200, 2300, 2400, 2500, 2600],
      conversionRate: [3.0, 3.1, 3.2, 3.3, 3.4]
    };
    
    return mockData[name] || [];
  }

  logError(error, context) {
    const errorEntry = {
      timestamp: new Date().toISOString(),
      error: error.message,
      context,
      stack: error.stack
    };
    
    this.errorLog.push(errorEntry);
    console.error('Data validation error:', errorEntry);
    
    // In production, send to monitoring service
    // this.sendToMonitoring(errorEntry);
  }

  sendToMonitoring(errorEntry) {
    // Implement monitoring service integration
    console.log('Sending to monitoring:', errorEntry);
  }

  getValidationSummary() {
    return {
      totalErrors: this.errorLog.length,
      recentErrors: this.errorLog.filter(error => 
        new Date(error.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      ).length,
      errorTypes: [...new Set(this.errorLog.map(error => error.context?.type))],
      lastError: this.errorLog[this.errorLog.length - 1]
    };
  }
}

export default new DataValidationService();