// Enhanced AI Revenue Forecast Edge Function
// Generates revenue forecasts using ML models with Hugging Face integration

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { validateRequest, authenticateUser } from '../_shared/auth.ts'
import { AIOrchestrator } from '../_shared/ai-orchestrator.ts'
import { MLRevenueForecaster } from '../_shared/ai-models-enhanced.ts'
import { rateLimiter } from '../_shared/rate-limiter.ts'
import { errorHandler } from '../_shared/error-handler.ts'

serve(async (req) => {
  // Handle CORS preflight requests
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
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Rate limiting
    const rateLimitResult = await rateLimiter.checkLimit(user.id, 'revenue-forecast', 5, 3600) // 5 requests per hour
    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded',
          resetTime: rateLimitResult.resetTime 
        }),
        { 
          status: 429, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate request
    const requestData = await validateRequest(req, {
      forecastHorizon: { type: 'number', required: false, default: 30 },
      forecastPeriod: { type: 'string', required: false, default: 'daily' },
      includeSeasonality: { type: 'boolean', required: false, default: true },
      includeConfidenceIntervals: { type: 'boolean', required: false, default: true },
      historicalDataRange: { type: 'string', required: false, default: '90d' },
      modelType: { type: 'string', required: false, default: 'timesfm' }
    })

    // Initialize ML Revenue Forecaster
    const mlForecaster = new MLRevenueForecaster(Deno.env.get('HUGGINGFACE_API_KEY'))
    
    // Fetch business data for forecasting
    const { data: orders, error: ordersError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    if (ordersError) {
      throw new Error(`Failed to fetch orders: ${ordersError.message}`)
    }

    const { data: metrics, error: metricsError } = await supabaseClient
      .from('business_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })

    // Generate ML-based revenue forecast
    const forecast = await mlForecaster.generateAdvancedForecast(
      { orders: orders || [], metrics: metrics || [] },
      {
        horizon: requestData.forecastHorizon,
        period: requestData.forecastPeriod,
        includeFactors: true,
        confidenceLevel: requestData.includeConfidenceIntervals ? 0.95 : 0.8
      }
    )

    // Store ML forecast in database
    const { data: forecastRecord, error: insertError } = await supabaseClient
      .from('revenue_forecasts')
      .insert({
        user_id: user.id,
        model_id: forecast.modelMetadata?.modelId || 'ml-forecaster-v2',
        forecast_date: new Date().toISOString().split('T')[0],
        forecast_period: requestData.forecastPeriod,
        forecast_horizon: requestData.forecastHorizon,
        predicted_value: forecast.summary?.totalForecast || 0,
        confidence_interval_lower: forecast.predictions?.[0]?.lowerBound,
        confidence_interval_upper: forecast.predictions?.[0]?.upperBound,
        confidence_score: forecast.summary?.confidence || 0.5,
        input_data: { 
          ordersCount: orders?.length || 0,
          metricsCount: metrics?.length || 0 
        },
        model_parameters: forecast.modelMetadata,
        seasonality_factors: forecast.factors,
        trend_analysis: {
          avgGrowthRate: forecast.summary?.avgGrowthRate,
          methodology: forecast.summary?.methodology
        },
        anomaly_flags: []
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error storing forecast:', insertError)
    }

    // Log the request for learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        forecast_id: forecastRecord?.id,
        interaction_type: 'forecast_request',
        action_taken: 'generated_forecast',
        user_context: {
          forecastHorizon: requestData.forecastHorizon,
          forecastPeriod: requestData.forecastPeriod,
          modelType: requestData.modelType
        },
        session_data: {
          timestamp: new Date().toISOString(),
          endpoint: 'ai-revenue-forecast'
        }
      })

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          ...forecast,
          forecastId: forecastRecord?.id
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          userId: user.id,
          requestId: crypto.randomUUID()
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Revenue Forecast Error:', error)
    return errorHandler.handleError(error, corsHeaders)
  }
})