import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Heart,
  Star,
  Target,
  Zap,
  Clock,
  Award,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Filter,
  Download,
  Eye,
  BarChart3,
  PieChart,
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

const CustomerSegmentationWidget = ({ className = '', dashboardData, liveData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selectedView, setSelectedView] = useState('segments');
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [segmentationData, setSegmentationData] = useState({});
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // View options
  const viewOptions = [
    { value: 'segments', label: 'Customer Segments', icon: Users },
    { value: 'behavior', label: 'Behavior Analysis', icon: Activity },
    { value: 'lifecycle', label: 'Customer Lifecycle', icon: Clock },
    { value: 'value', label: 'Value Analysis', icon: DollarSign }
  ];

  // Generate customer segmentation data
  const generateSegmentationData = useMemo(() => {
    // Customer segments based on RFM analysis (Recency, Frequency, Monetary)
    const segments = [
      {
        id: 'champions',
        name: 'Champions',
        description: 'High value, frequent buyers who made recent purchases',
        color: '#10B981',
        customers: 1250,
        percentage: 15.2,
        avgOrderValue: 185.50,
        avgFrequency: 8.5,
        avgRecency: 12,
        lifetimeValue: 2840,
        churnRisk: 'low',
        characteristics: ['High CLV', 'Frequent purchases', 'Recent activity', 'Brand advocates'],
        recommendations: ['VIP treatment', 'Exclusive offers', 'Referral programs', 'Early access']
      },
      {
        id: 'loyal_customers',
        name: 'Loyal Customers',
        description: 'Regular buyers with good purchase history',
        color: '#3B82F6',
        customers: 2100,
        percentage: 25.5,
        avgOrderValue: 142.30,
        avgFrequency: 6.2,
        avgRecency: 25,
        lifetimeValue: 1680,
        churnRisk: 'low',
        characteristics: ['Consistent purchases', 'Good retention', 'Moderate spending', 'Satisfied customers'],
        recommendations: ['Loyalty programs', 'Cross-selling', 'Personalized offers', 'Feedback collection']
      },
      {
        id: 'potential_loyalists',
        name: 'Potential Loyalists',
        description: 'Recent customers with good purchase potential',
        color: '#8B5CF6',
        customers: 1850,
        percentage: 22.4,
        avgOrderValue: 98.75,
        avgFrequency: 3.1,
        avgRecency: 18,
        lifetimeValue: 485,
        churnRisk: 'medium',
        characteristics: ['Recent customers', 'Growing engagement', 'Moderate spending', 'High potential'],
        recommendations: ['Onboarding campaigns', 'Product education', 'Incentive offers', 'Engagement programs']
      },
      {
        id: 'new_customers',
        name: 'New Customers',
        description: 'Recent first-time buyers',
        color: '#F59E0B',
        customers: 980,
        percentage: 11.9,
        avgOrderValue: 75.20,
        avgFrequency: 1.2,
        avgRecency: 8,
        lifetimeValue: 95,
        churnRisk: 'medium',
        characteristics: ['First-time buyers', 'Recent acquisition', 'Low frequency', 'High potential'],
        recommendations: ['Welcome series', 'Product tutorials', 'First purchase incentives', 'Support focus']
      },
      {
        id: 'at_risk',
        name: 'At Risk',
        description: 'Previously good customers who haven\'t purchased recently',
        color: '#EF4444',
        customers: 1420,
        percentage: 17.2,
        avgOrderValue: 156.80,
        avgFrequency: 4.8,
        avgRecency: 85,
        lifetimeValue: 1240,
        churnRisk: 'high',
        characteristics: ['Declining activity', 'Historical value', 'Long recency', 'Churn risk'],
        recommendations: ['Win-back campaigns', 'Special discounts', 'Re-engagement emails', 'Survey feedback']
      },
      {
        id: 'hibernating',
        name: 'Hibernating',
        description: 'Inactive customers with low recent engagement',
        color: '#6B7280',
        customers: 620,
        percentage: 7.5,
        avgOrderValue: 89.40,
        avgFrequency: 2.1,
        avgRecency: 180,
        lifetimeValue: 320,
        churnRisk: 'very_high',
        characteristics: ['Very inactive', 'Low engagement', 'Long absence', 'Minimal value'],
        recommendations: ['Minimal investment', 'Automated campaigns', 'Sunset campaigns', 'List cleaning']
      }
    ];

    // Behavior patterns
    const behaviorPatterns = [
      {
        pattern: 'Weekend Shoppers',
        percentage: 34.2,
        description: 'Customers who primarily shop on weekends',
        avgOrderValue: 125.30,
        conversionRate: 3.8,
        peakDays: ['Saturday', 'Sunday']
      },
      {
        pattern: 'Mobile-First Buyers',
        percentage: 68.5,
        description: 'Customers who prefer mobile shopping',
        avgOrderValue: 89.20,
        conversionRate: 2.9,
        devices: ['Mobile', 'Tablet']
      },
      {
        pattern: 'Deal Seekers',
        percentage: 42.1,
        description: 'Price-sensitive customers who respond to discounts',
        avgOrderValue: 95.60,
        conversionRate: 5.2,
        triggers: ['Discounts', 'Sales', 'Coupons']
      },
      {
        pattern: 'Brand Loyalists',
        percentage: 28.7,
        description: 'Customers loyal to specific brands',
        avgOrderValue: 165.80,
        conversionRate: 4.1,
        characteristics: ['High retention', 'Premium purchases']
      },
      {
        pattern: 'Impulse Buyers',
        percentage: 19.3,
        description: 'Customers who make quick purchase decisions',
        avgOrderValue: 78.40,
        conversionRate: 6.7,
        timeToDecision: '< 5 minutes'
      }
    ];

    // Customer lifecycle stages
    const lifecycleStages = [
      {
        stage: 'Awareness',
        customers: 15420,
        percentage: 45.2,
        conversionRate: 2.1,
        avgTimeToNext: '14 days',
        actions: ['Content marketing', 'SEO', 'Social media', 'Advertising']
      },
      {
        stage: 'Consideration',
        customers: 8750,
        percentage: 25.6,
        conversionRate: 12.5,
        avgTimeToNext: '7 days',
        actions: ['Product demos', 'Comparisons', 'Reviews', 'Free trials']
      },
      {
        stage: 'Purchase',
        customers: 4200,
        percentage: 12.3,
        conversionRate: 68.2,
        avgTimeToNext: '2 days',
        actions: ['Checkout optimization', 'Payment options', 'Security', 'Support']
      },
      {
        stage: 'Retention',
        customers: 3850,
        percentage: 11.3,
        conversionRate: 45.8,
        avgTimeToNext: '30 days',
        actions: ['Onboarding', 'Support', 'Engagement', 'Value delivery']
      },
      {
        stage: 'Advocacy',
        customers: 1920,
        percentage: 5.6,
        conversionRate: 78.9,
        avgTimeToNext: 'Ongoing',
        actions: ['Referral programs', 'Reviews', 'Case studies', 'Community']
      }
    ];

    // Value analysis
    const valueAnalysis = {
      clvDistribution: [
        { range: '$0-$100', customers: 2840, percentage: 34.5, avgClv: 65 },
        { range: '$100-$500', customers: 2520, percentage: 30.6, avgClv: 285 },
        { range: '$500-$1000', customers: 1680, percentage: 20.4, avgClv: 720 },
        { range: '$1000-$2500', customers: 980, percentage: 11.9, avgClv: 1650 },
        { range: '$2500+', customers: 210, percentage: 2.6, avgClv: 4200 }
      ],
      revenueContribution: [
        { segment: 'Top 10%', revenue: 2850000, percentage: 42.1 },
        { segment: 'Next 20%', revenue: 1920000, percentage: 28.4 },
        { segment: 'Next 30%', revenue: 1350000, percentage: 19.9 },
        { segment: 'Bottom 40%', revenue: 650000, percentage: 9.6 }
      ]
    };

    return {
      segments,
      behaviorPatterns,
      lifecycleStages,
      valueAnalysis,
      totalCustomers: segments.reduce((sum, seg) => sum + seg.customers, 0),
      totalRevenue: 6770000
    };
  }, []);

  // Initialize data
  useEffect(() => {
    setSegmentationData(generateSegmentationData);
  }, [generateSegmentationData]);

  // Refresh data
  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLastUpdated(new Date());
    setIsLoading(false);
  };

  // Color schemes
  const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#6B7280'];

  // Render different views
  const renderViewContent = () => {
    if (!segmentationData.segments) return null;

    switch (selectedView) {
      case 'segments':
        return (
          <div className="space-y-6">
            {/* Segment Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-4">Customer Distribution</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={segmentationData.segments}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="customers"
                        label={({ name, percentage }) => `${name}: ${percentage}%`}
                      >
                        {segmentationData.segments.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value.toLocaleString(), 'Customers']} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Segment Metrics */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-4">Segment Performance</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={segmentationData.segments}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, 'Avg Order Value']} />
                      <Bar dataKey="avgOrderValue" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Segment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {segmentationData.segments.map((segment, index) => (
                <motion.div
                  key={segment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedSegment(selectedSegment === segment.id ? null : segment.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: segment.color }}
                      ></div>
                      <h5 className="font-medium text-gray-900 dark:text-white">{segment.name}</h5>
                    </div>
                    <div className={`px-2 py-1 text-xs rounded-full ${
                      segment.churnRisk === 'low' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300' :
                      segment.churnRisk === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      segment.churnRisk === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300'
                    }`}>
                      {segment.churnRisk} risk
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{segment.description}</p>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Customers</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {segment.customers.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">AOV</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        ${segment.avgOrderValue}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">CLV</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        ${segment.lifetimeValue}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Frequency</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {segment.avgFrequency}x
                      </div>
                    </div>
                  </div>

                  {selectedSegment === segment.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600"
                    >
                      <div className="mb-3">
                        <h6 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Characteristics</h6>
                        <div className="flex flex-wrap gap-1">
                          {segment.characteristics.map((char, i) => (
                            <span key={i} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 rounded">
                              {char}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h6 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Recommendations</h6>
                        <div className="flex flex-wrap gap-1">
                          {segment.recommendations.map((rec, i) => (
                            <span key={i} className="px-2 py-1 text-xs bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300 rounded">
                              {rec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        );

      case 'behavior':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {segmentationData.behaviorPatterns.map((pattern, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-900 dark:text-white">{pattern.pattern}</h5>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      {pattern.percentage}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{pattern.description}</p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Avg Order Value</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        ${pattern.avgOrderValue}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Conversion Rate</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {pattern.conversionRate}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'lifecycle':
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Customer Lifecycle Funnel</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={segmentationData.lifecycleStages} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="stage" type="category" width={80} />
                    <Tooltip formatter={(value) => [value.toLocaleString(), 'Customers']} />
                    <Bar dataKey="customers" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {segmentationData.lifecycleStages.map((stage, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">{stage.stage}</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Customers:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {stage.customers.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Conversion:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {stage.conversionRate}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Time to Next:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {stage.avgTimeToNext}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'value':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* CLV Distribution */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-4">CLV Distribution</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={segmentationData.valueAnalysis.clvDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip formatter={(value) => [value.toLocaleString(), 'Customers']} />
                      <Bar dataKey="customers" fill="#8B5CF6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue Contribution */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-4">Revenue Contribution</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={segmentationData.valueAnalysis.revenueContribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="percentage"
                        label={({ segment, percentage }) => `${segment}: ${percentage}%`}
                      >
                        {segmentationData.valueAnalysis.revenueContribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'Revenue Share']} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Value Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100">Total CLV</p>
                    <p className="text-2xl font-bold">$12.4M</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-200" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100">Avg CLV</p>
                    <p className="text-2xl font-bold">$1,505</p>
                  </div>
                  <Target className="h-8 w-8 text-blue-200" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100">Top 10% Value</p>
                    <p className="text-2xl font-bold">$4,200</p>
                  </div>
                  <Award className="h-8 w-8 text-purple-200" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100">Value Growth</p>
                    <p className="text-2xl font-bold">+18.5%</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-200" />
                </div>
              </div>
            </div>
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
            <p className="text-gray-600 dark:text-gray-400">Analyzing customer segments...</p>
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
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-lg mr-3">
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Customer Segmentation
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Advanced customer behavior and value analysis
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

      {/* View Selector */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {viewOptions.map(option => (
          <button
            key={option.value}
            onClick={() => setSelectedView(option.value)}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedView === option.value
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <option.icon className="h-4 w-4 mr-2" />
            {option.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className={expanded ? 'min-h-96' : 'min-h-64'}>
        {renderViewContent()}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Activity className="h-3.5 w-3.5 mr-1" />
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()} | 
              Total customers: {segmentationData.totalCustomers?.toLocaleString()}
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
            Export segments
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerSegmentationWidget;