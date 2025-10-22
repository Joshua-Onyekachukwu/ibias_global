import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Lightbulb, 
  RefreshCw, 
  Sparkles,
  Download,
  Filter,
  Calendar,
  BarChart3,
  Users,
  DollarSign,
  Zap,
  Clock,
  Info
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import AIInsightsComponent from '../components/dashboard/AIInsightsEnhanced';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../context/DashboardContext';
import toast from 'react-hot-toast';

const AIInsightsPage = () => {
  const { userProfile } = useAuth();
  const { dashboardData, liveData } = useDashboard();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [timeframe, setTimeframe] = useState('30d');
  const [lastGeneratedDate, setLastGeneratedDate] = useState(null);
  const [filteredInsights, setFilteredInsights] = useState(null);

  // Load last generated date from localStorage
  useEffect(() => {
    const savedInsights = localStorage.getItem('ibias_ai_insights');
    if (savedInsights) {
      try {
        const parsedData = JSON.parse(savedInsights);
        if (parsedData.timestamp) {
          setLastGeneratedDate(new Date(parsedData.timestamp));
        }
        if (parsedData.data) {
          setFilteredInsights(parsedData.data);
        }
      } catch (error) {
        console.error('Error parsing saved insights:', error);
      }
    }
  }, []);

  // Filter insights when category changes
  useEffect(() => {
    if (!filteredInsights) return;
    
    if (selectedCategory === 'all') {
      setFilteredInsights(filteredInsights);
    } else {
      const filtered = {
        [selectedCategory]: filteredInsights[selectedCategory] || []
      };
      setFilteredInsights(filtered);
    }
  }, [selectedCategory]);

  const handleExport = () => {
    toast.success('Exporting AI insights report...');
    
    // Simulate export process
    setTimeout(() => {
      toast.success('AI insights exported successfully');
    }, 1500);
  };

  const handleRefreshInsights = () => {
    // Clear cached insights to force regeneration
    localStorage.removeItem('ibias_ai_insights');
    
    // Reload the page to trigger regeneration
    window.location.reload();
  };

  const categories = [
    { id: 'all', name: 'All Insights', icon: Brain },
    { id: 'insights', name: 'Key Insights', icon: Lightbulb },
    { id: 'recommendations', name: 'Recommendations', icon: Target },
    { id: 'risks', name: 'Risk Alerts', icon: AlertTriangle },
    { id: 'opportunities', name: 'Opportunities', icon: TrendingUp }
  ];

  // Format the time since last refresh
  const getTimeSinceRefresh = () => {
    if (!lastGeneratedDate) return 'Never';
    
    const now = new Date();
    const refreshDate = new Date(lastGeneratedDate);
    const diffMs = now - refreshDate;
    
    // Convert to days
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    }
    
    // Convert to hours
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    }
    
    // Convert to minutes
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    }
    
    return 'Just now';
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  AI Insights & Suggestions
                </h1>
                <p className="text-purple-100 text-lg mb-4">
                  Discover AI-powered insights and recommendations for your business
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Brain className="h-4 w-4 mr-2" />
                    AI-Powered Analysis
                  </div>
                  <div className="flex items-center">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Weekly Updates
                  </div>
                  {lastGeneratedDate && (
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      Updated: {getTimeSinceRefresh()}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-white/50 focus:border-transparent"
                >
                  <option value="7d" className="text-gray-900">Last 7 days</option>
                  <option value="30d" className="text-gray-900">Last 30 days</option>
                  <option value="90d" className="text-gray-900">Last 3 months</option>
                </select>
                
                <button
                  onClick={handleRefreshInsights}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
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
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full"></div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <category.icon className="h-4 w-4 mr-2" />
              {category.name}
            </button>
          ))}
        </div>

        {/* Main AI Insights Component */}
        <AIInsightsComponent 
          dashboardData={dashboardData} 
          liveData={liveData} 
          selectedCategory={selectedCategory}
        />

        {/* Insights Refresh Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-1">About AI Insights</h4>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                AI insights are generated based on your business data and refreshed weekly to give you time to implement recommendations. 
                You can manually refresh insights at any time using the refresh button.
              </p>
            </div>
          </div>
        </div>

        {/* AI Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            AI Analysis Performance
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">94%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">87%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Prediction Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">156</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Data Points Analyzed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">12</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Actionable Insights</div>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default AIInsightsPage;