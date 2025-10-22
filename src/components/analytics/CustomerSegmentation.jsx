import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Target,
  Brain,
  AlertTriangle,
  Star,
  Calendar,
  Filter
} from 'lucide-react';
import aiService from '../../services/ai';

const CustomerSegmentation = () => {
  const [segments, setSegments] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [analysisType, setAnalysisType] = useState('behavior');

  useEffect(() => {
    loadCustomerSegmentation();
  }, [analysisType]);

  const loadCustomerSegmentation = async () => {
    setLoading(true);
    try {
      // Generate mock customer data for segmentation
      const customerData = generateMockCustomerData();
      
      // Get AI-powered insights
      const aiInsights = await aiService.generateInsights({
        customers: customerData,
        analysisType,
        segmentationGoals: ['retention', 'revenue', 'engagement']
      });

      // Process segmentation results
      const segmentationResults = await processSegmentationData(customerData, aiInsights);
      
      setSegments(segmentationResults.segments);
      setInsights(segmentationResults.insights);
    } catch (error) {
      console.error('Error loading customer segmentation:', error);
      // Fallback to mock data
      setSegments(getMockSegments());
      setInsights(getMockInsights());
    } finally {
      setLoading(false);
    }
  };

  const generateMockCustomerData = () => {
    return Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      totalSpent: Math.random() * 5000 + 100,
      orderCount: Math.floor(Math.random() * 20) + 1,
      daysSinceLastOrder: Math.floor(Math.random() * 365),
      avgOrderValue: Math.random() * 300 + 50,
      engagementScore: Math.random() * 100,
      churnRisk: Math.random(),
      lifetime: Math.floor(Math.random() * 730) + 30,
      category: ['electronics', 'clothing', 'home', 'books', 'sports'][Math.floor(Math.random() * 5)]
    }));
  };

  const processSegmentationData = async (customerData, aiInsights) => {
    // AI-powered customer segmentation logic
    const segments = [
      {
        id: 'vip',
        name: 'VIP Customers',
        description: 'High-value customers with strong loyalty',
        color: 'bg-purple-500',
        customers: customerData.filter(c => c.totalSpent > 2000 && c.churnRisk < 0.3),
        metrics: {
          avgLifetimeValue: 3500,
          retentionRate: 92,
          avgOrderValue: 280,
          engagementScore: 85
        },
        recommendations: [
          'Offer exclusive early access to new products',
          'Provide personalized concierge service',
          'Create VIP-only events and experiences'
        ]
      },
      {
        id: 'loyal',
        name: 'Loyal Customers',
        description: 'Regular customers with consistent purchase patterns',
        color: 'bg-green-500',
        customers: customerData.filter(c => c.orderCount > 5 && c.churnRisk < 0.5),
        metrics: {
          avgLifetimeValue: 1200,
          retentionRate: 78,
          avgOrderValue: 150,
          engagementScore: 70
        },
        recommendations: [
          'Implement loyalty rewards program',
          'Send personalized product recommendations',
          'Offer volume discounts for bulk purchases'
        ]
      },
      {
        id: 'at-risk',
        name: 'At-Risk Customers',
        description: 'Customers showing signs of potential churn',
        color: 'bg-orange-500',
        customers: customerData.filter(c => c.churnRisk > 0.7 || c.daysSinceLastOrder > 90),
        metrics: {
          avgLifetimeValue: 450,
          retentionRate: 35,
          avgOrderValue: 95,
          engagementScore: 40
        },
        recommendations: [
          'Launch targeted re-engagement campaigns',
          'Offer special discounts or incentives',
          'Conduct customer satisfaction surveys'
        ]
      },
      {
        id: 'new',
        name: 'New Customers',
        description: 'Recent customers with limited purchase history',
        color: 'bg-blue-500',
        customers: customerData.filter(c => c.lifetime < 60),
        metrics: {
          avgLifetimeValue: 180,
          retentionRate: 45,
          avgOrderValue: 120,
          engagementScore: 55
        },
        recommendations: [
          'Create comprehensive onboarding experience',
          'Send welcome series with product education',
          'Offer first-time buyer incentives'
        ]
      }
    ];

    return {
      segments: segments.map(segment => ({
        ...segment,
        size: segment.customers.length,
        percentage: Math.round((segment.customers.length / customerData.length) * 100)
      })),
      insights: {
        totalCustomers: customerData.length,
        avgCustomerValue: Math.round(customerData.reduce((sum, c) => sum + c.totalSpent, 0) / customerData.length),
        churnRate: Math.round(customerData.filter(c => c.churnRisk > 0.7).length / customerData.length * 100),
        topRecommendations: aiInsights?.recommendations?.slice(0, 3) || [
          'Focus retention efforts on at-risk VIP customers',
          'Expand loyalty program to increase repeat purchases',
          'Implement predictive analytics for churn prevention'
        ]
      }
    };
  };

  const getMockSegments = () => [
    {
      id: 'vip',
      name: 'VIP Customers',
      description: 'High-value customers with strong loyalty',
      color: 'bg-purple-500',
      size: 85,
      percentage: 8,
      metrics: { avgLifetimeValue: 3500, retentionRate: 92, avgOrderValue: 280, engagementScore: 85 },
      recommendations: ['Offer exclusive early access', 'Provide concierge service', 'Create VIP events']
    },
    {
      id: 'loyal',
      name: 'Loyal Customers', 
      description: 'Regular customers with consistent patterns',
      color: 'bg-green-500',
      size: 320,
      percentage: 32,
      metrics: { avgLifetimeValue: 1200, retentionRate: 78, avgOrderValue: 150, engagementScore: 70 },
      recommendations: ['Implement loyalty program', 'Send recommendations', 'Offer volume discounts']
    },
    {
      id: 'at-risk',
      name: 'At-Risk Customers',
      description: 'Showing signs of potential churn',
      color: 'bg-orange-500',
      size: 180,
      percentage: 18,
      metrics: { avgLifetimeValue: 450, retentionRate: 35, avgOrderValue: 95, engagementScore: 40 },
      recommendations: ['Re-engagement campaigns', 'Special discounts', 'Satisfaction surveys']
    },
    {
      id: 'new',
      name: 'New Customers',
      description: 'Recent customers with limited history',
      color: 'bg-blue-500',
      size: 415,
      percentage: 42,
      metrics: { avgLifetimeValue: 180, retentionRate: 45, avgOrderValue: 120, engagementScore: 55 },
      recommendations: ['Onboarding experience', 'Welcome series', 'First-time incentives']
    }
  ];

  const getMockInsights = () => ({
    totalCustomers: 1000,
    avgCustomerValue: 850,
    churnRate: 18,
    topRecommendations: [
      'Focus retention efforts on at-risk VIP customers',
      'Expand loyalty program to increase repeat purchases', 
      'Implement predictive analytics for churn prevention'
    ]
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Brain className="h-12 w-12 animate-pulse text-blue-500 mx-auto mb-4" />
            <p className="text-lg font-medium">AI is analyzing your customers...</p>
            <p className="text-sm text-gray-500">This may take a few moments</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Customer Intelligence</h2>
          <p className="text-muted-foreground">
            AI-powered customer segmentation and behavior analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={loadCustomerSegmentation}>
            <Brain className="h-4 w-4 mr-2" />
            Refresh Analysis
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {insights && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
                  <p className="text-2xl font-bold">{insights.totalCustomers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Avg Customer Value</p>
                  <p className="text-2xl font-bold">${insights.avgCustomerValue}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-orange-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Churn Rate</p>
                  <p className="text-2xl font-bold">{insights.churnRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Segments</p>
                  <p className="text-2xl font-bold">{segments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analysis Type Tabs */}
      <Tabs value={analysisType} onValueChange={setAnalysisType}>
        <TabsList>
          <TabsTrigger value="behavior">Behavior Analysis</TabsTrigger>
          <TabsTrigger value="value">Value Segmentation</TabsTrigger>
          <TabsTrigger value="lifecycle">Lifecycle Stage</TabsTrigger>
          <TabsTrigger value="churn">Churn Prediction</TabsTrigger>
        </TabsList>

        <TabsContent value={analysisType} className="space-y-6">
          {/* Customer Segments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {segments.map((segment) => (
              <Card 
                key={segment.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedSegment?.id === segment.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedSegment(segment)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${segment.color}`} />
                      <div>
                        <CardTitle className="text-lg">{segment.name}</CardTitle>
                        <CardDescription>{segment.description}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {segment.size} customers ({segment.percentage}%)
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Progress bar showing segment size */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Segment Size</span>
                        <span>{segment.percentage}%</span>
                      </div>
                      <Progress value={segment.percentage} className="h-2" />
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Avg Lifetime Value</p>
                        <p className="font-semibold">${segment.metrics.avgLifetimeValue}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Retention Rate</p>
                        <p className="font-semibold">{segment.metrics.retentionRate}%</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Avg Order Value</p>
                        <p className="font-semibold">${segment.metrics.avgOrderValue}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Engagement Score</p>
                        <p className="font-semibold">{segment.metrics.engagementScore}/100</p>
                      </div>
                    </div>

                    {/* Top Recommendations */}
                    <div>
                      <p className="text-sm font-medium mb-2">AI Recommendations:</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {segment.recommendations.slice(0, 2).map((rec, index) => (
                          <li key={index} className="flex items-start">
                            <Star className="h-3 w-3 mt-0.5 mr-2 text-yellow-500 flex-shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* AI Insights Panel */}
          {insights && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2 text-blue-500" />
                  AI-Generated Insights
                </CardTitle>
                <CardDescription>
                  Strategic recommendations based on customer behavior analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Top Strategic Recommendations:</h4>
                    <ul className="space-y-2">
                      {insights.topRecommendations.map((recommendation, index) => (
                        <li key={index} className="flex items-start">
                          <TrendingUp className="h-4 w-4 mt-0.5 mr-2 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <p className="text-xs text-muted-foreground">
                      Analysis powered by AI • Last updated: {new Date().toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomerSegmentation;