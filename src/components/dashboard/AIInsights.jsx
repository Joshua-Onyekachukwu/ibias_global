import React, { useState, useEffect, useMemo } from 'react';
import { Brain, TrendingUp, AlertTriangle, Target, Lightbulb, RefreshCw, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import aiService from '../../services/ai';
import { useAuth } from '../../context/AuthContext';

const AIInsightsEnhanced = ({ dashboardData }) => {
  const { userProfile } = useAuth();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    generateInsights();
  }, [dashboardData]);

  const generateInsights = async () => {
    setLoading(true);
    try {
      const context = {
        industry: userProfile?.industry || 'general',
        goals: userProfile?.businessGoals || [],
        metrics: userProfile?.preferredMetrics || [],
        timeframe: '30 days'
      };

      const data = {
        revenue: dashboardData?.kpis?.revenue?.value || 125000,
        customers: dashboardData?.kpis?.customers?.value || 2847,
        conversionRate: dashboardData?.kpis?.conversionRate?.value || 3.2,
        growthRate: dashboardData?.kpis?.revenue?.change || 12.5
      };

      // Generate AI insights using the service
      const aiInsights = await aiService.generateInsights(data, context);
      
      // Transform insights to ensure proper string rendering
      const transformedInsights = {
        insights: aiInsights.insights ? aiInsights.insights.map(insight => {
          if (typeof insight === 'string') {
            return insight;
          } else {
            return insight.description || insight.title || JSON.stringify(insight);
          }
        }) : [
          "Revenue trends show consistent growth patterns with opportunities for optimization",
          "Customer acquisition is performing within industry standards with room for improvement",
          "Conversion optimization opportunities identified across multiple touchpoints"
        ],
        recommendations: aiInsights.recommendations ? aiInsights.recommendations.map(rec => {
          if (typeof rec === 'string') {
            return rec;
          } else {
            return rec.description || rec.title || JSON.stringify(rec);
          }
        }) : [
          "Focus on Customer Retention - Implement retention strategies to increase customer lifetime value",
          "Conversion Rate Testing - Implement systematic A/B testing for conversion optimization"
        ],
        risks: aiInsights.risks ? aiInsights.risks.map(risk => {
          if (typeof risk === 'string') {
            return risk;
          } else {
            return risk.description || risk.title || JSON.stringify(risk);
          }
        }) : [
          "High cart abandonment rate detected - requires immediate attention",
          "Customer acquisition cost trending upward - monitor closely"
        ],
        opportunities: aiInsights.opportunities ? aiInsights.opportunities.map(opp => {
          if (typeof opp === 'string') {
            return opp;
          } else {
            return opp.description || opp.title || JSON.stringify(opp);
          }
        }) : [
          "Mobile conversion rate optimization could increase revenue by 15-20%",
          "Email marketing automation shows potential for 25% lift in retention"
        ]
      };
      
      setInsights(transformedInsights);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to generate insights:', error);
      // Use fallback insights
      setInsights({
        insights: [
          "Revenue trends show consistent growth patterns with opportunities for optimization",
          "Customer acquisition is performing within industry standards with room for improvement",
          "Conversion optimization opportunities identified across multiple touchpoints"
        ],
        recommendations: [
          "Focus on Customer Retention - Implement retention strategies to increase customer lifetime value",
          "Conversion Rate Testing - Implement systematic A/B testing for conversion optimization"
        ],
        risks: [
          "High cart abandonment rate detected - requires immediate attention",
          "Customer acquisition cost trending upward - monitor closely"
        ],
        opportunities: [
          "Mobile conversion rate optimization could increase revenue by 15-20%",
          "Email marketing automation shows potential for 25% lift in retention"
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'opportunity': return TrendingUp;
      case 'warning': return AlertTriangle;
      case 'optimization': return Target;
      default: return Lightbulb;
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'opportunity': return 'green';
      case 'warning': return 'red';
      case 'optimization': return 'blue';
      default: return 'purple';
    }
  };

  const iconColors = {
    green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
    red: 'text-red-600 bg-red-100 dark:bg-red-900/20',
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20'
  };

  if (!insights) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-2 rounded-lg mr-3">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              AI Insights
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Powered by advanced analytics
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {lastUpdated && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={generateInsights}
            disabled={loading}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Key Insights */}
        {insights.insights && insights.insights.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
              <Sparkles className="h-4 w-4 mr-2 text-purple-500" />
              Key Insights
            </h4>
            <div className="space-y-3">
              {insights.insights.slice(0, 3).map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {insights.recommendations && insights.recommendations.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
              <Target className="h-4 w-4 mr-2 text-blue-500" />
              Recommendations
            </h4>
            <div className="space-y-3">
              {insights.recommendations.slice(0, 2).map((recommendation, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (insights.insights?.length || 0) * 0.1 + index * 0.1 }}
                  className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-300">{recommendation}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Risks */}
        {insights.risks && insights.risks.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
              <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
              Risk Alerts
            </h4>
            <div className="space-y-3">
              {insights.risks.slice(0, 2).map((risk, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: ((insights.insights?.length || 0) + (insights.recommendations?.length || 0)) * 0.1 + index * 0.1 }}
                  className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-300">{risk}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Opportunities */}
        {insights.opportunities && insights.opportunities.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
              Growth Opportunities
            </h4>
            <div className="space-y-3">
              {insights.opportunities.slice(0, 2).map((opportunity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: ((insights.insights?.length || 0) + (insights.recommendations?.length || 0) + (insights.risks?.length || 0)) * 0.1 + index * 0.1 }}
                  className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-300">{opportunity}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button className="w-full text-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
          View Detailed Analysis
        </button>
      </div>
    </div>
  );
};

export default AIInsightsEnhanced;