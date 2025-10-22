import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  LineChart,
  Download,
  Filter,
  Calendar,
  Users,
  DollarSign,
  ShoppingCart,
  Target
} from 'lucide-react';
import { LineChart as RechartsLineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardLayout from '../../components/DashboardLayout';

// Type definitions
interface Period {
  value: string;
  label: string;
}

interface Metric {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

interface CustomerSegment {
  name: string;
  value: number;
  color: string;
}

interface ProductPerformance {
  product: string;
  sales: number;
  revenue: number;
}

interface ConversionFunnelStage {
  stage: string;
  count: number;
  percentage: number;
}

interface KPICard {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const Analytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('30d');
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');

  const periods: Period[] = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  const metrics: Metric[] = [
    { value: 'revenue', label: 'Revenue', icon: DollarSign },
    { value: 'customers', label: 'Customers', icon: Users },
    { value: 'orders', label: 'Orders', icon: ShoppingCart },
    { value: 'conversion', label: 'Conversion', icon: Target }
  ];

  // Sample data
  const revenueData: RevenueDataPoint[] = [
    { date: '2024-01-01', revenue: 45000, orders: 120, customers: 89 },
    { date: '2024-01-02', revenue: 52000, orders: 135, customers: 102 },
    { date: '2024-01-03', revenue: 48000, orders: 128, customers: 95 },
    { date: '2024-01-04', revenue: 61000, orders: 156, customers: 118 },
    { date: '2024-01-05', revenue: 55000, orders: 142, customers: 108 },
    { date: '2024-01-06', revenue: 67000, orders: 168, customers: 125 },
    { date: '2024-01-07', revenue: 72000, orders: 185, customers: 142 }
  ];

  const customerSegmentData: CustomerSegment[] = [
    { name: 'New Customers', value: 35, color: '#3B82F6' },
    { name: 'Returning', value: 45, color: '#10B981' },
    { name: 'VIP', value: 15, color: '#F59E0B' },
    { name: 'At Risk', value: 5, color: '#EF4444' }
  ];

  const productPerformanceData: ProductPerformance[] = [
    { product: 'Product A', sales: 4500, revenue: 67500 },
    { product: 'Product B', sales: 3200, revenue: 48000 },
    { product: 'Product C', sales: 2800, revenue: 42000 },
    { product: 'Product D', sales: 2100, revenue: 31500 },
    { product: 'Product E', sales: 1900, revenue: 28500 }
  ];

  const conversionFunnelData: ConversionFunnelStage[] = [
    { stage: 'Visitors', count: 10000, percentage: 100 },
    { stage: 'Product Views', count: 6500, percentage: 65 },
    { stage: 'Add to Cart', count: 2600, percentage: 26 },
    { stage: 'Checkout', count: 1300, percentage: 13 },
    { stage: 'Purchase', count: 390, percentage: 3.9 }
  ];

  const kpiCards: KPICard[] = [
    {
      title: 'Total Revenue',
      value: '$125,430',
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'blue'
    },
    {
      title: 'Total Orders',
      value: '1,234',
      change: '+8.3%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'green'
    },
    {
      title: 'New Customers',
      value: '456',
      change: '+15.2%',
      trend: 'up',
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Conversion Rate',
      value: '3.9%',
      change: '-2.1%',
      trend: 'down',
      icon: Target,
      color: 'red'
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Deep dive into your business performance and insights
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {periods.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
            
            <button className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiCards.map((kpi, index) => {
            const IconComponent = kpi.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      {kpi.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {kpi.value}
                    </p>
                    <div className="flex items-center mt-2">
                      <TrendingUp className={`h-4 w-4 mr-1 ${
                        kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`} />
                      <span className={`text-sm font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {kpi.change}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                        vs last period
                      </span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg bg-${kpi.color}-500`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Revenue Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Revenue Trend
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Daily revenue performance over time
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {metrics.map(metric => {
                const IconComponent = metric.icon;
                return (
                  <button
                    key={metric.value}
                    onClick={() => setSelectedMetric(metric.value)}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedMetric === metric.value
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <IconComponent className="h-4 w-4 mr-1" />
                    {metric.label}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="#6B7280"
                  fontSize={12}
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis 
                  stroke="#6B7280"
                  fontSize={12}
                  tickFormatter={(value) => selectedMetric === 'revenue' ? `$${value / 1000}k` : value}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  formatter={(value) => [
                    selectedMetric === 'revenue' ? `$${value.toLocaleString()}` : value,
                    selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Analytics Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Customer Segments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Customer Segments
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Distribution of customer types
              </p>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={customerSegmentData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {customerSegmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Product Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Top Products
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Best performing products by revenue
              </p>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productPerformanceData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis 
                    type="number"
                    stroke="#6B7280"
                    fontSize={12}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <YAxis 
                    type="category"
                    dataKey="product"
                    stroke="#6B7280"
                    fontSize={12}
                    width={80}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Conversion Funnel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Conversion Funnel
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Customer journey from visitor to purchase
            </p>
          </div>
          
          <div className="space-y-4">
            {conversionFunnelData.map((stage, index) => (
              <div key={stage.stage} className="relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {stage.stage}
                  </span>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {stage.count.toLocaleString()}
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {stage.percentage}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${stage.percentage}%` }}
                  ></div>
                </div>
                {index < conversionFunnelData.length - 1 && (
                  <div className="absolute right-0 top-8 text-xs text-red-500 dark:text-red-400">
                    -{((conversionFunnelData[index].percentage - conversionFunnelData[index + 1].percentage)).toFixed(1)}%
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;