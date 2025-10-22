import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar,
  Target,
  BarChart3,
  LineChart,
  PieChart,
  RefreshCw,
  Download,
  Filter,
  Settings,
  Users,
  ShoppingCart,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap,
  Brain,
  Globe,
  Award,
  MapPin
} from 'lucide-react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { useAuth } from '../context/AuthContext';

const RevenueForecast = () => {
  const { darkMode } = useTheme();
  const { liveData } = useDashboard();
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('6months');
  const [forecastModel, setForecastModel] = useState('linear');
  const [isLoading, setIsLoading] = useState(false);

  // Enhanced mock forecast data
  const [forecastData, setForecastData] = useState([
    { month: 'Jan', actual: 4000, forecast: 4200, confidence: 85, growth: 12 },
    { month: 'Feb', actual: 3000, forecast: 3800, confidence: 82, growth: -25 },
    { month: 'Mar', actual: 5000, forecast: 4500, confidence: 88, growth: 67 },
    { month: 'Apr', actual: 4500, forecast: 5200, confidence: 90, growth: -10 },
    { month: 'May', actual: 6000, forecast: 5800, confidence: 87, growth: 33 },
    { month: 'Jun', actual: 5500, forecast: 6200, confidence: 85, growth: -8 },
    { month: 'Jul', actual: null, forecast: 6800, confidence: 83, growth: 24 },
    { month: 'Aug', actual: null, forecast: 7200, confidence: 80, growth: 6 },
    { month: 'Sep', actual: null, forecast: 7500, confidence: 78, growth: 4 },
    { month: 'Oct', actual: null, forecast: 8000, confidence: 75, growth: 7 },
    { month: 'Nov', actual: null, forecast: 8500, confidence: 72, growth: 6 },
    { month: 'Dec', actual: null, forecast: 9000, confidence: 70, growth: 6 }
  ]);

  // Revenue breakdown data
  const [revenueBreakdown, setRevenueBreakdown] = useState([
    { source: 'Product Sales', amount: 45600, percentage: 65, color: '#3b82f6' },
    { source: 'Subscriptions', amount: 15200, percentage: 22, color: '#10b981' },
    { source: 'Services', amount: 6840, percentage: 10, color: '#f59e0b' },
    { source: 'Other', amount: 2160, percentage: 3, color: '#8b5cf6' }
  ]);

  // Channel performance data
  const [channelData, setChannelData] = useState([
    { channel: 'Direct', revenue: 28500, orders: 342, conversion: 4.2, growth: 15 },
    { channel: 'Organic Search', revenue: 22100, orders: 298, conversion: 3.8, growth: 8 },
    { channel: 'Paid Ads', revenue: 18900, orders: 245, conversion: 2.9, growth: -5 },
    { channel: 'Social Media', revenue: 12400, orders: 156, conversion: 2.1, growth: 22 },
    { channel: 'Email', revenue: 8900, orders: 98, conversion: 5.6, growth: 12 }
  ]);

  const [kpis, setKpis] = useState({
    projectedRevenue: 85600,
    growthRate: 12.5,
    confidence: 82,
    variance: 8.3,
    totalRevenue: 69800,
    monthlyGrowth: 8.2,
    avgOrderValue: 156,
    customerLifetimeValue: 890
  });

  const refreshForecast = () => {
    setIsLoading(true);
    setTimeout(() => {
      // Simulate API call
      setKpis(prev => ({
        ...prev,
        projectedRevenue: prev.projectedRevenue + (Math.random() - 0.5) * 5000,
        growthRate: prev.growthRate + (Math.random() - 0.5) * 2,
        confidence: Math.max(70, Math.min(95, prev.confidence + (Math.random() - 0.5) * 5))
      }));
      setIsLoading(false);
    }, 1500);
  };

  const chartColors = {
    actual: '#3b82f6',
    forecast: '#10b981',
    confidence: '#f59e0b'
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  // Additional mock data for enhanced features
  const revenueGoals = {
    monthly: { target: 150000, current: 142500, progress: 95 },
    quarterly: { target: 450000, current: 387500, progress: 86 },
    yearly: { target: 1800000, current: 1425000, progress: 79 }
  };

  const geographicData = [
    { region: 'North America', revenue: 485000, percentage: 42, growth: 8.5 },
    { region: 'Europe', revenue: 325000, percentage: 28, growth: 12.3 },
    { region: 'Asia Pacific', revenue: 245000, percentage: 21, growth: 15.7 },
    { region: 'Latin America', revenue: 105000, percentage: 9, growth: 6.2 }
  ];

  const customerSegmentRevenue = [
    { segment: 'Enterprise', revenue: 650000, customers: 45, avgValue: 14444, growth: 18.5 },
    { segment: 'Mid-Market', revenue: 380000, customers: 125, avgValue: 3040, growth: 12.3 },
    { segment: 'Small Business', revenue: 285000, customers: 340, avgValue: 838, growth: 8.7 },
    { segment: 'Startup', revenue: 145000, customers: 280, avgValue: 518, growth: 22.1 }
  ];

  const topProducts = [
    { name: 'Premium Analytics Suite', revenue: 425000, units: 850, growth: 15.2 },
    { name: 'Business Intelligence Pro', revenue: 320000, units: 640, growth: 8.7 },
    { name: 'Data Visualization Tools', revenue: 285000, units: 1140, growth: 12.4 },
    { name: 'Custom Reporting', revenue: 180000, units: 360, growth: 6.8 },
    { name: 'API Access Premium', revenue: 125000, units: 250, growth: 18.9 }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Enhanced Welcome Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  Revenue Analytics Hub 📊
                </h1>
                <p className="text-blue-100 text-lg mb-4">
                  Welcome back, {user?.name || 'User'}! Here's your comprehensive revenue analysis and AI-powered forecasts
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Revenue Analytics
                  </div>
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Growth Tracking
                  </div>
                  <div className="flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    AI Predictions
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshForecast}
                  disabled={isLoading}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{formatCurrency(1160000)}</div>
                <div className="text-blue-100 text-sm">Total Revenue</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-300">+12.5%</div>
                <div className="text-blue-100 text-sm">Monthly Growth</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-300">95%</div>
                <div className="text-blue-100 text-sm">Goal Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-300">82%</div>
                <div className="text-blue-100 text-sm">Forecast Accuracy</div>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full"></div>
        </div>

        {/* Enhanced KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(kpis.totalRevenue)}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600 dark:text-green-400">{formatPercentage(kpis.monthlyGrowth)}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last month</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Projected Revenue</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(kpis.projectedRevenue)}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <Target className="h-4 w-4 text-blue-500 mr-1" />
                  <span className="text-sm text-blue-600 dark:text-blue-400">{kpis.confidence}% confidence</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Order Value</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(kpis.avgOrderValue)}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <Badge variant="secondary" className="dark:bg-gray-700 dark:text-gray-300">
                    Industry Average: $142
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer LTV</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(kpis.customerLifetimeValue)}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                    Above Target
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Revenue Goals Tracking */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white flex items-center">
              <Target className="h-5 w-5 mr-2 text-blue-500" />
              Revenue Goals & Progress
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Track your progress towards revenue targets
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(revenueGoals).map(([period, data]) => (
                <div key={period} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {period} Goal
                    </span>
                    <Badge className={`${
                      data.progress >= 90 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                      data.progress >= 70 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                      {data.progress}%
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Current</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(data.current)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Target</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(data.target)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          data.progress >= 90 ? 'bg-green-500' :
                          data.progress >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(data.progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Geographic Revenue Distribution */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white flex items-center">
              <Globe className="h-5 w-5 mr-2 text-green-500" />
              Geographic Revenue Distribution
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Revenue breakdown by geographic regions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {geographicData.map((region, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-blue-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {region.region}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {region.percentage}% of total revenue
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        {formatCurrency(region.revenue)}
                      </div>
                      <div className={`text-xs flex items-center ${
                        region.growth > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {region.growth > 0 ? (
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 mr-1" />
                        )}
                        {formatPercentage(region.growth)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center">
                <div className="w-64 h-64 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={geographicData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="percentage"
                      >
                        {geographicData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444'][index]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value}%`, 'Percentage']}
                        contentStyle={{
                          backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                          border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                          borderRadius: '8px',
                          color: darkMode ? '#f9fafb' : '#374151'
                        }}
                      />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Segment Revenue Analysis */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white flex items-center">
              <Users className="h-5 w-5 mr-2 text-purple-500" />
              Customer Segment Revenue Analysis
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Revenue performance by customer segments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customerSegmentRevenue.map((segment, index) => (
                <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500'][index]
                      }`}></div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {segment.segment}
                      </span>
                    </div>
                    <Badge className={`${
                      segment.growth > 15 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                      segment.growth > 10 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                      {formatPercentage(segment.growth)}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Revenue</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(segment.revenue)}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Customers</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {segment.customers.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Avg Value</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(segment.avgValue)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Products */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white flex items-center">
              <Award className="h-5 w-5 mr-2 text-yellow-500" />
              Top Performing Products
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Your highest revenue generating products and services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        #{index + 1}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {product.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {product.units.toLocaleString()} units sold
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(product.revenue)}
                    </div>
                    <div className={`text-xs flex items-center ${
                      product.growth > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {product.growth > 0 ? (
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 mr-1" />
                      )}
                      {formatPercentage(product.growth)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white">Revenue Breakdown</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Revenue distribution by source
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {revenueBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.source}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        {formatCurrency(item.amount)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white">Channel Performance</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Revenue by acquisition channel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {channelData.slice(0, 4).map((channel, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {channel.channel}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {channel.orders} orders • {channel.conversion}% conversion
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        {formatCurrency(channel.revenue)}
                      </div>
                      <div className={`text-xs flex items-center ${
                        channel.growth > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {channel.growth > 0 ? (
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 mr-1" />
                        )}
                        {formatPercentage(channel.growth)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Forecast Chart */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="dark:text-white">Revenue Forecast Analysis</CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Historical data vs AI predictions with confidence intervals
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <select 
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="3months">3 Months</option>
                  <option value="6months">6 Months</option>
                  <option value="12months">12 Months</option>
                </select>
                <select 
                  value={forecastModel}
                  onChange={(e) => setForecastModel(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="linear">Linear Model</option>
                  <option value="exponential">Exponential</option>
                  <option value="seasonal">Seasonal</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData}>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke={darkMode ? '#374151' : '#e5e7eb'} 
                  />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: darkMode ? '#f9fafb' : '#374151', fontSize: 12 }}
                    axisLine={{ stroke: darkMode ? '#374151' : '#e5e7eb' }}
                    tickLine={{ stroke: darkMode ? '#374151' : '#e5e7eb' }}
                  />
                  <YAxis 
                    tick={{ fill: darkMode ? '#f9fafb' : '#374151', fontSize: 12 }}
                    axisLine={{ stroke: darkMode ? '#374151' : '#e5e7eb' }}
                    tickLine={{ stroke: darkMode ? '#374151' : '#e5e7eb' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      color: darkMode ? '#f9fafb' : '#374151'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke={chartColors.actual}
                    fill={`${chartColors.actual}20`}
                    strokeWidth={3}
                    name="Actual Revenue"
                  />
                  <Area
                    type="monotone"
                    dataKey="forecast"
                    stroke={chartColors.forecast}
                    fill={`${chartColors.forecast}20`}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Forecasted Revenue"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Actual Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Forecasted Revenue</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Insights and Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white flex items-center">
                <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                AI Insights
              </CardTitle>
              <CardDescription className="dark:text-gray-400">
                Key findings from your revenue data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-green-900 dark:text-green-300">Strong Growth Trend</h4>
                      <p className="text-sm text-green-700 dark:text-green-200 mt-1">
                        Revenue is up 12.5% compared to last month, indicating healthy business growth.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300">High Forecast Confidence</h4>
                      <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
                        AI model shows 82% confidence in next quarter predictions.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-900 dark:text-yellow-300">Optimization Opportunity</h4>
                      <p className="text-sm text-yellow-700 dark:text-yellow-200 mt-1">
                        Social media channel shows 22% growth potential with increased investment.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white">Forecast Accuracy</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Model performance over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Last Month</span>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                    94% Accurate
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">3 Month Average</span>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                    87% Accurate
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">6 Month Average</span>
                  <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                    82% Accurate
                  </Badge>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Key Factors</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Seasonal Trends</span>
                      <span className="text-sm font-medium text-red-600 dark:text-red-400">High Impact</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Customer Behavior</span>
                      <span className="text-sm font-medium text-orange-600 dark:text-orange-400">Medium Impact</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Market Conditions</span>
                      <span className="text-sm font-medium text-green-600 dark:text-green-400">Low Impact</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RevenueForecast;