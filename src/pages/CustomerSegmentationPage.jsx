import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Brain, 
  Heart, 
  ShoppingCart, 
  DollarSign,
  Calendar,
  RefreshCw,
  Download,
  Filter,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MousePointer,
  CreditCard,
  Star,
  Award,
  Activity,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell, AreaChart, Area } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import CustomerSegmentation from '../components/CustomerSegmentation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const CustomerSegmentationPage = () => {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Customer journey data
  const [customerJourney, setCustomerJourney] = useState([
    { stage: 'Awareness', visitors: 10000, conversion: 100, dropoff: 0 },
    { stage: 'Interest', visitors: 7500, conversion: 75, dropoff: 25 },
    { stage: 'Consideration', visitors: 4500, conversion: 45, dropoff: 30 },
    { stage: 'Intent', visitors: 2700, conversion: 27, dropoff: 18 },
    { stage: 'Purchase', visitors: 1350, conversion: 13.5, dropoff: 13.5 },
    { stage: 'Retention', visitors: 945, conversion: 9.45, dropoff: 4.05 },
    { stage: 'Advocacy', visitors: 473, conversion: 4.73, dropoff: 4.72 }
  ]);

  // Customer behavior metrics
  const [behaviorMetrics, setBehaviorMetrics] = useState({
    avgSessionDuration: '4m 32s',
    bounceRate: 34.2,
    pagesPerSession: 3.8,
    returnVisitorRate: 42.1,
    avgTimeToConversion: '7.2 days',
    customerSatisfaction: 4.6
  });

  // Predictive analytics data
  const [predictiveData, setPredictiveData] = useState({
    churnRisk: {
      high: 156,
      medium: 342,
      low: 1502
    },
    lifetimeValue: {
      predicted: 890,
      current: 650,
      growth: 36.9
    },
    nextPurchase: {
      within7Days: 234,
      within30Days: 567,
      beyond30Days: 1199
    }
  });

  // Customer segments performance
  const [segmentPerformance, setSegmentPerformance] = useState([
    { 
      segment: 'VIP Customers', 
      count: 156, 
      revenue: 89400, 
      avgOrder: 573, 
      retention: 94, 
      growth: 12.5,
      color: '#8b5cf6'
    },
    { 
      segment: 'Loyal Customers', 
      count: 423, 
      revenue: 127800, 
      avgOrder: 302, 
      retention: 78, 
      growth: 8.3,
      color: '#10b981'
    },
    { 
      segment: 'Regular Customers', 
      count: 789, 
      revenue: 142200, 
      avgOrder: 180, 
      retention: 56, 
      growth: 5.7,
      color: '#3b82f6'
    },
    { 
      segment: 'New Customers', 
      count: 632, 
      revenue: 75840, 
      avgOrder: 120, 
      retention: 23, 
      growth: 22.1,
      color: '#f59e0b'
    }
  ]);

  // Customer touchpoints data
  const [touchpointData, setTouchpointData] = useState([
    { touchpoint: 'Website', interactions: 15420, conversions: 1234, rate: 8.0 },
    { touchpoint: 'Email', interactions: 8900, conversions: 890, rate: 10.0 },
    { touchpoint: 'Social Media', interactions: 12300, conversions: 615, rate: 5.0 },
    { touchpoint: 'Mobile App', interactions: 6700, conversions: 536, rate: 8.0 },
    { touchpoint: 'Customer Support', interactions: 2100, conversions: 315, rate: 15.0 },
    { touchpoint: 'Referrals', interactions: 1800, conversions: 450, rate: 25.0 }
  ]);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      // Simulate data refresh
      setIsLoading(false);
    }, 1500);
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

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Welcome Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  Customer Intelligence Hub 🎯
                </h1>
                <p className="text-blue-100 text-lg mb-4">
                  Deep insights into customer behavior, segmentation, and predictive analytics
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    Customer Segmentation
                  </div>
                  <div className="flex items-center">
                    <Brain className="h-4 w-4 mr-2" />
                    AI Predictions
                  </div>
                  <div className="flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    Journey Mapping
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshData}
                  disabled={isLoading}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh Data
                </Button>
                <Button size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full"></div>
        </div>

        {/* Key Metrics Overview */}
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
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Customers</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {(segmentPerformance.reduce((sum, seg) => sum + seg.count, 0)).toLocaleString()}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600 dark:text-green-400">+8.2%</span>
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
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Customer LTV</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(predictiveData.lifetimeValue.predicted)}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600 dark:text-green-400">{formatPercentage(predictiveData.lifetimeValue.growth)}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">predicted growth</span>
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
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer Satisfaction</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {behaviorMetrics.customerSatisfaction}/5.0
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                    <Star className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                    Excellent Rating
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
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Churn Risk</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {predictiveData.churnRisk.high}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <Badge variant="destructive" className="dark:bg-red-900/20 dark:text-red-300">
                    High Risk Customers
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 dark:bg-gray-800">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="segmentation">Segmentation</TabsTrigger>
            <TabsTrigger value="journey">Customer Journey</TabsTrigger>
            <TabsTrigger value="behavior">Behavior</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Segment Performance */}
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Segment Performance</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Revenue and growth by customer segment
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {segmentPerformance.map((segment, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: segment.color }}
                          ></div>
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {segment.segment}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {segment.count} customers • {segment.retention}% retention
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-900 dark:text-white">
                            {formatCurrency(segment.revenue)}
                          </div>
                          <div className={`text-xs flex items-center ${
                            segment.growth > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {segment.growth > 0 ? (
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3 mr-1" />
                            )}
                            {formatPercentage(segment.growth)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Customer Touchpoints */}
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Customer Touchpoints</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Interaction channels and conversion rates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {touchpointData.map((touchpoint, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {touchpoint.touchpoint}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {touchpoint.interactions.toLocaleString()} interactions
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-900 dark:text-white">
                            {touchpoint.rate}%
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {touchpoint.conversions} conversions
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Segmentation Tab */}
          <TabsContent value="segmentation" className="space-y-6">
            <CustomerSegmentation />
          </TabsContent>

          {/* Customer Journey Tab */}
          <TabsContent value="journey" className="space-y-6">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">Customer Journey Funnel</CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Track customer progression through each stage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {customerJourney.map((stage, index) => (
                    <div key={index} className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                              {index + 1}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {stage.stage}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {stage.visitors.toLocaleString()} visitors
                          </span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {stage.conversion}%
                          </span>
                          {stage.dropoff > 0 && (
                            <span className="text-sm text-red-600 dark:text-red-400">
                              -{stage.dropoff}% dropoff
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div 
                          className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${stage.conversion}%` }}
                        ></div>
                      </div>
                      {index < customerJourney.length - 1 && (
                        <div className="absolute left-4 top-12 w-0.5 h-6 bg-gray-300 dark:bg-gray-600"></div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Behavior Tab */}
          <TabsContent value="behavior" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Session Duration</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.avgSessionDuration}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Bounce Rate</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.bounceRate}%
                      </p>
                    </div>
                    <Activity className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pages per Session</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.pagesPerSession}
                      </p>
                    </div>
                    <Eye className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Return Visitor Rate</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.returnVisitorRate}%
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Time to Conversion</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.avgTimeToConversion}
                      </p>
                    </div>
                    <Target className="h-8 w-8 text-red-600 dark:text-red-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Satisfaction Score</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {behaviorMetrics.customerSatisfaction}/5.0
                      </p>
                    </div>
                    <Heart className="h-8 w-8 text-pink-600 dark:text-pink-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2 text-red-500" />
                    Churn Risk Analysis
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Customers at risk of churning
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">High Risk</span>
                      <div className="flex items-center">
                        <span className="text-lg font-bold text-red-600 dark:text-red-400">
                          {predictiveData.churnRisk.high}
                        </span>
                        <Badge variant="destructive" className="ml-2">Critical</Badge>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Medium Risk</span>
                      <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
                        {predictiveData.churnRisk.medium}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Low Risk</span>
                      <span className="text-lg font-bold text-green-600 dark:text-green-400">
                        {predictiveData.churnRisk.low}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                    Lifetime Value Prediction
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Predicted vs current customer value
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Current LTV</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(predictiveData.lifetimeValue.current)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Predicted LTV</span>
                      <span className="text-lg font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(predictiveData.lifetimeValue.predicted)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Growth Potential</span>
                      <div className="flex items-center">
                        <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                          {formatPercentage(predictiveData.lifetimeValue.growth)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white flex items-center">
                    <ShoppingCart className="h-5 w-5 mr-2 text-blue-500" />
                    Next Purchase Prediction
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    When customers are likely to buy again
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Within 7 Days</span>
                      <div className="flex items-center">
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                          {predictiveData.nextPurchase.within7Days}
                        </span>
                        <Badge className="ml-2 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                          High Intent
                        </Badge>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Within 30 Days</span>
                      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        {predictiveData.nextPurchase.within30Days}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Beyond 30 Days</span>
                      <span className="text-lg font-bold text-gray-600 dark:text-gray-400">
                        {predictiveData.nextPurchase.beyond30Days}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* AI Insights for Predictions */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                  AI-Powered Recommendations
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Strategic actions based on predictive analytics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 dark:text-white">Immediate Actions</h4>
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                        <div>
                          <h5 className="text-sm font-medium text-red-900 dark:text-red-300">Urgent: Churn Prevention</h5>
                          <p className="text-sm text-red-700 dark:text-red-200 mt-1">
                            156 high-risk customers need immediate retention campaigns.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <Target className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                        <div>
                          <h5 className="text-sm font-medium text-blue-900 dark:text-blue-300">High-Intent Targeting</h5>
                          <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
                            234 customers likely to purchase within 7 days. Send targeted offers.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 dark:text-white">Strategic Opportunities</h4>
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                        <div>
                          <h5 className="text-sm font-medium text-green-900 dark:text-green-300">LTV Optimization</h5>
                          <p className="text-sm text-green-700 dark:text-green-200 mt-1">
                            36.9% growth potential in customer lifetime value through upselling.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <Award className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5" />
                        <div>
                          <h5 className="text-sm font-medium text-purple-900 dark:text-purple-300">VIP Program Expansion</h5>
                          <p className="text-sm text-purple-700 dark:text-purple-200 mt-1">
                            423 loyal customers are ready for VIP tier upgrade.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default CustomerSegmentationPage;