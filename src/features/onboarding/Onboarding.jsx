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
  Star
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    industry: '',
    businessGoals: [],
    dataSource: '',
    metrics: []
  });
  const navigate = useNavigate();
  const { updateUserProfile } = useAuth();

  const steps = [
    {
      title: 'Choose Your Industry',
      description: 'Select the industry that best describes your business',
      component: IndustryStep,
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Connect Data Source',
      description: 'Choose how you want to import your business data',
      component: DataSourceStep,
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Set Business Goals',
      description: 'What do you want to achieve with IBIAS?',
      component: GoalsStep,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      title: 'Select Key Metrics',
      description: 'Choose the metrics you want to monitor',
      component: MetricsStep,
      color: 'from-amber-500 to-orange-500'
    },
    {
      title: 'Setup Complete',
      description: 'You are all set! Let\'s explore your dashboard',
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
      stats: '40% conversion boost'
    },
    {
      id: 'healthcare',
      name: 'Healthcare',
      icon: Heart,
      description: 'Hospitals, clinics, telemedicine, medical devices',
      color: 'from-red-500 to-pink-500',
      bgColor: 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20',
      stats: '35% better outcomes'
    },
    {
      id: 'retail',
      name: 'Retail',
      icon: Store,
      description: 'Brick-and-mortar stores, omnichannel retail',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20',
      stats: '50% traffic increase'
    },
    {
      id: 'finance',
      name: 'Finance',
      icon: CreditCard,
      description: 'Banking, fintech, insurance, investment',
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20',
      stats: '60% fraud reduction'
    }
  ];

  const dataSources = [
    {
      id: 'shopify',
      name: 'Shopify',
      description: 'Connect your Shopify store for e-commerce analytics',
      popular: true,
      icon: '🛍️',
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'woocommerce',
      name: 'WooCommerce',
      description: 'Import data from your WordPress WooCommerce store',
      icon: '🛒',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      description: 'Connect your HubSpot CRM for customer insights',
      icon: '🎯',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'google-analytics',
      name: 'Google Analytics',
      description: 'Import website traffic and conversion data',
      popular: true,
      icon: '📊',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Payment processing and financial analytics',
      icon: '💳',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      id: 'csv',
      name: 'CSV Upload',
      description: 'Upload your data using CSV files',
      icon: '📄',
      color: 'from-gray-500 to-gray-600'
    }
  ];

  const businessGoals = [
    {
      id: 'reduce-churn',
      name: 'Reduce Customer Churn',
      icon: Users,
      description: 'Identify at-risk customers and prevent churn',
      color: 'from-red-500 to-pink-500',
      bgColor: 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20'
    },
    {
      id: 'increase-revenue',
      name: 'Increase Revenue',
      icon: DollarSign,
      description: 'Find opportunities to boost sales and revenue',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20'
    },
    {
      id: 'optimize-marketing',
      name: 'Optimize Marketing',
      icon: Target,
      description: 'Improve campaign performance and ROI',
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20'
    },
    {
      id: 'forecast-sales',
      name: 'Forecast Sales',
      icon: TrendingUp,
      description: 'Predict future sales and plan accordingly',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20'
    },
    {
      id: 'improve-operations',
      name: 'Improve Operations',
      icon: Zap,
      description: 'Optimize processes and operational efficiency',
      color: 'from-amber-500 to-orange-500',
      bgColor: 'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20'
    },
    {
      id: 'enhance-security',
      name: 'Enhance Security',
      icon: Shield,
      description: 'Strengthen data protection and compliance',
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20'
    }
  ];

  const metrics = [
    { id: 'revenue', name: 'Monthly Revenue', category: 'Financial', icon: DollarSign },
    { id: 'conversion-rate', name: 'Conversion Rate', category: 'Marketing', icon: Target },
    { id: 'customer-lifetime-value', name: 'Customer Lifetime Value', category: 'Customer', icon: Users },
    { id: 'churn-rate', name: 'Churn Rate', category: 'Customer', icon: TrendingUp },
    { id: 'average-order-value', name: 'Average Order Value', category: 'Sales', icon: ShoppingCart },
    { id: 'customer-acquisition-cost', name: 'Customer Acquisition Cost', category: 'Marketing', icon: Target },
    { id: 'gross-margin', name: 'Gross Margin', category: 'Financial', icon: BarChart3 },
    { id: 'inventory-turnover', name: 'Inventory Turnover', category: 'Operations', icon: Zap }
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

  const completeOnboarding = async () => {
    try {
      await updateUserProfile({
        onboardingCompleted: true,
        onboardingData: formData
      });
      toast.success('Welcome to IBIAS! Your account is now set up.');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to complete onboarding. Please try again.');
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
            Choose your industry to get personalized insights and benchmarks
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {industries.map((industry) => (
            <motion.button
              key={industry.id}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFormData({ ...formData, industry: industry.id })}
              className={`relative p-8 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden group ${
                formData.industry === industry.id
                  ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-xl'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-lg'
              }`}
            >
              <div className="absolute top-4 right-4">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  formData.industry === industry.id 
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
                  {formData.industry === industry.id && (
                    <div className="flex items-center mt-1">
                      <CheckCircle className="h-4 w-4 text-blue-500 mr-1" />
                      <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </div>
              
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {industry.description}
              </p>
              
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
            Connect your data source to start getting insights immediately
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dataSources.map((source) => (
            <motion.button
              key={source.id}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFormData({ ...formData, dataSource: source.id })}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left group ${
                formData.dataSource === source.id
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
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {source.description}
                </p>
                
                {formData.dataSource === source.id && (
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
      const currentGoals = formData.businessGoals;
      if (currentGoals.includes(goalId)) {
        setFormData({
          ...formData,
          businessGoals: currentGoals.filter(id => id !== goalId)
        });
      } else {
        setFormData({
          ...formData,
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
            Select all goals that apply to your business (you can change these later)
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
                formData.businessGoals.includes(goal.id)
                  ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 shadow-xl'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-lg'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${goal.color} shadow-lg`}>
                  <goal.icon className="h-6 w-6 text-white" />
                </div>
                {formData.businessGoals.includes(goal.id) && (
                  <CheckCircle className="h-6 w-6 text-emerald-500" />
                )}
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {goal.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {goal.description}
              </p>
            </motion.button>
          ))}
        </div>
        
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formData.businessGoals.length} goal{formData.businessGoals.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    );
  }

  function MetricsStep() {
    const toggleMetric = (metricId) => {
      const currentMetrics = formData.metrics;
      if (currentMetrics.includes(metricId)) {
        setFormData({
          ...formData,
          metrics: currentMetrics.filter(id => id !== metricId)
        });
      } else {
        setFormData({
          ...formData,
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
            Choose the key metrics you want to track (select 3-5 for best results)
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
                    formData.metrics.includes(metric.id)
                      ? 'border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-lg'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${categoryColors[category]} mr-3`}>
                      <metric.icon className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {metric.name}
                    </span>
                  </div>
                  {formData.metrics.includes(metric.id) && (
                    <CheckCircle className="h-5 w-5 text-amber-500" />
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
        
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formData.metrics.length} metric{formData.metrics.length !== 1 ? 's' : ''} selected
          </p>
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
            🎉 You're All Set!
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto leading-relaxed">
            Your IBIAS account has been configured based on your preferences. 
            You can always adjust these settings later in your dashboard.
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 max-w-2xl mx-auto shadow-lg">
          <h3 className="font-bold text-gray-900 dark:text-white mb-6 text-xl flex items-center justify-center">
            <Award className="h-6 w-6 mr-2 text-yellow-500" />
            Your Setup Summary
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Store className="h-4 w-4 mr-2" />
                  Industry:
                </span>
                <span className="text-gray-900 dark:text-white font-medium capitalize">{formData.industry}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  Data Source:
                </span>
                <span className="text-gray-900 dark:text-white font-medium capitalize">{formData.dataSource}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Goals:
                </span>
                <span className="text-gray-900 dark:text-white font-medium">{formData.businessGoals.length} selected</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <span className="text-gray-600 dark:text-gray-400 flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Metrics:
                </span>
                <span className="text-gray-900 dark:text-white font-medium">{formData.metrics.length} selected</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-green-500" />
            Setup in under 2 minutes
          </div>
          <div className="flex items-center">
            <Shield className="h-4 w-4 mr-2 text-blue-500" />
            Enterprise-grade security
          </div>
          <div className="flex items-center">
            <Brain className="h-4 w-4 mr-2 text-purple-500" />
            AI-powered insights
          </div>
        </div>
      </div>
    );
  }

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-800 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Bar */}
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
              onClick={completeOnboarding}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Rocket className="h-5 w-5 mr-2" />
              Complete Setup
              <Sparkles className="h-5 w-5 ml-2" />
            </motion.button>
          ) : (
            <motion.button
              onClick={nextStep}
              disabled={
                (currentStep === 0 && !formData.industry) ||
                (currentStep === 1 && !formData.dataSource) ||
                (currentStep === 2 && formData.businessGoals.length === 0) ||
                (currentStep === 3 && formData.metrics.length === 0)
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

export default Onboarding;