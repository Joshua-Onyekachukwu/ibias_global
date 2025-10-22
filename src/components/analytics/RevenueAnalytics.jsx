import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Target,
  AlertTriangle,
  Zap,
  BarChart3,
  PieChart as PieChartIcon,
  Filter,
  Download,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Users,
  ShoppingCart,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const RevenueAnalytics = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('30d');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [forecastEnabled, setForecastEnabled] = useState(true);

  // Mock data - in real app, this would come from API
  const [revenueData, setRevenueData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [kpiData, setKpiData] = useState({});
  const [segmentData, setSegmentData] = useState([]);

  useEffect(() => {
    generateMockData();
  }, [timeRange]);

  const generateMockData = () => {
    setIsLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      const baseRevenue = 50000;
      const growth = 0.02; // 2% daily growth
      
      // Generate historical data
      const historical = Array.from({ length: days }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (days - i - 1));
        
        const dayOfWeek = date.getDay();
        const weekendMultiplier = dayOfWeek === 0 || dayOfWeek === 6 ? 0.7 : 1;
        const randomVariation = 0.8 + Math.random() * 0.4; // ±20% variation
        const trendMultiplier = 1 + (growth * i);
        
        const revenue = Math.round(baseRevenue * weekendMultiplier * randomVariation * trendMultiplier);
        const orders = Math.round(revenue / 85); // Average order value ~$85
        const customers = Math.round(orders * 0.8); // Some customers place multiple orders
        
        return {
          date: date.toISOString().split('T')[0],
          dateFormatted: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue,
          orders,
          customers,
          conversionRate: 2.5 + Math.random() * 2, // 2.5-4.5%
          averageOrderValue: Math.round(revenue / orders),
          profit: Math.round(revenue * (0.25 + Math.random() * 0.15)) // 25-40% profit margin
        };
      });

      // Generate forecast data (next 30 days)
      const forecast = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i + 1);
        
        const lastRevenue = historical[historical.length - 1].revenue;
        const forecastGrowth = 1 + (growth * (1 + i));
        const seasonality = 1 + 0.1 * Math.sin((i / 30) * Math.PI * 2); // Seasonal variation
        const confidence = Math.max(0.7, 1 - (i / 30) * 0.3); // Decreasing confidence
        
        const predictedRevenue = Math.round(lastRevenue * forecastGrowth * seasonality);
        const upperBound = Math.round(predictedRevenue * (1 + (1 - confidence) * 0.5));
        const lowerBound = Math.round(predictedRevenue * (1 - (1 - confidence) * 0.5));
        
        return {
          date: date.toISOString().split('T')[0],
          dateFormatted: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: predictedRevenue,
          upperBound,
          lowerBound,
          confidence: Math.round(confidence * 100),
          isForecast: true
        };
      });

      // Calculate KPIs
      const totalRevenue = historical.reduce((sum, day) => sum + day.revenue, 0);
      const totalOrders = historical.reduce((sum, day) => sum + day.orders, 0);
      const totalCustomers = historical.reduce((sum, day) => sum + day.customers, 0);
      
      const previousPeriodRevenue = totalRevenue * 0.85; // Simulate 15% growth
      const revenueGrowth = ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100;
      
      const kpis = {
        totalRevenue,
        revenueGrowth,
        averageOrderValue: Math.round(totalRevenue / totalOrders),
        totalOrders,
        ordersGrowth: 12.5,
        totalCustomers,
        customersGrowth: 8.3,
        conversionRate: 3.2,
        conversionGrowth: 5.7,
        forecastedRevenue: forecast.reduce((sum, day) => sum + day.revenue, 0),
        forecastConfidence: 85
      };

      // Generate segment data
      const segments = [
        { name: 'New Customers', value: totalRevenue * 0.35, color: '#3B82F6', growth: 15.2 },
        { name: 'Returning Customers', value: totalRevenue * 0.45, color: '#10B981', growth: 8.7 },
        { name: 'VIP Customers', value: totalRevenue * 0.20, color: '#F59E0B', growth: 22.1 }
      ];

      setRevenueData(historical);
      setForecastData(forecast);
      setKpiData(kpis);
      setSegmentData(segments);
      setIsLoading(false);
    }, 1000);
  };

  const combinedData = useMemo(() => {
    if (!forecastEnabled) return revenueData;
    return [...revenueData, ...forecastData];
  }, [revenueData, forecastData, forecastEnabled]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const KPICard = ({ title, value, growth, icon: Icon, format = 'currency' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        </div>
        {growth !== undefined && (
          <div className={`flex items-center space-x-1 ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {growth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="text-sm font-medium">{formatPercentage(growth)}</span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <p className="text-2xl font-bold text-gray-900">
          {format === 'currency' ? formatCurrency(value) : 
           format === 'percentage' ? `${value}%` : 
           value.toLocaleString()}
        </p>
        {growth !== undefined && (
          <p className="text-xs text-gray-500">vs previous period</p>
        )}
      </div>
    </motion.div>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isForecast = data.isForecast;
      
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm text-gray-600">{entry.dataKey}:</span>
              <span className="text-sm font-medium text-gray-900">
                {formatCurrency(entry.value)}
              </span>
              {isForecast && (
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {data.confidence}% confidence
                </span>
              )}
            </div>
          ))}
          {isForecast && data.upperBound && (
            <div className="mt-2 pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Range: {formatCurrency(data.lowerBound)} - {formatCurrency(data.upperBound)}
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Revenue Analytics</h2>
          <p className="text-gray-600">Track performance and forecast future revenue</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          
          <button
            onClick={generateMockData}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Revenue"
          value={kpiData.totalRevenue}
          growth={kpiData.revenueGrowth}
          icon={DollarSign}
        />
        <KPICard
          title="Total Orders"
          value={kpiData.totalOrders}
          growth={kpiData.ordersGrowth}
          icon={ShoppingCart}
          format="number"
        />
        <KPICard
          title="Avg Order Value"
          value={kpiData.averageOrderValue}
          icon={CreditCard}
        />
        <KPICard
          title="Conversion Rate"
          value={kpiData.conversionRate}
          growth={kpiData.conversionGrowth}
          icon={Target}
          format="percentage"
        />
      </div>

      {/* Main Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trend & Forecast</h3>
            <p className="text-sm text-gray-600">Historical data with AI-powered predictions</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={forecastEnabled}
                onChange={(e) => setForecastEnabled(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">Show Forecast</span>
            </label>
            
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
              <option value="customers">Customers</option>
            </select>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combinedData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="dateFormatted" 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Historical data */}
              <Area
                type="monotone"
                dataKey={selectedMetric}
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#revenueGradient)"
                connectNulls={false}
              />
              
              {/* Forecast data */}
              {forecastEnabled && (
                <>
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke="#10B981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="url(#forecastGradient)"
                    connectNulls={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="upperBound"
                    stroke="transparent"
                    fill="#10B981"
                    fillOpacity={0.1}
                    connectNulls={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="lowerBound"
                    stroke="transparent"
                    fill="#ffffff"
                    connectNulls={false}
                  />
                </>
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {forecastEnabled && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">AI Forecast Insights</span>
            </div>
            <p className="text-sm text-green-700">
              Based on current trends, we predict {formatCurrency(kpiData.forecastedRevenue)} in revenue 
              over the next 30 days with {kpiData.forecastConfidence}% confidence.
            </p>
          </div>
        )}
      </div>

      {/* Revenue Segments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Customer Segment</h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {segmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-3">
            {segmentData.map((segment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: segment.color }}
                  />
                  <span className="text-sm text-gray-600">{segment.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(segment.value)}
                  </p>
                  <p className="text-xs text-green-600">
                    +{segment.growth}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights & Recommendations</h3>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Strong Growth Trend</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Revenue is up {formatPercentage(kpiData.revenueGrowth)} compared to the previous period. 
                    This trend is expected to continue.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-yellow-900">Optimization Opportunity</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Focus on VIP customers - they show the highest growth rate at {segmentData[2]?.growth}% 
                    and represent significant revenue potential.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-start space-x-3">
                <Target className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-green-900">Forecast Confidence</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Our AI model predicts continued growth with {kpiData.forecastConfidence}% confidence. 
                    Consider scaling marketing efforts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueAnalytics;