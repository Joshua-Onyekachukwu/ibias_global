import React from 'react';
import { Check, X, AlertTriangle, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const PlanFeatureComparison = ({ plans, currentPlan, onSelectPlan }) => {
  const allFeatures = Array.from(
    new Set(
      plans.flatMap(plan => [
        ...plan.features,
        ...(plan.limitations || [])
      ])
    )
  );

  const featureCategories = [
    { name: 'Analytics', features: allFeatures.filter(f => f.includes('analytics') || f.includes('report') || f.includes('dashboard')) },
    { name: 'Integrations', features: allFeatures.filter(f => f.includes('integration') || f.includes('connect')) },
    { name: 'Support', features: allFeatures.filter(f => f.includes('support') || f.includes('training') || f.includes('manager')) },
    { name: 'Team', features: allFeatures.filter(f => f.includes('team') || f.includes('user') || f.includes('collaboration')) },
    { name: 'Data', features: allFeatures.filter(f => f.includes('data') || f.includes('point')) },
    { name: 'Other', features: allFeatures.filter(f => 
      !f.includes('analytics') && !f.includes('report') && !f.includes('dashboard') &&
      !f.includes('integration') && !f.includes('connect') &&
      !f.includes('support') && !f.includes('training') && !f.includes('manager') &&
      !f.includes('team') && !f.includes('user') && !f.includes('collaboration') &&
      !f.includes('data') && !f.includes('point')
    ) }
  ];

  const planHasFeature = (plan, feature) => {
    return plan.features.includes(feature);
  };

  const planHasLimitation = (plan, feature) => {
    return plan.limitations && plan.limitations.includes(feature);
  };

  return (
    <div className="mt-12 overflow-x-auto">
      <div className="inline-block min-w-full">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/3">
                Feature
              </th>
              {plans.map((plan) => (
                <th key={plan.id} className="py-3 px-6 text-center">
                  <div className={`text-lg font-bold ${
                    plan.popular 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-900 dark:text-white'
                  }`}>
                    {plan.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    ${plan.price.monthly}/mo
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {featureCategories.map((category) => (
              category.features.length > 0 && (
                <React.Fragment key={category.name}>
                  <tr className="bg-gray-50 dark:bg-gray-700">
                    <td colSpan={plans.length + 1} className="py-2 px-6 text-sm font-medium text-gray-900 dark:text-white">
                      {category.name}
                    </td>
                  </tr>
                  {category.features.map((feature, featureIndex) => (
                    <tr key={featureIndex} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-4 px-6 text-sm text-gray-700 dark:text-gray-300">
                        {feature}
                      </td>
                      {plans.map((plan) => (
                        <td key={`${plan.id}-${featureIndex}`} className="py-4 px-6 text-center">
                          {planHasFeature(plan, feature) ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : planHasLimitation(plan, feature) ? (
                            <X className="h-5 w-5 text-red-500 mx-auto" />
                          ) : (
                            <div className="h-5 w-5 border-2 border-gray-300 dark:border-gray-600 rounded-full mx-auto"></div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              )
            ))}
            <tr>
              <td className="py-4 px-6"></td>
              {plans.map((plan) => (
                <td key={`${plan.id}-action`} className="py-4 px-6 text-center">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onSelectPlan(plan.id)}
                    disabled={plan.id === currentPlan}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                      plan.id === currentPlan
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : plan.popular
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
                    }`}
                  >
                    {plan.id === currentPlan ? 'Current Plan' : `Choose ${plan.name}`}
                  </motion.button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start">
          <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
          <div>
            <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-1">Need a custom plan?</h4>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Contact our sales team for a tailored solution that meets your specific business needs.
            </p>
            <a 
              href="mailto:sales@ibias.com" 
              className="inline-flex items-center mt-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Contact Sales
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanFeatureComparison;