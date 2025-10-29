import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { authenticateUser } from '../_shared/auth.ts'
import { handleError } from '../_shared/error-handler.ts'
import { rateLimiter } from '../_shared/rate-limiter.ts'
import { MLAnomalyDetector } from '../_shared/ml-anomaly-detection.ts'

/**
 * Enhanced AI Anomaly Detection Edge Function
 * Detects anomalies using ML models with Hugging Face integration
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

    // Initialize ML Anomaly Detector
    const mlDetector = new MLAnomalyDetector()

    // Fetch business data from Supabase
    const { data: orders } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1000)

    const { data: businessMetrics } = await supabaseClient
      .from('business_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(365)

    // Perform ML-based anomaly detection
    const anomalyResults = await mlDetector.detectAnomalies(
      { orders: orders || [], businessMetrics: businessMetrics || [] },
      {
        metrics,
        timeframe,
        sensitivity,
        includeForecasting,
        alertThreshold
      }
    )

    // Store ML anomaly detection results
    const { data: anomalyRecord, error: insertError } = await supabaseClient
      .from('anomaly_detections')
      .insert({
        user_id: user.id,
        metrics: metrics,
        timeframe: timeframe,
        sensitivity: sensitivity,
        alerts_count: anomalyResults.anomalies?.length || 0,
        critical_alerts_count: anomalyResults.anomalies?.filter(a => a.severity === 'critical').length || 0,
        results: anomalyResults,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error storing anomaly detection:', insertError)
    }

    // Log the ML request for AI learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        request_type: 'ml_anomaly_detection',
        input_data: { metrics, timeframe, sensitivity },
        output_data: {
          alerts_count: anomalyResults.anomalies?.length || 0,
          critical_alerts: anomalyResults.anomalies?.filter(a => a.severity === 'critical').length || 0
        },
        model_version: anomalyResults.metadata?.modelVersion || 'ml-anomaly-v1',
        confidence_score: anomalyResults.summary?.overallConfidence || 0,
        processing_time_ms: anomalyResults.metadata?.processingTime || 0,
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