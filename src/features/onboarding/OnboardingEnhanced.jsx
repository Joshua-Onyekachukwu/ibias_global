import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, 
  ChevronLeft,
  ShoppingCart,
  Heart,
  Store,
  CreditCard,
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Zap,
  CheckCircle,
  Sparkles,
  Rocket,
  Brain,
  Globe,
  Shield,
  Clock,
  Award,
  Star,
  Building2,
  Stethoscope,
  Banknote,
  Lightbulb
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOnboarding } from '../../context/OnboardingContext';
import toast from 'react-hot-toast';

const OnboardingEnhanced = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const { updateUserProfile } = useAuth();
  const { onboardingData, updateOnboardingData, completeOnboarding } = useOnboarding();

  const steps = [
    {
      title: 'Choose Your Industry',
      description: 'Select the industry that best describes your business for personalized insights',
      component: IndustryStep,
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Connect Data Source',
      description: 'Choose your primary data source to start getting insights immediately',
      component: DataSourceStep,
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Set Business Goals',
      description: 'Tell us what you want to achieve so we can provide targeted recommendations',
      component: GoalsStep,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      title: 'Select Key Metrics',
      description: 'Choose the metrics that matter most to your business success',
      component: MetricsStep,
      color: 'from-amber-500 to-orange-500'
    },
    {
      title: 'Customize Experience',
      description: 'Set your preferences for notifications, reports, and dashboard layout',
      component: PreferencesStep,
      color: 'from-cyan-500 to-blue-500'
    },
    {
      title: 'Setup Complete',
      description: 'Your personalized IBIAS experience is ready to go!',
      component: CompletionStep,
      color: 'from-green-500 to-emerald-500'
    }
  ];

  const industries = [
    {
      id: 'ecommerce',
      name: 'E-commerce',
      icon: ShoppingCart,
      description: 'Online retail, marketplace, subscription commerce',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20',
      stats: '40% conversion boost',
      features: ['Cart abandonment analysis', 'Customer lifetime value', 'Product performance tracking']
    },
    {
      id: 'healthcare',
      name: 'Healthcare',
      icon: Stethoscope,
      description: 'Hospitals, clinics, telemedicine, medical devices',
      color: 'from-red-500 to-pink-500',
      bgColor: 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20',
      stats: '35% better outcomes',
      features: ['Patient analytics', 'Resource optimization', 'Outcome prediction']
    },
    {
      id: 'retail',
      name: 'Retail',
      icon: Building2,
      description: 'Brick-and-mortar stores, omnichannel retail',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20',
      stats: '50% traffic increase',
      features: ['Foot traffic analysis', 'Inventory optimization', 'Store performance']
    },
    {
      id: 'finance',
      name: 'Finance',
      icon: Banknote,
      description: 'Banking, fintech, insurance, investment',
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20',
      stats: '60% fraud reduction',
      features: ['Risk modeling', 'Fraud detection', 'Portfolio optimization']
    }
  ];

  const dataSources = [
    {
      id: 'shopify',
      name: 'Shopify',
      description: 'Connect your Shopify store for comprehensive e-commerce analytics',
      popular: true,
      icon: '🛍️',
      color: 'from-green-500 to-emerald-500',
      features: ['Sales tracking', 'Customer analytics', 'Inventory management']
    },
    {
      id: 'google-analytics',
      name: 'Google Analytics',
      description: 'Import website traffic and user behavior data',
      popular: true,
      icon: '📊',
      color: 'from-blue-500 to-indigo-500',
      features: ['Traffic analysis', 'Conversion tracking', 'User behavior']
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      description: 'Connect your CRM for customer relationship insights',
      icon: '🎯',
      color: 'from-orange-500 to-red-500',
      features: ['Contact management', 'Deal tracking', 'Email analytics']
    },
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Payment processing and financial analytics',
      icon: '💳',
      color: 'from-indigo-500 to-purple-500',
      features: ['Payment data', 'Revenue tracking', 'Customer billing']
    },
    {
      id: 'csv',
      name: 'CSV Upload',
      description: 'Upload your data using CSV files for custom analysis',
      icon: '📄',
      color: 'from-gray-500 to-gray-600',
      features: ['Custom data', 'Flexible import', 'Manual updates']
    },
    {
      id: 'api',
      name: 'Custom API',
      description: 'Connect via our REST API for custom integrations',
      icon: '🔌',
      color: 'from-purple-500 to-pink-500',
      features: ['Real-time data', 'Custom endpoints', 'Webhook support']
    }
  ];

  const businessGoals = [
    {
      id: 'reduce-churn',
      name: 'Reduce Customer Churn',
      icon: Users,
      description: 'Identify at-risk customers and implement retention strategies',
      color: 'from-red-500 to-pink-500',
      impact: 'Up to 25% churn reduction'
    },
    {
      id: 'increase-revenue',
      name: 'Increase Revenue',
      icon: DollarSign,
      description: 'Find opportunities to boost sales and optimize pricing',
      color: 'from-green-500 to-emerald-500',
      impact: 'Average 30% revenue growth'
    },
    {
      id: 'optimize-marketing',
      name: 'Optimize Marketing',
      icon: Target,
      description: 'Improve campaign performance and marketing ROI',
      color: 'from-blue-500 to-indigo-500',
      impact: '40% better campaign ROI'
    },
    {
      id: 'forecast-sales',
      name: 'Forecast Sales',
      icon: TrendingUp,
      description: 'Predict future sales trends and plan inventory',
      color: 'from-purple-500 to-pink-500',
      impact: '90% forecast accuracy'
    },
    {
      id: 'improve-operations',
      name: 'Improve Operations',
      icon: Zap,
      description: 'Optimize processes and operational efficiency',
      color: 'from-amber-500 to-orange-500',
      impact: '35% efficiency gains'
    },
    {
      id: 'enhance-security',
      name: 'Enhance Security',
      icon: Shield,
      description: 'Strengthen data protection and fraud detection',
      color: 'from-cyan-500 to-blue-500',
      impact: '80% threat reduction'
    }
  ];

  const metrics = [
    { id: 'revenue', name: 'Monthly Revenue', category: 'Financial', icon: DollarSign, priority: 'high' },
    { id: 'conversion-rate', name: 'Conversion Rate', category: 'Marketing', icon: Target, priority: 'high' },
    { id: 'customer-lifetime-value', name: 'Customer Lifetime Value', category: 'Customer', icon: Users, priority: 'medium' },
    { id: 'churn-rate', name: 'Churn Rate', category: 'Customer', icon: TrendingUp, priority: 'high' },
    { id: 'average-order-value', name: 'Average Order Value', category: 'Sales', icon: ShoppingCart, priority: 'medium' },
    { id: 'customer-acquisition-cost', name: 'Customer Acquisition Cost', category: 'Marketing', icon: Target, priority: 'medium' },
    { id: 'gross-margin', name: 'Gross Margin', category: 'Financial', icon: BarChart3, priority: 'high' },
    { id: 'inventory-turnover', name: 'Inventory Turnover', category: 'Operations', icon: Zap, priority: 'low' }
  ];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCompleteOnboarding = async () => {
    try {
      const result = await completeOnboarding();
      if (result.success) {
        toast.success('Welcome to IBIAS! Your personalized dashboard is ready.');
        navigate('/dashboard');
      } else {
        toast.error('Failed to complete onboarding. Please try again.');
      }
    } catch (error) {
      toast.error('An error occurred during setup. Please try again.');
    }
  };

  function IndustryStep() {
    return (
      <div className="space-y-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-3 text-sm font-medium text-blue-700 dark:text-blue-300 mb-4">
            <Rocket className="h-4 w-4 mr-2" />
            Industry Selection
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Choose your industry to get personalized insights, benchmarks, and AI recommendations
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {industries.map((industry) => (
            <motion.button
              key={industry.id}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateOnboardingData({ industry: industry.id })}
              className={`relative p-8 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden group ${
                onboardingData.industry === industry.id
                  ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-xl'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-lg'
              }`}
            >
              <div className="absolute top-4 right-4">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  onboardingData.industry === industry.id 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                  {industry.stats}
                </div>
              </div>
              
              <div className="flex items-center mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${industry.color} shadow-lg mr-4`}>
                  <industry.icon className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {industry.name}
                  </h3>
                  {onboardingData.industry === industry.id && (
                    <div className="flex items-center mt-1">
                      <CheckCircle className="h-4 w-4 text-blue-500 mr-1" />
                      <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </div>
              
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                {industry.description}
              </p>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Key Features:</h4>
                {industry.features.map((feature, index) => (
                  <div key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${industry.color} mr-2`}></div>
                    {feature}
                  </div>
                ))}
              </div>
              
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  function DataSourceStep() {
    return (
      <div className="space-y-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center rounded-full bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 px-6 py-3 text-sm font-medium text-purple-700 dark:text-purple-300 mb-4">
            <Globe className="h-4 w-4 mr-2" />
            Data Integration
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Connect your primary data source to start getting AI-powered insights immediately
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dataSources.map((source) => (
            <motion.button
              key={source.id}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateOnboardingData({ dataSource: source.id })}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left group ${
                onboardingData.dataSource === source.id
                  ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 shadow-xl'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-lg'
              }`}
            >
              {source.popular && (
                <div className="absolute -top-3 -right-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-3 py-1 rounded-full font-medium shadow-lg">
                  <Star className="h-3 w-3 inline mr-1" />
                  Popular
                </div>
              )}
              
              <div className="text-center">
                <div className="text-4xl mb-4">{source.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {source.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
                  {source.description}
                </p>

                <div className="space-y-1 mb-4">
                  {source.features.map((feature, index) => (
                    <div key={index} className="text-xs text-gray-500 dark:text-gray-400">
                      • {feature}
                    </div>
                  ))}
                </div>
                
                {onboardingData.dataSource === source.id && (
                  <div className="flex items-center justify-center mt-3">
                    <CheckCircle className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm text-purple-600 dark:text-purple-400 font-medium">Selected</span>
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  function GoalsStep() {
    const toggleGoal = (goalId) => {
      const currentGoals = onboardingData.businessGoals || [];
      if (currentGoals.includes(goalId)) {
        updateOnboardingData({
          businessGoals: currentGoals.filter(id => id !== goalId)
        });
      } else {
        updateOnboardingData({
          businessGoals: [...currentGoals, goalId]
        });
      }
    };

    return (
      <div className="space-y-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-900/20 dark:to-teal-900/20 px-6 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300 mb-4">
            <Target className="h-4 w-4 mr-2" />
            Business Goals
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Select your primary business objectives to receive targeted AI recommendations
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businessGoals.map((goal) => (
            <motion.button
              key={goal.id}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleGoal(goal.id)}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left group ${
                (onboardingData.businessGoals || []).includes(goal.id)
                  ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 shadow-xl'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-lg'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${goal.color} shadow-lg`}>
                  <goal.icon className="h-6 w-6 text-white" />
                </div>
                {(onboardingData.businessGoals || []).includes(goal.id) && (
                  <CheckCircle className="h-6 w-6 text-emerald-500" />
                )}
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {goal.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
                {goal.description}
              </p>
              
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-2">
                <div className="text-xs font-medium text-gray-600 dark:text-gray-400">Expected Impact:</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{goal.impact}</div>
              </div>
            </motion.button>
          ))}
        </div>
        
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {(onboardingData.businessGoals || []).length} goal{(onboardingData.businessGoals || []).length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    );
  }

  function MetricsStep() {
    const toggleMetric = (metricId) => {
      const currentMetrics = onboardingData.metrics || [];
      if (currentMetrics.includes(metricId)) {
        updateOnboardingData({
          metrics: currentMetrics.filter(id => id !== metricId)
        });
      } else {
        updateOnboardingData({
          metrics: [...currentMetrics, metricId]
        });
      }
    };

    const groupedMetrics = metrics.reduce((acc, metric) => {
      if (!acc[metric.category]) {
        acc[metric.category] = [];
      }
      acc[metric.category].push(metric);
      return acc;
    }, {});

    const categoryColors = {
      'Financial': 'from-green-500 to-emerald-500',
      'Marketing': 'from-blue-500 to-indigo-500',
      'Customer': 'from-purple-500 to-pink-500',
      'Sales': 'from-orange-500 to-red-500',
      'Operations': 'from-amber-500 to-yellow-500'
    };

    return (
      <div className="space-y-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 px-6 py-3 text-sm font-medium text-amber-700 dark:text-amber-300 mb-4">
            <BarChart3 className="h-4 w-4 mr-2" />
            Key Metrics
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Choose the metrics that matter most to your business success (recommended: 4-6 metrics)
          </p>
        </div>
        
        {Object.entries(groupedMetrics).map(([category, categoryMetrics]) => (
          <div key={category} className="space-y-4">
            <div className="flex items-center">
              <div className={`w-1 h-8 bg-gradient-to-b ${categoryColors[category]} rounded-full mr-4`}></div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {category}
              </h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {categoryMetrics.map((metric) => (
                <motion.button
                  key={metric.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleMetric(metric.id)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 text-left flex items-center justify-between ${
                    (onboardingData.metrics || []).includes(metric.id)
                      ? 'border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-lg'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${categoryColors[category]} mr-3`}>
                      <metric.icon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {metric.name}
                      </span>
                      {metric.priority === 'high' && (
                        <span className="ml-2 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 text-xs px-2 py-1 rounded-full">
                          High Priority
                        </span>
                      )}
                    </div>
                  </div>
                  {(onboardingData.metrics || []).includes(metric.id) && (
                    <CheckCircle className="h-5 w-5 text-amber-500" />
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
        
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {(onboardingData.metrics || []).length} metric{(onboardingData.metrics || []).length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    );
  }

  function PreferencesStep() {
    const updatePreferences = (key, value) => {
      updateOnboardingData({
        preferences: {
          ...onboardingData.preferences,
          [key]: value
        }
      });
    };

    return (
      <div className="space-y-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center rounded-full bg-gradient-to-r from-cyan-100 to-blue-100 dark:from-cyan-900/20 dark:to-blue-900/20 px-6 py-3 text-sm font-medium text-cyan-700 dark:text-cyan-300 mb-4">
            <Lightbulb className="h-4 w-4 mr-2" />
            Customize Experience
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Set your preferences to personalize your IBIAS experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Dashboard Layout
              </label>
              <div className="space-y-2">
                {[
                  { value: 'default', label: 'Default Grid', description: 'Balanced layout with key metrics' },
                  { value: 'compact', label: 'Compact View', description: 'More widgets in less space' },
                  { value: 'detailed', label: 'Detailed View', description: 'Larger widgets with more data' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => updatePreferences('dashboardLayout', option.value)}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                      onboardingData.preferences?.dashboardLayout === option.value
                        ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{option.label}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Report Frequency
              </label>
              <div className="space-y-2">
                {[
                  { value: 'daily', label: 'Daily Reports', description: 'Get insights every day' },
                  { value: 'weekly', label: 'Weekly Reports', description: 'Weekly summary and trends' },
                  { value: 'monthly', label: 'Monthly Reports', description: 'Comprehensive monthly analysis' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => updatePreferences('reportFrequency', option.value)}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                      onboardingData.preferences?.reportFrequency === option.value
                        ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{option.label}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Notification Types
              </label>
              <div className="space-y-3">
                {[
                  { value: 'insights', label: 'AI Insights', description: 'New insights and recommendations' },
                  { value: 'alerts', label: 'Performance Alerts', description: 'Important metric changes' },
                  { value: 'reports', label: 'Report Updates', description: 'When new reports are ready' },
                  { value: 'integrations', label: 'Integration Status', description: 'Data sync notifications' }
                ].map((option) => (
                  <label key={option.value} className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(onboardingData.preferences?.notificationTypes || []).includes(option.value)}
                      onChange={(e) => {
                        const current = onboardingData.preferences?.notificationTypes || [];
                        const updated = e.target.checked
                          ? [...current, option.value]
                          : current.filter(type => type !== option.value);
                        updatePreferences('notificationTypes', updated);
                      }}
                      className="mt-1 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{option.label}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{option.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Timezone
              </label>
              <select
                value={onboardingData.preferences?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone}
                onChange={(e) => updatePreferences('timezone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Europe/Paris">Paris</option>
                <option value="Asia/Tokyo">Tokyo</option>
                <option value="Asia/Shanghai">Shanghai</option>
                <option value="Australia/Sydney">Sydney</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function CompletionStep() {
    return (
      <div className="text-center space-y-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="mx-auto w-32 h-32 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-2xl"
        >
          <CheckCircle className="h-16 w-16 text-white" />
        </motion.div>
        
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            🎉 Your IBIAS Experience is Ready!
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto leading-relaxed">
            We've personalized your dashboard based on your selections. Your AI-powered business intelligence platform is now configured and ready to deliver insights.
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 max-w-3xl mx-auto shadow-lg">
          <h3 className="font-bold text-gray-900 dark:text-white mb-6 text-xl flex items-center justify-center">
            <Award className="h-6 w-6 mr-2 text-yellow-500" />
            Your Personalized Setup
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Store className="h-4 w-4 mr-2" />
                  Industry:
                </span>
                <span className="text-gray-900 dark:text-white font-medium capitalize">
                  {industries.find(i => i.id === onboardingData.industry)?.name || 'Not selected'}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  Data Source:
                </span>
                <span className="text-gray-900 dark:text-white font-medium capitalize">
                  {dataSources.find(d => d.id === onboardingData.dataSource)?.name || 'Not selected'}
                </span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Goals:
                </span>
                <span className="text-gray-900 dark:text-white font-medium">
                  {(onboardingData.businessGoals || []).length} selected
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Metrics:
                </span>
                <span className="text-gray-900 dark:text-white font-medium">
                  {(onboardingData.metrics || []).length} selected
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-green-500" />
            Setup completed
          </div>
          <div className="flex items-center">
            <Shield className="h-4 w-4 mr-2 text-blue-500" />
            Data secured
          </div>
          <div className="flex items-center">
            <Brain className="h-4 w-4 mr-2 text-purple-500" />
            AI ready
          </div>
        </div>
      </div>
    );
  }

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-800 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Enhanced Progress Bar */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}
              >
                <motion.div 
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    index <= currentStep
                      ? `bg-gradient-to-r ${step.color} border-transparent text-white shadow-lg`
                      : 'border-gray-300 dark:border-gray-600 text-gray-400 bg-white dark:bg-gray-800'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  {index < currentStep ? (
                    <CheckCircle className="h-6 w-6" />
                  ) : index === currentStep ? (
                    <Sparkles className="h-6 w-6" />
                  ) : (
                    <span className="text-sm font-bold">{index + 1}</span>
                  )}
                  
                  {index <= currentStep && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-white/20 to-transparent"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </motion.div>
                
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-2 mx-4 rounded-full transition-all duration-500 ${
                    index < currentStep 
                      ? `bg-gradient-to-r ${steps[index].color}` 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Step {currentStep + 1} of {steps.length}
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 max-w-md mx-auto">
              <motion.div 
                className={`h-2 rounded-full bg-gradient-to-r ${steps[currentStep].color}`}
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* Step Content */}
        <motion.div
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-8 border border-white/20 dark:border-gray-700/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-8">
            <motion.h1 
              className="text-4xl font-bold text-gray-900 dark:text-white mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {steps[currentStep].title}
            </motion.h1>
            <motion.p 
              className="text-gray-600 dark:text-gray-300 text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {steps[currentStep].description}
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
            >
              <CurrentStepComponent />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <motion.button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="flex items-center px-8 py-4 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl disabled:hover:shadow-lg"
            whileHover={{ scale: currentStep === 0 ? 1 : 1.02 }}
            whileTap={{ scale: currentStep === 0 ? 1 : 0.98 }}
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            Previous
          </motion.button>

          {currentStep === steps.length - 1 ? (
            <motion.button
              onClick={handleCompleteOnboarding}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Rocket className="h-5 w-5 mr-2" />
              Launch Dashboard
              <Sparkles className="h-5 w-5 ml-2" />
            </motion.button>
          ) : (
            <motion.button
              onClick={nextStep}
              disabled={
                (currentStep === 0 && !onboardingData.industry) ||
                (currentStep === 1 && !onboardingData.dataSource) ||
                (currentStep === 2 && (!onboardingData.businessGoals || onboardingData.businessGoals.length === 0)) ||
                (currentStep === 3 && (!onboardingData.metrics || onboardingData.metrics.length === 0))
              }
              className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-xl"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Next
              <ChevronRight className="h-5 w-5 ml-2" />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingEnhanced;