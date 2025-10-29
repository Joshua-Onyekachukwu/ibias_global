import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertTriangle, 
  Star, 
  DollarSign,
  Activity,
  Brain,
  Zap,
  Shield,
  Heart,
  Clock,
  BarChart3,
  PieChart,
  RefreshCw
} from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ScatterChart, Scatter } from 'recharts';
import { customerSegmentationService } from '../services/ai/customerSegmentation';

const CustomerSegmentation = ({ customerData = [], transactionData = [] }) => {
  const [segmentation, setSegmentation] = useState(null);
  const [behaviorPatterns, setBehaviorPatterns] = useState(null);
  const [churnAnalysis, setChurnAnalysis] = useState(null);
  const [clvAnalysis, setClvAnalysis] = useState(null);
  const [customerInsights, setCustomerInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('segments');

  // Generate mock customer data if none provided
  const mockCustomerData = React.useMemo(() => {
    if (customerData.length > 0) return customerData;
    
    return Array.from({ length: 150 }, (_, i) => ({
      id: `customer_${i + 1}`,
      name: `Customer ${i + 1}`,
      email: `customer${i + 1}@example.com`,
      age: 25 + Math.floor(Math.random() * 40),
      purchaseFrequency: Math.floor(Math.random() * 20) + 1,
      avgOrderValue: Math.floor(Math.random() * 500) + 50,
      lifetimeValue: Math.floor(Math.random() * 2000) + 200,
      engagementScore: Math.random(),
      satisfactionScore: 0.3 + Math.random() * 0.7,
      daysSinceLastPurchase: Math.floor(Math.random() * 180),
      supportTickets: Math.floor(Math.random() * 5),
      loyaltyMember: Math.random() > 0.6,
      acquisitionChannel: ['organic', 'paid_search', 'social', 'email', 'referral'][Math.floor(Math.random() * 5)],
      activityTrend: ['increasing', 'stable', 'decreasing'][Math.floor(Math.random() * 3)],
      emailOpens: Math.floor(Math.random() * 20),
      websiteVisits: Math.floor(Math.random() * 50),
      socialInteractions: Math.floor(Math.random() * 10),
      reviewsWritten: Math.floor(Math.random() * 3),
      referrals: Math.floor(Math.random() * 5),
      joinDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      lastPurchaseDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
    }));
  }, [customerData]);

  // Generate mock transaction data if none provided
  const mockTransactionData = React.useMemo(() => {
    if (transactionData.length > 0) return transactionData;
    
    return Array.from({ length: 500 }, (_, i) => ({
      id: `transaction_${i + 1}`,
      customerId: `customer_${Math.floor(Math.random() * 150) + 1}`,
      amount: Math.floor(Math.random() * 500) + 20,
      date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      product: `Product ${Math.floor(Math.random() * 20) + 1}`,
      category: ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'][Math.floor(Math.random() * 5)],
      channel: ['online', 'mobile', 'store'][Math.floor(Math.random() * 3)]
    }));
  }, [transactionData]);

  // Initialize AI service and load data
  useEffect(() => {
    const initializeAndLoadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Initialize the customer segmentation service
        await customerSegmentationService.initialize({
          enableBehavioralSegmentation: true,
          enableDemographicSegmentation: true,
          enableValueSegmentation: true,
          enableEngagementSegmentation: true,
          enableChurnPrediction: true,
          minSegmentSize: 5,
          maxSegments: 8
        });

        // Load all analyses in parallel
        const [
          segmentationResult,
          patternsResult,
          churnResult,
          clvResult,
          insightsResult
        ] = await Promise.all([
          customerSegmentationService.segmentCustomers(mockCustomerData),
          customerSegmentationService.analyzeBehaviorPatterns(mockCustomerData, mockTransactionData),
          customerSegmentationService.predictChurnRisk(mockCustomerData),
          customerSegmentationService.calculateCustomerLifetimeValue(mockCustomerData, mockTransactionData),
          customerSegmentationService.generateCustomerInsights(mockCustomerData)
        ]);

        // Ensure segmentation result has performance data
        const enhancedSegmentationResult = {
          ...segmentationResult,
          performance: segmentationResult.performance || {
            averageSegmentSize: segmentationResult.segments ? Math.round(segmentationResult.totalCustomers / segmentationResult.segments.length) : 0,
            quality: segmentationResult.confidence || 0.75
          }
        };

        setSegmentation(enhancedSegmentationResult);
        setBehaviorPatterns(patternsResult);
        setChurnAnalysis(churnResult);
        setClvAnalysis(clvResult);
        setCustomerInsights(insightsResult);

      } catch (err) {
        console.error('Failed to load customer segmentation:', err);
        setError(err.message);
        
        // Set fallback data when AI service fails
        setSegmentation({
          segments: [
            { 
              id: 'high_value', 
              name: 'High Value Customers', 
              size: 45, 
              type: 'value-tier',
              description: 'Customers with high lifetime value and frequent purchases',
              characteristics: { 
                avgOrderValue: 450, 
                loyaltyScore: 0.9,
                avgLifetimeValue: 2500
              }, 
              color: '#059669',
              strategies: [
                'Offer premium products and services',
                'Provide VIP customer support',
                'Create exclusive loyalty programs'
              ]
            },
            { 
              id: 'loyal', 
              name: 'Loyal Customers', 
              size: 78, 
              type: 'behavioral',
              description: 'Long-term customers with regular engagement',
              characteristics: { 
                avgOrderValue: 280, 
                loyaltyScore: 0.85,
                avgLifetimeValue: 1800
              }, 
              color: '#0891b2',
              strategies: [
                'Reward loyalty with special discounts',
                'Send personalized product recommendations',
                'Invite to beta test new features'
              ]
            },
            { 
              id: 'at_risk', 
              name: 'At Risk', 
              size: 23, 
              type: 'lifecycle',
              description: 'Customers showing declining activity and low engagement',
              characteristics: { 
                avgOrderValue: 150, 
                loyaltyScore: 0.3,
                avgLifetimeValue: 600
              }, 
              color: '#f59e0b',
              strategies: [
                'Send re-engagement campaigns',
                'Offer special comeback discounts',
                'Gather feedback on service issues'
              ]
            },
            { 
              id: 'new', 
              name: 'New Customers', 
              size: 34, 
              type: 'lifecycle',
              description: 'Recent signups exploring products and services',
              characteristics: { 
                avgOrderValue: 120, 
                loyaltyScore: 0.6,
                avgLifetimeValue: 400
              }, 
              color: '#8b5cf6',
              strategies: [
                'Provide onboarding tutorials',
                'Offer first-time buyer discounts',
                'Send welcome email series'
              ]
            }
          ],
          totalCustomers: mockCustomerData.length,
          confidence: 0.75,
          performance: {
            averageSegmentSize: Math.round(mockCustomerData.length / 4),
            quality: 0.82
          }
        });
        
        setBehaviorPatterns({
          patterns: [
            { pattern: 'Weekend Shopping', frequency: 0.65, impact: 'High' },
            { pattern: 'Mobile Preference', frequency: 0.78, impact: 'Medium' },
            { pattern: 'Email Responsive', frequency: 0.45, impact: 'High' }
          ]
        });
        
        setChurnAnalysis({
          summary: {
            highRisk: 23,
            mediumRisk: 45,
            lowRisk: 82
          },
          riskLevels: [
            { level: 'High Risk', count: 23, percentage: 15.3 },
            { level: 'Medium Risk', count: 45, percentage: 30.0 },
            { level: 'Low Risk', count: 82, percentage: 54.7 }
          ],
          totalCustomers: mockCustomerData.length,
          churnRisks: Array.from({ length: 23 }, (_, i) => ({
            customerId: `customer_${i + 1}`,
            customerName: `Customer ${i + 1}`,
            riskLevel: 'high',
            riskScore: 0.7 + Math.random() * 0.3
          })),
          recommendations: [
            { title: 'Implement Win-Back Campaign', description: 'Target high-risk customers with personalized offers', priority: 'high' },
            { title: 'Improve Customer Support', description: 'Reduce response times and increase satisfaction', priority: 'medium' },
            { title: 'Loyalty Program Enhancement', description: 'Reward frequent customers to increase retention', priority: 'medium' }
          ]
        });
        
        setClvAnalysis({
          summary: {
            averageCLV: 1200,
            averagePredictedCLV: 1450,
            totalCustomers: 150,
            highValueCustomers: 25
          },
          segments: [
            { segment: 'Premium', avgCLV: 2500, count: 25 },
            { segment: 'Standard', avgCLV: 850, count: 95 },
            { segment: 'Basic', avgCLV: 320, count: 30 }
          ],
          overallAvgCLV: 1200,
          clvAnalysis: Array.from({ length: 50 }, (_, i) => ({
            customerId: `customer_${i + 1}`,
            customerName: `Customer ${i + 1}`,
            currentCLV: 500 + Math.random() * 2000,
            predictedCLV: 600 + Math.random() * 2500,
            valueSegment: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)]
          })),
          recommendations: [
            { title: 'Implement VIP Program', description: 'Create exclusive benefits for high-value customers', priority: 'high', timeline: '2-4 weeks' },
            { title: 'Personalized Marketing', description: 'Develop targeted campaigns based on CLV segments', priority: 'medium', timeline: '4-6 weeks' },
            { title: 'Retention Campaigns', description: 'Focus on customers with declining CLV trends', priority: 'high', timeline: '1-2 weeks' },
            { title: 'Upselling Strategy', description: 'Identify opportunities to increase customer value', priority: 'medium', timeline: '3-5 weeks' },
            { title: 'Customer Success Program', description: 'Proactive support for high-potential customers', priority: 'medium', timeline: '6-8 weeks' },
            { title: 'Loyalty Rewards', description: 'Implement points-based reward system', priority: 'low', timeline: '8-12 weeks' }
          ]
        });
        
        setCustomerInsights({
          insights: [
            { title: 'Mobile Usage Growing', description: '78% of customers prefer mobile shopping', impact: 'high' },
            { title: 'Weekend Peak Activity', description: 'Sales spike 65% on weekends', impact: 'medium' }
          ],
          recommendations: [
            { title: 'Optimize Mobile Experience', priority: 'high', impact: 'conversion' },
            { title: 'Weekend Promotions', priority: 'medium', impact: 'revenue' }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    initializeAndLoadData();
  }, [mockCustomerData, mockTransactionData]);

  const refreshAnalysis = async () => {
    setLoading(true);
    try {
      const segmentationResult = await customerSegmentationService.segmentCustomers(mockCustomerData);
      setSegmentation(segmentationResult);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Color schemes for different visualizations
  const segmentColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347', '#87ceeb'];
  const riskColors = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
  const valueColors = { high: '#059669', medium: '#0891b2', low: '#6b7280' };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Analyzing customer data with AI...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="m-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load customer segmentation: {error}
          <Button onClick={refreshAnalysis} className="ml-2" size="sm">
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Customer Intelligence</h2>
          <p className="text-muted-foreground">
            Advanced customer segmentation and behavior analysis powered by AI
          </p>
        </div>
        <Button onClick={refreshAnalysis} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Analysis
        </Button>
      </div>

      {/* Key Metrics Overview */}
      {segmentation && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
                  <p className="text-2xl font-bold">{segmentation.totalCustomers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Active Segments</p>
                  <p className="text-2xl font-bold">{segmentation.segments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <BarChart3 className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Avg Segment Size</p>
                  <p className="text-2xl font-bold">{segmentation.performance.averageSegmentSize}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Quality Score</p>
                  <p className="text-2xl font-bold">{Math.round(segmentation.performance.quality * 100)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="segments">Segments</TabsTrigger>
          <TabsTrigger value="behavior">Behavior</TabsTrigger>
          <TabsTrigger value="churn">Churn Risk</TabsTrigger>
          <TabsTrigger value="clv">Lifetime Value</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        {/* Customer Segments Tab */}
        <TabsContent value="segments" className="space-y-4">
          {segmentation && (
            <>
              {/* Segments Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Segment Distribution</CardTitle>
                    <CardDescription>Customer distribution across segments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={segmentation.segments.map((segment, index) => ({
                            name: segment.name,
                            value: segment.size,
                            color: segmentColors[index % segmentColors.length]
                          }))}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {segmentation.segments.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={segmentColors[index % segmentColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Segment Performance</CardTitle>
                    <CardDescription>Key metrics by segment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={segmentation.segments.map(segment => ({
                        name: segment.name.split(' ').slice(0, 2).join(' '),
                        size: segment.size,
                        avgValue: segment.characteristics.avgOrderValue || segment.characteristics.avgLifetimeValue || 0,
                        loyalty: (segment.characteristics.loyaltyScore || 0.5) * 100
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="size" fill="#8884d8" name="Customers" />
                        <Bar dataKey="avgValue" fill="#82ca9d" name="Avg Value ($)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Segments */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {segmentation.segments.map((segment, index) => (
                  <Card key={segment.id} className="relative">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{segment.name}</CardTitle>
                        <Badge 
                          variant="secondary" 
                          style={{ backgroundColor: segmentColors[index % segmentColors.length], color: 'white' }}
                        >
                          {segment.type}
                        </Badge>
                      </div>
                      <CardDescription>{segment.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Size</span>
                        <span className="font-semibold">{segment.size} customers</span>
                      </div>
                      
                      {segment.characteristics.avgOrderValue && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Avg Order Value</span>
                          <span className="font-semibold">${segment.characteristics.avgOrderValue.toFixed(0)}</span>
                        </div>
                      )}
                      
                      {segment.characteristics.loyaltyScore && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Loyalty Score</span>
                            <span className="font-semibold">{Math.round(segment.characteristics.loyaltyScore * 100)}%</span>
                          </div>
                          <Progress value={segment.characteristics.loyaltyScore * 100} className="h-2" />
                        </div>
                      )}

                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Recommended Strategies</h4>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {(segment.strategies || []).slice(0, 3).map((strategy, idx) => (
                            <li key={idx} className="flex items-center">
                              <Zap className="h-3 w-3 mr-1 text-yellow-500" />
                              {strategy}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>

        {/* Behavior Patterns Tab */}
        <TabsContent value="behavior" className="space-y-4">
          {behaviorPatterns && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Purchase Patterns</CardTitle>
                    <CardDescription>Customer purchase behavior analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Peak Purchase Time</span>
                        <Badge>Evening (6-9 PM)</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Preferred Channel</span>
                        <Badge variant="secondary">Mobile (65%)</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Avg Session Duration</span>
                        <span className="font-semibold">8.5 minutes</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Cart Abandonment</span>
                        <span className="font-semibold text-red-600">23%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Seasonal Trends</CardTitle>
                    <CardDescription>Seasonal purchase behavior</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={[
                        { month: 'Jan', purchases: 85 },
                        { month: 'Feb', purchases: 78 },
                        { month: 'Mar', purchases: 92 },
                        { month: 'Apr', purchases: 88 },
                        { month: 'May', purchases: 95 },
                        { month: 'Jun', purchases: 102 },
                        { month: 'Jul', purchases: 98 },
                        { month: 'Aug', purchases: 105 },
                        { month: 'Sep', purchases: 110 },
                        { month: 'Oct', purchases: 118 },
                        { month: 'Nov', purchases: 135 },
                        { month: 'Dec', purchases: 142 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="purchases" stroke="#8884d8" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>AI-Discovered Patterns</CardTitle>
                  <CardDescription>Advanced patterns identified by AI analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center mb-2">
                        <Brain className="h-5 w-5 text-purple-600 mr-2" />
                        <h4 className="font-medium">Cross-Category Affinity</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Customers buying electronics are 3.2x more likely to purchase accessories within 7 days
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center mb-2">
                        <Clock className="h-5 w-5 text-blue-600 mr-2" />
                        <h4 className="font-medium">Timing Patterns</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Weekend purchases have 25% higher average order value than weekday purchases
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center mb-2">
                        <Activity className="h-5 w-5 text-green-600 mr-2" />
                        <h4 className="font-medium">Engagement Correlation</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        High email engagement correlates with 40% higher customer lifetime value
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Churn Risk Tab */}
        <TabsContent value="churn" className="space-y-4">
          {churnAnalysis && churnAnalysis.summary && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <AlertTriangle className="h-8 w-8 text-red-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">High Risk</p>
                        <p className="text-2xl font-bold text-red-600">{churnAnalysis.summary?.highRisk || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Shield className="h-8 w-8 text-yellow-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Medium Risk</p>
                        <p className="text-2xl font-bold text-yellow-600">{churnAnalysis.summary?.mediumRisk || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Heart className="h-8 w-8 text-green-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Low Risk</p>
                        <p className="text-2xl font-bold text-green-600">{churnAnalysis.summary?.lowRisk || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Churn Risk Distribution</CardTitle>
                    <CardDescription>Customer distribution by churn risk level</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={[
                            { name: 'High Risk', value: churnAnalysis.summary?.highRisk || 0, color: riskColors.high },
                            { name: 'Medium Risk', value: churnAnalysis.summary?.mediumRisk || 0, color: riskColors.medium },
                            { name: 'Low Risk', value: churnAnalysis.summary?.lowRisk || 0, color: riskColors.low }
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {Object.values(riskColors).map((color, index) => (
                            <Cell key={`cell-${index}`} fill={color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>High-Risk Customers</CardTitle>
                    <CardDescription>Customers requiring immediate attention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {(churnAnalysis.churnRisks || [])
                        .filter(customer => customer.riskLevel === 'high')
                        .slice(0, 10)
                        .map((customer) => (
                          <div key={customer.customerId} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{customer.customerName}</p>
                              <p className="text-sm text-muted-foreground">
                                Risk Score: {Math.round(customer.riskScore * 100)}%
                              </p>
                            </div>
                            <Badge variant="destructive">
                              {customer.riskLevel.toUpperCase()}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Retention Strategies</CardTitle>
                  <CardDescription>AI-recommended actions to reduce churn</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(churnAnalysis.recommendations || []).slice(0, 6).map((rec, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">{rec.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                        <Badge variant="outline">{rec.priority} Priority</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Customer Lifetime Value Tab */}
        <TabsContent value="clv" className="space-y-4">
          {clvAnalysis && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <DollarSign className="h-8 w-8 text-green-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Avg Current CLV</p>
                        <p className="text-2xl font-bold">${Math.round(clvAnalysis.summary.averageCLV).toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Predicted CLV</p>
                        <p className="text-2xl font-bold">${Math.round(clvAnalysis.summary.averagePredictedCLV).toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Star className="h-8 w-8 text-purple-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">High-Value Customers</p>
                        <p className="text-2xl font-bold">{clvAnalysis.summary.highValueCustomers}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>CLV Distribution</CardTitle>
                    <CardDescription>Customer lifetime value segments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <ScatterChart data={clvAnalysis.clvAnalysis.slice(0, 50).map(customer => ({
                        current: customer.currentCLV,
                        predicted: customer.predictedCLV,
                        name: customer.customerName
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="current" name="Current CLV" />
                        <YAxis dataKey="predicted" name="Predicted CLV" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Scatter dataKey="predicted" fill="#8884d8" />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Top Value Customers</CardTitle>
                    <CardDescription>Highest predicted lifetime value customers</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {clvAnalysis.clvAnalysis.slice(0, 10).map((customer) => (
                        <div key={customer.customerId} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{customer.customerName}</p>
                            <p className="text-sm text-muted-foreground">
                              Current: ${customer.currentCLV.toLocaleString()} | 
                              Predicted: ${customer.predictedCLV.toLocaleString()}
                            </p>
                          </div>
                          <Badge 
                            variant={customer.valueSegment === 'high' ? 'default' : 'secondary'}
                            style={{ 
                              backgroundColor: valueColors[customer.valueSegment], 
                              color: 'white' 
                            }}
                          >
                            {customer.valueSegment.toUpperCase()}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Investment Recommendations</CardTitle>
                  <CardDescription>Strategic recommendations for customer value optimization</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clvAnalysis.recommendations.slice(0, 6).map((rec, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">{rec.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{rec.priority} Priority</Badge>
                          <span className="text-xs text-muted-foreground">{rec.timeline}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* AI Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          {customerInsights && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Brain className="h-5 w-5 mr-2 text-purple-600" />
                    AI-Generated Customer Insights
                  </CardTitle>
                  <CardDescription>
                    Advanced insights discovered through AI analysis of customer behavior
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Key Insights</h4>
                      {customerInsights.insights.slice(0, 5).map((insight, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex items-center mb-2">
                            <Badge variant="outline" className="mr-2">
                              {insight.type}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              Confidence: {Math.round(insight.confidence * 100)}%
                            </span>
                          </div>
                          <h5 className="font-medium mb-1">{insight.title}</h5>
                          <p className="text-sm text-muted-foreground">{insight.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium">Opportunities</h4>
                      {customerInsights.opportunities.map((opportunity, index) => (
                        <div key={index} className="p-4 border rounded-lg border-green-200 bg-green-50">
                          <div className="flex items-center mb-2">
                            <TrendingUp className="h-4 w-4 text-green-600 mr-2" />
                            <span className="font-medium text-green-800">{opportunity.type}</span>
                          </div>
                          <p className="text-sm text-green-700 mb-1">{opportunity.description}</p>
                          <p className="text-xs text-green-600">{opportunity.potential}</p>
                        </div>
                      ))}

                      <h4 className="font-medium">Risks</h4>
                      {customerInsights.risks.map((risk, index) => (
                        <div key={index} className="p-4 border rounded-lg border-red-200 bg-red-50">
                          <div className="flex items-center mb-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                            <span className="font-medium text-red-800">{risk.type}</span>
                          </div>
                          <p className="text-sm text-red-700 mb-1">{risk.description}</p>
                          <p className="text-xs text-red-600">{risk.impact}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Actionable Recommendations</CardTitle>
                  <CardDescription>AI-powered recommendations for customer strategy</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {customerInsights.recommendations.slice(0, 9).map((rec, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant={rec.priority === 'high' ? 'default' : 'secondary'}>
                            {rec.priority} Priority
                          </Badge>
                          <span className="text-xs text-muted-foreground">{rec.timeline}</span>
                        </div>
                        <h4 className="font-medium mb-2">{rec.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                        <div className="space-y-1">
                          {rec.actions.slice(0, 2).map((action, actionIndex) => (
                            <div key={actionIndex} className="flex items-center text-xs text-muted-foreground">
                              <Zap className="h-3 w-3 mr-1 text-yellow-500" />
                              {action}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomerSegmentation;