import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { authenticateUser } from '../_shared/auth.ts'
import { handleError } from '../_shared/error-handler.ts'
import { rateLimiter } from '../_shared/rate-limiter.ts'

/**
 * AI Anomaly Detection Edge Function
 * Detects anomalies in business metrics and generates alerts
 */

interface AnomalyDetectionRequest {
  metrics?: string[]
  timeframe?: string
  sensitivity?: 'low' | 'medium' | 'high'
  includeForecasting?: boolean
  alertThreshold?: number
}

interface AnomalyAlert {
  id: string
  metric: string
  type: 'statistical' | 'trend' | 'threshold'
  severity: 'low' | 'medium' | 'high' | 'critical'
  value: number
  expectedValue: number
  deviation: number
  timestamp: string
  description: string
  recommendations: string[]
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Authenticate user
    const user = await authenticateUser(req, supabaseClient)
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Rate limiting
    const rateLimitResult = await rateLimiter(user.id, 'anomaly-detection', 10, 3600) // 10 requests per hour
    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded',
          resetTime: rateLimitResult.resetTime 
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse request body
    const body: AnomalyDetectionRequest = await req.json()
    
    // Validate request
    const {
      metrics = ['revenue', 'orders', 'customers'],
      timeframe = '30d',
      sensitivity = 'medium',
      includeForecasting = true,
      alertThreshold = 0.15
    } = body

    // Initialize AI Orchestrator
    const { AIOrchestrator } = await import('../_shared/ai-orchestrator.ts')
    const orchestrator = new AIOrchestrator(supabaseClient)

    // Fetch business data
    const businessData = await orchestrator.fetchBusinessData()

    // Perform anomaly detection
    const anomalyResults = await detectAnomalies(
      businessData,
      {
        metrics,
        timeframe,
        sensitivity,
        includeForecasting,
        alertThreshold
      }
    )

    // Store anomaly detection results
    const { data: anomalyRecord, error: insertError } = await supabaseClient
      .from('anomaly_detections')
      .insert({
        user_id: user.id,
        metrics: metrics,
        timeframe: timeframe,
        sensitivity: sensitivity,
        alerts_count: anomalyResults.alerts.length,
        critical_alerts_count: anomalyResults.alerts.filter(a => a.severity === 'critical').length,
        results: anomalyResults,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error storing anomaly detection:', insertError)
    }

    // Log the request for AI learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        request_type: 'anomaly_detection',
        input_data: { metrics, timeframe, sensitivity },
        output_data: {
          alerts_count: anomalyResults.alerts.length,
          critical_alerts: anomalyResults.alerts.filter(a => a.severity === 'critical').length
        },
        model_version: anomalyResults.modelMetadata.modelVersion,
        confidence_score: anomalyResults.overallConfidence,
        processing_time_ms: Date.now() - new Date(anomalyResults.generatedAt).getTime(),
        created_at: new Date().toISOString()
      })

    return new Response(
      JSON.stringify({
        success: true,
        data: anomalyResults,
        recordId: anomalyRecord?.id
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    return handleError(error, 'AI Anomaly Detection')
  }
})

/**
 * Detect anomalies in business data
 */
async function detectAnomalies(businessData: any, options: any) {
  try {
    // Import anomaly detection system
    const { AnomalyDetectionSystem } = await import('../../../src/services/ai/anomalyDetection.js')
    const anomalySystem = new AnomalyDetectionSystem()
    
    // Configure detection options
    const detectionOptions = {
      metrics: options.metrics,
      timeframe: options.timeframe,
      sensitivity: options.sensitivity,
      includeForecasting: options.includeForecasting,
      alertThreshold: options.alertThreshold,
      includeRecommendations: true
    }
    
    // Perform anomaly detection
    const results = await anomalySystem.detectAnomalies(businessData, detectionOptions)
    
    return {
      alerts: results.alerts,
      trends: results.trends,
      forecasts: results.forecasts || [],
      recommendations: results.recommendations,
      summary: {
        totalAnomalies: results.alerts.length,
        criticalAnomalies: results.alerts.filter((a: any) => a.severity === 'critical').length,
        highAnomalies: results.alerts.filter((a: any) => a.severity === 'high').length,
        mediumAnomalies: results.alerts.filter((a: any) => a.severity === 'medium').length,
        lowAnomalies: results.alerts.filter((a: any) => a.severity === 'low').length
      },
      overallConfidence: results.overallConfidence,
      generatedAt: new Date().toISOString(),
      modelMetadata: {
        modelId: results.modelMetadata.modelId,
        modelVersion: results.modelMetadata.modelVersion,
        detectionMethods: results.modelMetadata.detectionMethods
      }
    }
  } catch (error) {
    console.error('Anomaly detection failed:', error)
    
    // Fallback to simple anomaly detection
    return generateFallbackAnomalies(businessData, options)
  }
}

/**
 * Fallback anomaly detection
 */
function generateFallbackAnomalies(businessData: any, options: any) {
  const alerts: AnomalyAlert[] = []
  const { orders = [], dailyMetrics = [] } = businessData
  
  // Simple revenue anomaly check
  if (orders.length > 0) {
    const recentOrders = orders.slice(-7) // Last 7 orders
    const totalRevenue = recentOrders.reduce((sum: number, order: any) => 
      sum + parseFloat(order.total_amount || 0), 0
    )
    const avgRevenue = totalRevenue / recentOrders.length
    
    // Check if current revenue is significantly different
    if (avgRevenue < 100) { // Arbitrary threshold
      alerts.push({
        id: `anomaly-revenue-${Date.now()}`,
        metric: 'revenue',
        type: 'threshold',
        severity: 'medium',
        value: avgRevenue,
        expectedValue: 150,
        deviation: -33.3,
        timestamp: new Date().toISOString(),
        description: 'Recent revenue is below expected levels',
        recommendations: [
          'Review recent marketing campaigns',
          'Check for seasonal patterns',
          'Analyze customer feedback'
        ]
      })
    }
  }
  
  return {
    alerts,
    trends: [],
    forecasts: [],
    recommendations: [
      {
        type: 'monitoring',
        title: 'Set up automated monitoring',
        description: 'Implement regular anomaly detection to catch issues early',
        priority: 'medium'
      }
    ],
    summary: {
      totalAnomalies: alerts.length,
      criticalAnomalies: 0,
      highAnomalies: 0,
      mediumAnomalies: alerts.filter(a => a.severity === 'medium').length,
      lowAnomalies: alerts.filter(a => a.severity === 'low').length
    },
    overallConfidence: 0.6,
    generatedAt: new Date().toISOString(),
    modelMetadata: {
      modelId: 'anomaly-detection-fallback',
      modelVersion: '1.0.0',
      detectionMethods: ['threshold']
    }
  }
}