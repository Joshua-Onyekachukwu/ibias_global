import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Loader, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';

const DataValidationIndicator = ({ 
  validationResult = { isValid: true, errors: [], warnings: [] }, 
  isValidating = false, 
  className = '' 
}) => {
  const { isValid, errors = [], warnings = [] } = validationResult;

  const getStatusIcon = () => {
    if (isValidating) {
      return <Loader className="h-4 w-4 animate-spin text-blue-500" />;
    }
    
    if (!isValid) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    
    if (warnings.length > 0) {
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    }
    
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (isValidating) return 'Validating...';
    if (!isValid) return `${errors.length} error${errors.length > 1 ? 's' : ''}`;
    if (warnings.length > 0) return `${warnings.length} warning${warnings.length > 1 ? 's' : ''}`;
    return 'Valid';
  };

  const getStatusColor = () => {
    if (isValidating) return 'text-blue-600 dark:text-blue-400';
    if (!isValid) return 'text-red-600 dark:text-red-400';
    if (warnings.length > 0) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-green-600 dark:text-green-400';
  };

  return (
    <div className={`flex items-center space-x-2 ${className} group relative`}>
      {getStatusIcon()}
      <span className={`text-xs font-medium ${getStatusColor()}`}>
        {getStatusText()}
      </span>
      
      {(errors.length > 0 || warnings.length > 0) && (
        <div className="cursor-help">
          <Info className="h-3.5 w-3.5 text-gray-400" />
          
          <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            {errors.length > 0 && (
              <div className="mb-2">
                <div className="font-semibold text-red-300 mb-1">Errors:</div>
                <ul className="space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="text-red-200">• {error}</li>
                  ))}
                </ul>
              </div>
            )}
            {warnings.length > 0 && (
              <div>
                <div className="font-semibold text-yellow-300 mb-1">Warnings:</div>
                <ul className="space-y-1">
                  {warnings.map((warning, index) => (
                    <li key={index} className="text-yellow-200">• {warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

DataValidationIndicator.propTypes = {
  validationResult: PropTypes.shape({
    isValid: PropTypes.bool,
    errors: PropTypes.arrayOf(PropTypes.string),
    warnings: PropTypes.arrayOf(PropTypes.string)
  }),
  isValidating: PropTypes.bool,
  className: PropTypes.string
};



export default React.memo(DataValidationIndicator);