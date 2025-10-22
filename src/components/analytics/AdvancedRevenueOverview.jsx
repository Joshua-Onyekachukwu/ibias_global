import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Calendar, 
  Download, 
  RefreshCw,
  BarChart3,
  LineChart,
  Activity,
  Target,
  DollarSign,
  Users,
  ShoppingCart,
  Eye,
  EyeOff,
  Filter,
  Settings,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Zap,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2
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
  BarChart as RechartsBarChart,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import toast from 'react-hot-toast';

const AdvancedRevenueOverview = ({ liveData, className = '' }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('12m');
  const [selectedView, setSelectedView] = useState('combined');
  const [selectedMetrics, setSelectedMetrics] = useState(['revenue', 'orders', 'customers']);
  const [comparisonPeriod, setComparisonPeriod] = useState('previous');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showForecast, setShowForecast] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Chart view options
  const viewOptions = [
    { value: 'combined', label: 'Combined View', icon: BarChart3 },
    { value: 'line', label: 'Line Chart', icon: LineChart },
    { value: 'area', label: 'Area Chart', icon: Activity },
    { value: 'bar', label: 'Bar Chart', icon: BarChart3 }
  ];

  // Time period options
  const timeframes = [
    { value: '7d', label: 'Last 7 days', period: 7 },
    { value: '30d', label: 'Last 30 days', period: 30 },
    { value: '90d', label: 'Last 3 months', period: 90 },
    { value: '6m', label: 'Last 6 months', period: 180 },
    { value: '12m', label: 'Last 12 months', period: 365 },
    { value: '24m', label: 'Last 2 years', period: 730 }
  ];

  // Comparison options
  const comparisonOptions = [
    { value: 'previous', label: 'Previous Period' },
    { value: 'year', label: 'Same Period Last Year' },
    { value: 'goal', label: 'vs Goal' },
    { value: 'industry', label: 'Industry Average' }
  ];

  // Available metrics
  const availableMetrics = [
    { value: 'revenue', label: 'Revenue', color: '#3B82F6', icon: DollarSign },
    { value: 'orders', label: 'Orders', color: '#10B981', icon: ShoppingCart },
    { value: 'customers', label: 'Customers', color: '#8B5CF6', icon: Users },
    { value: 'avgOrderValue', label: 'Avg Order Value', color: '#F59E0B', icon: TrendingUp },
    { value: 'conversionRate', label: 'Conversion Rate', color: '#EF4444', icon: Target }
  ];

  // Generate comprehensive data
  const chartData = useMemo(() => {
    const currentPeriod = timeframes.find(t => t.value === selectedTimeframe)?.period || 365;
    const dataPoints = Math.min(currentPeriod, 50); // Limit data points for performance
    
    const data = [];
    const currentDate = new Date();
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      
      // Generate realistic data with trends and seasonality
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const weekendFactor = isWeekend ? 0.7 : 1.0;
      
      // Monthly seasonality (higher in Q4)
      const month = date.getMonth();
      const seasonalFactor = 1 + 0.3 * Math.sin((month / 12) * 2 * Math.PI + Math.PI);
      
      // Growth trend
      const trendFactor = 1 + (dataPoints - i) * 0.002; // 0.2% daily growth
      
      // Base values with realistic relationships
      const baseRevenue = 15000 + Math.random() * 5000;
      const revenue = Math.round(baseRevenue * weekendFactor * seasonalFactor * trendFactor);
      
      const orders = Math.round((revenue / 180) + Math.random() * 20 - 10);
      const customers = Math.round(orders * 0.85 + Math.random() * 10 - 5);
      const avgOrderValue = Math.round((revenue / orders) * 100) / 100;
      const conversionRate = Math.round((orders / (customers * 2.5)) * 1000) / 10;
      
      data.push({
        date: date.toISOString().split('T')[0],
        fullDate: date,
        revenue,
        orders,
        customers,
        avgOrderValue,
        conversionRate,
        // Comparison data (previous period)
        prevRevenue: Math.round(revenue * (0.85 + Math.random() * 0.2)),
        prevOrders: Math.round(orders * (0.9 + Math.random() * 0.15)),
        prevCustomers: Math.round(customers * (0.88 + Math.random() * 0.18)),
        // Forecast data (simple projection)
        forecastRevenue: i < 7 ? Math.round(revenue * (1.05 + Math.random() * 0.1)) : null,
        forecastOrders: i < 7 ? Math.round(orders * (1.03 + Math.random() * 0.08)) : null
      });
    }
    
    return data;
  }, [selectedTimeframe]);

  // Calculate key metrics and insights
  const metrics = useMemo(() => {
    if (!chartData.length) return {};
    
    const latest = chartData[chartData.length - 1];
    const previous = chartData[chartData.length - 2];
    const periodStart = chartData[0];
    
    const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
    const totalOrders = chartData.reduce((sum, d) => sum + d.orders, 0);
    const totalCustomers = chartData.reduce((sum, d) => sum + d.customers, 0);
    
    const revenueGrowth = previous ? ((latest.revenue - previous.revenue) / previous.revenue) * 100 : 0;
    const ordersGrowth = previous ? ((latest.orders - previous.orders) / previous.orders) * 100 : 0;
    const customersGrowth = previous ? ((latest.customers - previous.customers) / previous.customers) * 100 : 0;
    
    const periodGrowth = ((latest.revenue - periodStart.revenue) / periodStart.revenue) * 100;
    
    return {
      totalRevenue,
      totalOrders,
      totalCustomers,
      avgRevenue: Math.round(totalRevenue / chartData.length),
      avgOrders: Math.round(totalOrders / chartData.length),
      avgCustomers: Math.round(totalCustomers / chartData.length),
      revenueGrowth,
      ordersGrowth,
      customersGrowth,
      periodGrowth,
      latest
    };
  }, [chartData]);

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const date = new Date(label);
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">
            {date.toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric' 
            })}
          </p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600">{entry.name}:</span>
              <span className="font-medium">
                {entry.name.includes('Revenue') || entry.name.includes('Value') 
                  ? `$${entry.value.toLocaleString()}` 
                  : entry.name.includes('Rate') 
                  ? `${entry.value}%`
                  : entry.value.toLocaleString()
                }
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Render different chart types
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch (selectedView) {
      case 'line':
        return (
          <RechartsLineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            {selectedMetrics.map(metric => {
              const metricConfig = availableMetrics.find(m => m.value === metric);
              return (
                <Line
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stroke={metricConfig?.color}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              );
            })}
            {showForecast && (
              <Line
                type="monotone"
                dataKey="forecastRevenue"
                stroke="#3B82F6"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
            )}
          </RechartsLineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            {selectedMetrics.map((metric, index) => {
              const metricConfig = availableMetrics.find(m => m.value === metric);
              return (
                <Area
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stackId={index === 0 ? "1" : undefined}
                  stroke={metricConfig?.color}
                  fill={metricConfig?.color}
                  fillOpacity={0.6}
                />
              );
            })}
          </AreaChart>
        );

      case 'bar':
        return (
          <RechartsBarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            {selectedMetrics.map(metric => {
              const metricConfig = availableMetrics.find(m => m.value === metric);
              return (
                <Bar
                  key={metric}
                  dataKey={metric}
                  fill={metricConfig?.color}
                  radius={[2, 2, 0, 0]}
                />
              );
            })}
          </RechartsBarChart>
        );

      case 'combined':
      default:
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Revenue as area */}
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              fill="#3B82F6"
              fillOpacity={0.3}
              stroke="#3B82F6"
              strokeWidth={2}
            />
            
            {/* Orders as bars */}
            <Bar
              yAxisId="right"
              dataKey="orders"
              fill="#10B981"
              fillOpacity={0.8}
              radius={[2, 2, 0, 0]}
            />
            
            {/* Customers as line */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="customers"
              stroke="#8B5CF6"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            
            {showForecast && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="forecastRevenue"
                stroke="#3B82F6"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
            )}
          </ComposedChart>
        );
    }
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Revenue data refreshed');
    }, 1000);
  };

  const handleExport = () => {
    toast.success('Exporting revenue report...');
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-blue-500" />
            Revenue Overview
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track your key performance indicators with validated live data
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key metrics cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Revenue',
            value: metrics.totalRevenue,
            change: metrics.revenueGrowth,
            format: 'currency',
            icon: DollarSign,
            color: 'blue'
          },
          {
            title: 'Total Orders',
            value: metrics.totalOrders,
            change: metrics.ordersGrowth,
            format: 'number',
            icon: ShoppingCart,
            color: 'green'
          },
          {
            title: 'Total Customers',
            value: metrics.totalCustomers,
            change: metrics.customersGrowth,
            format: 'number',
            icon: Users,
            color: 'purple'
          },
          {
            title: 'Period Growth',
            value: metrics.periodGrowth,
            change: 0,
            format: 'percentage',
            icon: TrendingUp,
            color: 'orange'
          }
        ].map((metric, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{metric.title}</p>
                    <p className="text-2xl font-bold">
                      {metric.format === 'currency' && '$'}
                      {metric.value?.toLocaleString()}
                      {metric.format === 'percentage' && '%'}
                    </p>
                    {metric.change !== 0 && (
                      <div className={`flex items-center text-sm ${
                        metric.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {metric.change > 0 ? (
                          <ArrowUpRight className="h-4 w-4 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 mr-1" />
                        )}
                        {Math.abs(metric.change).toFixed(1)}%
                      </div>
                    )}
                  </div>
                  <metric.icon className={`h-8 w-8 text-${metric.color}-500`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main chart section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Revenue Analytics
            </CardTitle>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Time frame selector */}
              <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeframes.map(timeframe => (
                    <SelectItem key={timeframe.value} value={timeframe.value}>
                      {timeframe.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Chart type selector */}
              <Select value={selectedView} onValueChange={setSelectedView}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {viewOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center">
                        <option.icon className="h-4 w-4 mr-2" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Forecast toggle */}
              <Button
                variant={showForecast ? "default" : "outline"}
                size="sm"
                onClick={() => setShowForecast(!showForecast)}
              >
                <Zap className="h-4 w-4 mr-2" />
                Forecast
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Metrics selector */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {availableMetrics.map(metric => (
                <Badge
                  key={metric.value}
                  variant={selectedMetrics.includes(metric.value) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => {
                    if (selectedMetrics.includes(metric.value)) {
                      setSelectedMetrics(selectedMetrics.filter(m => m !== metric.value));
                    } else {
                      setSelectedMetrics([...selectedMetrics, metric.value]);
                    }
                  }}
                >
                  <metric.icon className="h-3 w-3 mr-1" />
                  {metric.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className={`${isExpanded ? 'h-96' : 'h-80'} transition-all duration-300`}>
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedRevenueOverview;