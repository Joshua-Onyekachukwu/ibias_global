import React from 'react';
import { Activity, Clock, Database, Zap, Sparkles, Server, Cpu } from 'lucide-react';
import PropTypes from 'prop-types';
import { usePerformanceMetrics } from '../../hooks/useDataValidation';
import { motion } from 'framer-motion';

const PerformanceMetrics = ({ className = '' }) => {
  const { metrics, isLoading } = usePerformanceMetrics();

  if (isLoading || !metrics.metrics) {
    return (
      <div className={`bg-gray-50 dark:bg-gray-800 rounded-lg p-4 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const formatDuration = (ms) => {
    if (!ms) return 'N/A';
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatBytes = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)}MB`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={`bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 ${className} hover:shadow-md transition-all duration-300`}
    >
      <div className="flex items-center mb-4">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg mr-3 shadow-md">
          <Activity className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Performance Metrics
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Real-time system performance
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg hover:shadow-sm transition-all duration-300">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-blue-500 mr-2" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Render Time</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-white">
              {metrics.metrics['dashboard-render']?.latest ? 
                formatDuration(metrics.metrics['dashboard-render'].latest) : 'N/A'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg hover:shadow-sm transition-all duration-300">
            <div className="flex items-center">
              <Database className="h-4 w-4 text-purple-500 mr-2" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Data Load</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-white">
              {metrics.metrics['data-fetch']?.latest ? 
                formatDuration(metrics.metrics['data-fetch'].latest) : 'N/A'}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg hover:shadow-sm transition-all duration-300">
            <div className="flex items-center">
              <Cpu className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Memory</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-white">
              {formatBytes(metrics.memory?.used)}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg hover:shadow-sm transition-all duration-300">
            <div className="flex items-center">
              <Server className="h-4 w-4 text-amber-500 mr-2" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Cache Hit</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-white">
              {metrics.cache?.hitRate?.toFixed(1) || 0}%
            </span>
          </div>
        </div>
      </div>

      {metrics.memory && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
            <span>Memory Usage</span>
            <span>{((metrics.memory.used / metrics.memory.total) * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(metrics.memory.used / metrics.memory.total) * 100}%` }}
            >
              <div className="w-full h-full bg-white/20 animate-pulse"></div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

PerformanceMetrics.propTypes = {
  className: PropTypes.string
};

export default React.memo(PerformanceMetrics);