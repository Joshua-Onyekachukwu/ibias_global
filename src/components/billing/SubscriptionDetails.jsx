import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  RefreshCw,
  Download,
  Shield
} from 'lucide-react';

const SubscriptionDetails = ({ subscription, plan, onDownloadInvoice, onCancelSubscription }) => {
  if (!subscription) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div className="text-center py-8">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Active Subscription
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            You don't have an active subscription. Upgrade to access premium features.
          </p>
        </div>
      </motion.div>
    );
  }

  const expirationDate = new Date(subscription.expirationDate);
  const startDate = new Date(subscription.latestPurchaseDate);
  const isExpiringSoon = expirationDate.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000; // 7 days
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Subscription Details
        </h3>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          subscription.isActive 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
        }`}>
          {subscription.isActive ? 'Active' : 'Inactive'}
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <Calendar className="h-5 w-5 text-gray-400 mr-2" />
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                Billing Period
              </h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Start Date</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {startDate.toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Next Billing Date</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {expirationDate.toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Billing Cycle</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {subscription.periodType === 'MONTHLY' ? 'Monthly' : 
                   subscription.periodType === 'ANNUAL' ? 'Yearly' : 
                   subscription.periodType}
                </span>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <CreditCard className="h-5 w-5 text-gray-400 mr-2" />
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                Payment Details
              </h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Plan</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {plan?.name || 'Unknown Plan'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Amount</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  ${plan?.price[subscription.periodType === 'MONTHLY' ? 'monthly' : 'yearly'] || '0.00'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Payment Method</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  •••• 4242
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Status Information */}
        <div className={`p-4 rounded-lg border ${
          subscription.isActive && !subscription.willRenew
            ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
            : subscription.isActive
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-start">
            {subscription.isActive && !subscription.willRenew ? (
              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 mr-3" />
            ) : subscription.isActive ? (
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3" />
            )}
            
            <div>
              <h4 className={`font-medium mb-1 ${
                subscription.isActive && !subscription.willRenew
                  ? 'text-yellow-800 dark:text-yellow-300'
                  : subscription.isActive
                  ? 'text-green-800 dark:text-green-300'
                  : 'text-red-800 dark:text-red-300'
              }`}>
                {subscription.isActive && !subscription.willRenew
                  ? 'Subscription Canceling'
                  : subscription.isActive
                  ? 'Subscription Active'
                  : 'Subscription Inactive'}
              </h4>
              
              <p className={`text-sm ${
                subscription.isActive && !subscription.willRenew
                  ? 'text-yellow-700 dark:text-yellow-200'
                  : subscription.isActive
                  ? 'text-green-700 dark:text-green-200'
                  : 'text-red-700 dark:text-red-200'
              }`}>
                {subscription.isActive && !subscription.willRenew
                  ? `Your subscription will end on ${expirationDate.toLocaleDateString()}. You'll still have access until then.`
                  : subscription.isActive
                  ? isExpiringSoon
                    ? `Your subscription will renew on ${expirationDate.toLocaleDateString()}. Your payment method will be charged automatically.`
                    : `Your subscription is active and will renew automatically.`
                  : 'Your subscription has ended. Upgrade to regain access to premium features.'}
              </p>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onDownloadInvoice}
            className="flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Invoice
          </button>
          
          {subscription.isActive && subscription.willRenew && (
            <button
              onClick={onCancelSubscription}
              className="flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-700 border border-red-300 dark:border-red-700 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Cancel Subscription
            </button>
          )}
          
          {!subscription.isActive && (
            <button
              className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Renew Subscription
            </button>
          )}
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Clock className="h-4 w-4 mr-2" />
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>
    </motion.div>
  );
};

export default SubscriptionDetails;