// AI-Powered Dashboard Component
// Displays AI insights, forecasts, and recommendations

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  TrendingUp, 
  Users, 
  Target, 
  AlertTriangle, 
  Lightbulb,
  RefreshCw,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  CheckCircle,
  Clock,
  DollarSign
} from 'lucide-react';
import aiService from '../../services/ai/aiService';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';

const AIDashboard = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [segmentation, setSegmentation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('insights');

  useEffect(() => {
    loadAIData();
  }, []);

  const loadAIData = async () => {
    try {
      setLoading(true);
      
      // For demo purposes, use mock data
      // In production, these would call the actual AI Edge Functions
      const [insightsData, forecastData, segmentationData] = await Promise.all([
        aiService.generateMockInsights(),
        aiService.generateMockRevenueForecast(),
        aiService.generateMockCustomerSegmentation()
      ]);

      setInsights(insightsData.data);
      setForecast(forecastData.data);
      setSegmentation(segmentationData.data);
    } catch (error) {
      console.error('Error loading AI data:', error);
      toast.error('Failed to load AI insights');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      setRefreshing(true);
      aiService.clearCache();
      await loadAIData();
      toast.success('AI insights refreshed');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getChurnRiskColor = (risk) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-blue-600 animate-pulse" />
          <div className="text-lg font-medium text-gray-600">
            Loading AI insights...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Dashboard</h2>
            <p className="text-gray-600">Powered by advanced machine learning</p>
          </div>
        </div>
        <button
          onClick={refreshData}
          disabled={refreshing}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Performance Overview */}
      {insights && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insights.performanceMetrics.overallScore}%
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenue Health</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insights.performanceMetrics.revenueHealth}%
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Customer Health</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insights.performanceMetrics.customerHealth}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Operational Health</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insights.performanceMetrics.operationalHealth}%
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'insights', label: 'Key Insights', icon: Lightbulb },
            { id: 'forecast', label: 'Revenue Forecast', icon: TrendingUp },
            { id: 'segments', label: 'Customer Segments', icon: PieChart },
            { id: 'recommendations', label: 'Recommendations', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'insights' && insights && (
          <motion.div
            key="insights"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {insights.keyInsights.map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${getImpactColor(insight.impact)}`}>
                        {insight.type === 'revenue' && <DollarSign className="h-5 w-5" />}
                        {insight.type === 'customer' && <Users className="h-5 w-5" />}
                        {insight.type === 'conversion' && <Target className="h-5 w-5" />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                        <p className="text-sm text-gray-600">
                          Confidence: {Math.round(insight.confidence * 100)}%
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getImpactColor(insight.impact)}`}>
                      {insight.impact}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{insight.description}</p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">Action Items:</h4>
                    <ul className="space-y-1">
                      {insight.actionItems.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'forecast' && forecast && (
          <motion.div
            key="forecast"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">30-Day Revenue Forecast</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>Confidence: {Math.round(forecast.summary.confidence * 100)}%</span>
                  <span>Trend: {forecast.summary.growthTrend}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Total Forecast</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${forecast.summary.totalForecast.toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Avg Daily Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${Math.round(forecast.summary.avgDailyRevenue).toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Growth Trend</p>
                  <p className="text-2xl font-bold text-green-600 capitalize">
                    {forecast.summary.growthTrend}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Key Insights:</h4>
                <ul className="space-y-2">
                  {forecast.insights.map((insight, index) => (
                    <li key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                      <Lightbulb className="h-4 w-4 text-yellow-500" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'segments' && segmentation && (
          <motion.div
            key="segments"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {segmentation.segments.map((segment, index) => (
                <motion.div
                  key={segment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">{segment.name}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getChurnRiskColor(segment.churnRisk)}`}>
                      {segment.churnRisk} risk
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4">{segment.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Customers</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {segment.customerCount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Avg Value</p>
                      <p className="text-lg font-semibold text-gray-900">
                        ${segment.avgCustomerValue}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Characteristics:</h4>
                      <div className="flex flex-wrap gap-1">
                        {segment.characteristics.map((char, charIndex) => (
                          <span
                            key={charIndex}
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                          >
                            {char}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Recommended Actions:</h4>
                      <ul className="space-y-1">
                        {segment.recommendedActions.slice(0, 2).map((action, actionIndex) => (
                          <li key={actionIndex} className="flex items-center space-x-2 text-xs text-gray-600">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Segmentation Insights</h3>
              <ul className="space-y-2">
                {segmentation.insights.map((insight, index) => (
                  <li key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === 'recommendations' && insights && (
          <motion.div
            key="recommendations"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {insights.recommendations.map((rec, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${getPriorityColor(rec.priority)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                      <p className="text-sm text-gray-600 capitalize">{rec.category} • {rec.priority} priority</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Est. Impact</p>
                      <p className="font-semibold text-green-600">{rec.estimatedImpact}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{rec.description}</p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{rec.timeframe}</span>
                    </div>
                    <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors">
                      View Details
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIDashboard;