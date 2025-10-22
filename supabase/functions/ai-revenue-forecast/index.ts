// AI Revenue Forecast Edge Function
// Generates revenue forecasts using AI models

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { validateRequest, authenticateUser } from '../_shared/auth.ts'
import { AIOrchestrator } from '../_shared/ai-orchestrator.ts'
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

    // Initialize AI Orchestrator
    const aiOrchestrator = new AIOrchestrator(supabaseClient, user.id)
    await aiOrchestrator.initialize()

    // Generate revenue forecast
    const forecast = await aiOrchestrator.generateRevenueForecast({
      horizon: requestData.forecastHorizon,
      period: requestData.forecastPeriod,
      includeSeasonality: requestData.includeSeasonality,
      includeConfidenceIntervals: requestData.includeConfidenceIntervals,
      historicalRange: requestData.historicalDataRange,
      modelType: requestData.modelType
    })

    // Store forecast in database
    const { data: forecastRecord, error: insertError } = await supabaseClient
      .from('revenue_forecasts')
      .insert({
        user_id: user.id,
        model_id: forecast.modelId,
        forecast_date: new Date().toISOString().split('T')[0],
        forecast_period: requestData.forecastPeriod,
        forecast_horizon: requestData.forecastHorizon,
        predicted_value: forecast.predictedValue,
        confidence_interval_lower: forecast.confidenceInterval?.lower,
        confidence_interval_upper: forecast.confidenceInterval?.upper,
        confidence_score: forecast.confidenceScore,
        input_data: forecast.inputData,
        model_parameters: forecast.modelParameters,
        seasonality_factors: forecast.seasonalityFactors,
        trend_analysis: forecast.trendAnalysis,
        anomaly_flags: forecast.anomalyFlags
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