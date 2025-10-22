import { useState, useEffect, useCallback } from 'react';
import dataValidation from '../services/dataValidation';
import performanceMonitor from '../services/performanceMonitor';

export const useDataValidation = (data, type) => {
  const [validationResult, setValidationResult] = useState({
    isValid: true,
    errors: [],
    warnings: []
  });
  const [isValidating, setIsValidating] = useState(false);

  const validateData = useCallback(async () => {
    if (!data || !type) return;

    setIsValidating(true);
    const startTime = performanceMonitor.startTiming(`validation-${type}`);

    try {
      const result = dataValidation.validateData(data, type);
      setValidationResult(result);
      
      if (!result.isValid) {
        dataValidation.logError(
          new Error(`Validation failed for ${type}`),
          { type, data, errors: result.errors }
        );
      }
    } catch (error) {
      dataValidation.logError(error, { type, data });
      setValidationResult({
        isValid: false,
        errors: ['Validation process failed'],
        warnings: []
      });
    } finally {
      performanceMonitor.endTiming(`validation-${type}`, startTime);
      setIsValidating(false);
    }
  }, [JSON.stringify(data), type]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      validateData();
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [validateData]);

  return {
    ...validationResult,
    isValidating,
    revalidate: validateData
  };
};

export const usePerformanceMetrics = () => {
  const [metrics, setMetrics] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const refreshMetrics = useCallback(() => {
    setIsLoading(true);
    const report = performanceMonitor.getPerformanceReport();
    setMetrics(report);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshMetrics();
    const interval = setInterval(refreshMetrics, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [refreshMetrics]);

  return {
    metrics,
    isLoading,
    refreshMetrics
  };
};