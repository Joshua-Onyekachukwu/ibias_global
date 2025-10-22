import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Activity,
  Brain,
  Zap,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
  Calendar,
  Target,
  BarChart3,
  LineChart,
  PieChart,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  Settings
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  Cell,
  PieChart as RechartsPieChart,
  Pie
} from 'recharts';

const TrendAnalysisWidget = ({ className = '', dashboardData, liveData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState('patterns');
  const [timeHorizon, setTimeHorizon] = useState('12m');
  const [analysisData, setAnalysisData] = useState({});
  const [patterns, setPatterns] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Analysis types
  const analysisTypes = [
    { value: 'patterns', label: 'Pattern Recognition', icon: Activity },
    { value: 'seasonality', label: 'Seasonality Analysis', icon: Calendar },
    { value: 'correlations', label: 'Metric Correlations', icon: BarChart3 },
    { value: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle }
  ];

  // Time horizons
  const timeHorizons = [
    { value: '6m', label: '6 Months' },
    { value: '12m', label: '12 Months' },
    { value: '24m', label: '2 Years' },
    { value: '36m', label: '3 Years' }
  ];

  // Generate comprehensive trend analysis data
  const generateAnalysisData = useMemo(() => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const periodMonths = timeHorizon === '6m' ? 6 : 
                        timeHorizon === '12m' ? 12 : 
                        timeHorizon === '24m' ? 24 : 36;
    
    const data = [];
    const currentDate = new Date();
    
    // Generate historical data with various patterns
    for (let i = periodMonths - 1; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      
      const monthIndex = date.getMonth();
      const year = date.getFullYear();
      
      // Base metrics with different patterns
      const baseRevenue = 50000 + (periodMonths - i) * 1500;
      const seasonalFactor = 1 + 0.3 * Math.sin((monthIndex / 12) * 2 * Math.PI + Math.PI/2);
      const cyclicalFactor = 1 + 0.1 * Math.sin((i / 6) * 2 * Math.PI);
      const trendFactor = 1 + (periodMonths - i) * 0.01;
      const randomFactor = 1 + (Math.random() * 0.15 - 0.075);
      
      const revenue = Math.round(baseRevenue * seasonalFactor * cyclicalFactor * trendFactor * randomFactor);
      const customers = Math.round(revenue / 80 + Math.random() * 100 - 50);
      const orders = Math.round(customers * 0.75 + Math.random() * 50 - 25);
      const conversionRate = Math.round((orders / (customers * 2.5)) * 1000) / 10;
      const avgOrderValue = Math.round((revenue / orders) * 100) / 100;
      const customerSatisfaction = Math.round((85 + Math.random() * 10) * 10) / 10;
      const marketingSpend = Math.round(revenue * (0.15 + Math.random() * 0.1));
      const organicTraffic = Math.round(customers * (2 + Math.random()));
      
      data.push({
        month: `${months[monthIndex]} ${year}`,
        shortMonth: months[monthIndex],
        date: date.toISOString(),
        revenue,
        customers,
        orders,
        conversionRate,
        avgOrderValue,
        customerSatisfaction,
        marketingSpend,
        organicTraffic,
        seasonalIndex: seasonalFactor,
        cyclicalIndex: cyclicalFactor,
        trendIndex: trendFactor,
        monthIndex
      });
    }
    
    return data;
  }, [timeHorizon]);

  // Pattern recognition analysis
  const detectPatterns = useMemo(() => {
    if (generateAnalysisData.length === 0) return [];
    
    const patterns = [];
    
    // 1. Seasonal patterns
    const monthlyRevenue = {};
    generateAnalysisData.forEach(point => {
      const month = point.monthIndex;
      if (!monthlyRevenue[month]) monthlyRevenue[month] = [];
      monthlyRevenue[month].push(point.revenue);
    });
    
    const monthlyAvgs = Object.keys(monthlyRevenue).map(month => ({
      month: parseInt(month),
      avgRevenue: monthlyRevenue[month].reduce((a, b) => a + b, 0) / monthlyRevenue[month].length
    }));
    
    const maxMonth = monthlyAvgs.reduce((max, curr) => curr.avgRevenue > max.avgRevenue ? curr : max);
    const minMonth = monthlyAvgs.reduce((min, curr) => curr.avgRevenue < min.avgRevenue ? curr : min);
    
    if (monthlyAvgs.length >= 12) {
      patterns.push({
        type: 'seasonal',
        title: 'Seasonal Revenue Pattern',
        description: `Peak revenue typically occurs in ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][maxMonth.month]}, lowest in ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][minMonth.month]}`,
        strength: Math.round(((maxMonth.avgRevenue - minMonth.avgRevenue) / minMonth.avgRevenue) * 100),
        confidence: 85,
        impact: 'high'
      });
    }
    
    // 2. Growth trend pattern
    const recentData = generateAnalysisData.slice(-6);
    const olderData = generateAnalysisData.slice(-12, -6);
    
    if (olderData.length > 0) {
      const recentAvg = recentData.reduce((sum, p) => sum + p.revenue, 0) / recentData.length;
      const olderAvg = olderData.reduce((sum, p) => sum + p.revenue, 0) / olderData.length;
      const growthRate = ((recentAvg - olderAvg) / olderAvg) * 100;
      
      patterns.push({
        type: 'growth',
        title: 'Growth Trend Pattern',
        description: `${growthRate > 0 ? 'Positive' : 'Negative'} growth trend with ${Math.abs(growthRate).toFixed(1)}% change over recent periods`,
        strength: Math.abs(growthRate),
        confidence: 78,
        impact: growthRate > 10 ? 'high' : growthRate > 5 ? 'medium' : 'low'
      });
    }
    
    // 3. Conversion rate correlation
    const revenueConversionCorr = calculateCorrelation(
      generateAnalysisData.map(p => p.revenue),
      generateAnalysisData.map(p => p.conversionRate)
    );
    
    if (Math.abs(revenueConversionCorr) > 0.5) {
      patterns.push({
        type: 'correlation',
        title: 'Revenue-Conversion Correlation',
        description: `${revenueConversionCorr > 0 ? 'Strong positive' : 'Strong negative'} correlation between revenue and conversion rate`,
        strength: Math.abs(revenueConversionCorr) * 100,
        confidence: 82,
        impact: 'medium'
      });
    }
    
    // 4. Marketing efficiency pattern
    const marketingROI = generateAnalysisData.map(p => p.revenue / p.marketingSpend);
    const avgROI = marketingROI.reduce((a, b) => a + b, 0) / marketingROI.length;
    const roiTrend = marketingROI.slice(-3).reduce((a, b) => a + b, 0) / 3 - 
                    marketingROI.slice(-6, -3).reduce((a, b) => a + b, 0) / 3;
    
    patterns.push({
      type: 'efficiency',
      title: 'Marketing Efficiency Pattern',
      description: `Average marketing ROI is ${avgROI.toFixed(1)}x with ${roiTrend > 0 ? 'improving' : 'declining'} trend`,
      strength: avgROI * 20,
      confidence: 75,
      impact: avgROI > 4 ? 'high' : avgROI > 2 ? 'medium' : 'low'
    });
    
    return patterns.sort((a, b) => b.confidence - a.confidence);
  }, [generateAnalysisData]);

  // Anomaly detection
  const detectAnomalies = useMemo(() => {
    if (generateAnalysisData.length < 6) return [];
    
    const anomalies = [];
    
    // Calculate moving averages and standard deviations
    const windowSize = 6;
    for (let i = windowSize; i < generateAnalysisData.length; i++) {
      const window = generateAnalysisData.slice(i - windowSize, i);
      const avgRevenue = window.reduce((sum, p) => sum + p.revenue, 0) / windowSize;
      const stdDev = Math.sqrt(window.reduce((sum, p) => sum + Math.pow(p.revenue - avgRevenue, 2), 0) / windowSize);
      
      const currentPoint = generateAnalysisData[i];
      const zScore = Math.abs((currentPoint.revenue - avgRevenue) / stdDev);
      
      // Detect anomalies (z-score > 2)
      if (zScore > 2) {
        anomalies.push({
          date: currentPoint.month,
          metric: 'revenue',
          value: currentPoint.revenue,
          expected: Math.round(avgRevenue),
          deviation: Math.round(((currentPoint.revenue - avgRevenue) / avgRevenue) * 100),
          severity: zScore > 3 ? 'high' : 'medium',
          type: currentPoint.revenue > avgRevenue ? 'spike' : 'drop'
        });
      }
    }
    
    return anomalies.slice(-5); // Return last 5 anomalies
  }, [generateAnalysisData]);

  // Seasonality analysis
  const seasonalityAnalysis = useMemo(() => {
    if (generateAnalysisData.length < 12) return null;
    
    const monthlyData = Array(12).fill(0).map(() => []);
    generateAnalysisData.forEach(point => {
      monthlyData[point.monthIndex].push(point.revenue);
    });
    
    const seasonalIndices = monthlyData.map((monthData, index) => {
      if (monthData.length === 0) return { month: index, index: 1, strength: 0 };
      
      const monthAvg = monthData.reduce((a, b) => a + b, 0) / monthData.length;
      const overallAvg = generateAnalysisData.reduce((sum, p) => sum + p.revenue, 0) / generateAnalysisData.length;
      const seasonalIndex = monthAvg / overallAvg;
      
      return {
        month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index],
        index: seasonalIndex,
        strength: Math.abs(seasonalIndex - 1) * 100,
        type: seasonalIndex > 1 ? 'peak' : 'trough'
      };
    });
    
    return seasonalIndices;
  }, [generateAnalysisData]);

  // Correlation analysis
  const correlationAnalysis = useMemo(() => {
    if (generateAnalysisData.length === 0) return [];
    
    const metrics = [
      { name: 'Revenue', key: 'revenue' },
      { name: 'Customers', key: 'customers' },
      { name: 'Orders', key: 'orders' },
      { name: 'Conversion Rate', key: 'conversionRate' },
      { name: 'Avg Order Value', key: 'avgOrderValue' },
      { name: 'Marketing Spend', key: 'marketingSpend' },
      { name: 'Organic Traffic', key: 'organicTraffic' }
    ];
    
    const correlations = [];
    
    for (let i = 0; i < metrics.length; i++) {
      for (let j = i + 1; j < metrics.length; j++) {
        const metric1 = metrics[i];
        const metric2 = metrics[j];
        
        const values1 = generateAnalysisData.map(p => p[metric1.key]);
        const values2 = generateAnalysisData.map(p => p[metric2.key]);
        
        const correlation = calculateCorrelation(values1, values2);
        
        if (Math.abs(correlation) > 0.3) { // Only show significant correlations
          correlations.push({
            metric1: metric1.name,
            metric2: metric2.name,
            correlation: correlation,
            strength: Math.abs(correlation),
            type: correlation > 0 ? 'positive' : 'negative'
          });
        }
      }
    }
    
    return correlations.sort((a, b) => b.strength - a.strength).slice(0, 8);
  }, [generateAnalysisData]);

  // Helper function to calculate correlation
  const calculateCorrelation = (x, y) => {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  };

  // Initialize data
  useEffect(() => {
    setAnalysisData(generateAnalysisData);
    setPatterns(detectPatterns);
    setAnomalies(detectAnomalies);
  }, [generateAnalysisData, detectPatterns, detectAnomalies]);

  // Refresh analysis
  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLastUpdated(new Date());
    setIsLoading(false);
  };

  // Render different analysis views
  const renderAnalysisContent = () => {
    switch (selectedAnalysis) {
      case 'patterns':
        return (
          <div className="space-y-4">
            {patterns.map((pattern, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">{pattern.title}</h4>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      pattern.impact === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                      pattern.impact === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                    }`}>
                      {pattern.impact} impact
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {pattern.confidence}% confidence
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">{pattern.description}</p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${Math.min(pattern.strength, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Strength: {pattern.strength.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        );
        
      case 'seasonality':
        return (
          <div className="space-y-4">
            {seasonalityAnalysis && (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={seasonalityAnalysis}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="month" />
                      <PolarRadiusAxis angle={90} domain={[0, 2]} />
                      <Radar
                        name="Seasonal Index"
                        dataKey="index"
                        stroke="#3B82F6"
                        fill="#3B82F6"
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {seasonalityAnalysis.map((month, index) => (
                    <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                      <div className="font-medium text-gray-900 dark:text-white">{month.month}</div>
                      <div className={`text-sm ${month.type === 'peak' ? 'text-green-600' : 'text-red-600'}`}>
                        {month.index.toFixed(2)}x
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {month.strength.toFixed(1)}% variation
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        );
        
      case 'correlations':
        return (
          <div className="space-y-3">
            {correlationAnalysis.map((corr, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white text-sm">
                    {corr.metric1} ↔ {corr.metric2}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {corr.type} correlation
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${corr.type === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                    {corr.correlation > 0 ? '+' : ''}{corr.correlation.toFixed(2)}
                  </div>
                  <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1 mt-1">
                    <div 
                      className={`h-1 rounded-full ${corr.type === 'positive' ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ width: `${corr.strength * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
        
      case 'anomalies':
        return (
          <div className="space-y-3">
            {anomalies.length > 0 ? anomalies.map((anomaly, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className={`p-1.5 rounded-lg mr-3 ${
                      anomaly.severity === 'high' ? 'bg-red-100 dark:bg-red-900/20' : 'bg-yellow-100 dark:bg-yellow-900/20'
                    }`}>
                      <AlertTriangle className={`h-4 w-4 ${
                        anomaly.severity === 'high' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'
                      }`} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {anomaly.type === 'spike' ? 'Revenue Spike' : 'Revenue Drop'} - {anomaly.date}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {anomaly.severity} severity anomaly detected
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900 dark:text-white">
                      ${anomaly.value.toLocaleString()}
                    </div>
                    <div className={`text-sm ${anomaly.deviation > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {anomaly.deviation > 0 ? '+' : ''}{anomaly.deviation}%
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  Expected: ${anomaly.expected.toLocaleString()} | 
                  Actual: ${anomaly.value.toLocaleString()}
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                <p>No significant anomalies detected in the selected period.</p>
              </div>
            )}
          </div>
        );
        
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Analyzing trends and patterns...</p>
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
          <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-2 rounded-lg mr-3">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Trend Analysis
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Pattern recognition and anomaly detection
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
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

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Analysis type selector */}
        <div className="flex flex-wrap items-center gap-2">
          {analysisTypes.map(type => (
            <button
              key={type.value}
              onClick={() => setSelectedAnalysis(type.value)}
              className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedAnalysis === type.value
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <type.icon className="h-4 w-4 mr-1" />
              {type.label}
            </button>
          ))}
        </div>
        
        {/* Time horizon selector */}
        <div className="ml-auto">
          <select
            value={timeHorizon}
            onChange={(e) => setTimeHorizon(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            {timeHorizons.map(horizon => (
              <option key={horizon.value} value={horizon.value}>{horizon.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analysis Content */}
      <div className={expanded ? 'min-h-96' : 'min-h-64'}>
        {renderAnalysisContent()}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Info className="h-3.5 w-3.5 mr-1" />
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()} | 
              Analysis: {analysisTypes.find(t => t.value === selectedAnalysis)?.label}
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
            Export insights
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrendAnalysisWidget;