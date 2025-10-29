// Enhanced AI Insights Edge Function
// Generates comprehensive business insights using ML models with Hugging Face integration

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { validateRequest, authenticateUser } from '../_shared/auth.ts'
import { EnhancedAIModelManager } from '../_shared/ai-models-enhanced.ts'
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
    const rateLimitResult = await rateLimiter.checkLimit(user.id, 'ai-insights', 10, 3600) // 10 requests per hour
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
      timeRange: { type: 'string', required: false, default: '30d' },
      includeForecasts: { type: 'boolean', required: false, default: true },
      includeSegmentation: { type: 'boolean', required: false, default: true },
      includeAnomalies: { type: 'boolean', required: false, default: true },
      dataFilters: { type: 'object', required: false, default: {} }
    })

    // Initialize Enhanced AI Model Manager
    const aiManager = new EnhancedAIModelManager()

    // Fetch business data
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

    // Generate ML-powered insights
    const insights = await aiManager.generateBusinessInsights(
      { orders: orders || [], businessMetrics: businessMetrics || [] },
      {
        timeRange: requestData.timeRange,
        includeForecasts: requestData.includeForecasts,
        includeSegmentation: requestData.includeSegmentation,
        includeAnomalies: requestData.includeAnomalies,
        filters: requestData.dataFilters
      }
    )

    // Log the request for learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        interaction_type: 'insights_request',
        action_taken: 'generated_insights',
        user_context: {
          timeRange: requestData.timeRange,
          filters: requestData.dataFilters
        },
        session_data: {
          timestamp: new Date().toISOString(),
          endpoint: 'ai-insights'
        }
      })

    return new Response(
      JSON.stringify({
        success: true,
        data: insights,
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
    console.error('AI Insights Error:', error)
    return errorHandler.handleError(error, corsHeaders)
  }
})