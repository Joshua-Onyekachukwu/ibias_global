// Advanced Anomaly Detection System for IBIAS Platform
// Implements statistical anomaly detection, alerting, and trend analysis

export class AnomalyDetectionSystem {
  constructor() {
    this.modelVersion = '2.0.0'
    this.modelType = 'multi-metric-anomaly-detection'
    this.alertThresholds = {
      revenue: { warning: 0.15, critical: 0.25 },
      orders: { warning: 0.20, critical: 0.35 },
      customers: { warning: 0.10, critical: 0.20 },
      products: { warning: 0.25, critical: 0.40 }
    }
  }

  /**
   * Detect anomalies across all business metrics
   * @param {Object} businessData - Complete business data
   * @param {Object} options - Detection options
   * @returns {Object} Comprehensive anomaly analysis
   */
  async detectAnomalies(businessData, options = {}) {
    const {
      timeWindow = '30d',
      sensitivity = 'medium',
      includeForecasts = true,
      alertLevel = 'warning'
    } = options

    try {
      // 1. Prepare time-series data
      const timeSeriesData = this.prepareTimeSeriesData(businessData, timeWindow)
      
      // 2. Detect anomalies by category
      const anomalies = {
        revenue: this.detectRevenueAnomalies(timeSeriesData.revenue, sensitivity),
        orders: this.detectOrderAnomalies(timeSeriesData.orders, sensitivity),
        customers: this.detectCustomerAnomalies(timeSeriesData.customers, sensitivity),
        products: this.detectProductAnomalies(timeSeriesData.products, sensitivity),
        operational: this.detectOperationalAnomalies(timeSeriesData.operational, sensitivity)
      }
      
      // 3. Calculate severity and priority
      const prioritizedAnomalies = this.prioritizeAnomalies(anomalies, alertLevel)
      
      // 4. Generate trend analysis
      const trendAnalysis = this.analyzeTrends(timeSeriesData)
      
      // 5. Create alerts and recommendations
      const alerts = this.generateAlerts(prioritizedAnomalies, trendAnalysis)
      
      // 6. Forecast potential future anomalies
      const forecasts = includeForecasts ? 
        this.forecastPotentialAnomalies(timeSeriesData, trendAnalysis) : null

      return {
        summary: {
          totalAnomalies: prioritizedAnomalies.length,
          criticalAnomalies: prioritizedAnomalies.filter(a => a.severity === 'critical').length,
          warningAnomalies: prioritizedAnomalies.filter(a => a.severity === 'warning').length,
          affectedMetrics: [...new Set(prioritizedAnomalies.map(a => a.metric))],
          detectionTimeframe: timeWindow,
          overallRiskScore: this.calculateOverallRiskScore(prioritizedAnomalies)
        },
        anomalies: prioritizedAnomalies,
        trends: trendAnalysis,
        alerts: alerts,
        forecasts: forecasts,
        recommendations: this.generateAnomalyRecommendations(prioritizedAnomalies, trendAnalysis),
        modelMetadata: {
          modelId: 'anomaly-detection-system',
          modelVersion: this.modelVersion,
          detectionMethod: 'statistical-threshold-ml',
          sensitivity: sensitivity,
          generatedAt: new Date().toISOString()
        }
      }
    } catch (error) {
      console.error('Anomaly detection error:', error)
      throw new Error(`Failed to detect anomalies: ${error.message}`)
    }
  }

  prepareTimeSeriesData(businessData, timeWindow) {
    const { orders, customers, products } = businessData
    const windowDays = parseInt(timeWindow.replace('d', ''))
    const cutoffDate = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000)
    
    // Filter data within time window
    const recentOrders = orders.filter(order => 
      new Date(order.created_at) >= cutoffDate
    )
    
    // Group data by day
    const dailyData = {}
    
    // Process orders for daily metrics
    recentOrders.forEach(order => {
      const date = new Date(order.created_at).toISOString().split('T')[0]
      if (!dailyData[date]) {
        dailyData[date] = {
          revenue: 0,
          orderCount: 0,
          uniqueCustomers: new Set(),
          avgOrderValue: 0
        }
      }
      
      dailyData[date].revenue += parseFloat(order.total_amount)
      dailyData[date].orderCount += 1
      dailyData[date].uniqueCustomers.add(order.customer_id)
    })
    
