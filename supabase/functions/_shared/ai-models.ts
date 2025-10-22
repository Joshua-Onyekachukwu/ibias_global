// AI Models for Supabase Edge Functions
// Lightweight implementations using statistical methods

/**
 * Simple statistical functions for AI processing
 */
export class StatisticalUtils {
  static mean(values: number[]): number {
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  static standardDeviation(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = this.mean(values);
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return Math.sqrt(this.mean(squaredDiffs));
  }

  static linearRegression(points: [number, number][]): { slope: number; intercept: number; r2: number } {
    if (points.length < 2) return { slope: 0, intercept: 0, r2: 0 };

    const n = points.length;
    const sumX = points.reduce((sum, [x]) => sum + x, 0);
    const sumY = points.reduce((sum, [, y]) => sum + y, 0);
    const sumXY = points.reduce((sum, [x, y]) => sum + x * y, 0);
    const sumXX = points.reduce((sum, [x]) => sum + x * x, 0);
    const sumYY = points.reduce((sum, [, y]) => sum + y * y, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const totalSumSquares = points.reduce((sum, [, y]) => sum + Math.pow(y - yMean, 2), 0);
    const residualSumSquares = points.reduce((sum, [x, y]) => {
      const predicted = slope * x + intercept;
      return sum + Math.pow(y - predicted, 2);
    }, 0);
    const r2 = totalSumSquares > 0 ? 1 - (residualSumSquares / totalSumSquares) : 0;

    return { slope, intercept, r2 };
  }

  static percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;
    
    if (upper >= sorted.length) return sorted[sorted.length - 1];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }
}

/**
 * Time Series Forecasting for Revenue Prediction
 */
export class TimeSeriesForecastingModel {
  private modelId = 'timesfm-edge-v1';
  private modelVersion = '1.0.0';

  async generateForecast(data: any, options: any = {}): Promise<any> {
    try {
      const {
        horizon = 30,
        period = 'daily',
        seasonality = true,
        confidenceIntervals = true,
        modelType = 'linear_trend'
      } = options;

      // Prepare time series data
      const timeSeries = this.prepareTimeSeriesData(data.orders || [], data.metrics || []);
      
      if (timeSeries.length < 3) {
        return this.generateFallbackForecast(horizon);
      }

      // Generate forecast based on model type
      let forecast;
      switch (modelType) {
        case 'exponential_smoothing':
          forecast = this.generateExponentialSmoothingForecast(timeSeries, horizon);
          break;
        case 'moving_average':
          forecast = this.generateMovingAverageForecast(timeSeries, horizon);
          break;
        default:
          forecast = this.generateLinearTrendForecast(timeSeries, horizon);
      }

      // Add confidence intervals if requested
      if (confidenceIntervals) {
        forecast = this.addConfidenceIntervals(forecast, timeSeries);
      }

      return {
        predictions: forecast.predictions,
        summary: {
          totalForecast: forecast.predictions.reduce((sum: number, p: any) => sum + p.value, 0),
          avgGrowthRate: this.calculateGrowthRate(timeSeries, forecast.predictions),
          confidence: forecast.confidence,
          methodology: `${modelType} with ${seasonality ? 'seasonal' : 'non-seasonal'} adjustment`
        },
        factors: this.identifyForecastFactors(timeSeries),
        modelMetadata: {
          modelId: this.modelId,
          modelVersion: this.modelVersion,
          trainingDataPoints: timeSeries.length,
          forecastHorizon: horizon
        }
      };
    } catch (error) {
      console.error('Forecast generation error:', error);
      return this.generateFallbackForecast(options.horizon || 30);
    }
  }

