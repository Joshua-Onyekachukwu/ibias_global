import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Target,
  Globe,
  Clock,
  RefreshCw,
  Settings,
  Bell,
  Eye,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Share,
  BookmarkPlus,
  AlertTriangle,
  CheckCircle,
  Info,
  Zap,
  Activity,
  MapPin,
  Smartphone,
  Monitor,
  Tablet,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Plus,
  X,
  Brain
} from 'lucide-react';
import { 
  LineChart as RechartsLineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  ScatterChart,
  FunnelChart,
  Funnel,
  LabelList,
  Treemap
} from 'recharts';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../context/DashboardContext';
import toast from 'react-hot-toast';
import PredictiveAnalyticsWidget from '../../components/analytics/PredictiveAnalyticsWidget';
import AnomalyDetectionWidget from '../../components/analytics/AnomalyDetectionWidget';
import EnhancedDataVisualization from '../../components/analytics/EnhancedDataVisualization';

// Type definitions
interface TimeSeriesData {
  date: string;
  revenue: number;
  customers: number;
  orders: number;
  sessions: number;
  conversionRate: number;
}

interface GeographicData {
  country: string;
  users: number;
  revenue: number;
  percentage: number;
}

interface UserSegment {
  segment: string;
  users: number;
  revenue: number;
  avgValue: number;
  percentage: number;
  color: string;
}

interface ConversionFunnelStage {
  stage: string;
  count: number;
  percentage: number;
  dropoff: number;
}

interface ChannelPerformance {
  channel: string;
  sessions: number;
  conversions: number;
  conversionRate: number;
  cost: number;
  roas: number;
}

interface DeviceBreakdown {
  device: string;
  sessions: number;
  percentage: number;
  revenue: number;
  avgSessionDuration: string;
}

interface CohortAnalysis {
  cohort: string;
  month0: number | null;
  month1: number | null;
  month2: number | null;
  month3: number | null;
  month4: number | null;
  month5: number | null;
}

interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalCustomers: number;
    totalOrders: number;
    avgOrderValue: number;
    conversionRate: number;
    customerLifetimeValue: number;
    churnRate: number;
    monthlyRecurringRevenue: number;
  };
  timeSeriesData: TimeSeriesData[];
  geographicData: GeographicData[];
  userSegments: UserSegment[];
  conversionFunnel: ConversionFunnelStage[];
  channelPerformance: ChannelPerformance[];
  deviceBreakdown: DeviceBreakdown[];
  cohortAnalysis: CohortAnalysis[];
}

interface DateRange {
  label: string;
  value: string;
  days: number;
}

interface CustomDateRange {
  start: string;
  end: string;
}

interface ExpandedSections {
  overview: boolean;
  userActivity: boolean;
  performance: boolean;
  geographic: boolean;
  conversion: boolean;
  devices: boolean;
  revenueChart: boolean;
  cohortAnalysis: boolean;
}

interface ActiveFilters {
  geography: string;
  userSegment: string;
  channel: string;
  device: string;
}

interface AlertThresholds {
  revenue: number;
  conversion: number;
  churn: number;
}

interface SavedReport {
  id: string;
  name: string;
  dateRange: string;
  filters: ActiveFilters;
  createdAt: string;
}

interface AvailableMetric {
  id: string;
  name: string;
  description: string;
  category: string;
}

