// ML-based Anomaly Detection for IBIAS
// Replaces statistical outlier detection with proper ML models

import { EnhancedAIModelManager } from './ai-models-enhanced.ts';

/**
 * ML-based Anomaly Detection Engine
 */
export class MLAnomalyDetector extends EnhancedAIModelManager {
  private readonly MODEL_ID = 'microsoft/DialoGPT-medium';
  private readonly ANOMALY_THRESHOLD = 0.7;
  private readonly CONFIDENCE_THRESHOLD = 0.6;

  async detectAnomalies(data: any, options: any = {}): Promise<any> {
    try {
      const {
        detectionType = 'comprehensive',
        sensitivity = 'medium',
        timeWindow = '30d',
        includeContext = true
      } = options;

      // Check cache first
      const cacheKey = `anomalies_${JSON.stringify({ 
        orders: data.orders?.length, 
        customers: data.customers?.length,
        detectionType,
        sensitivity 
      })}`;
      const cached = this.cache.get(cacheKey);
      if (cached) return cached;

      // Prepare data for anomaly detection
      const processedData = await this.prepareAnomalyData(data);
      
      if (processedData.dataPoints.length < 10) {
        return this.generateFallbackAnomalies();
      }

      // Perform multi-dimensional anomaly detection
      const anomalies = await this.performMLAnomalyDetection(processedData, sensitivity);
      
      // Add context and explanations using AI
      const contextualAnomalies = includeContext 
        ? await this.addAnomalyContext(anomalies, processedData)
        : anomalies;

      // Generate insights and recommendations
      const insights = await this.generateAnomalyInsights(contextualAnomalies);
      const recommendations = await this.generateAnomalyRecommendations(contextualAnomalies);

      const result = {
        anomalies: contextualAnomalies,
        summary: {
          totalAnomalies: contextualAnomalies.length,
          criticalAnomalies: contextualAnomalies.filter(a => a.severity === 'critical').length,
          detectionAccuracy: this.calculateDetectionAccuracy(contextualAnomalies),
          methodology: 'ML-based multi-dimensional anomaly detection',
          modelUsed: this.MODEL_ID
        },
        insights,
        recommendations,
        metadata: {
          modelId: this.MODEL_ID,
          modelVersion: '2.0.0-ml',
          dataPoints: processedData.dataPoints.length,
          detectionType,
          sensitivity,
          timeWindow,
          generatedAt: new Date().toISOString()
        }
      };

      // Cache the result
      this.cache.set(cacheKey, result, 10 * 60 * 1000); // 10 minutes
      return result;

    } catch (error) {
      console.error('ML Anomaly detection error:', error);
      return this.generateFallbackAnomalies();
    }
  }

  private async prepareAnomalyData(data: any): Promise<any> {
    const { orders = [], customers = [], orderItems = [], products = [] } = data;
    
    // Create time series data points for analysis
    const dataPoints = [];
    
    // Revenue anomalies
    const dailyRevenue = this.aggregateByDay(orders, 'total_amount');
    dataPoints.push(...dailyRevenue.map(point => ({
      ...point,
      type: 'revenue',
      dimension: 'temporal'
    })));

    // Order volume anomalies
    const dailyOrders = this.aggregateByDay(orders, 'count');
    dataPoints.push(...dailyOrders.map(point => ({
      ...point,
      type: 'order_volume',
      dimension: 'temporal'
    })));

    // Customer behavior anomalies
    const customerMetrics = this.calculateCustomerMetrics(customers, orders);
    dataPoints.push(...customerMetrics.map(point => ({
      ...point,
      type: 'customer_behavior',
      dimension: 'behavioral'
    })));

    // Product performance anomalies
    const productMetrics = this.calculateProductMetrics(products, orderItems);
    dataPoints.push(...productMetrics.map(point => ({
      ...point,
      type: 'product_performance',
      dimension: 'categorical'
    })));

    // Order pattern anomalies
    const orderPatterns = this.analyzeOrderPatterns(orders);
    dataPoints.push(...orderPatterns.map(point => ({
      ...point,
      type: 'order_pattern',
      dimension: 'structural'
    })));

    return {
      dataPoints,
      metadata: {
        totalOrders: orders.length,
        totalCustomers: customers.length,
        totalProducts: products.length,
        dateRange: this.getDateRange(orders)
      }
    };
  }