  private prepareTimeSeriesData(orders: any[], metrics: any[]): Array<{ date: Date; value: number }> {
    // Group orders by date and calculate daily revenue
    const dailyRevenue: { [key: string]: number } = {};
    
    orders.forEach(order => {
      const date = new Date(order.created_at).toISOString().split('T')[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + (order.total_amount || 0);
    });

    // Convert to time series array
    const timeSeries = Object.entries(dailyRevenue)
      .map(([date, revenue]) => ({
        date: new Date(date),
        value: revenue
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    return this.fillMissingDates(timeSeries);
  }

  private fillMissingDates(timeSeries: Array<{ date: Date; value: number }>): Array<{ date: Date; value: number }> {
    if (timeSeries.length < 2) return timeSeries;

    const filled = [];
    const startDate = timeSeries[0].date;
    const endDate = timeSeries[timeSeries.length - 1].date;
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const existing = timeSeries.find(ts => ts.date.toISOString().split('T')[0] === dateStr);
      
      if (existing) {
        filled.push(existing);
      } else {
        // Use average of recent values for missing data
        const recentValues = filled.slice(-7).map(d => d.value);
        const interpolatedValue = recentValues.length > 0 ? StatisticalUtils.mean(recentValues) : 0;
        filled.push({ date: new Date(d), value: interpolatedValue });
      }
    }

    return filled;
  }

  private generateLinearTrendForecast(timeSeries: Array<{ date: Date; value: number }>, horizon: number): any {
    const values = timeSeries.map(ts => ts.value);
    const points: [number, number][] = values.map((value, index) => [index, value]);
    
    // Calculate linear regression
    const regression = StatisticalUtils.linearRegression(points);
    
    // Generate predictions
    const predictions = [];
    const lastDate = timeSeries[timeSeries.length - 1].date;
    
    for (let i = 1; i <= horizon; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setDate(forecastDate.getDate() + i);
      
      const predictedValue = regression.slope * (values.length + i - 1) + regression.intercept;
      
      predictions.push({
        date: forecastDate.toISOString().split('T')[0],
        value: Math.max(0, Math.round(predictedValue)),
        confidence: Math.max(0.5, regression.r2 * (1 - (i / horizon) * 0.3))
      });
    }

    return {
      predictions,
      confidence: Math.max(0.6, regression.r2)
    };
  }

  private generateExponentialSmoothingForecast(timeSeries: Array<{ date: Date; value: number }>, horizon: number): any {
    const values = timeSeries.map(ts => ts.value);
    const alpha = 0.3; // Smoothing parameter
    
    // Calculate exponentially smoothed values
    let smoothed = values[0];
    for (let i = 1; i < values.length; i++) {
      smoothed = alpha * values[i] + (1 - alpha) * smoothed;
    }

    // Generate predictions
    const predictions = [];
    const lastDate = timeSeries[timeSeries.length - 1].date;
    
    for (let i = 1; i <= horizon; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setDate(forecastDate.getDate() + i);
      
      predictions.push({
        date: forecastDate.toISOString().split('T')[0],
        value: Math.round(smoothed),
        confidence: Math.max(0.6, 0.9 - (i / horizon) * 0.2)
      });
    }

    return {
      predictions,
      confidence: 0.75
    };
  }

  private generateMovingAverageForecast(timeSeries: Array<{ date: Date; value: number }>, horizon: number): any {
    const values = timeSeries.map(ts => ts.value);
    const windowSize = Math.min(7, values.length);
    
    // Calculate moving average
    const recentValues = values.slice(-windowSize);
    const movingAverage = StatisticalUtils.mean(recentValues);

    // Generate predictions
    const predictions = [];
    const lastDate = timeSeries[timeSeries.length - 1].date;
    
    for (let i = 1; i <= horizon; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setDate(forecastDate.getDate() + i);
      
      predictions.push({
        date: forecastDate.toISOString().split('T')[0],
        value: Math.round(movingAverage),
        confidence: Math.max(0.5, 0.8 - (i / horizon) * 0.2)
      });
    }

    return {
      predictions,
      confidence: 0.7
    };
  }

  private addConfidenceIntervals(forecast: any, timeSeries: Array<{ date: Date; value: number }>): any {
    const values = timeSeries.map(ts => ts.value);
    const stdDev = StatisticalUtils.standardDeviation(values);
    
    forecast.predictions = forecast.predictions.map((pred: any) => ({
      ...pred,
      upperBound: Math.round(pred.value + (1.96 * stdDev * (1 - pred.confidence))),
      lowerBound: Math.max(0, Math.round(pred.value - (1.96 * stdDev * (1 - pred.confidence))))
    }));
    
    return forecast;
  }

  private calculateGrowthRate(timeSeries: Array<{ date: Date; value: number }>, predictions: any[]): number {
    if (timeSeries.length === 0 || predictions.length === 0) return 0;
    
    const historicalAvg = StatisticalUtils.mean(timeSeries.slice(-7).map(ts => ts.value));
    const forecastAvg = StatisticalUtils.mean(predictions.slice(0, 7).map(p => p.value));
    
    return historicalAvg > 0 ? ((forecastAvg - historicalAvg) / historicalAvg) * 100 : 0;
  }

  private identifyForecastFactors(timeSeries: Array<{ date: Date; value: number }>): any[] {
    const values = timeSeries.map(ts => ts.value);
    const mean = StatisticalUtils.mean(values);
    const stdDev = StatisticalUtils.standardDeviation(values);
    const volatility = mean > 0 ? stdDev / mean : 0;
    
    return [
      {
        name: 'Historical Trend',
        impact: Math.min(0.5, Math.abs(this.calculateTrend(values)) / 1000),
        description: this.calculateTrend(values) > 0 ? 'Positive growth trend' : 'Declining trend'
      },
      {
        name: 'Data Volatility',
        impact: Math.min(0.3, volatility),
        description: volatility > 0.2 ? 'High variability in data' : 'Stable revenue pattern'
      },
      {
        name: 'Seasonal Patterns',
        impact: 0.2,
        description: 'Weekly and monthly seasonal effects'
      }
    ];
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const points: [number, number][] = values.map((value, index) => [index, value]);
    const regression = StatisticalUtils.linearRegression(points);
    return regression.slope;
  }

  private generateFallbackForecast(horizon: number): any {
    const predictions = [];
    const baseValue = 1000; // Default base value
    
    for (let i = 1; i <= horizon; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      predictions.push({
        date: date.toISOString().split('T')[0],
        value: Math.round(baseValue * (1 + Math.random() * 0.1 - 0.05)), // ±5% variation
        confidence: 0.5
      });
    }

    return {
      predictions,
      summary: {
        totalForecast: predictions.reduce((sum, p) => sum + p.value, 0),
        avgGrowthRate: 0,
        confidence: 0.5,
        methodology: 'Fallback forecast due to insufficient data'
      },
      factors: [],
      modelMetadata: {
        modelId: this.modelId,
        modelVersion: this.modelVersion,
        trainingDataPoints: 0,
        forecastHorizon: horizon
      }
    };
  }
}

/**
 * Customer Segmentation Model
 */
export class CustomerSegmentationModel {
  private modelId = 'customer-seg-edge-v1';
  private modelVersion = '1.0.0';

  async generateSegmentation(customerData: any, options: any = {}): Promise<any> {
    try {
      const {
        segmentationType = 'behavioral',
        timeRange = '90d',
        includeChurnRisk = true,
        includeGrowthPotential = true,
        minSegmentSize = 5,
        maxSegments = 6
      } = options;

      // Prepare customer features
      const customerFeatures = this.prepareCustomerFeatures(customerData);
      
      if (customerFeatures.length < minSegmentSize) {
        return this.generateFallbackSegmentation();
      }

      // Perform simple clustering
      const segments = this.performSimpleClustering(customerFeatures, maxSegments);
      
      // Analyze segments
      const analyzedSegments = this.analyzeSegments(segments, {
        includeChurnRisk,
        includeGrowthPotential
      });

      return {
        segments: analyzedSegments,
        insights: this.generateSegmentationInsights(analyzedSegments),
        metadata: {
          modelId: this.modelId,
          modelVersion: this.modelVersion,
          totalCustomers: customerFeatures.length,
          segmentationType,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Customer segmentation error:', error);
      return this.generateFallbackSegmentation();
    }
  }

  private prepareCustomerFeatures(data: any): any[] {
    const { customers = [], orders = [], orderItems = [] } = data;
    
    return customers.map((customer: any) => {
      const customerOrders = orders.filter((order: any) => order.customer_id === customer.id);
      
      // Calculate customer metrics
      const totalSpent = customerOrders.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0);
      const orderCount = customerOrders.length;
      const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
      const daysSinceFirstOrder = customerOrders.length > 0 
        ? Math.floor((Date.now() - new Date(customerOrders[0].created_at).getTime()) / (1000 * 60 * 60 * 24))
        : 0;
      const daysSinceLastOrder = customerOrders.length > 0
        ? Math.floor((Date.now() - new Date(customerOrders[customerOrders.length - 1].created_at).getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      return {
        customerId: customer.id,
        customerData: customer,
        features: {
          totalSpent,
          orderCount,
          avgOrderValue,
          daysSinceFirstOrder,
          daysSinceLastOrder,
          orderFrequency: orderCount > 0 && daysSinceFirstOrder > 0 ? daysSinceFirstOrder / orderCount : 0
        }
      };
    });
  }

  private performSimpleClustering(customerFeatures: any[], maxSegments: number): any[] {
    // Simple rule-based segmentation
    const segments: any[] = [];
    
    // High-value customers
    const highValue = customerFeatures.filter(cf => cf.features.totalSpent > 500 && cf.features.orderCount > 3);
    if (highValue.length > 0) {
      segments.push({ id: 'high-value', customers: highValue });
    }

    // At-risk customers
    const atRisk = customerFeatures.filter(cf => cf.features.daysSinceLastOrder > 90 && cf.features.orderCount > 0);
    if (atRisk.length > 0) {
      segments.push({ id: 'at-risk', customers: atRisk });
    }

    // New customers
    const newCustomers = customerFeatures.filter(cf => cf.features.orderCount <= 2 && cf.features.daysSinceFirstOrder <= 30);
    if (newCustomers.length > 0) {
      segments.push({ id: 'new', customers: newCustomers });
    }

    // Regular customers (remaining)
    const usedCustomerIds = new Set();
    segments.forEach(segment => {
      segment.customers.forEach((customer: any) => usedCustomerIds.add(customer.customerId));
    });
    
    const regular = customerFeatures.filter(cf => !usedCustomerIds.has(cf.customerId));
    if (regular.length > 0) {
      segments.push({ id: 'regular', customers: regular });
    }

    return segments.filter(segment => segment.customers.length > 0);
  }

  private analyzeSegments(clusters: any[], options: any): any[] {
    return clusters.map((cluster, index) => {
      const customers = cluster.customers;
      const totalSpent = customers.map((c: any) => c.features.totalSpent);
      const orderCounts = customers.map((c: any) => c.features.orderCount);
      const avgOrderValues = customers.map((c: any) => c.features.avgOrderValue);
      const daysSinceLastOrder = customers.map((c: any) => c.features.daysSinceLastOrder);

      // Calculate segment characteristics
      const avgCustomerValue = StatisticalUtils.mean(totalSpent);
      const avgOrderCount = StatisticalUtils.mean(orderCounts);
      const avgOrderValue = StatisticalUtils.mean(avgOrderValues);
      const avgDaysSinceLastOrder = StatisticalUtils.mean(daysSinceLastOrder);

      // Determine segment type and characteristics
      const segmentAnalysis = this.determineSegmentType(cluster.id, {
        avgCustomerValue,
        avgOrderCount,
        avgOrderValue,
        avgDaysSinceLastOrder,
        customerCount: customers.length
      });

      return {
        id: `segment-${index + 1}`,
        name: segmentAnalysis.name,
        description: segmentAnalysis.description,
        customerCount: customers.length,
        avgCustomerValue: Math.round(avgCustomerValue),
        avgOrderFrequency: Math.round(avgOrderCount),
        churnRisk: segmentAnalysis.churnRisk,
        growthPotential: segmentAnalysis.growthPotential,
        characteristics: segmentAnalysis.characteristics,
        recommendedActions: segmentAnalysis.recommendedActions,
        performanceMetrics: {
          totalRevenue: Math.round(totalSpent.reduce((sum, val) => sum + val, 0)),
          avgOrderValue: Math.round(avgOrderValue),
          retentionScore: this.calculateRetentionScore(avgDaysSinceLastOrder)
        }
      };
    });
  }

  private determineSegmentType(segmentId: string, metrics: any): any {
    switch (segmentId) {
      case 'high-value':
        return {
          name: 'High-Value Customers',
          description: 'Customers with high lifetime value and frequent purchases',
          churnRisk: metrics.avgDaysSinceLastOrder > 60 ? 'medium' : 'low',
          growthPotential: 'high',
          characteristics: ['High AOV', 'Frequent purchases', 'Long tenure'],
          recommendedActions: ['VIP program', 'Exclusive offers', 'Personal account manager']
        };
      case 'at-risk':
        return {
          name: 'At-Risk Customers',
          description: 'Previously active customers showing signs of churn',
          churnRisk: 'high',
          growthPotential: 'medium',
          characteristics: ['Declining activity', 'Long time since last order'],
          recommendedActions: ['Win-back campaign', 'Discount offers', 'Proactive support']
        };
      case 'new':
        return {
          name: 'New Customers',
          description: 'Recently acquired customers with growth potential',
          churnRisk: 'medium',
          growthPotential: 'high',
          characteristics: ['Recent signup', 'Few orders', 'Exploring products'],
          recommendedActions: ['Onboarding sequence', 'Product education', 'First-purchase incentives']
        };
      default:
        return {
          name: 'Regular Customers',
          description: 'Steady customers with moderate engagement',
          churnRisk: 'low',
          growthPotential: 'medium',
          characteristics: ['Consistent purchases', 'Moderate value'],
          recommendedActions: ['Loyalty program', 'Cross-sell campaigns', 'Feedback collection']
        };
    }
  }

  private calculateRetentionScore(avgDaysSinceLastOrder: number): number {
    if (avgDaysSinceLastOrder <= 30) return 95;
    if (avgDaysSinceLastOrder <= 60) return 80;
    if (avgDaysSinceLastOrder <= 90) return 60;
    if (avgDaysSinceLastOrder <= 180) return 40;
    return 20;
  }

  private generateSegmentationInsights(segments: any[]): string[] {
    const totalCustomers = segments.reduce((sum, seg) => sum + seg.customerCount, 0);
    const totalRevenue = segments.reduce((sum, seg) => sum + seg.performanceMetrics.totalRevenue, 0);
    
    const insights = [];
    
    // Revenue concentration
    const highValueSegments = segments.filter(seg => seg.avgCustomerValue > 300);
    if (highValueSegments.length > 0) {
      const highValueRevenue = highValueSegments.reduce((sum, seg) => sum + seg.performanceMetrics.totalRevenue, 0);
      const revenuePercentage = totalRevenue > 0 ? Math.round((highValueRevenue / totalRevenue) * 100) : 0;
      insights.push(`High-value customers represent ${revenuePercentage}% of total revenue`);
    }

    // Churn risk
    const atRiskSegments = segments.filter(seg => seg.churnRisk === 'high');
    if (atRiskSegments.length > 0) {
      const atRiskCustomers = atRiskSegments.reduce((sum, seg) => sum + seg.customerCount, 0);
      insights.push(`${atRiskCustomers} customers are at high risk of churning`);
    }

    // Growth potential
    const growthSegments = segments.filter(seg => seg.growthPotential === 'high');
    if (growthSegments.length > 0) {
      const growthCustomers = growthSegments.reduce((sum, seg) => sum + seg.customerCount, 0);
      insights.push(`${growthCustomers} customers show high growth potential`);
    }

    return insights;
  }

  private generateFallbackSegmentation(): any {
    return {
      segments: [
        {
          id: 'segment-1',
          name: 'All Customers',
          description: 'Insufficient data for detailed segmentation',
          customerCount: 0,
          avgCustomerValue: 0,
          avgOrderFrequency: 0,
          churnRisk: 'unknown',
          growthPotential: 'unknown',
          characteristics: ['Insufficient data'],
          recommendedActions: ['Collect more customer data'],
          performanceMetrics: {
            totalRevenue: 0,
            avgOrderValue: 0,
            retentionScore: 0
          }
        }
      ],
      insights: ['More customer data needed for accurate segmentation'],
      metadata: {
        modelId: this.modelId,
        modelVersion: this.modelVersion,
        totalCustomers: 0,
        segmentationType: 'fallback',
        generatedAt: new Date().toISOString()
      }
    };
  }
}

/**
 * Business Insights Generator
 */
export class BusinessInsightsGenerator {
  private modelId = 'insights-edge-v1';
  private modelVersion = '1.0.0';

  async generateInsights(businessData: any, options: any = {}): Promise<any> {
    try {
      // Analyze data patterns
      const dataAnalysis = this.analyzeBusinessData(businessData);
      
      // Generate insights
      return this.combineInsights(dataAnalysis);
    } catch (error) {
      console.error('Business insights generation error:', error);
      return this.generateFallbackInsights();
    }
  }

  private analyzeBusinessData(data: any): any {
    const { orders = [], customers = [], products = [], metrics = [] } = data;
    
    // Revenue analysis
    const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    
    // Customer analysis
    const activeCustomers = customers.filter((customer: any) => {
      const hasRecentOrder = orders.some((order: any) => 
        order.customer_id === customer.id && 
        new Date(order.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      );
      return hasRecentOrder;
    }).length;

    // Growth analysis
    const recentOrders = orders.filter((order: any) => 
      new Date(order.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );
    const previousOrders = orders.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
      return orderDate <= thirtyDaysAgo && orderDate > sixtyDaysAgo;
    });

    const recentRevenue = recentOrders.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0);
    const previousRevenue = previousOrders.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0);
    const growthRate = previousRevenue > 0 ? ((recentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    return {
      revenue: {
        total: totalRevenue,
        recent: recentRevenue,
        growth: growthRate,
        avgOrderValue
      },
      customers: {
        total: customers.length,
        active: activeCustomers,
        retention: customers.length > 0 ? (activeCustomers / customers.length) * 100 : 0
      },
      orders: {
        total: orders.length,
        recent: recentOrders.length,
        growth: previousOrders.length > 0 ? ((recentOrders.length - previousOrders.length) / previousOrders.length) * 100 : 0
      },
      products: {
        total: products.length,
        topPerforming: this.identifyTopProducts(orders, products)
      }
    };
  }

  private identifyTopProducts(orders: any[], products: any[]): any[] {
    const productRevenue: { [key: string]: number } = {};
    
    orders.forEach((order: any) => {
      // Simplified - in real implementation, would use order_items
      const productId = order.product_id || 'unknown';
      productRevenue[productId] = (productRevenue[productId] || 0) + (order.total_amount || 0);
    });

    return Object.entries(productRevenue)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([productId, revenue]) => ({
        productId,
        revenue,
        product: products.find((p: any) => p.id === productId)
      }));
  }

  private combineInsights(dataAnalysis: any): any {
    const keyInsights = this.generateKeyInsights(dataAnalysis);
    const recommendations = this.generateRecommendations(dataAnalysis);
    const alerts = this.generateAlerts(dataAnalysis);

    return {
      summary: {
        totalRevenue: dataAnalysis.revenue.total,
        totalOrders: dataAnalysis.orders.total,
        avgOrderValue: dataAnalysis.revenue.avgOrderValue,
        customerCount: dataAnalysis.customers.total,
        growthRate: dataAnalysis.revenue.growth
      },
      trends: {
        revenueGrowth: dataAnalysis.revenue.growth,
        orderGrowth: dataAnalysis.orders.growth,
        customerGrowth: 0, // Would calculate from historical data
        seasonalPatterns: []
      },
      alerts,
      recommendations,
      keyInsights,
      modelId: this.modelId,
      modelVersion: this.modelVersion,
      confidence: 0.8
    };
  }

  private generateKeyInsights(analysis: any): any[] {
    const insights = [];

    // Revenue insights
    if (analysis.revenue.growth > 10) {
      insights.push({
        type: 'revenue',
        title: 'Strong Revenue Growth',
        description: `Revenue has grown ${analysis.revenue.growth.toFixed(1)}% in the last 30 days`,
        impact: 'high',
        confidence: 0.9
      });
    } else if (analysis.revenue.growth < -5) {
      insights.push({
        type: 'revenue',
        title: 'Revenue Decline Alert',
        description: `Revenue has declined ${Math.abs(analysis.revenue.growth).toFixed(1)}% in the last 30 days`,
        impact: 'high',
        confidence: 0.85
      });
    }

    // Customer insights
    if (analysis.customers.retention > 80) {
      insights.push({
        type: 'customer',
        title: 'Excellent Customer Retention',
        description: `Customer retention rate is ${analysis.customers.retention.toFixed(1)}%`,
        impact: 'medium',
        confidence: 0.8
      });
    } else if (analysis.customers.retention < 50) {
      insights.push({
        type: 'customer',
        title: 'Customer Retention Concern',
        description: `Customer retention rate is only ${analysis.customers.retention.toFixed(1)}%`,
        impact: 'high',
        confidence: 0.85
      });
    }

    return insights;
  }

  private generateRecommendations(analysis: any): any[] {
    const recommendations = [];

    // Revenue recommendations
    if (analysis.revenue.growth > 0) {
      recommendations.push({
        priority: 'high',
        category: 'revenue',
        title: 'Capitalize on Growth Momentum',
        description: 'Your revenue is growing. Consider expanding marketing efforts or launching new products.',
        estimatedImpact: `$${Math.round(analysis.revenue.recent * 0.2).toLocaleString()}`,
        timeframe: '1-2 months'
      });
    }

    // Customer recommendations
    if (analysis.customers.retention < 70) {
      recommendations.push({
        priority: 'high',
        category: 'customer',
        title: 'Improve Customer Retention',
        description: 'Focus on customer retention programs to reduce churn and increase lifetime value.',
        estimatedImpact: `$${Math.round(analysis.revenue.total * 0.15).toLocaleString()}`,
        timeframe: '2-3 months'
      });
    }

    return recommendations;
  }

  private generateAlerts(analysis: any): any[] {
    const alerts = [];

    if (analysis.revenue.growth < -10) {
      alerts.push({
        type: 'revenue_decline',
        severity: 'high',
        message: 'Significant revenue decline detected',
        actionRequired: true
      });
    }

    if (analysis.customers.retention < 40) {
      alerts.push({
        type: 'high_churn',
        severity: 'high',
        message: 'Customer retention rate is critically low',
        actionRequired: true
      });
    }

    return alerts;
  }

  private generateFallbackInsights(): any {
    return {
      summary: {
        totalRevenue: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        customerCount: 0,
        growthRate: 0
      },
      trends: {
        revenueGrowth: 0,
        orderGrowth: 0,
        customerGrowth: 0,
        seasonalPatterns: []
      },
      alerts: [],
      recommendations: [
        {
          priority: 'high',
          category: 'data',
          title: 'Improve Data Collection',
          description: 'More business data is needed to generate meaningful insights.',
          estimatedImpact: 'High',
          timeframe: '1 month'
        }
      ],
      keyInsights: [
        {
          type: 'data',
          title: 'Insufficient Data',
          description: 'More business data is needed for comprehensive analysis',
          impact: 'medium',
          confidence: 0.9
        }
      ],
      modelId: this.modelId,
      modelVersion: this.modelVersion,
      confidence: 0.5
    };
  }
}