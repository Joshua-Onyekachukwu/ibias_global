import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft,
  CheckCircle, 
  Clock, 
  Zap,
  Store,
  TrendingUp,
  Users,
  BarChart3,
  Target,
  DollarSign,
  ShoppingCart,
  Heart,
  Briefcase,
  Building,
  Stethoscope,
  Car,
  Home,
  Gamepad2,
  Shirt,
  Coffee,
  Smartphone,
  Laptop,
  Database,
  Globe,
  FileText,
  CreditCard,
  Mail,
  Phone,
  MessageSquare,
  Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { toast } from 'react-hot-toast';

const FastOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUserProfile } = useAuth();
  const { onboardingData, updateOnboardingData, completeOnboarding } = useOnboarding();

  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [startTime] = useState(Date.now());

  // Enhanced industry options with better icons and descriptions
  const industries = [
    { 
      id: 'ecommerce', 
      name: 'E-commerce', 
      icon: ShoppingCart, 
      description: 'Online retail, marketplaces, dropshipping',
      color: 'bg-blue-100 text-blue-700 border-blue-200'
    },
    { 
      id: 'saas', 
      name: 'SaaS/Tech', 
      icon: Laptop, 
      description: 'Software, apps, digital products',
      color: 'bg-purple-100 text-purple-700 border-purple-200'
    },
    { 
      id: 'retail', 
      name: 'Retail', 
      icon: Store, 
      description: 'Physical stores, brick & mortar',
      color: 'bg-green-100 text-green-700 border-green-200'
    },
    { 
      id: 'healthcare', 
      name: 'Healthcare', 
      icon: Stethoscope, 
      description: 'Medical, wellness, fitness',
      color: 'bg-red-100 text-red-700 border-red-200'
    },
    { 
      id: 'finance', 
      name: 'Finance', 
      icon: CreditCard, 
      description: 'Banking, fintech, investments',
      color: 'bg-yellow-100 text-yellow-700 border-yellow-200'
    },
    { 
      id: 'education', 
      name: 'Education', 
      icon: FileText, 
      description: 'Online courses, training, schools',
      color: 'bg-indigo-100 text-indigo-700 border-indigo-200'
    },
    { 
      id: 'consulting', 
      name: 'Consulting', 
      icon: Briefcase, 
      description: 'Professional services, agencies',
      color: 'bg-gray-100 text-gray-700 border-gray-200'
    },
    { 
      id: 'other', 
      name: 'Other', 
      icon: Building, 
      description: 'Tell us more about your business',
      color: 'bg-orange-100 text-orange-700 border-orange-200'
    }
  ];

  // Streamlined data sources with quick setup
  const dataSources = [
    { 
      id: 'shopify', 
      name: 'Shopify', 
      icon: ShoppingCart, 
      description: 'Connect your Shopify store',
      setupTime: '30 seconds',
      color: 'bg-green-100 text-green-700'
    },
    { 
      id: 'google-analytics', 
      name: 'Google Analytics', 
      icon: BarChart3, 
      description: 'Website traffic & behavior',
      setupTime: '1 minute',
      color: 'bg-blue-100 text-blue-700'
    },
    { 
      id: 'stripe', 
      name: 'Stripe', 
      icon: CreditCard, 
      description: 'Payment & revenue data',
      setupTime: '45 seconds',
      color: 'bg-purple-100 text-purple-700'
    },
    { 
      id: 'facebook-ads', 
      name: 'Facebook Ads', 
      icon: Target, 
      description: 'Ad performance & ROI',
      setupTime: '1 minute',
      color: 'bg-blue-100 text-blue-700'
    },
    { 
      id: 'mailchimp', 
      name: 'Mailchimp', 
      icon: Mail, 
      description: 'Email marketing metrics',
      setupTime: '30 seconds',
      color: 'bg-yellow-100 text-yellow-700'
    },
    { 
      id: 'csv-upload', 
      name: 'CSV Upload', 
      icon: Database, 
      description: 'Upload your data files',
      setupTime: '2 minutes',
      color: 'bg-gray-100 text-gray-700'
    }
  ];

  // Focused business goals for quick selection
  const businessGoals = [
    { 
      id: 'increase-revenue', 
      name: 'Increase Revenue', 
      icon: DollarSign, 
      description: 'Boost sales and profitability',
      impact: 'High ROI focus',
      color: 'bg-green-100 text-green-700'
    },
    { 
      id: 'reduce-churn', 
      name: 'Reduce Churn', 
      icon: Heart, 
      description: 'Keep customers longer',
      impact: 'Retention focus',
      color: 'bg-red-100 text-red-700'
    },
    { 
      id: 'optimize-marketing', 
      name: 'Optimize Marketing', 
      icon: Target, 
      description: 'Better ad performance',
      impact: 'Efficiency focus',
      color: 'bg-blue-100 text-blue-700'
    },
    { 
      id: 'improve-conversion', 
      name: 'Improve Conversion', 
      icon: TrendingUp, 
      description: 'Turn more visitors into customers',
      impact: 'Growth focus',
      color: 'bg-purple-100 text-purple-700'
    }
  ];

  const totalSteps = 3;

  useEffect(() => {
    // Auto-advance for demo purposes if user takes too long
    const timer = setTimeout(() => {
      if (currentStep === 0 && !onboardingData.industry) {
        // Auto-select ecommerce for demo
        updateOnboardingData({ industry: 'ecommerce' });
        toast.success('We\'ve selected E-commerce to speed things up!');
      }
    }, 15000); // 15 seconds

    return () => clearTimeout(timer);
  }, [currentStep, onboardingData.industry, updateOnboardingData]);

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleCompleteOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCompleteOnboarding = async () => {
    setIsLoading(true);
    
    try {
      // Set default metrics based on industry and goals
      const defaultMetrics = getDefaultMetrics();
      updateOnboardingData({ metrics: defaultMetrics });

      const result = await completeOnboarding();
      
      if (result.success) {
        const completionTime = Math.round((Date.now() - startTime) / 1000);
        toast.success(`Setup completed in ${completionTime} seconds! 🎉`);
        
        // Navigate to dashboard with a slight delay for better UX
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        toast.error('Setup failed. Please try again.');
      }
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getDefaultMetrics = () => {
    const { industry, businessGoals } = onboardingData;
    
    const industryMetrics = {
      ecommerce: ['revenue', 'conversion-rate', 'average-order-value', 'customer-lifetime-value'],
      saas: ['mrr', 'churn-rate', 'customer-acquisition-cost', 'user-engagement'],
      retail: ['foot-traffic', 'sales-per-square-foot', 'inventory-turnover', 'customer-satisfaction'],
      healthcare: ['patient-satisfaction', 'appointment-utilization', 'treatment-outcomes', 'operational-efficiency'],
      finance: ['portfolio-performance', 'risk-metrics', 'client-acquisition', 'regulatory-compliance'],
      education: ['student-engagement', 'course-completion', 'learning-outcomes', 'retention-rate'],
      consulting: ['project-profitability', 'client-satisfaction', 'utilization-rate', 'business-development']
    };

    return industryMetrics[industry] || industryMetrics.ecommerce;
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return onboardingData.industry;
      case 1: return onboardingData.dataSource;
      case 2: return onboardingData.businessGoals && onboardingData.businessGoals.length > 0;
      default: return false;
    }
  };

  const getTimeEstimate = () => {
    const remaining = totalSteps - currentStep;
    return `${remaining * 30} seconds remaining`;
  };

  const getProgressPercentage = () => {
    return ((currentStep + 1) / totalSteps) * 100;
  };

  // Step Components
  const IndustryStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your industry?</h2>
        <p className="text-gray-600">This helps us customize your experience</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {industries.map((industry) => {
          const Icon = industry.icon;
          const isSelected = onboardingData.industry === industry.id;
          
          return (
            <motion.button
              key={industry.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateOnboardingData({ industry: industry.id })}
              className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                isSelected 
                  ? `${industry.color} border-current shadow-md` 
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-current' : 'text-gray-600'}`} />
              <h3 className={`font-semibold text-sm mb-1 ${isSelected ? 'text-current' : 'text-gray-900'}`}>
                {industry.name}
              </h3>
              <p className={`text-xs ${isSelected ? 'text-current opacity-80' : 'text-gray-500'}`}>
                {industry.description}
              </p>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mt-2 flex items-center text-xs font-medium"
                >
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Selected
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );

  const DataSourceStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect your data</h2>
        <p className="text-gray-600">Choose your primary data source to get started</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dataSources.map((source) => {
          const Icon = source.icon;
          const isSelected = onboardingData.dataSource === source.id;
          
          return (
            <motion.button
              key={source.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateOnboardingData({ dataSource: source.id })}
              className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                isSelected 
                  ? `${source.color} border-current shadow-md` 
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <Icon className={`w-8 h-8 ${isSelected ? 'text-current' : 'text-gray-600'}`} />
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="w-3 h-3 mr-1" />
                  {source.setupTime}
                </div>
              </div>
              
              <h3 className={`font-semibold mb-1 ${isSelected ? 'text-current' : 'text-gray-900'}`}>
                {source.name}
              </h3>
              <p className={`text-sm ${isSelected ? 'text-current opacity-80' : 'text-gray-600'}`}>
                {source.description}
              </p>
              
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mt-3 flex items-center text-sm font-medium"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Selected
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );

  const GoalStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your main goal?</h2>
        <p className="text-gray-600">We'll prioritize insights that help you achieve this</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {businessGoals.map((goal) => {
          const Icon = goal.icon;
          const isSelected = onboardingData.businessGoals && onboardingData.businessGoals.includes(goal.id);
          
          return (
            <motion.button
              key={goal.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateOnboardingData({ businessGoals: [goal.id] })}
              className={`p-5 rounded-xl border-2 transition-all duration-200 text-left ${
                isSelected 
                  ? `${goal.color} border-current shadow-md` 
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <Icon className={`w-8 h-8 ${isSelected ? 'text-current' : 'text-gray-600'}`} />
                <span className={`text-xs px-2 py-1 rounded-full ${
                  isSelected ? 'bg-white bg-opacity-20' : 'bg-gray-100 text-gray-600'
                }`}>
                  {goal.impact}
                </span>
              </div>
              
              <h3 className={`font-semibold text-lg mb-2 ${isSelected ? 'text-current' : 'text-gray-900'}`}>
                {goal.name}
              </h3>
              <p className={`text-sm ${isSelected ? 'text-current opacity-80' : 'text-gray-600'}`}>
                {goal.description}
              </p>
              
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mt-3 flex items-center text-sm font-medium"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Selected
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center mb-4"
          >
            <Zap className="w-8 h-8 text-blue-600 mr-2" />
            <h1 className="text-3xl font-bold text-gray-900">Quick Setup</h1>
          </motion.div>
          
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600 mb-6">
            <Clock className="w-4 h-4" />
            <span>{getTimeEstimate()}</span>
            <span className="text-gray-400">•</span>
            <span>Step {currentStep + 1} of {totalSteps}</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-2 mb-8">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <AnimatePresence mode="wait">
            {currentStep === 0 && <IndustryStep key="industry" />}
            {currentStep === 1 && <DataSourceStep key="datasource" />}
            {currentStep === 2 && <GoalStep key="goals" />}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center space-x-2 px-6 py-3 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center space-x-2">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            disabled={!canProceed() || isLoading}
            className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Setting up...</span>
              </>
            ) : (
              <>
                <span>{currentStep === totalSteps - 1 ? 'Complete Setup' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>

        {/* Quick Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm">
            <Star className="w-4 h-4" />
            <span>You can change these settings anytime in your dashboard</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FastOnboarding;