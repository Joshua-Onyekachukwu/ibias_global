import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { useDataValidation } from '../../hooks/useDataValidation';
import DataValidationIndicator from './DataValidationIndicator';

const EnhancedKPICard = ({ title, value, change, trend, icon: Icon, color, dataType, rawData }) => {
  const validation = useDataValidation(rawData, dataType);

  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    orange: 'bg-orange-500',
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500'
  };

  const gradientClasses = {
    blue: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/30',
    green: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/30',
    purple: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/30',
    red: 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/30',
    yellow: 'from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-900/30',
    orange: 'from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-900/30',
    indigo: 'from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-900/30',
    emerald: 'from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-900/30',
    amber: 'from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-900/30'
  };

  const trendColor = trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const TrendIcon = trend === 'up' ? ArrowUpRight : ArrowDownRight;

  const hasIssues = !validation.isValid || validation.warnings.length > 0;

  return (
    <motion.div 
      className={`bg-gradient-to-br ${gradientClasses[color]} rounded-xl shadow-sm border-2 transition-all duration-300 p-6 hover:shadow-lg group ${
        hasIssues ? 'border-yellow-200 dark:border-yellow-800' : 'border-gray-200 dark:border-gray-700'
      }`}
      layout
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
          {hasIssues && (
            <AlertTriangle className="h-4 w-4 text-yellow-500 ml-2" />
          )}
        </div>
        <DataValidationIndicator 
          validationResult={validation}
          isValidating={validation.isValidating}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
            {value}
          </p>
          <div className="flex items-center">
            <TrendIcon className={`h-4 w-4 mr-1 ${trendColor}`} />
            <span className={`text-sm font-medium ${trendColor}`}>
              {Math.abs(change)}%
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
              vs last month
            </span>
          </div>
        </div>
        <div className={`p-4 rounded-xl ${colorClasses[color]} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <motion.div 
          className={`h-2 rounded-full ${colorClasses[color]} transition-all duration-500`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(Math.abs(change) * 5, 100)}%` }}
          transition={{ duration: 1, delay: 0.5 }}
        />
      </div>

      {/* Data quality indicator */}
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-gray-500 dark:text-gray-400">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
        <div className={`px-2 py-1 rounded-full ${
          validation.isValid 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
        }`}>
          {validation.isValid ? 'Valid' : 'Issues'}
        </div>
      </div>
    </motion.div>
  );
};

EnhancedKPICard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  change: PropTypes.number.isRequired,
  trend: PropTypes.oneOf(['up', 'down']).isRequired,
  icon: PropTypes.elementType.isRequired,
  color: PropTypes.oneOf(['blue', 'green', 'purple', 'red', 'yellow', 'orange', 'indigo', 'emerald', 'amber']).isRequired,
  dataType: PropTypes.string.isRequired,
  rawData: PropTypes.object.isRequired
};

export default React.memo(EnhancedKPICard);