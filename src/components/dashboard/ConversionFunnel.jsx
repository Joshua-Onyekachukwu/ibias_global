import React, { useState } from 'react';
import { TrendingDown, Users, ShoppingCart, CreditCard, CheckCircle, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

const ConversionFunnel = () => {
  const [timeframe, setTimeframe] = useState('30d');

  const funnelData = {
    '7d': [
      { stage: 'Visitors', count: 12500, percentage: 100, icon: Users, color: 'blue' },
      { stage: 'Product Views', count: 8750, percentage: 70, icon: ShoppingCart, color: 'indigo' },
      { stage: 'Add to Cart', count: 3500, percentage: 28, icon: ShoppingCart, color: 'purple' },
      { stage: 'Checkout Started', count: 1750, percentage: 14, icon: CreditCard, color: 'pink' },
      { stage: 'Payment Completed', count: 525, percentage: 4.2, icon: CheckCircle, color: 'green' }
    ],
    '30d': [
      { stage: 'Visitors', count: 45000, percentage: 100, icon: Users, color: 'blue' },
      { stage: 'Product Views', count: 29250, percentage: 65, icon: ShoppingCart, color: 'indigo' },
      { stage: 'Add to Cart', count: 11700, percentage: 26, icon: ShoppingCart, color: 'purple' },
      { stage: 'Checkout Started', count: 5850, percentage: 13, icon: CreditCard, color: 'pink' },
      { stage: 'Payment Completed', count: 1755, percentage: 3.9, icon: CheckCircle, color: 'green' }
    ],
    '90d': [
      { stage: 'Visitors', count: 135000, percentage: 100, icon: Users, color: 'blue' },
      { stage: 'Product Views', count: 87750, percentage: 65, icon: ShoppingCart, color: 'indigo' },
      { stage: 'Add to Cart', count: 35100, percentage: 26, icon: ShoppingCart, color: 'purple' },
      { stage: 'Checkout Started', count: 17550, percentage: 13, icon: CreditCard, color: 'pink' },
      { stage: 'Payment Completed', count: 5265, percentage: 3.9, icon: CheckCircle, color: 'green' }
    ]
  };

  const currentData = funnelData[timeframe];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      indigo: 'from-indigo-500 to-indigo-600',
      purple: 'from-purple-500 to-purple-600',
      pink: 'from-pink-500 to-pink-600',
      green: 'from-green-500 to-green-600'
    };
    return colors[color] || colors.blue;
  };

  const getDropoffRate = (index) => {
    if (index === 0) return null;
    const current = currentData[index].percentage;
    const previous = currentData[index - 1].percentage;
    return ((previous - current) / previous * 100).toFixed(1);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-2 rounded-lg mr-3">
            <TrendingDown className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Conversion Funnel
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Customer journey from visitor to purchase
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div className="space-y-4">
        {currentData.map((stage, index) => (
          <motion.div
            key={stage.stage}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="relative"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${getColorClasses(stage.color)} mr-3`}>
                  <stage.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stage.stage}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {stage.count.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-white min-w-[3rem] text-right">
                  {stage.percentage}%
                </span>
              </div>
            </div>
            
            <div className="relative">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <motion.div
                  className={`bg-gradient-to-r ${getColorClasses(stage.color)} h-4 rounded-full transition-all duration-1000 relative overflow-hidden`}
                  style={{ width: `${stage.percentage}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${stage.percentage}%` }}
                  transition={{ duration: 1, delay: index * 0.2 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                </motion.div>
              </div>
            </div>
            
            {/* Dropoff indicator */}
            {getDropoffRate(index) && (
              <div className="absolute right-0 -bottom-2">
                <div className="bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs px-2 py-1 rounded-full font-medium">
                  -{getDropoffRate(index)}% dropoff
                </div>
              </div>
            )}
            
            {/* Spacing for dropoff indicator */}
            {index < currentData.length - 1 && (
              <div className="h-4"></div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {currentData[currentData.length - 1].percentage}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Overall Conversion</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {currentData[2].percentage}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Add to Cart Rate</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {((currentData[4].count / currentData[3].count) * 100).toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Checkout Completion</div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
          💡 Optimization Opportunities
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Improve product page engagement to increase cart additions</li>
          <li>• Optimize checkout flow to reduce abandonment</li>
          <li>• Implement exit-intent popups for cart recovery</li>
        </ul>
      </div>
    </div>
  );
};

export default ConversionFunnel;