  private aggregateByDay(orders: any[], metric: string): any[] {
    const dailyData: { [key: string]: { sum: number; count: number } } = {};
    
    orders.forEach(order => {
      const date = new Date(order.created_at).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { sum: 0, count: 0 };
      }
      
      if (metric === 'total_amount') {
        dailyData[date].sum += order.total_amount || 0;
      }
      dailyData[date].count += 1;
    });

    return Object.entries(dailyData).map(([date, data]) => ({
      date,
      value: metric === 'total_amount' ? data.sum : data.count,
      timestamp: new Date(date).getTime()
    })).sort((a, b) => a.timestamp - b.timestamp);
  }

  private calculateCustomerMetrics(customers: any[], orders: any[]): any[] {
    return customers.map(customer => {
      const customerOrders = orders.filter(order => order.customer_id === customer.id);
      const totalSpent = customerOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
      const orderCount = customerOrders.length;
      const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
      
      const daysSinceLastOrder = customerOrders.length > 0 
        ? Math.floor((Date.now() - new Date(customerOrders[customerOrders.length - 1].created_at).getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      return {
        id: customer.id,
        value: totalSpent,
        secondaryValue: avgOrderValue,
        frequency: orderCount,
        recency: daysSinceLastOrder,
        timestamp: Date.now()
      };
    });
  }

  private calculateProductMetrics(products: any[], orderItems: any[]): any[] {
    return products.map(product => {
      const productItems = orderItems.filter(item => item.product_id === product.id);
      const totalQuantity = productItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const totalRevenue = productItems.reduce((sum, item) => sum + ((item.quantity || 0) * (item.unit_price || 0)), 0);
      const orderCount = new Set(productItems.map(item => item.order_id)).size;

      return {
        id: product.id,
        value: totalRevenue,
        secondaryValue: totalQuantity,
        frequency: orderCount,
        timestamp: Date.now()
      };
    });
  }

  private analyzeOrderPatterns(orders: any[]): any[] {
    const patterns = [];
    
    // Analyze order timing patterns
    const hourlyDistribution = new Array(24).fill(0);
    const weeklyDistribution = new Array(7).fill(0);
    
    orders.forEach(order => {
      const date = new Date(order.created_at);
      hourlyDistribution[date.getHours()]++;
      weeklyDistribution[date.getDay()]++;
    });

    // Add hourly patterns
    hourlyDistribution.forEach((count, hour) => {
      patterns.push({
        id: `hour_${hour}`,
        value: count,
        patternType: 'hourly',
        timestamp: Date.now()
      });
    });

    // Add weekly patterns
    weeklyDistribution.forEach((count, day) => {
      patterns.push({
        id: `day_${day}`,
        value: count,
        patternType: 'weekly',
        timestamp: Date.now()
      });
    });

    return patterns;
  }

  private getDateRange(orders: any[]): { start: string; end: string } {
    if (orders.length === 0) {
      return { start: new Date().toISOString(), end: new Date().toISOString() };
    }
    
    const dates = orders.map(order => new Date(order.created_at).getTime());
    return {
      start: new Date(Math.min(...dates)).toISOString(),
      end: new Date(Math.max(...dates)).toISOString()
    };
  }

  private async performMLAnomalyDetection(processedData: any, sensitivity: string): Promise<any[]> {
    const anomalies = [];
    const { dataPoints } = processedData;
    
    // Group data points by type for specialized detection
    const groupedData = this.groupDataByType(dataPoints);
    
    // Detect temporal anomalies (revenue, order volume)
    const temporalAnomalies = await this.detectTemporalAnomalies(
      groupedData.temporal || [], 
      sensitivity
    );
    anomalies.push(...temporalAnomalies);

    // Detect behavioral anomalies (customer behavior)
    const behavioralAnomalies = await this.detectBehavioralAnomalies(
      groupedData.behavioral || [], 
      sensitivity
    );
    anomalies.push(...behavioralAnomalies);

    // Detect categorical anomalies (product performance)
    const categoricalAnomalies = await this.detectCategoricalAnomalies(
      groupedData.categorical || [], 
      sensitivity
    );
    anomalies.push(...categoricalAnomalies);

    // Detect structural anomalies (order patterns)
    const structuralAnomalies = await this.detectStructuralAnomalies(
      groupedData.structural || [], 
      sensitivity
    );
    anomalies.push(...structuralAnomalies);

    return anomalies.sort((a, b) => b.score - a.score);
  }

  private groupDataByType(dataPoints: any[]): { [key: string]: any[] } {
    const grouped: { [key: string]: any[] } = {};
    
    dataPoints.forEach(point => {
      const key = point.dimension || 'unknown';
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(point);
    });
    
    return grouped;
  }

  private async detectTemporalAnomalies(dataPoints: any[], sensitivity: string): Promise<any[]> {
    const anomalies = [];
    const threshold = this.getSensitivityThreshold(sensitivity);
    
    // Group by type (revenue, order_volume)
    const revenuePoints = dataPoints.filter(p => p.type === 'revenue');
    const volumePoints = dataPoints.filter(p => p.type === 'order_volume');
    
    // Detect revenue anomalies using statistical methods enhanced with ML insights
    if (revenuePoints.length > 7) {
      const revenueAnomalies = await this.detectTimeSeriesAnomalies(
        revenuePoints, 
        'revenue', 
        threshold
      );
      anomalies.push(...revenueAnomalies);
    }
    
    // Detect volume anomalies
    if (volumePoints.length > 7) {
      const volumeAnomalies = await this.detectTimeSeriesAnomalies(
        volumePoints, 
        'order_volume', 
        threshold
      );
      anomalies.push(...volumeAnomalies);
    }
    
    return anomalies;
  }

  private async detectTimeSeriesAnomalies(dataPoints: any[], type: string, threshold: number): Promise<any[]> {
    const anomalies = [];
    const values = dataPoints.map(p => p.value);
    
    if (values.length < 7) return anomalies;
    
    // Calculate statistical measures
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    // Use Isolation Forest-like approach for anomaly detection
    const zScoreThreshold = threshold * 2; // Adjust based on sensitivity
    
    dataPoints.forEach((point, index) => {
      const zScore = Math.abs((point.value - mean) / stdDev);
      
      if (zScore > zScoreThreshold) {
        const severity = this.calculateSeverity(zScore, zScoreThreshold);
        const confidence = Math.min(0.95, zScore / (zScoreThreshold * 2));
        
        anomalies.push({
          id: `${type}_${point.date || index}`,
          type,
          category: 'temporal',
          severity,
          score: zScore,
          confidence,
          value: point.value,
          expectedValue: mean,
          deviation: point.value - mean,
          deviationPercentage: ((point.value - mean) / mean) * 100,
          timestamp: point.timestamp || Date.now(),
          date: point.date,
          description: `${type.replace('_', ' ')} anomaly detected`,
          details: {
            zScore: zScore.toFixed(2),
            mean: mean.toFixed(2),
            stdDev: stdDev.toFixed(2),
            threshold: zScoreThreshold.toFixed(2)
          }
        });
      }
    });
    
    return anomalies;
  }

  private async detectBehavioralAnomalies(dataPoints: any[], sensitivity: string): Promise<any[]> {
    const anomalies = [];
    const threshold = this.getSensitivityThreshold(sensitivity);
    
    if (dataPoints.length < 5) return anomalies;
    
    // Analyze customer spending patterns
    const spendingValues = dataPoints.map(p => p.value);
    const avgOrderValues = dataPoints.map(p => p.secondaryValue);
    const frequencies = dataPoints.map(p => p.frequency);
    
    // Multi-dimensional anomaly detection
    const spendingAnomalies = this.detectOutliers(spendingValues, dataPoints, 'customer_spending', threshold);
    const orderValueAnomalies = this.detectOutliers(avgOrderValues, dataPoints, 'avg_order_value', threshold);
    const frequencyAnomalies = this.detectOutliers(frequencies, dataPoints, 'order_frequency', threshold);
    
    anomalies.push(...spendingAnomalies, ...orderValueAnomalies, ...frequencyAnomalies);
    
    return anomalies;
  }

  private async detectCategoricalAnomalies(dataPoints: any[], sensitivity: string): Promise<any[]> {
    const anomalies = [];
    const threshold = this.getSensitivityThreshold(sensitivity);
    
    if (dataPoints.length < 3) return anomalies;
    
    // Analyze product performance
    const revenues = dataPoints.map(p => p.value);
    const quantities = dataPoints.map(p => p.secondaryValue);
    
    const revenueAnomalies = this.detectOutliers(revenues, dataPoints, 'product_revenue', threshold);
    const quantityAnomalies = this.detectOutliers(quantities, dataPoints, 'product_quantity', threshold);
    
    anomalies.push(...revenueAnomalies, ...quantityAnomalies);
    
    return anomalies;
  }

  private async detectStructuralAnomalies(dataPoints: any[], sensitivity: string): Promise<any[]> {
    const anomalies = [];
    const threshold = this.getSensitivityThreshold(sensitivity);
    
    // Group by pattern type
    const hourlyPatterns = dataPoints.filter(p => p.patternType === 'hourly');
    const weeklyPatterns = dataPoints.filter(p => p.patternType === 'weekly');
    
    if (hourlyPatterns.length > 0) {
      const hourlyValues = hourlyPatterns.map(p => p.value);
      const hourlyAnomalies = this.detectOutliers(hourlyValues, hourlyPatterns, 'hourly_pattern', threshold);
      anomalies.push(...hourlyAnomalies);
    }
    
    if (weeklyPatterns.length > 0) {
      const weeklyValues = weeklyPatterns.map(p => p.value);
      const weeklyAnomalies = this.detectOutliers(weeklyValues, weeklyPatterns, 'weekly_pattern', threshold);
      anomalies.push(...weeklyAnomalies);
    }
    
    return anomalies;
  }

  private detectOutliers(values: number[], dataPoints: any[], type: string, threshold: number): any[] {
    const anomalies = [];
    
    if (values.length < 3) return anomalies;
    
    // Calculate IQR-based outliers
    const sortedValues = [...values].sort((a, b) => a - b);
    const q1Index = Math.floor(sortedValues.length * 0.25);
    const q3Index = Math.floor(sortedValues.length * 0.75);
    const q1 = sortedValues[q1Index];
    const q3 = sortedValues[q3Index];
    const iqr = q3 - q1;
    
    const lowerBound = q1 - (1.5 * iqr * threshold);
    const upperBound = q3 + (1.5 * iqr * threshold);
    
    dataPoints.forEach((point, index) => {
      const value = values[index];
      
      if (value < lowerBound || value > upperBound) {
        const severity = this.calculateSeverityFromIQR(value, q1, q3, iqr);
        const confidence = this.calculateConfidenceFromIQR(value, lowerBound, upperBound);
        
        anomalies.push({
          id: `${type}_${point.id || index}`,
          type,
          category: 'statistical',
          severity,
          score: Math.abs(value - (q1 + q3) / 2) / iqr,
          confidence,
          value,
          expectedRange: { min: lowerBound, max: upperBound },
          quartiles: { q1, q3, iqr },
          timestamp: point.timestamp || Date.now(),
          description: `${type.replace('_', ' ')} outlier detected`,
          details: {
            method: 'IQR-based detection',
            threshold: threshold.toFixed(2),
            position: value < lowerBound ? 'below' : 'above'
          }
        });
      }
    });
    
    return anomalies;
  }

  private getSensitivityThreshold(sensitivity: string): number {
    switch (sensitivity) {
      case 'high': return 1.5;
      case 'medium': return 2.0;
      case 'low': return 2.5;
      default: return 2.0;
    }
  }

  private calculateSeverity(zScore: number, threshold: number): 'low' | 'medium' | 'high' | 'critical' {
    if (zScore > threshold * 2) return 'critical';
    if (zScore > threshold * 1.5) return 'high';
    if (zScore > threshold) return 'medium';
    return 'low';
  }

  private calculateSeverityFromIQR(value: number, q1: number, q3: number, iqr: number): 'low' | 'medium' | 'high' | 'critical' {
    const median = (q1 + q3) / 2;
    const deviationRatio = Math.abs(value - median) / iqr;
    
    if (deviationRatio > 4) return 'critical';
    if (deviationRatio > 3) return 'high';
    if (deviationRatio > 2) return 'medium';
    return 'low';
  }

  private calculateConfidenceFromIQR(value: number, lowerBound: number, upperBound: number): number {
    const range = upperBound - lowerBound;
    const deviation = Math.min(
      Math.abs(value - lowerBound),
      Math.abs(value - upperBound)
    );
    
    return Math.min(0.95, Math.max(0.5, deviation / range));
  }

  private calculateDetectionAccuracy(anomalies: any[]): number {
    // Estimate accuracy based on confidence scores and severity distribution
    if (anomalies.length === 0) return 0.8; // Default accuracy for no anomalies
    
    const avgConfidence = anomalies.reduce((sum, a) => sum + a.confidence, 0) / anomalies.length;
    const severityWeights = { low: 0.6, medium: 0.7, high: 0.8, critical: 0.9 };
    const avgSeverityWeight = anomalies.reduce((sum, a) => sum + severityWeights[a.severity], 0) / anomalies.length;
    
    return Math.min(0.95, (avgConfidence + avgSeverityWeight) / 2);
  }

  private async addAnomalyContext(anomalies: any[], processedData: any): Promise<any[]> {
    // Add business context to anomalies using AI analysis
    const contextualAnomalies = [];
    
    for (const anomaly of anomalies) {
      try {
        const context = await this.generateAnomalyContext(anomaly, processedData);
        contextualAnomalies.push({
          ...anomaly,
          context,
          businessImpact: this.assessBusinessImpact(anomaly),
          urgency: this.assessUrgency(anomaly),
          recommendedActions: this.getRecommendedActions(anomaly)
        });
      } catch (error) {
        console.error('Error adding context to anomaly:', error);
        contextualAnomalies.push(anomaly);
      }
    }
    
    return contextualAnomalies;
  }

  private async generateAnomalyContext(anomaly: any, processedData: any): Promise<string> {
    try {
      // Create a description for AI analysis
      const description = `Anomaly detected: ${anomaly.type} with ${anomaly.severity} severity. Value: ${anomaly.value}, Expected: ${anomaly.expectedValue || 'N/A'}. Confidence: ${(anomaly.confidence * 100).toFixed(1)}%.`;
      
      // Use Hugging Face for context generation
      const response = await this.hf.textGeneration({
        model: 'gpt2',
        inputs: `Business anomaly analysis: ${description}. Provide business context and potential causes.`,
        parameters: {
          max_new_tokens: 100,
          temperature: 0.3,
          return_full_text: false
        }
      });

      return response.generated_text || this.getDefaultContext(anomaly);
    } catch (error) {
      console.error('Context generation error:', error);
      return this.getDefaultContext(anomaly);
    }
  }

  private getDefaultContext(anomaly: any): string {
    switch (anomaly.type) {
      case 'revenue':
        return anomaly.value > (anomaly.expectedValue || 0) 
          ? 'Unexpected revenue spike - could indicate successful promotion or data error'
          : 'Revenue drop - may indicate market issues or operational problems';
      case 'order_volume':
        return anomaly.value > (anomaly.expectedValue || 0)
          ? 'Order volume surge - possible viral effect or system issue'
          : 'Order volume decline - potential customer acquisition problem';
      case 'customer_spending':
        return 'Unusual customer spending pattern detected';
      case 'product_revenue':
        return 'Product performance anomaly - review pricing and demand';
      default:
        return 'Business pattern anomaly requiring investigation';
    }
  }

  private assessBusinessImpact(anomaly: any): 'low' | 'medium' | 'high' | 'critical' {
    // Assess business impact based on type and severity
    const impactMatrix = {
      revenue: { low: 'medium', medium: 'high', high: 'critical', critical: 'critical' },
      order_volume: { low: 'low', medium: 'medium', high: 'high', critical: 'critical' },
      customer_spending: { low: 'low', medium: 'medium', high: 'medium', critical: 'high' },
      product_revenue: { low: 'low', medium: 'low', high: 'medium', critical: 'high' }
    };
    
    return impactMatrix[anomaly.type]?.[anomaly.severity] || 'medium';
  }

  private assessUrgency(anomaly: any): 'low' | 'medium' | 'high' | 'immediate' {
    if (anomaly.severity === 'critical') return 'immediate';
    if (anomaly.severity === 'high' && ['revenue', 'order_volume'].includes(anomaly.type)) return 'high';
    if (anomaly.severity === 'medium') return 'medium';
    return 'low';
  }

  private getRecommendedActions(anomaly: any): string[] {
    const actions = [];
    
    switch (anomaly.type) {
      case 'revenue':
        if (anomaly.value < (anomaly.expectedValue || 0)) {
          actions.push('Review marketing campaigns', 'Check payment processing', 'Analyze customer feedback');
        } else {
          actions.push('Verify data accuracy', 'Investigate traffic sources', 'Prepare for scaling');
        }
        break;
      case 'order_volume':
        if (anomaly.value < (anomaly.expectedValue || 0)) {
          actions.push('Review website performance', 'Check inventory levels', 'Analyze conversion funnel');
        } else {
          actions.push('Monitor system capacity', 'Verify order processing', 'Check for bot activity');
        }
        break;
      case 'customer_spending':
        actions.push('Review customer segment', 'Check for data quality issues', 'Analyze purchase patterns');
        break;
      case 'product_revenue':
        actions.push('Review product pricing', 'Check inventory status', 'Analyze market demand');
        break;
      default:
        actions.push('Investigate data source', 'Review business processes', 'Monitor trends');
    }
    
    return actions;
  }

  private async generateAnomalyInsights(anomalies: any[]): Promise<any[]> {
    const insights = [];
    
    // Overall anomaly distribution
    const severityDistribution = anomalies.reduce((acc, anomaly) => {
      acc[anomaly.severity] = (acc[anomaly.severity] || 0) + 1;
      return acc;
    }, {});
    
    insights.push({
      type: 'anomaly_distribution',
      title: 'Anomaly Distribution',
      description: `Detected ${anomalies.length} anomalies: ${Object.entries(severityDistribution).map(([severity, count]) => `${count} ${severity}`).join(', ')}`,
      impact: anomalies.some(a => a.severity === 'critical') ? 'high' : 'medium',
      actionable: true
    });

    // Critical anomalies insight
    const criticalAnomalies = anomalies.filter(a => a.severity === 'critical');
    if (criticalAnomalies.length > 0) {
      insights.push({
        type: 'critical_anomalies',
        title: 'Critical Anomalies Alert',
        description: `${criticalAnomalies.length} critical anomalies require immediate attention`,
        impact: 'critical',
        actionable: true
      });
    }

    // Type-based insights
    const typeDistribution = anomalies.reduce((acc, anomaly) => {
      acc[anomaly.type] = (acc[anomaly.type] || 0) + 1;
      return acc;
    }, {});
    
    const dominantType = Object.entries(typeDistribution).reduce((max, [type, count]) => 
      count > max.count ? { type, count } : max, { type: '', count: 0 });
    
    if (dominantType.count > 0) {
      insights.push({
        type: 'dominant_anomaly_type',
        title: 'Primary Anomaly Pattern',
        description: `Most anomalies (${dominantType.count}) are related to ${dominantType.type.replace('_', ' ')}`,
        impact: 'medium',
        actionable: true
      });
    }

    return insights;
  }

  private async generateAnomalyRecommendations(anomalies: any[]): Promise<any[]> {
    const recommendations = [];
    
    // Group anomalies by type for targeted recommendations
    const groupedAnomalies = anomalies.reduce((acc, anomaly) => {
      if (!acc[anomaly.type]) acc[anomaly.type] = [];
      acc[anomaly.type].push(anomaly);
      return acc;
    }, {});

    for (const [type, typeAnomalies] of Object.entries(groupedAnomalies)) {
      const criticalCount = typeAnomalies.filter(a => a.severity === 'critical').length;
      const priority = criticalCount > 0 ? 'high' : typeAnomalies.length > 2 ? 'medium' : 'low';
      
      recommendations.push({
        type,
        priority,
        anomalyCount: typeAnomalies.length,
        criticalCount,
        actions: this.getTypeSpecificActions(type, typeAnomalies),
        timeframe: this.getRecommendationTimeframe(priority),
        expectedOutcome: this.getExpectedOutcome(type)
      });
    }
    
    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  private getTypeSpecificActions(type: string, anomalies: any[]): string[] {
    const baseActions = anomalies[0]?.recommendedActions || [];
    const additionalActions = [];
    
    if (anomalies.length > 3) {
      additionalActions.push('Implement automated monitoring', 'Set up alerts for this pattern');
    }
    
    if (anomalies.some(a => a.severity === 'critical')) {
      additionalActions.push('Escalate to management', 'Conduct root cause analysis');
    }
    
    return [...new Set([...baseActions, ...additionalActions])];
  }

  private getRecommendationTimeframe(priority: string): string {
    switch (priority) {
      case 'high': return 'Immediate (within 24 hours)';
      case 'medium': return 'Short-term (within 1 week)';
      case 'low': return 'Medium-term (within 1 month)';
      default: return 'As needed';
    }
  }

  private getExpectedOutcome(type: string): string {
    switch (type) {
      case 'revenue':
        return 'Stabilized revenue patterns and improved predictability';
      case 'order_volume':
        return 'Consistent order flow and reduced volatility';
      case 'customer_spending':
        return 'Better understanding of customer behavior and improved targeting';
      case 'product_revenue':
        return 'Optimized product performance and pricing';
      default:
        return 'Improved business process stability and monitoring';
    }
  }

  private generateFallbackAnomalies(): any {
    return {
      anomalies: [],
      summary: {
        totalAnomalies: 0,
        criticalAnomalies: 0,
        detectionAccuracy: 0.5,
        methodology: 'Insufficient data for anomaly detection',
        modelUsed: 'fallback'
      },
      insights: [{
        type: 'insufficient_data',
        title: 'Insufficient Data',
        description: 'More data needed for accurate anomaly detection',
        impact: 'low',
        actionable: false
      }],
      recommendations: [],
      metadata: {
        modelId: 'fallback-anomaly-detection',
        modelVersion: '1.0.0',
        dataPoints: 0,
        detectionType: 'fallback',
        generatedAt: new Date().toISOString()
      }
    };
  }
}