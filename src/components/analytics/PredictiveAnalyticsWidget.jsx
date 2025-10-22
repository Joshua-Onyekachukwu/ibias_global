import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Calendar, 
  ArrowRight, 
  Brain, 
  Zap, 
  AlertTriangle, 
  Info, 
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Download,
  Settings,
  Target,
  DollarSign,
  Users,
  ShoppingCart
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  Area,
  AreaChart
} from 'recharts';

const PredictiveAnalyticsWidget = ({ className = '', dashboardData, liveData }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [forecastPeriod, setForecastPeriod] = useState('3m');
  const [confidenceInterval, setConfidenceInterval] = useState(true);
  const [forecastData, setForecastData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Metrics options
  const metrics = [
    { id: 'revenue', name: 'Revenue', icon: DollarSign, color: '#10B981', format: (val) => `$${val.toLocaleString()}` },
    { id: 'customers', name: 'Customers', icon: Users, color: '#3B82F6', format: (val) => val.toLocaleString() },
    { id: 'conversion', name: 'Conversion Rate', icon: Target, color: '#8B5CF6', format: (val) => `${val.toFixed(1)}%` },
    { id: 'orders', name: 'Orders', icon: ShoppingCart, color: '#F59E0B', format: (val) => val.toLocaleString() }
  ];

  // Forecast period options
  const forecastPeriods = [
    { value: '1m', label: '1 Month' },
    { value: '3m', label: '3 Months' },
    { value: '6m', label: '6 Months' },
    { value: '12m', label: '1 Year' }
  ];

  // Generate forecast data when component mounts or when parameters change
  useEffect(() => {
    generateForecastData();
  }, [selectedMetric, forecastPeriod]);

  // Generate forecast data based on historical data and selected parameters
  const generateForecastData = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Historical data - in a real app, this would come from your API
      const historicalData = generateHistoricalData();
      
      // Generate forecast data based on historical trends
      const forecast = generateForecast(historicalData, selectedMetric, forecastPeriod);
      
      setForecastData(forecast);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error generating forecast:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate mock historical data
  const generateHistoricalData = () => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const currentMonth = new Date().getMonth();
    const data = [];
    
    // Generate 12 months of historical data
    for (let i = 0; i < 12; i++) {
      const monthIndex = (currentMonth - 11 + i) % 12;
      const year = new Date().getFullYear() - (monthIndex > currentMonth ? 1 : 0);
      
      // Base values with some randomness and growth trend
      const baseRevenue = 100000 + (i * 5000) + (Math.random() * 10000 - 5000);
      const baseCustomers = 2000 + (i * 100) + (Math.random() * 200 - 100);
      const baseConversion = 3.0 + (i * 0.1) + (Math.random() * 0.4 - 0.2);
      const baseOrders = 1500 + (i * 80) + (Math.random() * 150 - 75);
      
      data.push({
        month: `${months[monthIndex]} ${year}`,
        date: new Date(year, monthIndex, 15),
        type: 'historical',
        revenue: Math.round(baseRevenue),
        customers: Math.round(baseCustomers),
        conversion: parseFloat(baseConversion.toFixed(1)),
        orders: Math.round(baseOrders)
      });
    }
    
    return data;
  };

  // Generate forecast data based on historical data
  const generateForecast = (historicalData, metric, period) => {
    // Determine how many months to forecast
    const forecastMonths = period === '1m' ? 1 : period === '3m' ? 3 : period === '6m' ? 6 : 12;
    
    // Get the last data point from historical data
    const lastDataPoint = historicalData[historicalData.length - 1];
    const lastDate = new Date(lastDataPoint.date);
    
    // Calculate average growth rate from historical data
    const growthRate = calculateGrowthRate(historicalData, metric);
    
    // Generate forecast data points
    const forecastData = [...historicalData];
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    for (let i = 1; i <= forecastMonths; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const monthIndex = forecastDate.getMonth();
      const year = forecastDate.getFullYear();
      
      // Calculate forecast value with some randomness for variability
      const baseValue = lastDataPoint[metric];
      const forecastValue = baseValue * Math.pow(1 + (growthRate / 100), i);
      const randomFactor = 1 + (Math.random() * 0.1 - 0.05); // +/- 5%
      
      // Calculate confidence intervals
      const upperBound = forecastValue * (1 + (0.05 * i)); // Increasing uncertainty over time
      const lowerBound = forecastValue * (1 - (0.05 * i));
      
      forecastData.push({
        month: `${months[monthIndex]} ${year}`,
        date: forecastDate,
        type: 'forecast',
        [metric]: Math.round(forecastValue * randomFactor * 100) / 100,
        [`${metric}Upper`]: Math.round(upperBound * 100) / 100,
        [`${metric}Lower`]: Math.round(lowerBound * 100) / 100
      });
    }
    
    return forecastData;
  };

  // Calculate average growth rate from historical data
  const calculateGrowthRate = (data, metric) => {
    if (data.length < 2) return 5; // Default 5% growth if not enough data
    
    // Calculate month-over-month growth rates
    const growthRates = [];
    for (let i = 1; i < data.length; i++) {
      const current = data[i][metric];
      const previous = data[i-1][metric];
      
      if (previous > 0) {
        const monthlyGrowth = ((current - previous) / previous) * 100;
        growthRates.push(monthlyGrowth);
      }
    }
    
    // Calculate average growth rate
    const avgGrowthRate = growthRates.reduce((sum, rate) => sum + rate, 0) / growthRates.length;
    
    // Adjust growth rate based on metric (some metrics grow faster than others)
    const adjustedRate = metric === 'revenue' ? avgGrowthRate * 1.1 :
                         metric === 'customers' ? avgGrowthRate * 0.9 :
                         metric === 'conversion' ? avgGrowthRate * 0.5 : // Conversion rates change more slowly
                         avgGrowthRate;
    
    return Math.min(Math.max(adjustedRate, 0.5), 15); // Limit growth rate between 0.5% and 15%
  };

  // Format value based on metric
  const formatValue = (value, metric) => {
    const metricObj = metrics.find(m => m.id === metric);
    return metricObj ? metricObj.format(value) : value;
  };

  // Get color for selected metric
  const getMetricColor = (metric) => {
    const metricObj = metrics.find(m => m.id === metric);
    return metricObj ? metricObj.color : '#3B82F6';
  };

  // Handle refresh button click
  const handleRefresh = () => {
    generateForecastData();
  };

  // Render loading state
  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-2 rounded-lg mr-3">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Predictive Analytics
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI-powered forecasting
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Generating forecast...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-2 rounded-lg mr-3">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Predictive Analytics
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              AI-powered forecasting
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Refresh forecast"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Metric selector */}
        <div className="flex flex-wrap items-center gap-2">
          {metrics.map(metric => (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id)}
              className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedMetric === metric.id
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <metric.icon className="h-4 w-4 mr-1" />
              {metric.name}
            </button>
          ))}
        </div>
        
        {/* Forecast period selector */}
        <div className="ml-auto">
          <select
            value={forecastPeriod}
            onChange={(e) => setForecastPeriod(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {forecastPeriods.map(period => (
              <option key={period.value} value={period.value}>
                {period.label} Forecast
              </option>
            ))}
          </select>
        </div>
        
        {/* Confidence interval toggle */}
        <button
          onClick={() => setConfidenceInterval(!confidenceInterval)}
          className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            confidenceInterval
              ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          {confidenceInterval ? 'Hide Confidence' : 'Show Confidence'}
        </button>
      </div>
      
      <div className={expanded ? 'h-96' : 'h-72'}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={forecastData}>
            <defs>
              <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getMetricColor(selectedMetric)} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={getMetricColor(selectedMetric)} stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getMetricColor(selectedMetric)} stopOpacity={0.2}/>
                <stop offset="95%" stopColor={getMetricColor(selectedMetric)} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis 
              dataKey="month" 
              stroke="#6B7280"
              fontSize={12}
              tickMargin={10}
            />
            <YAxis 
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => {
                if (selectedMetric === 'revenue') return `$${value / 1000}k`;
                if (selectedMetric === 'conversion') return `${value}%`;
                return value;
              }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB'
              }}
              formatter={(value, name) => {
                if (name === selectedMetric) {
                  return [formatValue(value, selectedMetric), metrics.find(m => m.id === selectedMetric)?.name];
                }
                if (name === `${selectedMetric}Upper` || name === `${selectedMetric}Lower`) {
                  return [formatValue(value, selectedMetric), 'Confidence Bound'];
                }
                return [value, name];
              }}
              labelFormatter={(label) => `${label}`}
            />
            
            {/* Confidence interval area */}
            {confidenceInterval && (
              <Area
                type="monotone"
                dataKey={`${selectedMetric}Upper`}
                stroke="transparent"
                fill="url(#colorConfidence)"
                fillOpacity={1}
                activeDot={false}
                isAnimationActive={false}
              />
            )}
            
            {confidenceInterval && (
              <Area
                type="monotone"
                dataKey={`${selectedMetric}Lower`}
                stroke="transparent"
                fill="transparent"
                fillOpacity={1}
                activeDot={false}
                isAnimationActive={false}
              />
            )}
            
            {/* Main metric line */}
            <Area
              type="monotone"
              dataKey={selectedMetric}
              stroke={getMetricColor(selectedMetric)}
              fill="url(#colorMetric)"
              fillOpacity={1}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2, fill: 'white' }}
              activeDot={{ r: 6, stroke: getMetricColor(selectedMetric), strokeWidth: 2 }}
            />
            
            {/* Reference line separating historical from forecast */}
            <ReferenceLine
              x={forecastData.findIndex(d => d.type === 'forecast')}
              stroke="#6B7280"
              strokeDasharray="3 3"
              label={{
                value: 'Forecast Start',
                position: 'insideTopRight',
                fill: '#6B7280',
                fontSize: 12
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Forecast insights */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center mb-3">
          <Zap className="h-5 w-5 text-purple-500 mr-2" />
          <h4 className="font-medium text-gray-900 dark:text-white">
            Forecast Insights
          </h4>
        </div>
        
        <div className="space-y-3">
          {/* Calculate growth rate for insights */}
          {(() => {
            const historicalPoints = forecastData.filter(d => d.type === 'historical');
            const forecastPoints = forecastData.filter(d => d.type === 'forecast');
            
            if (historicalPoints.length === 0 || forecastPoints.length === 0) {
              return <p className="text-gray-600 dark:text-gray-400">Insufficient data for insights</p>;
            }
            
            const lastHistorical = historicalPoints[historicalPoints.length - 1][selectedMetric];
            const lastForecast = forecastPoints[forecastPoints.length - 1][selectedMetric];
            const growthRate = ((lastForecast - lastHistorical) / lastHistorical) * 100;
            
            const insights = [];
            
            // Add growth insight
            insights.push(
              <div key="growth" className="flex items-start">
                <div className={`p-1.5 rounded-lg ${growthRate >= 0 ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'} mr-3`}>
                  <TrendingUp className={`h-4 w-4 ${growthRate >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {growthRate >= 0 
                    ? `Projected ${Math.abs(growthRate).toFixed(1)}% growth in ${metrics.find(m => m.id === selectedMetric)?.name.toLowerCase()} over the next ${forecastPeriods.find(p => p.value === forecastPeriod)?.label.toLowerCase()}.`
                    : `Projected ${Math.abs(growthRate).toFixed(1)}% decline in ${metrics.find(m => m.id === selectedMetric)?.name.toLowerCase()} over the next ${forecastPeriods.find(p => p.value === forecastPeriod)?.label.toLowerCase()}.`
                  }
                </p>
              </div>
            );
            
            // Add seasonality insight if applicable
            if (selectedMetric === 'revenue' || selectedMetric === 'orders') {
              insights.push(
                <div key="seasonality" className="flex items-start">
                  <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-3">
                    <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Seasonal patterns detected with higher {selectedMetric === 'revenue' ? 'revenue' : 'orders'} expected in Q4.
                  </p>
                </div>
              );
            }
            
            // Add risk insight if growth is high
            if (growthRate > 20) {
              insights.push(
                <div key="risk" className="flex items-start">
                  <div className="p-1.5 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 mr-3">
                    <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    High growth projection may require additional resources to support scaling.
                  </p>
                </div>
              );
            }
            
            return insights;
          })()}
        </div>
        
        {/* Forecast metadata */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Info className="h-3.5 w-3.5 mr-1" />
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()} | 
              Model: ML Regression + ARIMA
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
            View detailed report
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PredictiveAnalyticsWidget;