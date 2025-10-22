import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  Legend,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  Calendar, 
  Download, 
  Users, 
  DollarSign, 
  ShoppingCart, 
  Target, 
  BarChart3,
  RefreshCw,
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useDataValidation } from '../../hooks/useDataValidation';
import DataValidationIndicator from './DataValidationIndicator';
import performanceMonitor from '../../services/performanceMonitor';

const EnhancedRevenueChart = ({ liveData }) => {
  const [chartType, setChartType] = useState('area');
  const [timeframe, setTimeframe] = useState('12m');
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [showThresholds, setShowThresholds] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [chartData, setChartData] = useState([]);

  // Data validation
  const validation = useDataValidation(liveData, 'revenue');

  // Generate chart data
  useEffect(() => {
    const startTime = performanceMonitor.startTiming('chart-data-generation');
    setIsLoading(true);
    
    // Simulate data loading
    setTimeout(() => {
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];
      
      const generateData = () => {
        const baseRevenue = 45000;
        const baseCustomers = 1200;
        const baseOrders = 890;
        const baseConversions = 3.2;
        
        return months.map((month, index) => {
          // Add some randomness and growth trend
          const growthFactor = 1 + (index * 0.05);
          const randomFactor = 0.9 + (Math.random() * 0.2);
          
          return {
            month,
            revenue: Math.round(baseRevenue * growthFactor * randomFactor),
            customers: Math.round(baseCustomers * growthFactor * randomFactor),
            orders: Math.round(baseOrders * growthFactor * randomFactor),
            conversions: +(baseConversions * growthFactor * randomFactor).toFixed(1)
          };
        });
      };
      
      const data = generateData();
      
      // Add live data for the last month
      if (liveData) {
        data[data.length - 1] = {
          month: 'Dec',
          revenue: liveData.revenue || data[data.length - 1].revenue,
          customers: liveData.customers || data[data.length - 1].customers,
          orders: liveData.orders || data[data.length - 1].orders,
          conversions: liveData.conversionRate || data[data.length - 1].conversions
        };
      }
      
      setChartData(timeframe === '6m' ? data.slice(-6) : data);
      setIsLoading(false);
      performanceMonitor.endTiming('chart-data-generation', startTime);
    }, 500);
  }, [timeframe, liveData]);

  const metrics = [
    { key: 'all', label: 'All Metrics', icon: BarChart3, color: '#3B82F6' },
    { key: 'revenue', label: 'Revenue', icon: DollarSign, color: '#10B981' },
    { key: 'customers', label: 'Customers', icon: Users, color: '#8B5CF6' },
    { key: 'orders', label: 'Orders', icon: ShoppingCart, color: '#F59E0B' },
    { key: 'conversions', label: 'Conversions', icon: Target, color: '#EF4444' }
  ];

  const thresholds = {
    revenue: { min: 50000, max: 90000 },
    customers: { min: 1500, max: 2200 },
    orders: { min: 1000, max: 1800 },
    conversions: { min: 3.0, max: 5.0 }
  };

  const getMetricColor = (metric) => {
    const metricObj = metrics.find(m => m.key === metric);
    return metricObj?.color || '#3B82F6';
  };

  const formatYAxisTick = (value, metric) => {
    if (metric === 'revenue') return `$${value / 1000}k`;
    if (metric === 'conversions') return `${value}%`;
    return value;
  };

  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading chart data...</p>
          </div>
        </div>
      );
    }

    if (selectedMetric === 'all') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis 
                dataKey="month" 
                stroke="#6B7280"
                fontSize={12}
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
                formatter={(value, name) => [
                  name === 'revenue' ? `$${value.toLocaleString()}` : 
                  name === 'conversions' ? `${value}%` : 
                  value.toLocaleString(),
                  name.charAt(0).toUpperCase() + name.slice(1)
                ]}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3B82F6" 
                fillOpacity={1}
                fill="url(#colorRevenue)" 
                name="Revenue"
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="customers" 
                stroke="#10B981" 
                fillOpacity={1}
                fill="url(#colorCustomers)" 
                name="Customers"
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="orders" 
                stroke="#8B5CF6" 
                fillOpacity={1}
                fill="url(#colorOrders)" 
                name="Orders"
                strokeWidth={2}
              />
              
              {showThresholds && (
                <>
                  <ReferenceLine 
                    y={thresholds.revenue.min} 
                    stroke="#3B82F6" 
                    strokeDasharray="3 3" 
                    label={{ value: 'Min Revenue', position: 'insideBottomLeft', fill: '#3B82F6' }} 
                  />
                  <ReferenceLine 
                    y={thresholds.revenue.max} 
                    stroke="#3B82F6" 
                    strokeDasharray="3 3" 
                    label={{ value: 'Max Revenue', position: 'insideTopLeft', fill: '#3B82F6' }} 
                  />
                </>
              )}
            </AreaChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => [
                  name === 'revenue' ? `$${value.toLocaleString()}` : 
                  name === 'conversions' ? `${value}%` : 
                  value.toLocaleString(),
                  name.charAt(0).toUpperCase() + name.slice(1)
                ]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3B82F6" 
                strokeWidth={3} 
                dot={{ r: 4 }} 
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
                name="Revenue"
              />
              <Line 
                type="monotone" 
                dataKey="customers" 
                stroke="#10B981" 
                strokeWidth={3} 
                dot={{ r: 4 }} 
                activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
                name="Customers"
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#8B5CF6" 
                strokeWidth={3} 
                dot={{ r: 4 }} 
                activeDot={{ r: 6, stroke: '#8B5CF6', strokeWidth: 2 }}
                name="Orders"
              />
              <Line 
                type="monotone" 
                dataKey="conversions" 
                stroke="#F59E0B" 
                strokeWidth={3} 
                dot={{ r: 4 }} 
                activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 2 }}
                name="Conversion Rate"
              />
              
              {showThresholds && (
                <>
                  <ReferenceLine 
                    y={thresholds.revenue.min} 
                    stroke="#3B82F6" 
                    strokeDasharray="3 3" 
                    label={{ value: 'Min Revenue', position: 'insideBottomLeft', fill: '#3B82F6' }} 
                  />
                  <ReferenceLine 
                    y={thresholds.revenue.max} 
                    stroke="#3B82F6" 
                    strokeDasharray="3 3" 
                    label={{ value: 'Max Revenue', position: 'insideTopLeft', fill: '#3B82F6' }} 
                  />
                </>
              )}
            </LineChart>
          )}
        </ResponsiveContainer>
      );
    } else {
      const metric = selectedMetric;
      const color = getMetricColor(metric);
      
      return (
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`color${metric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis 
                stroke="#6B7280" 
                fontSize={12}
                tickFormatter={(value) => formatYAxisTick(value, metric)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => [
                  metric === 'revenue' ? `$${value.toLocaleString()}` : 
                  metric === 'conversions' ? `${value}%` : 
                  value.toLocaleString(),
                  metrics.find(m => m.key === metric)?.label || name
                ]}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={color}
                fill={`url(#color${metric})`}
                fillOpacity={1}
                strokeWidth={3}
                name={metrics.find(m => m.key === metric)?.label}
              />
              
              {showThresholds && thresholds[metric] && (
                <>
                  <ReferenceLine 
                    y={thresholds[metric].min} 
                    stroke={color} 
                    strokeDasharray="3 3" 
                    label={{ 
                      value: `Min ${metrics.find(m => m.key === metric)?.label}`, 
                      position: 'insideBottomLeft', 
                      fill: color 
                    }} 
                  />
                  <ReferenceLine 
                    y={thresholds[metric].max} 
                    stroke={color} 
                    strokeDasharray="3 3" 
                    label={{ 
                      value: `Max ${metrics.find(m => m.key === metric)?.label}`, 
                      position: 'insideTopLeft', 
                      fill: color 
                    }} 
                  />
                </>
              )}
            </AreaChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis 
                stroke="#6B7280" 
                fontSize={12}
                tickFormatter={(value) => formatYAxisTick(value, metric)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => [
                  metric === 'revenue' ? `$${value.toLocaleString()}` : 
                  metric === 'conversions' ? `${value}%` : 
                  value.toLocaleString(),
                  metrics.find(m => m.key === metric)?.label || name
                ]}
              />
              <Line 
                type="monotone" 
                dataKey={metric} 
                stroke={color} 
                strokeWidth={3}
                dot={{ fill: color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
                name={metrics.find(m => m.key === metric)?.label}
              />
              
              {showThresholds && thresholds[metric] && (
                <>
                  <ReferenceLine 
                    y={thresholds[metric].min} 
                    stroke={color} 
                    strokeDasharray="3 3" 
                    label={{ 
                      value: `Min ${metrics.find(m => m.key === metric)?.label}`, 
                      position: 'insideBottomLeft', 
                      fill: color 
                    }}
                  />
                  <ReferenceLine 
                    y={thresholds[metric].max} 
                    stroke={color} 
                    strokeDasharray="3 3" 
                    label={{ 
                      value: `Max ${metrics.find(m => m.key === metric)?.label}`, 
                      position: 'insideTopLeft', 
                      fill: color 
                    }}
                  />
                </>
              )}
            </LineChart>
          )}
        </ResponsiveContainer>
      );
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <div className="flex items-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Business Metrics Overview
            </h3>
            <DataValidationIndicator 
              validationResult={validation}
              isValidating={validation.isValidating}
              className="ml-3"
            />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Track your key performance indicators with validated live data
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setChartType('area')}
              className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                chartType === 'area' 
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Area
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                chartType === 'line' 
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Line
            </button>
          </div>
          
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            <option value="6m">6 Months</option>
            <option value="12m">12 Months</option>
          </select>
          
          <button
            onClick={() => setShowThresholds(!showThresholds)}
            className={`p-2 rounded-lg transition-colors ${
              showThresholds
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
            title={showThresholds ? 'Hide Thresholds' : 'Show Thresholds'}
          >
            {showThresholds ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Metric Selector */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {metrics.map(metric => (
          <button
            key={metric.key}
            onClick={() => setSelectedMetric(metric.key)}
            className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedMetric === metric.key
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <metric.icon className="h-4 w-4 mr-1" />
            {metric.label}
          </button>
        ))}
      </div>
      
      <div className="h-80">
        {renderChart()}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ${(liveData?.revenue || 98000).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Current Revenue</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">+12%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Growth Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {(liveData?.customers || 2450).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Customers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {(liveData?.conversionRate || 5.3).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Conversion Rate</div>
          </div>
        </div>
      </div>

      {/* Data quality warning if needed */}
      {!validation.isValid && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
        >
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 mr-3" />
            <div>
              <h4 className="font-medium text-yellow-800 dark:text-yellow-300 mb-1">Data Quality Warning</h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-200">
                {validation.errors[0]}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default React.memo(EnhancedRevenueChart);