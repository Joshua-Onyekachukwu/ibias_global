import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign,
  RefreshCw,
  Download,
  Filter,
  Calendar,
  Activity,
  Target,
  ShoppingCart,
  Zap,
  AlertTriangle,
  CheckCircle,
  Settings,
  Eye,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Sparkles,
  Brain,
  ExternalLink,
  Cpu
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import EnhancedKPICard from '../../components/dashboard/EnhancedKPICard';
import RevenueChart from '../../components/dashboard/RevenueChart';
import CustomerAnalytics from '../../components/dashboard/CustomerAnalytics';
import ConversionFunnel from '../../components/dashboard/ConversionFunnel';
import TopProducts from '../../components/dashboard/TopProducts';
import LiveActivityFeed from '../../components/dashboard/LiveActivityFeed';
import TensorFlowPredictor from '../../components/ai/TensorFlowPredictor';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../context/DashboardContext';
import { useDataValidation } from '../../hooks/useDataValidation';
import { enhancedAIService } from '../../services/ai/enhancedAIService';
import performanceMonitor from '../../services/performanceMonitor';
import dataValidation from '../../services/dataValidation';
import errorHandler from '../../utils/errorHandler';
import toast from 'react-hot-toast';

const EnhancedDashboard = () => {
  const { user, userProfile } = useAuth();
  const { liveData, updateLiveData } = useDashboard();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [dataQualityScore, setDataQualityScore] = useState(95);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [showTooltip, setShowTooltip] = useState(false);
  const [aiModelStatus, setAiModelStatus] = useState(null);
  const [showTensorFlowPredictor, setShowTensorFlowPredictor] = useState(true);

  // Data validation for each KPI (memoized to prevent infinite re-renders)
  const revenueData = useMemo(() => ({ revenue: liveData.revenue }), [liveData.revenue]);
  const customersData = useMemo(() => ({ customers: liveData.customers }), [liveData.customers]);
  const conversionData = useMemo(() => ({ conversionRate: liveData.conversionRate }), [liveData.conversionRate]);
  
  const revenueValidation = useDataValidation(revenueData, 'revenue');
  const customersValidation = useDataValidation(customersData, 'customers');
  const conversionValidation = useDataValidation(conversionData, 'conversionRate');

  // Generate mock revenue time series data for TensorFlow.js
  const revenueTimeSeriesData = useMemo(() => {
    const data = [];
    const baseRevenue = 50000;
    const today = new Date();
    
    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Generate realistic revenue data with trends and seasonality
      const trend = (90 - i) * 100; // Upward trend
      const seasonality = Math.sin((i / 7) * Math.PI) * 5000; // Weekly seasonality
      const noise = (Math.random() - 0.5) * 8000; // Random variation
      const value = Math.max(0, baseRevenue + trend + seasonality + noise);
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: Math.round(value)
      });
    }
    
    return data;
  }, []);

  // Performance monitoring
  useEffect(() => {
    const startTime = performanceMonitor.startTiming('dashboard-render');
    
    return () => {
      performanceMonitor.endTiming('dashboard-render', startTime);
    };
  }, []);

  // Check AI model status
  useEffect(() => {
    const checkAIModelStatus = async () => {
      try {
        const status = await enhancedAIService.getModelStatus();
        setAiModelStatus(status);
      } catch (error) {
        console.warn('Failed to get AI model status:', error);
      }
    };

    checkAIModelStatus();
    const interval = setInterval(checkAIModelStatus, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const updateDataQualityScore = useCallback(() => {
    const validationSummary = dataValidation.getValidationSummary();
    const errorRate = validationSummary.totalErrors / (validationSummary.totalErrors + 100);
    const score = Math.max(0, Math.min(100, 100 - (errorRate * 100)));
    setDataQualityScore(Math.round(score));
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const startTime = performanceMonitor.startTiming('data-fetch');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setLastRefresh(new Date());
      performanceMonitor.clearCache('dashboard');
      toast.success('Dashboard data refreshed successfully');
    } catch (error) {
      errorHandler.captureError(error, { context: 'dashboardRefresh' });
      toast.error('Failed to refresh data');
    } finally {
      performanceMonitor.endTiming('data-fetch', startTime);
      setRefreshing(false);
    }
  }, []);

  const handleExport = useCallback(() => {
    const startTime = performanceMonitor.startTiming('export-data');
    toast.success('Exporting dashboard data...');
    
    setTimeout(() => {
      performanceMonitor.endTiming('export-data', startTime);
      toast.success('Export completed successfully');
    }, 2000);
  }, []);

  const handlePredictionUpdate = useCallback((prediction) => {
    console.log('TensorFlow.js prediction received:', prediction);
    toast.success(`New ML forecast generated with ${(prediction.confidence * 100).toFixed(1)}% confidence`);
  }, []);

  const timeframes = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  // Enhanced KPI data with validation - using the same values as analytics page
  const kpis = useMemo(() => [
    {
      title: 'Total Revenue',
      value: `$${(2847392).toLocaleString()}`,
      change: 12.5,
      trend: 'up',
      icon: DollarSign,
      color: 'blue',
      dataType: 'revenue',
      rawData: { revenue: 2847392 }
    },
    {
      title: 'Total Customers',
      value: (15847).toLocaleString(),
      change: 8.3,
      trend: 'up',
      icon: Users,
      color: 'green',
      dataType: 'customers',
      rawData: { customers: 15847 }
    },
    {
      title: 'Conversion Rate',
      value: `${(3.8).toFixed(1)}%`,
      change: 0.3,
      trend: 'up',
      icon: Target,
      color: 'purple',
      dataType: 'conversionRate',
      rawData: { conversionRate: 3.8 }
    }
  ], []);

  // Secondary KPIs - using the same values as analytics page
  const secondaryKPIs = useMemo(() => [
    {
      title: 'Churn Rate',
      value: `${(4.2).toFixed(1)}%`,
      change: -1.0,
      trend: 'down',
      icon: TrendingUp,
      color: 'red',
      dataType: 'churnRate',
      rawData: { churnRate: 4.2 }
    },
    {
      title: 'Active Users',
      value: (8234).toLocaleString(),
      change: 15.2,
      trend: 'up',
      icon: Users,
      color: 'indigo',
      dataType: 'users',
      rawData: { users: 8234 }
    },
    {
      title: 'Customer LTV',
      value: `$${(1247.80).toFixed(2)}`,
      change: 5.7,
      trend: 'up',
      icon: DollarSign,
      color: 'emerald',
      dataType: 'revenue',
      rawData: { revenue: 1247.80 }
    }
  ], []);

  // Quick actions for dashboard
  const quickActions = [
    {
      title: 'View Analytics',
      description: 'Explore detailed metrics',
      icon: BarChart3,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/30',
      action: () => window.location.href = '/analytics'
    },
    {
      title: 'AI Insights',
      description: 'Get AI recommendations',
      icon: Brain,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/30',
      action: () => window.location.href = '/ai-insights'
    },
    {
      title: 'Add Integration',
      description: 'Connect data sources',
      icon: Zap,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/30',
      action: () => window.location.href = '/integrations'
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Modern Header with Animated Gradient Background */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          
          {/* Animated gradient blobs */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-32 -left-20 w-80 h-80 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  Welcome back, {userProfile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}! 👋
                </h1>
                <p className="text-blue-100 text-lg mb-4">
                  Real-time business intelligence with validated data insights
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
                    Live data
                  </div>
                  <div className="flex items-center relative">
                    {dataQualityScore >= 90 ? (
                      <CheckCircle className="h-4 w-4 mr-2 text-green-300" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 mr-2 text-yellow-300" />
                    )}
                    <span 
                      className="cursor-help"
                      onMouseEnter={() => setShowTooltip(true)}
                      onMouseLeave={() => setShowTooltip(false)}
                    >
                      Data Quality: {dataQualityScore}%
                    </span>
                    
                    {showTooltip && (
                      <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-black/80 backdrop-blur-sm text-xs text-white rounded-lg z-50">
                        <p className="font-medium mb-1">Data Quality Score</p>
                        <p>Measures the accuracy, completeness, and reliability of your dashboard data. Higher scores indicate more reliable insights.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-white/50 focus:border-transparent"
                >
                  {timeframes.map(timeframe => (
                    <option key={timeframe.value} value={timeframe.value} className="text-gray-900">
                      {timeframe.label}
                    </option>
                  ))}
                </select>
                
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
                
                <button 
                  onClick={handleExport}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* First row of KPI cards - 3 per row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kpis.map((kpi, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="transform transition-all duration-300"
            >
              <EnhancedKPICard {...kpi} />
            </motion.div>
          ))}
        </div>

        {/* Second row of KPI cards - 3 per row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {secondaryKPIs.map((kpi, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="transform transition-all duration-300"
            >
              <EnhancedKPICard {...kpi} />
            </motion.div>
          ))}
        </div>

        {/* Avg Order Value and Monthly Recurring Revenue in a single row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Avg Order Value */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="transform transition-all duration-300 h-full"
          >
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 rounded-xl shadow-sm border-2 border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300 h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Avg Order Value
                  </h3>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    ${(179.50).toFixed(2)}
                  </div>
                  <div className="flex items-center mt-2">
                    <ArrowDownRight className="h-4 w-4 mr-1 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium text-red-600 dark:text-red-400">
                      2.1%
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                      vs last month
                    </span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-orange-500 shadow-lg">
                  <ShoppingCart className="h-10 w-10 text-white" />
                </div>
              </div>
              
              {/* Progress bar */}
              <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <motion.div 
                  className="h-2 rounded-full bg-orange-500 transition-all duration-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(Math.abs(2.1) * 5, 100)}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              
              {/* Data quality indicator */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  Last updated: {new Date().toLocaleTimeString()}
                </span>
                <div className="px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                  Valid
                </div>
              </div>
            </div>
          </motion.div>

          {/* Monthly Recurring Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="transform transition-all duration-300 h-full"
          >
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 rounded-xl shadow-sm border-2 border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300 h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Monthly Recurring Revenue
                  </h3>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    ${(847392).toLocaleString()}
                  </div>
                  <div className="flex items-center mt-2">
                    <ArrowUpRight className="h-4 w-4 mr-1 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-green-600 dark:text-green-400">
                      3.8%
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                      vs last month
                    </span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-amber-500 shadow-lg">
                  <DollarSign className="h-10 w-10 text-white" />
                </div>
              </div>
              
              {/* Progress bar */}
              <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <motion.div 
                  className="h-2 rounded-full bg-amber-500 transition-all duration-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(Math.abs(3.8) * 5, 100)}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              
              {/* Data quality indicator */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  Last updated: {new Date().toLocaleTimeString()}
                </span>
                <div className="px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                  Valid
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Added spacing before widgets section */}
        <div className="h-8"></div>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Revenue Chart - Full Width */}
          <div className="lg:col-span-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg mr-3 shadow-md">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Revenue Overview
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Track your key performance indicators with validated live data
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleRefresh}
                      disabled={refreshing}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Refresh"
                    >
                      <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                      onClick={handleExport}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Export"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Settings"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <RevenueChart liveData={{
                  revenue: 2847392,
                  customers: 15847,
                  conversionRate: 3.8,
                  orders: 1234
                }} />
              </div>
            </motion.div>
          </div>

          {/* Top Products - 2/3 Width */}
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 p-2 rounded-lg mr-3 shadow-md">
                      <ShoppingCart className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Top Products
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Best performing products by revenue
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Refresh"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Filter"
                    >
                      <Filter className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <TopProducts />
              </div>
            </motion.div>
          </div>

          {/* Live Activity Feed - 1/3 Width */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-2 rounded-lg mr-3 shadow-md">
                      <Activity className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Live Activity
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Real-time business events
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="View All"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <LiveActivityFeed />
              </div>
            </motion.div>
          </div>

          {/* Customer Segments - 1/2 Width */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-indigo-500 to-blue-500 p-2 rounded-lg mr-3 shadow-md">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Customer Segments
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Distribution of customer types
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Refresh"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <CustomerAnalytics />
              </div>
            </motion.div>
          </div>

          {/* Conversion Funnel - 1/2 Width */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.3 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-2 rounded-lg mr-3 shadow-md">
                      <Target className="h-5 w-5 text-white" />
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
                  <div className="flex items-center space-x-2">
                    <button
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Refresh"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <ConversionFunnel />
              </div>
            </motion.div>
          </div>

          {/* TensorFlow.js ML Predictor - Full Width */}
          {showTensorFlowPredictor && (
            <div className="lg:col-span-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.4 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 h-full"
              >
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-2 rounded-lg mr-3 shadow-md">
                        <Cpu className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          TensorFlow.js ML Predictions
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Real-time machine learning forecasting with LSTM models
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {aiModelStatus && (
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          aiModelStatus.status === 'ready' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                        }`}>
                          {aiModelStatus.status === 'ready' ? 'ML Ready' : 'Loading...'}
                        </div>
                      )}
                      <button
                        onClick={() => setShowTensorFlowPredictor(false)}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                        title="Hide ML Predictor"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <TensorFlowPredictor 
                    revenueData={revenueTimeSeriesData}
                    onPredictionUpdate={handlePredictionUpdate}
                  />
                </div>
              </motion.div>
            </div>
          )}

          {/* Show TensorFlow Predictor Button when hidden */}
          {!showTensorFlowPredictor && (
            <div className="lg:col-span-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.4 }}
                className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-dashed border-purple-300 dark:border-purple-700 p-8 text-center hover:shadow-lg transition-all duration-300"
              >
                <div className="flex flex-col items-center space-y-4">
                  <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-3 rounded-xl shadow-lg">
                    <Cpu className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      TensorFlow.js ML Predictions
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Enable real-time machine learning forecasting with LSTM models
                    </p>
                    <button
                      onClick={() => setShowTensorFlowPredictor(true)}
                      className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-medium rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <Brain className="h-5 w-5 mr-2" />
                      Enable ML Predictions
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Added spacing after widgets section */}
        <div className="h-8"></div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.4 + index * 0.1 }}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={action.action}
              className={`relative overflow-hidden bg-gradient-to-br ${action.bgColor} rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 cursor-pointer group h-full`}
            >
              {/* Animated background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-white/5 via-white/10 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300"></div>
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${action.color} shadow-lg`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <div className="bg-white/20 dark:bg-gray-700/40 p-2 rounded-full">
                  <ExternalLink className="h-4 w-4 text-gray-700 dark:text-gray-300 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 relative z-10">{action.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 relative z-10">{action.description}</p>
            </motion.div>
          ))}
        </div>

        {/* System Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.7 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg mr-3 shadow-md">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  System Performance
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Last updated: {lastRefresh.toLocaleTimeString()}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 text-xs font-medium">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  All systems operational
                </span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-lg p-6 text-center hover:shadow-md transition-all duration-300">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {dataQualityScore}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Overall Data Quality
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-4">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    dataQualityScore >= 90 ? 'bg-green-500' :
                    dataQualityScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${dataQualityScore}%` }}
                ></div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-lg p-6 hover:shadow-md transition-all duration-300">
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">System Performance</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">API Response Time</span>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 dark:text-white mr-2">
                      124ms
                    </span>
                    <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                      <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Dashboard Render</span>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 dark:text-white mr-2">
                      287ms
                    </span>
                    <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                      <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Memory Usage</span>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 dark:text-white mr-2">
                      42%
                    </span>
                    <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                      <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: '42%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-lg p-6 hover:shadow-md transition-all duration-300">
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Last Update</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Timestamp</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {lastRefresh.toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    Successful
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Data Points</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    8 metrics
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start">
                <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">Data Quality Insights</h4>
                  <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                    <li>• All critical metrics are within expected ranges</li>
                    <li>• Conversion rate shows slight increase, positive trend detected</li>
                    <li>• Data refresh frequency is optimal at {Math.round((Date.now() - new Date(liveData.lastUpdated || Date.now()).getTime()) / 1000)} seconds ago</li>
                    <li>• No significant anomalies detected in current dataset</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default EnhancedDashboard;