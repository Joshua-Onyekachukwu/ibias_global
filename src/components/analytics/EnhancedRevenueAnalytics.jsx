import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Calendar, 
  Download, 
  RefreshCw,
  Brain,
  Target,
  AlertTriangle,
  Info,
  DollarSign,
  BarChart3,
  LineChart,
  Activity,
  Zap,
  Settings,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  LineChart as RechartsLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  ReferenceLine,
  Scatter,
  ScatterChart
} from 'recharts';

const EnhancedRevenueAnalytics = ({ className = '', dashboardData, liveData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('12m');
  const [forecastPeriod, setForecastPeriod] = useState('3m');
  const [selectedModel, setSelectedModel] = useState('hybrid');
  const [showConfidenceInterval, setShowConfidenceInterval] = useState(true);
  const [showTrendLines, setShowTrendLines] = useState(true);
  const [showSeasonality, setShowSeasonality] = useState(false);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [trendAnalysis, setTrendAnalysis] = useState({});
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Forecasting models
  const forecastModels = [
    { value: 'linear', label: 'Linear Regression', description: 'Simple trend-based forecasting' },
    { value: 'exponential', label: 'Exponential Smoothing', description: 'Weighted historical data' },
    { value: 'arima', label: 'ARIMA', description: 'Advanced time series analysis' },
    { value: 'hybrid', label: 'Hybrid ML', description: 'Combined multiple models' }
  ];

  // Time periods
  const timeframes = [
    { value: '6m', label: '6 Months' },
    { value: '12m', label: '12 Months' },
    { value: '24m', label: '2 Years' },
    { value: '36m', label: '3 Years' }
  ];

  const forecastPeriods = [
    { value: '1m', label: '1 Month' },
    { value: '3m', label: '3 Months' },
    { value: '6m', label: '6 Months' },
    { value: '12m', label: '1 Year' }
  ];

  // Generate comprehensive historical data
  const generateHistoricalData = useMemo(() => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const currentDate = new Date();
    const data = [];
    const periodMonths = selectedTimeframe === '6m' ? 6 : 
                        selectedTimeframe === '12m' ? 12 : 
                        selectedTimeframe === '24m' ? 24 : 36;
    
    for (let i = periodMonths - 1; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      
      const monthIndex = date.getMonth();
      const year = date.getFullYear();
      
      // Base revenue with growth trend and seasonality
      const baseRevenue = 50000 + (periodMonths - i) * 2000;
      const seasonalityFactor = 1 + 0.2 * Math.sin((monthIndex / 12) * 2 * Math.PI + Math.PI/2); // Peak in Q4
      const randomFactor = 1 + (Math.random() * 0.2 - 0.1); // ±10% randomness
      const trendFactor = 1 + (periodMonths - i) * 0.015; // 1.5% monthly growth
      
      const revenue = Math.round(baseRevenue * seasonalityFactor * randomFactor * trendFactor);
      
      // Derived metrics
      const customers = Math.round(revenue / 85 + Math.random() * 50 - 25);
      const orders = Math.round(customers * 0.8 + Math.random() * 20 - 10);
      const avgOrderValue = Math.round((revenue / orders) * 100) / 100;
      const conversionRate = Math.round((orders / (customers * 3)) * 1000) / 10; // Assuming 3x visitors per customer
      
      data.push({
        month: `${months[monthIndex]} ${year}`,
        shortMonth: months[monthIndex],
        date: date.toISOString(),
        type: 'historical',
        revenue,
        customers,
        orders,
        avgOrderValue,
        conversionRate,
        // Additional metrics for trend analysis
        revenueGrowth: i === periodMonths - 1 ? 0 : null, // Will calculate later
        customerGrowth: i === periodMonths - 1 ? 0 : null,
        seasonalIndex: seasonalityFactor,
        trendIndex: trendFactor
      });
    }
    
    // Calculate growth rates
    for (let i = 1; i < data.length; i++) {
      data[i].revenueGrowth = ((data[i].revenue - data[i-1].revenue) / data[i-1].revenue) * 100;
      data[i].customerGrowth = ((data[i].customers - data[i-1].customers) / data[i-1].customers) * 100;
    }
    
    return data;
  }, [selectedTimeframe]);

  // Generate forecast data based on selected model
  const generateForecastData = useMemo(() => {
    if (analyticsData.length === 0) return [];
    
    const forecastMonths = forecastPeriod === '1m' ? 1 : 
                          forecastPeriod === '3m' ? 3 : 
                          forecastPeriod === '6m' ? 6 : 12;
    
    const lastDataPoint = analyticsData[analyticsData.length - 1];
    const lastDate = new Date(lastDataPoint.date);
    
    // Calculate trend parameters based on historical data
    const recentData = analyticsData.slice(-6); // Last 6 months for trend calculation
    const avgGrowthRate = recentData.reduce((sum, point) => sum + (point.revenueGrowth || 0), 0) / recentData.length;
    const seasonalPattern = analyticsData.map(point => point.seasonalIndex);
    
    const forecast = [];
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    for (let i = 1; i <= forecastMonths; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const monthIndex = forecastDate.getMonth();
      const year = forecastDate.getFullYear();
      
      // Apply different forecasting models
      let forecastRevenue;
      let confidence = 0.95 - (i * 0.05); // Decreasing confidence over time
      
      switch (selectedModel) {
        case 'linear':
          forecastRevenue = lastDataPoint.revenue * Math.pow(1 + (avgGrowthRate / 100), i);
          break;
        case 'exponential':
          const alpha = 0.3; // Smoothing parameter
          forecastRevenue = lastDataPoint.revenue * Math.pow(1 + (avgGrowthRate / 100) * alpha, i);
          break;
        case 'arima':
          // Simplified ARIMA-like calculation
          const trendComponent = lastDataPoint.revenue * Math.pow(1 + (avgGrowthRate / 100), i);
          const seasonalComponent = seasonalPattern[monthIndex % 12] || 1;
          forecastRevenue = trendComponent * seasonalComponent;
          break;
        case 'hybrid':
        default:
          // Combine multiple approaches
          const linearForecast = lastDataPoint.revenue * Math.pow(1 + (avgGrowthRate / 100), i);
          const seasonalForecast = linearForecast * (seasonalPattern[monthIndex % 12] || 1);
          const dampingFactor = Math.pow(0.95, i); // Reduce growth over time
          forecastRevenue = seasonalForecast * dampingFactor;
          break;
      }
      
      // Add some randomness for realism
      const randomFactor = 1 + (Math.random() * 0.1 - 0.05);
      forecastRevenue = Math.round(forecastRevenue * randomFactor);
      
      // Calculate confidence intervals
      const confidenceRange = forecastRevenue * (0.1 + i * 0.02); // Increasing uncertainty
      const upperBound = Math.round(forecastRevenue + confidenceRange);
      const lowerBound = Math.round(Math.max(0, forecastRevenue - confidenceRange));
      
      // Derive other metrics
      const forecastCustomers = Math.round(forecastRevenue / 85);
      const forecastOrders = Math.round(forecastCustomers * 0.8);
      const forecastAOV = Math.round((forecastRevenue / forecastOrders) * 100) / 100;
      
      forecast.push({
        month: `${months[monthIndex]} ${year}`,
        shortMonth: months[monthIndex],
        date: forecastDate.toISOString(),
        type: 'forecast',
        revenue: forecastRevenue,
        revenueUpper: upperBound,
        revenueLower: lowerBound,
        customers: forecastCustomers,
        orders: forecastOrders,
        avgOrderValue: forecastAOV,
        confidence: Math.round(confidence * 100),
        model: selectedModel
      });
    }
    
    return forecast;
  }, [analyticsData, forecastPeriod, selectedModel]);

  // Comprehensive trend analysis
  const performTrendAnalysis = useMemo(() => {
    if (analyticsData.length === 0) return {};
    
    const recentData = analyticsData.slice(-6);
    const olderData = analyticsData.slice(-12, -6);
    
    // Calculate various trend metrics
    const recentAvgRevenue = recentData.reduce((sum, point) => sum + point.revenue, 0) / recentData.length;
    const olderAvgRevenue = olderData.length > 0 ? olderData.reduce((sum, point) => sum + point.revenue, 0) / olderData.length : recentAvgRevenue;
    
    const recentGrowthRate = recentData.reduce((sum, point) => sum + (point.revenueGrowth || 0), 0) / recentData.length;
    const volatility = Math.sqrt(recentData.reduce((sum, point) => sum + Math.pow((point.revenueGrowth || 0) - recentGrowthRate, 2), 0) / recentData.length);
    
    // Trend direction and strength
    const trendDirection = recentAvgRevenue > olderAvgRevenue ? 'up' : 'down';
    const trendStrength = Math.abs((recentAvgRevenue - olderAvgRevenue) / olderAvgRevenue) * 100;
    
    // Seasonality detection
    const monthlyAvgs = {};
    analyticsData.forEach(point => {
      const month = new Date(point.date).getMonth();
      if (!monthlyAvgs[month]) monthlyAvgs[month] = [];
      monthlyAvgs[month].push(point.revenue);
    });
    
    const seasonalityScore = Object.keys(monthlyAvgs).length >= 12 ? 
      Math.max(...Object.values(monthlyAvgs).map(arr => arr.reduce((a, b) => a + b, 0) / arr.length)) /
      Math.min(...Object.values(monthlyAvgs).map(arr => arr.reduce((a, b) => a + b, 0) / arr.length)) - 1 : 0;
    
    return {
      trendDirection,
      trendStrength: Math.round(trendStrength * 10) / 10,
      growthRate: Math.round(recentGrowthRate * 10) / 10,
      volatility: Math.round(volatility * 10) / 10,
      seasonalityScore: Math.round(seasonalityScore * 100) / 100,
      predictability: Math.max(0, 100 - volatility * 10), // Lower volatility = higher predictability
      recentAvgRevenue: Math.round(recentAvgRevenue),
      momentum: recentGrowthRate > 0 ? 'positive' : 'negative'
    };
  }, [analyticsData]);

  // Initialize data
  useEffect(() => {
    setAnalyticsData(generateHistoricalData);
  }, [generateHistoricalData]);

  useEffect(() => {
    setForecastData(generateForecastData);
    setTrendAnalysis(performTrendAnalysis);
  }, [generateForecastData, performTrendAnalysis]);

  // Refresh data
  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLastUpdated(new Date());
    setIsLoading(false);
  };

  // Combined data for visualization
  const combinedData = useMemo(() => {
    return [...analyticsData, ...forecastData];
  }, [analyticsData, forecastData]);

  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Analyzing revenue trends...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-2 rounded-lg mr-3">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              AI-Powered Revenue Analytics
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Advanced forecasting with real-time insights
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center px-3 py-1.5 bg-green-100 dark:bg-green-900/20 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            <span className="text-sm font-medium text-green-700 dark:text-green-300">Live</span>
          </div>
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Refresh analysis"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Real-time Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            ${realtimeMetrics.currentMonthRevenue?.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Current Month</div>
          <div className="text-xs text-blue-600 dark:text-blue-400">
            {realtimeMetrics.monthProgress}% complete
          </div>
        </div>
        
        <div className="text-center">
          <div className={`text-2xl font-bold ${realtimeMetrics.onTrackPercentage >= 100 ? 'text-green-600' : realtimeMetrics.onTrackPercentage >= 90 ? 'text-yellow-600' : 'text-red-600'}`}>
            {realtimeMetrics.onTrackPercentage}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">On Track</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            vs ${realtimeMetrics.projectedMonthlyRevenue?.toLocaleString()} target
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            ${realtimeMetrics.dailyAverage?.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Daily Average</div>
          <div className="text-xs text-purple-600 dark:text-purple-400">
            Target: ${realtimeMetrics.projectedDailyAverage?.toLocaleString()}
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {realtimeMetrics.daysRemaining}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Days Left</div>
          <div className="text-xs text-orange-600 dark:text-orange-400">
            ${Math.round(realtimeMetrics.revenueGap / realtimeMetrics.daysRemaining)?.toLocaleString()}/day needed
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Timeframe selector */}
        <select
          value={selectedTimeframe}
          onChange={(e) => setSelectedTimeframe(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        >
          {timeframes.map(tf => (
            <option key={tf.value} value={tf.value}>{tf.label} History</option>
          ))}
        </select>

        {/* Forecast period */}
        <select
          value={forecastPeriod}
          onChange={(e) => setForecastPeriod(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        >
          {forecastPeriods.map(fp => (
            <option key={fp.value} value={fp.value}>{fp.label} Forecast</option>
          ))}
        </select>

        {/* Model selector */}
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        >
          {forecastModels.map(model => (
            <option key={model.value} value={model.value}>
              {model.label} ({model.accuracy}% accuracy)
            </option>
          ))}
        </select>

        {/* Toggle buttons */}
        <div className="flex items-center space-x-2 ml-auto">
          <button
            onClick={() => setShowConfidenceInterval(!showConfidenceInterval)}
            className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              showConfidenceInterval
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {showConfidenceInterval ? <Eye className="h-3 w-3 mr-1" /> : <EyeOff className="h-3 w-3 mr-1" />}
            Confidence
          </button>
          
          <button
            onClick={() => setShowTrendLines(!showTrendLines)}
            className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              showTrendLines
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Activity className="h-3 w-3 mr-1" />
            Trends
          </button>

          <button
            onClick={() => setShowAnomalies(!showAnomalies)}
            className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              showAnomalies
                ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <AlertTriangle className="h-3 w-3 mr-1" />
            Anomalies
          </button>
        </div>
      </div>

      {/* Main Chart */}
      <div className={expanded ? 'h-96 mb-6' : 'h-72 mb-6'}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combinedData}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis 
              dataKey="shortMonth" 
              stroke="#6B7280"
              fontSize={12}
              tickMargin={10}
            />
            <YAxis 
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB'
              }}
              formatter={(value, name) => {
                if (name === 'revenue') return [`$${value.toLocaleString()}`, 'Revenue'];
                if (name === 'revenueUpper') return [`$${value.toLocaleString()}`, 'Upper Bound'];
                if (name === 'revenueLower') return [`$${value.toLocaleString()}`, 'Lower Bound'];
                return [value, name];
              }}
            />
            
            {/* Confidence interval */}
            {showConfidenceInterval && (
              <>
                <Area
                  type="monotone"
                  dataKey="revenueUpper"
                  stroke="transparent"
                  fill="#3B82F6"
                  fillOpacity={0.1}
                  connectNulls={false}
                />
                <Area
                  type="monotone"
                  dataKey="revenueLower"
                  stroke="transparent"
                  fill="transparent"
                  connectNulls={false}
                />
              </>
            )}
            
            {/* Historical revenue */}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#10B981"
              fill="url(#revenueGradient)"
              strokeWidth={2}
              dot={{ r: 3, strokeWidth: 2, fill: 'white' }}
              connectNulls={false}
            />
            
            {/* Forecast separator */}
            <ReferenceLine
              x={analyticsData.length - 1}
              stroke="#6B7280"
              strokeDasharray="3 3"
              label={{
                value: 'Forecast',
                position: 'insideTopRight',
                fill: '#6B7280',
                fontSize: 12
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Enhanced Trend Analysis */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className={`text-2xl font-bold ${trendAnalysis.trendDirection === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trendAnalysis.trendDirection === 'up' ? '+' : ''}{trendAnalysis.trendStrength}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Trend Strength</div>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className={`text-2xl font-bold ${trendAnalysis.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trendAnalysis.growthRate >= 0 ? '+' : ''}{trendAnalysis.growthRate}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Recent Growth</div>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {trendAnalysis.predictability}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Predictability</div>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">
            {trendAnalysis.volatility}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Volatility</div>
        </div>

        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">
            {trendAnalysis.anomalies}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Anomalies</div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center mb-3">
          <Brain className="h-5 w-5 text-purple-500 mr-2" />
          <h4 className="font-medium text-gray-900 dark:text-white">AI Revenue Insights</h4>
          <div className="ml-auto flex items-center text-xs text-gray-500 dark:text-gray-400">
            <Zap className="h-3 w-3 mr-1" />
            Model: {forecastModels.find(m => m.value === selectedModel)?.label}
          </div>
        </div>
        
        <div className="space-y-3">
          {/* Trend insight */}
          <div className="flex items-start">
            <div className={`p-1.5 rounded-lg ${trendAnalysis.trendDirection === 'up' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'} mr-3`}>
              {trendAnalysis.trendDirection === 'up' ? 
                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" /> :
                <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
              }
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Revenue shows a <strong>{trendAnalysis.trendDirection}ward trend</strong> with {trendAnalysis.trendStrength}% strength. 
              Current momentum is <strong>{trendAnalysis.momentum}</strong> with {trendAnalysis.growthRate}% recent growth rate.
            </p>
          </div>
          
          {/* Forecast insight */}
          {forecastData.length > 0 && (
            <div className="flex items-start">
              <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-3">
                <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {forecastModels.find(m => m.value === selectedModel)?.label} model 
                predicts <strong>${forecastData[forecastData.length - 1]?.revenue.toLocaleString()}</strong> revenue 
                by {forecastData[forecastData.length - 1]?.month} with {forecastData[forecastData.length - 1]?.confidence}% confidence 
                ({forecastModels.find(m => m.value === selectedModel)?.accuracy}% model accuracy).
              </p>
            </div>
          )}
          
          {/* Real-time insight */}
          <div className="flex items-start">
            <div className={`p-1.5 rounded-lg ${realtimeMetrics.onTrackPercentage >= 100 ? 'bg-green-100 dark:bg-green-900/20' : realtimeMetrics.onTrackPercentage >= 90 ? 'bg-yellow-100 dark:bg-yellow-900/20' : 'bg-red-100 dark:bg-red-900/20'} mr-3`}>
              <Activity className={`h-4 w-4 ${realtimeMetrics.onTrackPercentage >= 100 ? 'text-green-600 dark:text-green-400' : realtimeMetrics.onTrackPercentage >= 90 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`} />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Current month is <strong>{realtimeMetrics.onTrackPercentage}% on track</strong> with 
              ${realtimeMetrics.currentMonthRevenue?.toLocaleString()} revenue ({realtimeMetrics.monthProgress}% through month). 
              Need <strong>${Math.round(realtimeMetrics.revenueGap / realtimeMetrics.daysRemaining)?.toLocaleString()}/day</strong> to hit target.
            </p>
          </div>
          
          {/* Volatility insight */}
          <div className="flex items-start">
            <div className={`p-1.5 rounded-lg ${trendAnalysis.volatility > 15 ? 'bg-red-100 dark:bg-red-900/20' : trendAnalysis.volatility > 10 ? 'bg-yellow-100 dark:bg-yellow-900/20' : 'bg-green-100 dark:bg-green-900/20'} mr-3`}>
              {trendAnalysis.volatility > 15 ? 
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" /> :
                trendAnalysis.volatility > 10 ?
                <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" /> :
                <Activity className="h-4 w-4 text-green-600 dark:text-green-400" />
              }
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Revenue volatility is <strong>{trendAnalysis.volatility}%</strong> with {trendAnalysis.anomalies} anomalies detected. 
              {trendAnalysis.volatility > 15 ? ' High volatility suggests external factors affecting performance.' :
               trendAnalysis.volatility > 10 ? ' Moderate volatility indicates some market fluctuations.' :
               ' Low volatility shows stable, predictable performance.'}
            </p>
          </div>

          {/* Seasonality insight */}
          {trendAnalysis.seasonalityScore > 0.2 && (
            <div className="flex items-start">
              <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-3">
                <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Strong seasonal pattern detected (score: {trendAnalysis.seasonalityScore}). 
                Peak month: <strong>{trendAnalysis.peakMonth?.month}</strong> (${trendAnalysis.peakMonth?.revenue.toLocaleString()}), 
                Low month: <strong>{trendAnalysis.lowMonth?.month}</strong> (${trendAnalysis.lowMonth?.revenue.toLocaleString()}).
              </p>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Info className="h-3.5 w-3.5 mr-1" />
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()} | 
              Real-time: {realtimeMetrics.lastUpdated?.toLocaleTimeString()}
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
            Export analysis
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnhancedRevenueAnalytics;