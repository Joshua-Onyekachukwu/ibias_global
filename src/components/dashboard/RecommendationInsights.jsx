import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Clock, 
  Target, 
  Award, 
  CheckSquare,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import PropTypes from 'prop-types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';

const RecommendationInsights = ({ recommendations }) => {
  // Calculate insights
  const calculateInsights = () => {
    const implementedRecommendations = recommendations.filter(rec => 
      rec.status === 'Completed'
    );
    
    const totalImplemented = implementedRecommendations.length;
    const successfulImplementations = implementedRecommendations.filter(rec => 
      rec.goalAchieved === 'Pass'
    ).length;
    
    const successRate = totalImplemented > 0 
      ? Math.round((successfulImplementations / totalImplemented) * 100) 
      : 0;
    
    // Category success rates
    const categoryCounts = {};
    const categorySuccessCounts = {};
    
    recommendations.forEach(rec => {
      if (rec.category) {
        categoryCounts[rec.category] = (categoryCounts[rec.category] || 0) + 1;
        
        if (rec.status === 'Completed' && rec.goalAchieved === 'Pass') {
          categorySuccessCounts[rec.category] = (categorySuccessCounts[rec.category] || 0) + 1;
        }
      }
    });
    
    const categorySuccessRates = Object.keys(categoryCounts).map(category => ({
      name: category,
      count: categoryCounts[category],
      successCount: categorySuccessCounts[category] || 0,
      successRate: categoryCounts[category] > 0 
        ? Math.round(((categorySuccessCounts[category] || 0) / categoryCounts[category]) * 100)
        : 0
    }));
    
    // Average implementation time (in days)
    const implementationTimes = implementedRecommendations
      .filter(rec => rec.timeToImplement)
      .map(rec => parseInt(rec.timeToImplement));
    
    const avgImplementationTime = implementationTimes.length > 0
      ? Math.round(implementationTimes.reduce((sum, time) => sum + time, 0) / implementationTimes.length)
      : 0;
    
    // Status breakdown
    const statusCounts = {
      'Not Started': recommendations.filter(rec => rec.status === 'Not Started').length,
      'In Progress': recommendations.filter(rec => rec.status === 'In Progress').length,
      'Completed': recommendations.filter(rec => rec.status === 'Completed').length
    };
    
    // Success rating distribution
    const ratingCounts = [0, 0, 0, 0, 0, 0]; // Index 0 is for unrated, 1-5 for ratings
    
    implementedRecommendations.forEach(rec => {
      const rating = rec.successRating || 0;
      ratingCounts[rating]++;
    });
    
    const ratingDistribution = [
      { name: 'Unrated', value: ratingCounts[0] },
      { name: '1 Star', value: ratingCounts[1] },
      { name: '2 Stars', value: ratingCounts[2] },
      { name: '3 Stars', value: ratingCounts[3] },
      { name: '4 Stars', value: ratingCounts[4] },
      { name: '5 Stars', value: ratingCounts[5] }
    ].filter(item => item.value > 0);
    
    return {
      totalRecommendations: recommendations.length,
      implementedCount: totalImplemented,
      successRate,
      avgImplementationTime,
      categorySuccessRates,
      statusCounts,
      ratingDistribution
    };
  };

  const insights = calculateInsights();
  
  // Prepare data for charts
  const statusData = [
    { name: 'Not Started', value: insights.statusCounts['Not Started'] },
    { name: 'In Progress', value: insights.statusCounts['In Progress'] },
    { name: 'Completed', value: insights.statusCounts['Completed'] }
  ];
  
  const categoryData = insights.categorySuccessRates.map(category => ({
    name: category.name,
    count: category.count,
    successRate: category.successRate
  }));
  
  // Colors for charts
  const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
  const STATUS_COLORS = ['#9CA3AF', '#F59E0B', '#10B981'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Total
            </h3>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <CheckSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {insights.totalRecommendations}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Recommendations tracked
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Success Rate
            </h3>
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {insights.successRate}%
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Of implemented recommendations
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Avg. Time
            </h3>
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {insights.avgImplementationTime || 'N/A'}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Days to implement
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Implemented
            </h3>
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Target className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {insights.implementedCount}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Completed recommendations
          </p>
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Status Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Status Distribution
            </h3>
            <PieChart className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value} recommendations`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Not Started</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">In Progress</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
            </div>
          </div>
        </motion.div>
        
        {/* Category Success Rates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Category Success Rates
            </h3>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          
          {categoryData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'successRate' ? `${value}%` : value,
                      name === 'successRate' ? 'Success Rate' : 'Count'
                    ]}
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                  />
                  <Bar dataKey="count" fill="#6366F1" name="Total" />
                  <Bar dataKey="successRate" fill="#10B981" name="Success Rate" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              No category data available
            </div>
          )}
        </motion.div>
      </div>
      
      {/* Key Findings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
        className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6"
      >
        <h3 className="text-lg font-medium text-indigo-900 dark:text-indigo-300 mb-4 flex items-center">
          <Lightbulb className="h-5 w-5 mr-2" />
          Key Findings & Recommendations
        </h3>
        
        {insights.totalRecommendations > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-indigo-800 dark:text-indigo-200 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Insights
              </h4>
              <ul className="space-y-2 text-indigo-800 dark:text-indigo-200">
                <li className="flex items-start">
                  <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">1</span>
                  <span>
                    {insights.successRate >= 70 
                      ? 'High success rate indicates effective implementation of AI recommendations' 
                      : insights.successRate >= 40 
                      ? 'Moderate success rate suggests room for improvement in implementation' 
                      : 'Low success rate indicates challenges in implementing recommendations effectively'}
                  </span>
                </li>
                
                {insights.categorySuccessRates.length > 0 && (
                  <li className="flex items-start">
                    <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">2</span>
                    <span>
                      {`${insights.categorySuccessRates.sort((a, b) => b.successRate - a.successRate)[0]?.name || 'No category'} recommendations have the highest success rate (${insights.categorySuccessRates.sort((a, b) => b.successRate - a.successRate)[0]?.successRate || 0}%)`}
                    </span>
                  </li>
                )}
                
                {insights.avgImplementationTime > 0 && (
                  <li className="flex items-start">
                    <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">3</span>
                    <span>
                      {`Average implementation time is ${insights.avgImplementationTime} days, ${insights.avgImplementationTime > 14 ? 'which is relatively long' : 'which is relatively quick'}`}
                    </span>
                  </li>
                )}
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-indigo-800 dark:text-indigo-200 flex items-center">
                <Lightbulb className="h-4 w-4 mr-2" />
                Suggested Actions
              </h4>
              <ul className="space-y-2 text-indigo-800 dark:text-indigo-200">
                {insights.statusCounts['Not Started'] > 0 && (
                  <li className="flex items-start">
                    <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">1</span>
                    <span>
                      {`Prioritize the ${insights.statusCounts['Not Started']} recommendations that haven't been started yet`}
                    </span>
                  </li>
                )}
                
                {insights.successRate < 70 && (
                  <li className="flex items-start">
                    <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">2</span>
                    <span>
                      Review implementation process to improve success rate
                    </span>
                  </li>
                )}
                
                {insights.categorySuccessRates.length > 0 && (
                  <li className="flex items-start">
                    <span className="h-5 w-5 flex items-center justify-center text-xs font-bold bg-indigo-200 dark:bg-indigo-800 rounded-full mr-2 flex-shrink-0">3</span>
                    <span>
                      {`Focus on ${insights.categorySuccessRates.sort((a, b) => a.successRate - b.successRate)[0]?.name || 'No category'} recommendations which currently have the lowest success rate`}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-indigo-800 dark:text-indigo-200">
            Add some recommendations to see insights and suggestions
          </div>
        )}
      </motion.div>
    </div>
  );
};

RecommendationInsights.propTypes = {
  recommendations: PropTypes.array.isRequired
};

export default RecommendationInsights;