    // Convert to arrays for analysis
    const dates = Object.keys(dailyData).sort()
    const revenue = dates.map(date => dailyData[date].revenue)
    const orderCounts = dates.map(date => dailyData[date].orderCount)
    const customerCounts = dates.map(date => dailyData[date].uniqueCustomers.size)
    const avgOrderValues = dates.map(date => 
      dailyData[date].orderCount > 0 ? 
      dailyData[date].revenue / dailyData[date].orderCount : 0
    )
    
    return {
      dates,
      revenue: { values: revenue, dates },
      orders: { values: orderCounts, dates },
      customers: { values: customerCounts, dates },
      products: { values: this.calculateProductMetrics(recentOrders, dates), dates },
      operational: { values: this.calculateOperationalMetrics(recentOrders, dates), dates }
    }
  }

  calculateProductMetrics(orders, dates) {
    // Simplified product diversity metric
    return dates.map(date => {
      const dayOrders = orders.filter(order => 
        new Date(order.created_at).toISOString().split('T')[0] === date
      )
      // Simulate product diversity based on order patterns
      return dayOrders.length > 0 ? Math.min(10, dayOrders.length * 0.3) : 0
    })
  }

  calculateOperationalMetrics(orders, dates) {
    // Simplified operational efficiency metric
    return dates.map(date => {
      const dayOrders = orders.filter(order => 
        new Date(order.created_at).toISOString().split('T')[0] === date
      )
      // Simulate processing efficiency (orders per hour simulation)
      return dayOrders.length > 0 ? dayOrders.length / 24 : 0
    })
  }

  detectRevenueAnomalies(revenueData, sensitivity) {
    const { values, dates } = revenueData
    const anomalies = []
    
    if (values.length < 7) return anomalies // Need minimum data
    
    // Calculate statistical measures
    const stats = this.calculateStatistics(values)
    const thresholds = this.calculateThresholds(stats, sensitivity)
    
    // Detect point anomalies
    values.forEach((value, index) => {
      if (value > thresholds.upper || value < thresholds.lower) {
        const severity = this.determineSeverity(value, stats, 'revenue')
        anomalies.push({
          type: 'point',
          metric: 'revenue',
          date: dates[index],
          value: value,
          expectedRange: [thresholds.lower, thresholds.upper],
          deviation: Math.abs(value - stats.mean) / stats.stdDev,
          severity: severity,
          description: this.generateAnomalyDescription('revenue', value, stats, severity),
          impact: this.calculateImpact('revenue', value, stats)
        })
      }
    })
    
    // Detect trend anomalies
    const trendAnomalies = this.detectTrendAnomalies(values, dates, 'revenue', sensitivity)
    anomalies.push(...trendAnomalies)
    
    return anomalies
  }

  detectOrderAnomalies(orderData, sensitivity) {
    const { values, dates } = orderData
    const anomalies = []
    
    if (values.length < 7) return anomalies
    
    const stats = this.calculateStatistics(values)
    const thresholds = this.calculateThresholds(stats, sensitivity)
    
    values.forEach((value, index) => {
      if (value > thresholds.upper || value < thresholds.lower) {
        const severity = this.determineSeverity(value, stats, 'orders')
        anomalies.push({
          type: 'point',
          metric: 'orders',
          date: dates[index],
          value: value,
          expectedRange: [thresholds.lower, thresholds.upper],
          deviation: Math.abs(value - stats.mean) / stats.stdDev,
          severity: severity,
          description: this.generateAnomalyDescription('orders', value, stats, severity),
          impact: this.calculateImpact('orders', value, stats)
        })
      }
    })
    
    // Detect consecutive zero-order days
    const zeroOrderAnomalies = this.detectZeroOrderAnomalies(values, dates)
    anomalies.push(...zeroOrderAnomalies)
    
    return anomalies
  }

  detectCustomerAnomalies(customerData, sensitivity) {
    const { values, dates } = customerData
    const anomalies = []
    
    if (values.length < 7) return anomalies
    
    const stats = this.calculateStatistics(values)
    const thresholds = this.calculateThresholds(stats, sensitivity)
    
    values.forEach((value, index) => {
      if (value > thresholds.upper || value < thresholds.lower) {
        const severity = this.determineSeverity(value, stats, 'customers')
        anomalies.push({
          type: 'point',
          metric: 'customers',
          date: dates[index],
          value: value,
          expectedRange: [thresholds.lower, thresholds.upper],
          deviation: Math.abs(value - stats.mean) / stats.stdDev,
          severity: severity,
          description: this.generateAnomalyDescription('customers', value, stats, severity),
          impact: this.calculateImpact('customers', value, stats)
        })
      }
    })
    
    return anomalies
  }

  detectProductAnomalies(productData, sensitivity) {
    const { values, dates } = productData
    const anomalies = []
    
    if (values.length < 7) return anomalies
    
    const stats = this.calculateStatistics(values)
    const thresholds = this.calculateThresholds(stats, sensitivity)
    
    values.forEach((value, index) => {
      if (value > thresholds.upper || value < thresholds.lower) {
        const severity = this.determineSeverity(value, stats, 'products')
        anomalies.push({
          type: 'point',
          metric: 'products',
          date: dates[index],
          value: value,
          expectedRange: [thresholds.lower, thresholds.upper],
          deviation: Math.abs(value - stats.mean) / stats.stdDev,
          severity: severity,
          description: this.generateAnomalyDescription('products', value, stats, severity),
          impact: this.calculateImpact('products', value, stats)
        })
      }
    })
    
    return anomalies
  }

  detectOperationalAnomalies(operationalData, sensitivity) {
    const { values, dates } = operationalData
    const anomalies = []
    
    if (values.length < 7) return anomalies
    
    const stats = this.calculateStatistics(values)
    const thresholds = this.calculateThresholds(stats, sensitivity)
    
    values.forEach((value, index) => {
      if (value > thresholds.upper || value < thresholds.lower) {
        const severity = this.determineSeverity(value, stats, 'operational')
        anomalies.push({
          type: 'point',
          metric: 'operational',
          date: dates[index],
          value: value,
          expectedRange: [thresholds.lower, thresholds.upper],
          deviation: Math.abs(value - stats.mean) / stats.stdDev,
          severity: severity,
          description: this.generateAnomalyDescription('operational', value, stats, severity),
          impact: this.calculateImpact('operational', value, stats)
        })
      }
    })
    
    return anomalies
  }

  calculateStatistics(values) {
    const n = values.length
    const mean = values.reduce((sum, val) => sum + val, 0) / n
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n
    const stdDev = Math.sqrt(variance)
    const median = this.calculateMedian(values)
    const q1 = this.calculatePercentile(values, 25)
    const q3 = this.calculatePercentile(values, 75)
    const iqr = q3 - q1
    
    return { mean, stdDev, median, q1, q3, iqr, min: Math.min(...values), max: Math.max(...values) }
  }

  calculateMedian(values) {
    const sorted = [...values].sort((a, b) => a - b)
    const mid = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 0 ? 
      (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
  }

  calculatePercentile(values, percentile) {
    const sorted = [...values].sort((a, b) => a - b)
    const index = (percentile / 100) * (sorted.length - 1)
    const lower = Math.floor(index)
    const upper = Math.ceil(index)
    const weight = index - lower
    
    return sorted[lower] * (1 - weight) + sorted[upper] * weight
  }

  calculateThresholds(stats, sensitivity) {
    const multipliers = {
      low: { std: 3, iqr: 3 },
      medium: { std: 2.5, iqr: 2.5 },
      high: { std: 2, iqr: 2 }
    }
    
    const mult = multipliers[sensitivity] || multipliers.medium
    
    // Use both standard deviation and IQR methods, take the more conservative
    const stdMethod = {
      lower: stats.mean - mult.std * stats.stdDev,
      upper: stats.mean + mult.std * stats.stdDev
    }
    
    const iqrMethod = {
      lower: stats.q1 - mult.iqr * stats.iqr,
      upper: stats.q3 + mult.iqr * stats.iqr
    }
    
    return {
      lower: Math.max(0, Math.min(stdMethod.lower, iqrMethod.lower)),
      upper: Math.max(stdMethod.upper, iqrMethod.upper)
    }
  }

  determineSeverity(value, stats, metric) {
    const deviation = Math.abs(value - stats.mean) / Math.max(stats.stdDev, 1)
    const thresholds = this.alertThresholds[metric] || this.alertThresholds.revenue
    
    if (deviation > thresholds.critical) return 'critical'
    if (deviation > thresholds.warning) return 'warning'
    return 'info'
  }

  detectTrendAnomalies(values, dates, metric, sensitivity) {
    const anomalies = []
    const windowSize = Math.min(7, Math.floor(values.length / 3))
    
    if (values.length < windowSize * 2) return anomalies
    
    // Calculate moving averages
    const movingAvgs = []
    for (let i = windowSize - 1; i < values.length; i++) {
      const window = values.slice(i - windowSize + 1, i + 1)
      movingAvgs.push(window.reduce((sum, val) => sum + val, 0) / windowSize)
    }
    
    // Detect sudden trend changes
    for (let i = 1; i < movingAvgs.length; i++) {
      const change = Math.abs(movingAvgs[i] - movingAvgs[i - 1])
      const avgChange = movingAvgs.slice(0, i).reduce((sum, val, idx, arr) => {
        if (idx === 0) return 0
        return sum + Math.abs(val - arr[idx - 1])
      }, 0) / Math.max(1, i - 1)
      
      if (change > avgChange * 3) { // Significant trend change
        anomalies.push({
          type: 'trend',
          metric: metric,
          date: dates[i + windowSize - 1],
          value: values[i + windowSize - 1],
          trendChange: change,
          severity: change > avgChange * 5 ? 'critical' : 'warning',
          description: `Sudden ${movingAvgs[i] > movingAvgs[i - 1] ? 'increase' : 'decrease'} in ${metric} trend detected`,
          impact: this.calculateTrendImpact(metric, change, avgChange)
        })
      }
    }
    
    return anomalies
  }

  detectZeroOrderAnomalies(values, dates) {
    const anomalies = []
    let consecutiveZeros = 0
    let startDate = null
    
    values.forEach((value, index) => {
      if (value === 0) {
        if (consecutiveZeros === 0) {
          startDate = dates[index]
        }
        consecutiveZeros++
      } else {
        if (consecutiveZeros >= 2) { // 2+ consecutive days with no orders
          anomalies.push({
            type: 'pattern',
            metric: 'orders',
            date: startDate,
            endDate: dates[index - 1],
            value: 0,
            duration: consecutiveZeros,
            severity: consecutiveZeros >= 3 ? 'critical' : 'warning',
            description: `${consecutiveZeros} consecutive days with zero orders`,
            impact: 'high'
          })
        }
        consecutiveZeros = 0
      }
    })
    
    return anomalies
  }

  prioritizeAnomalies(anomaliesByCategory, alertLevel) {
    const allAnomalies = []
    
    Object.values(anomaliesByCategory).forEach(categoryAnomalies => {
      allAnomalies.push(...categoryAnomalies)
    })
    
    // Filter by alert level
    const filteredAnomalies = allAnomalies.filter(anomaly => {
      if (alertLevel === 'critical') return anomaly.severity === 'critical'
      if (alertLevel === 'warning') return ['critical', 'warning'].includes(anomaly.severity)
      return true // 'info' level includes all
    })
    
    // Sort by severity and impact
    return filteredAnomalies.sort((a, b) => {
      const severityOrder = { critical: 3, warning: 2, info: 1 }
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity]
      
      if (severityDiff !== 0) return severityDiff
      
      // If same severity, sort by deviation/impact
      return (b.deviation || 0) - (a.deviation || 0)
    })
  }

  analyzeTrends(timeSeriesData) {
    const trends = {}
    
    Object.entries(timeSeriesData).forEach(([metric, data]) => {
      if (metric === 'dates') return
      
      const { values } = data
      if (values.length < 3) return
      
      // Calculate trend direction and strength
      const trend = this.calculateTrend(values)
      const volatility = this.calculateVolatility(values)
      const momentum = this.calculateMomentum(values)
      
      trends[metric] = {
        direction: trend.direction,
        strength: trend.strength,
        volatility: volatility,
        momentum: momentum,
        forecast: this.simpleForecast(values, 7), // 7-day forecast
        confidence: this.calculateTrendConfidence(values, trend, volatility)
      }
    })
    
    return trends
  }

  calculateTrend(values) {
    const n = values.length
    const x = Array.from({ length: n }, (_, i) => i)
    const y = values
    
    // Linear regression
    const sumX = x.reduce((sum, val) => sum + val, 0)
    const sumY = y.reduce((sum, val) => sum + val, 0)
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0)
    const sumXX = x.reduce((sum, val) => sum + val * val, 0)
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    const intercept = (sumY - slope * sumX) / n
    
    return {
      direction: slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable',
      strength: Math.abs(slope),
      slope: slope,
      intercept: intercept
    }
  }

  calculateVolatility(values) {
    if (values.length < 2) return 0
    
    const changes = []
    for (let i = 1; i < values.length; i++) {
      changes.push(Math.abs(values[i] - values[i - 1]))
    }
    
    const avgChange = changes.reduce((sum, val) => sum + val, 0) / changes.length
    const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length
    
    return avgValue > 0 ? avgChange / avgValue : 0
  }

  calculateMomentum(values) {
    if (values.length < 4) return 0
    
    const recent = values.slice(-3)
    const earlier = values.slice(-6, -3)
    
    const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length
    const earlierAvg = earlier.reduce((sum, val) => sum + val, 0) / earlier.length
    
    return earlierAvg > 0 ? (recentAvg - earlierAvg) / earlierAvg : 0
  }

  simpleForecast(values, periods) {
    const trend = this.calculateTrend(values)
    const lastValue = values[values.length - 1]
    
    const forecast = []
    for (let i = 1; i <= periods; i++) {
      const predicted = lastValue + trend.slope * i
      forecast.push(Math.max(0, predicted)) // Ensure non-negative
    }
    
    return forecast
  }

  calculateTrendConfidence(values, trend, volatility) {
    // Higher confidence for longer data series, stronger trends, lower volatility
    const dataQuality = Math.min(1, values.length / 30) // 30 days = full confidence
    const trendStrength = Math.min(1, Math.abs(trend.strength) * 10)
    const stabilityScore = Math.max(0, 1 - volatility * 5)
    
    return (dataQuality + trendStrength + stabilityScore) / 3
  }

  generateAlerts(anomalies, trends) {
    const alerts = []
    
    // Critical anomaly alerts
    const criticalAnomalies = anomalies.filter(a => a.severity === 'critical')
    if (criticalAnomalies.length > 0) {
      alerts.push({
        type: 'critical',
        title: `${criticalAnomalies.length} Critical Anomalies Detected`,
        message: `Immediate attention required for ${criticalAnomalies.map(a => a.metric).join(', ')}`,
        anomalies: criticalAnomalies,
        priority: 'high',
        actionRequired: true
      })
    }
    
    // Trend alerts
    Object.entries(trends).forEach(([metric, trend]) => {
      if (trend.direction === 'decreasing' && trend.strength > 0.1 && trend.confidence > 0.7) {
        alerts.push({
          type: 'trend',
          title: `Declining ${metric.charAt(0).toUpperCase() + metric.slice(1)} Trend`,
          message: `${metric} showing consistent decline with ${(trend.confidence * 100).toFixed(0)}% confidence`,
          metric: metric,
          trend: trend,
          priority: 'medium',
          actionRequired: true
        })
      }
    })
    
    return alerts
  }

  forecastPotentialAnomalies(timeSeriesData, trends) {
    const forecasts = {}
    
    Object.entries(trends).forEach(([metric, trend]) => {
      if (trend.confidence > 0.6) {
        const riskScore = this.calculateFutureRiskScore(trend)
        
        forecasts[metric] = {
          riskScore: riskScore,
          potentialIssues: this.identifyPotentialIssues(metric, trend),
          recommendedActions: this.getPreventiveActions(metric, trend),
          timeframe: '7-14 days'
        }
      }
    })
    
    return forecasts
  }

  calculateFutureRiskScore(trend) {
    let risk = 0
    
    if (trend.direction === 'decreasing') risk += 0.4
    if (trend.volatility > 0.3) risk += 0.3
    if (trend.momentum < -0.1) risk += 0.3
    
    return Math.min(1, risk)
  }

  identifyPotentialIssues(metric, trend) {
    const issues = []
    
    if (trend.direction === 'decreasing' && trend.strength > 0.1) {
      issues.push(`Continued decline in ${metric}`)
    }
    
    if (trend.volatility > 0.4) {
      issues.push(`High volatility in ${metric} may indicate instability`)
    }
    
    if (trend.momentum < -0.2) {
      issues.push(`Accelerating negative momentum in ${metric}`)
    }
    
    return issues
  }

  getPreventiveActions(metric, trend) {
    const actions = []
    
    if (metric === 'revenue' && trend.direction === 'decreasing') {
      actions.push('Review pricing strategy', 'Analyze customer feedback', 'Evaluate marketing campaigns')
    }
    
    if (metric === 'orders' && trend.direction === 'decreasing') {
      actions.push('Check website performance', 'Review product availability', 'Analyze conversion funnel')
    }
    
    if (metric === 'customers' && trend.direction === 'decreasing') {
      actions.push('Improve customer retention programs', 'Analyze churn reasons', 'Enhance customer support')
    }
    
    return actions.length > 0 ? actions : ['Monitor closely', 'Investigate root causes', 'Prepare contingency plans']
  }

  generateAnomalyRecommendations(anomalies, trends) {
    const recommendations = []
    
    // Group anomalies by metric
    const anomaliesByMetric = {}
    anomalies.forEach(anomaly => {
      if (!anomaliesByMetric[anomaly.metric]) {
        anomaliesByMetric[anomaly.metric] = []
      }
      anomaliesByMetric[anomaly.metric].push(anomaly)
    })
    
    // Generate recommendations for each affected metric
    Object.entries(anomaliesByMetric).forEach(([metric, metricAnomalies]) => {
      const criticalCount = metricAnomalies.filter(a => a.severity === 'critical').length
      
      if (criticalCount > 0) {
        recommendations.push({
          priority: 'high',
          metric: metric,
          title: `Address Critical ${metric.charAt(0).toUpperCase() + metric.slice(1)} Issues`,
          description: `${criticalCount} critical anomalies detected in ${metric}`,
          actions: this.getCriticalActions(metric),
          timeframe: 'immediate'
        })
      } else {
        recommendations.push({
          priority: 'medium',
          metric: metric,
          title: `Monitor ${metric.charAt(0).toUpperCase() + metric.slice(1)} Performance`,
          description: `Anomalies detected in ${metric} - monitoring recommended`,
          actions: this.getMonitoringActions(metric),
          timeframe: '24-48 hours'
        })
      }
    })
    
    return recommendations
  }

  getCriticalActions(metric) {
    const actions = {
      revenue: ['Immediate revenue analysis', 'Check payment processing', 'Review pricing changes', 'Contact key customers'],
      orders: ['Check website functionality', 'Verify order processing system', 'Review inventory levels', 'Analyze traffic sources'],
      customers: ['Investigate customer issues', 'Check support tickets', 'Review user experience', 'Analyze churn patterns'],
      products: ['Review product availability', 'Check product performance', 'Analyze inventory data', 'Verify product listings'],
      operational: ['Check system performance', 'Review operational processes', 'Verify data integrity', 'Analyze workflow efficiency']
    }
    
    return actions[metric] || ['Immediate investigation required', 'Check data sources', 'Verify system functionality']
  }

  getMonitoringActions(metric) {
    return [
      `Set up enhanced monitoring for ${metric}`,
      'Analyze historical patterns',
      'Review related metrics',
      'Prepare response procedures'
    ]
  }

  calculateOverallRiskScore(anomalies) {
    if (anomalies.length === 0) return 0
    
    const severityWeights = { critical: 1, warning: 0.6, info: 0.3 }
    const totalWeight = anomalies.reduce((sum, anomaly) => 
      sum + severityWeights[anomaly.severity], 0
    )
    
    return Math.min(1, totalWeight / 10) // Normalize to 0-1 scale
  }

  generateAnomalyDescription(metric, value, stats, severity) {
    const direction = value > stats.mean ? 'above' : 'below'
    const percentage = Math.abs((value - stats.mean) / stats.mean * 100).toFixed(1)
    
    return `${metric.charAt(0).toUpperCase() + metric.slice(1)} value of ${value.toFixed(2)} is ${percentage}% ${direction} the expected range (${stats.mean.toFixed(2)} ± ${stats.stdDev.toFixed(2)})`
  }

  calculateImpact(metric, value, stats) {
    const deviation = Math.abs(value - stats.mean) / stats.mean
    
    if (deviation > 0.5) return 'high'
    if (deviation > 0.2) return 'medium'
    return 'low'
  }

  calculateTrendImpact(metric, change, avgChange) {
    const ratio = change / Math.max(avgChange, 1)
    
    if (ratio > 5) return 'high'
    if (ratio > 3) return 'medium'
    return 'low'
  }
}