const AdvancedAnalytics: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useDashboard();
  
  // State management
  const [selectedDateRange, setSelectedDateRange] = useState<string>('30d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange>({
    start: '',
    end: ''
  });
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    overview: true,
    userActivity: true,
    performance: true,
    geographic: false,
    conversion: false,
    devices: false,
    revenueChart: true,
    cohortAnalysis: false
  });
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
    geography: 'all',
    userSegment: 'all',
    channel: 'all',
    device: 'all'
  });
  const [alertThresholds, setAlertThresholds] = useState<AlertThresholds>({
    revenue: 10000,
    conversion: 2.5,
    churn: 5.0
  });
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);

  // Auto-refresh effect
  useEffect(() => {
    const interval = setInterval(() => {
      setLastRefresh(new Date());
    }, 300000); // Refresh every 5 minutes

    return () => clearInterval(interval);
  }, []);

  // Sample analytics data
  const analyticsData: AnalyticsData = {
    overview: {
      totalRevenue: 2847392,
      totalCustomers: 18429,
      totalOrders: 34821,
      avgOrderValue: 81.75,
      conversionRate: 3.24,
      customerLifetimeValue: 324.50,
      churnRate: 2.1,
      monthlyRecurringRevenue: 145230
    },
    timeSeriesData: [
      { date: '2024-01-01', revenue: 45000, customers: 320, orders: 580, sessions: 12400, conversionRate: 4.7 },
      { date: '2024-01-02', revenue: 52000, customers: 380, orders: 640, sessions: 13200, conversionRate: 4.8 },
      { date: '2024-01-03', revenue: 48000, customers: 350, orders: 590, sessions: 12800, conversionRate: 4.6 },
      { date: '2024-01-04', revenue: 61000, customers: 420, orders: 720, sessions: 14500, conversionRate: 5.0 },
      { date: '2024-01-05', revenue: 58000, customers: 390, orders: 680, sessions: 13800, conversionRate: 4.9 },
      { date: '2024-01-06', revenue: 54000, customers: 370, orders: 630, sessions: 13100, conversionRate: 4.8 },
      { date: '2024-01-07', revenue: 49000, customers: 340, orders: 600, sessions: 12600, conversionRate: 4.8 }
    ],
    geographicData: [
      { country: 'United States', users: 8420, revenue: 1247000, percentage: 43.8 },
      { country: 'United Kingdom', users: 2340, revenue: 387000, percentage: 13.6 },
      { country: 'Germany', users: 1890, revenue: 298000, percentage: 10.5 },
      { country: 'France', users: 1560, revenue: 234000, percentage: 8.2 },
      { country: 'Canada', users: 1240, revenue: 189000, percentage: 6.6 },
      { country: 'Australia', users: 980, revenue: 156000, percentage: 5.5 },
      { country: 'Japan', users: 760, revenue: 124000, percentage: 4.4 },
      { country: 'Netherlands', users: 620, revenue: 98000, percentage: 3.4 },
      { country: 'Sweden', users: 480, revenue: 76000, percentage: 2.7 },
      { country: 'Others', users: 1130, revenue: 138000, percentage: 4.8 }
    ],
    userSegments: [
      { segment: 'Enterprise', users: 1240, revenue: 987000, avgValue: 795.97, percentage: 0.35, color: '#3B82F6' },
      { segment: 'SMB', users: 4680, revenue: 1124000, avgValue: 240.17, percentage: 0.39, color: '#10B981' },
      { segment: 'Startup', users: 8920, revenue: 534000, avgValue: 59.87, percentage: 0.19, color: '#F59E0B' },
      { segment: 'Individual', users: 3589, revenue: 202000, avgValue: 56.28, percentage: 0.07, color: '#EF4444' }
    ],
    conversionFunnel: [
      { stage: 'Visitors', count: 124500, percentage: 100, dropoff: 0 },
      { stage: 'Product Views', count: 89200, percentage: 71.6, dropoff: 28.4 },
      { stage: 'Add to Cart', count: 34800, percentage: 28.0, dropoff: 61.0 },
      { stage: 'Checkout Started', count: 18900, percentage: 15.2, dropoff: 45.7 },
      { stage: 'Payment Info', count: 12400, percentage: 10.0, dropoff: 34.4 },
      { stage: 'Purchase Complete', count: 8920, percentage: 7.2, dropoff: 28.1 }
    ],
    channelPerformance: [
      { channel: 'Organic Search', sessions: 45200, conversions: 1890, conversionRate: 4.18, cost: 0, roas: 0 },
      { channel: 'Paid Search', sessions: 28900, conversions: 1456, conversionRate: 5.04, cost: 12400, roas: 4.2 },
      { channel: 'Social Media', sessions: 18700, conversions: 623, conversionRate: 3.33, cost: 8900, roas: 2.8 },
      { channel: 'Email Marketing', sessions: 12400, conversions: 892, conversionRate: 7.19, cost: 2100, roas: 8.9 },
      { channel: 'Direct Traffic', sessions: 34500, conversions: 1245, conversionRate: 3.61, cost: 0, roas: 0 },
      { channel: 'Referral', sessions: 8900, conversions: 234, conversionRate: 2.63, cost: 0, roas: 0 }
    ],
    deviceBreakdown: [
      { device: 'Desktop', sessions: 89400, percentage: 58.2, revenue: 1654000, avgSessionDuration: '4:23' },
      { device: 'Mobile', sessions: 52300, percentage: 34.1, revenue: 892000, avgSessionDuration: '2:47' },
      { device: 'Tablet', sessions: 11800, percentage: 7.7, revenue: 301000, avgSessionDuration: '3:15' }
    ],
    cohortAnalysis: [
      { cohort: '2024-01', month0: 100, month1: 85, month2: 72, month3: 64, month4: 58, month5: 54 },
      { cohort: '2024-02', month0: 100, month1: 88, month2: 75, month3: 67, month4: 61, month5: null },
      { cohort: '2024-03', month0: 100, month1: 82, month2: 69, month3: 62, month4: null, month5: null },
      { cohort: '2024-04', month0: 100, month1: 86, month2: 73, month3: null, month4: null, month5: null },
      { cohort: '2024-05', month0: 100, month1: 84, month2: null, month3: null, month4: null, month5: null },
      { cohort: '2024-06', month0: 100, month1: null, month2: null, month3: null, month4: null, month5: null }
    ]
  };

  const dateRanges: DateRange[] = [
    { label: 'Last 7 days', value: '7d', days: 7 },
    { label: 'Last 30 days', value: '30d', days: 30 },
    { label: 'Last 90 days', value: '90d', days: 90 },
    { label: 'Last 12 months', value: '12m', days: 365 },
    { label: 'Custom range', value: 'custom', days: 0 }
  ];

  const availableMetrics: AvailableMetric[] = [
    { id: 'revenue', name: 'Revenue', description: 'Total revenue generated', category: 'Financial' },
    { id: 'customers', name: 'Customers', description: 'Number of unique customers', category: 'Users' },
    { id: 'orders', name: 'Orders', description: 'Total number of orders', category: 'Sales' },
    { id: 'conversion_rate', name: 'Conversion Rate', description: 'Percentage of visitors who convert', category: 'Performance' },
    { id: 'avg_order_value', name: 'Average Order Value', description: 'Average value per order', category: 'Financial' },
    { id: 'customer_lifetime_value', name: 'Customer Lifetime Value', description: 'Predicted revenue per customer', category: 'Financial' }
  ];

  // Event handlers
  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setLastRefresh(new Date());
      toast.success('Analytics data refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh analytics data');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleExport = useCallback((format: string): void => {
    toast.success(`Exporting analytics data as ${format.toUpperCase()}...`);
    // Export logic would go here
  }, []);

  const handleScheduleReport = useCallback((): void => {
    toast.success('Report scheduling modal would open here');
    // Schedule report logic would go here
  }, []);

  const toggleSection = useCallback((section: keyof ExpandedSections): void => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  const handleSaveReport = useCallback((): void => {
    const newReport: SavedReport = {
      id: Date.now().toString(),
      name: `Analytics Report - ${new Date().toLocaleDateString()}`,
      dateRange: selectedDateRange,
      filters: activeFilters,
      createdAt: new Date().toISOString()
    };
    setSavedReports(prev => [...prev, newReport]);
    toast.success('Report saved successfully');
  }, [selectedDateRange, activeFilters]);

  const handleFilterChange = useCallback((filterType: keyof ActiveFilters, value: string): void => {
    setActiveFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  }, []);

  const checkAlerts = useCallback((): void => {
    const { totalRevenue, conversionRate, churnRate } = analyticsData.overview;
    
    if (totalRevenue < alertThresholds.revenue * 1000) {
      toast.error(`Revenue alert: Below threshold of $${alertThresholds.revenue}k`);
    }
    
    if (conversionRate < alertThresholds.conversion) {
      toast.error(`Conversion rate alert: Below ${alertThresholds.conversion}%`);
    }
    
    if (churnRate > alertThresholds.churn) {
      toast.error(`Churn rate alert: Above ${alertThresholds.churn}%`);
    }
  }, [alertThresholds, analyticsData.overview]);

  const calculateChange = useCallback((current: number, previous: number): number => {
    return ((current - previous) / previous) * 100;
  }, []);

  const formatValue = useCallback((value: number, type: 'currency' | 'number' | 'percentage'): string => {
    switch (type) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      default:
        return value.toLocaleString();
    }
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Advanced Analytics</h1>
              <p className="text-blue-100 text-lg">
                Comprehensive insights and performance metrics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-blue-100">Last updated</div>
                <div className="text-white font-medium">
                  {lastRefresh.toLocaleTimeString()}
                </div>
              </div>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="bg-white/20 hover:bg-white/30 p-3 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Bell className="h-5 w-5 mr-2 text-orange-500" />
              Performance Alerts
            </h2>
            <button
              onClick={checkAlerts}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Check Alerts
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mr-3" />
              <div>
                <div className="text-sm font-medium text-green-800 dark:text-green-200">
                  Revenue Target
                </div>
                <div className="text-xs text-green-600 dark:text-green-400">
                  Above threshold
                </div>
              </div>
            </div>
            
            <div className="flex items-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-3" />
              <div>
                <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  Conversion Rate
                </div>
                <div className="text-xs text-yellow-600 dark:text-yellow-400">
                  Needs attention
                </div>
              </div>
            </div>
            
            <div className="flex items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
              <div>
                <div className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Churn Rate
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  Within normal range
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* KPI Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Total Revenue',
              value: formatValue(analyticsData.overview.totalRevenue, 'currency'),
              change: '+12.5%',
              trend: 'up',
              icon: DollarSign,
              color: 'text-green-600 dark:text-green-400'
            },
            {
              title: 'Total Customers',
              value: formatValue(analyticsData.overview.totalCustomers, 'number'),
              change: '+8.2%',
              trend: 'up',
              icon: Users,
              color: 'text-blue-600 dark:text-blue-400'
            },
            {
              title: 'Total Orders',
              value: formatValue(analyticsData.overview.totalOrders, 'number'),
              change: '+15.3%',
              trend: 'up',
              icon: ShoppingCart,
              color: 'text-purple-600 dark:text-purple-400'
            },
            {
              title: 'Conversion Rate',
              value: formatValue(analyticsData.overview.conversionRate, 'percentage'),
              change: '-2.1%',
              trend: 'down',
              icon: Target,
              color: 'text-orange-600 dark:text-orange-400'
            }
          ].map((kpi, index) => {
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
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {kpi.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                      {kpi.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full bg-gray-50 dark:bg-gray-700 ${kpi.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                </div>
                <div className="flex items-center mt-4">
                  {kpi.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    kpi.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {kpi.change}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                    vs last period
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Analytics Widgets */}
        <div className="grid lg:grid-cols-2 gap-8">
          <PredictiveAnalyticsWidget />
          <AnomalyDetectionWidget />
        </div>

        {/* Enhanced Data Visualization */}
        <EnhancedDataVisualization />

        {/* Revenue Chart */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Revenue & Performance Trends
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Revenue, customers, and orders over time
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleSection('revenueChart')}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    {expandedSections.revenueChart ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              
              <div className={`${expandedSections.revenueChart ? 'h-96' : 'h-80'} transition-all duration-300`}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={analyticsData.timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#6B7280"
                      fontSize={12}
                      tickFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <YAxis yAxisId="left" stroke="#6B7280" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" stroke="#6B7280" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#F9FAFB'
                      }}
                    />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      fill="#3B82F6"
                      fillOpacity={0.3}
                      stroke="#3B82F6"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="customers"
                      stroke="#10B981"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Bar yAxisId="right" dataKey="orders" fill="#F59E0B" opacity={0.7} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Geographic Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Geographic Distribution
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Revenue by country
                </p>
              </div>
              <Globe className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {analyticsData.geographicData.slice(0, 6).map((country, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="w-8 h-5 bg-gray-200 dark:bg-gray-700 rounded mr-3 flex items-center justify-center text-xs">
                      {country.country.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {country.country}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {country.users.toLocaleString()} users
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      ${country.revenue.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {country.percentage}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* User Segments & Conversion Funnel */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* User Segments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Customer Segments
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Revenue distribution by segment
                </p>
              </div>
              <Users className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="h-64 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={analyticsData.userSegments}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="revenue"
                    label={({ segment, percentage }) => `${segment} ${(percentage * 100).toFixed(1)}%`}
                  >
                    {analyticsData.userSegments.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {analyticsData.userSegments.map((segment, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-3"
                      style={{ backgroundColor: segment.color }}
                    ></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {segment.segment}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      ${segment.avgValue}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      avg value
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Conversion Funnel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Conversion Funnel
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Customer journey analysis
                </p>
              </div>
              <Target className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {analyticsData.conversionFunnel.map((stage, index) => (
                <div key={index} className="relative">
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
                      className="bg-gradient-to-r from-orange-600 to-red-600 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                      style={{ width: `${stage.percentage}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                    </div>
                  </div>
                  {index < analyticsData.conversionFunnel.length - 1 && (
                    <div className="absolute right-0 -bottom-2 text-xs text-red-500 dark:text-red-400">
                      -{stage.dropoff}%
                    </div>
                  )}
                  {index < analyticsData.conversionFunnel.length - 1 && <div className="h-4"></div>}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Channel Performance & Device Breakdown */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Channel Performance */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Channel Performance
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Traffic sources and conversion rates
                  </p>
                </div>
                <BarChart3 className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.channelPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis 
                      dataKey="channel" 
                      stroke="#6B7280"
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis stroke="#6B7280" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#F9FAFB'
                      }}
                    />
                    <Bar dataKey="sessions" fill="#3B82F6" name="Sessions" />
                    <Bar dataKey="conversions" fill="#10B981" name="Conversions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Device Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Device Breakdown
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Sessions by device type
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              {analyticsData.deviceBreakdown.map((device, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {device.device}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {device.percentage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        index === 0 ? 'bg-blue-500' : 
                        index === 1 ? 'bg-green-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${device.percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{device.sessions.toLocaleString()} sessions</span>
                    <span>${device.revenue.toLocaleString()} revenue</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Cohort Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Cohort Retention Analysis
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Customer retention rates by acquisition month
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => toggleSection('cohortAnalysis')}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {expandedSections.cohortAnalysis ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>
          </div>
          
          {!expandedSections.cohortAnalysis ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                      Cohort
                    </th>
                    {[0, 1, 2, 3, 4, 5].map(month => (
                      <th key={month} className="text-center py-3 px-4 font-medium text-gray-900 dark:text-white">
                        Month {month}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.cohortAnalysis.map((cohort, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                        {cohort.cohort}
                      </td>
                      {[cohort.month0, cohort.month1, cohort.month2, cohort.month3, cohort.month4, cohort.month5].map((value, monthIndex) => (
                        <td key={monthIndex} className="py-3 px-4 text-center">
                          {value !== null ? (
                            <span 
                              className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                                value >= 80 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                                value >= 60 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                                'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                              }`}
                            >
                              {value}%
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Click to expand cohort analysis
            </div>
          )}
        </motion.div>

        {/* Quick Actions & Customization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Quick Actions & Reports
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={handleSaveReport}
              className="flex items-center justify-center p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <BookmarkPlus className="h-5 w-5 mr-2" />
              Save Report
            </button>
            
            <button
              onClick={() => handleExport('pdf')}
              className="flex items-center justify-center p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <Download className="h-5 w-5 mr-2" />
              Export PDF
            </button>
            
            <button
              onClick={handleScheduleReport}
              className="flex items-center justify-center p-4 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Schedule Report
            </button>
            
            <button
              onClick={() => handleExport('csv')}
              className="flex items-center justify-center p-4 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
            >
              <Share className="h-5 w-5 mr-2" />
              Export CSV
            </button>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default AdvancedAnalytics;