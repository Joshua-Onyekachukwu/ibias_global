// Enhanced AI Recommendations Edge Function
// Generates actionable business recommendations using ML models with Hugging Face integration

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
    const rateLimitResult = await rateLimiter.checkLimit(user.id, 'ai-recommendations', 8, 3600) // 8 requests per hour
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
      recommendationType: { type: 'string', required: false, default: 'all' },
      priority: { type: 'string', required: false, default: 'high' },
      category: { type: 'string', required: false, default: 'all' },
      timeRange: { type: 'string', required: false, default: '30d' },
      includeROI: { type: 'boolean', required: false, default: true },
      includeImplementationPlan: { type: 'boolean', required: false, default: true },
      maxRecommendations: { type: 'number', required: false, default: 10 }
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

    // Generate ML-powered recommendations
    const recommendations = await aiManager.generateBusinessRecommendations(
      { orders: orders || [], businessMetrics: businessMetrics || [] },
      {
        type: requestData.recommendationType,
        priority: requestData.priority,
        category: requestData.category,
        timeRange: requestData.timeRange,
        includeROI: requestData.includeROI,
        includeImplementationPlan: requestData.includeImplementationPlan,
        maxRecommendations: requestData.maxRecommendations
      }
    )

    // Store ML recommendations in database
    const recommendationInserts = recommendations.recommendations.map(rec => ({
      user_id: user.id,
      model_id: recommendations.metadata?.modelId || 'ml-recommendations-v1',
      recommendation_type: rec.type,
      category: rec.category,
      title: rec.title,
      description: rec.description,
      detailed_analysis: rec.description,
      recommended_actions: rec.actions || [],
      priority_score: rec.priority === 'high' ? 0.9 : rec.priority === 'medium' ? 0.6 : 0.3,
      confidence_score: rec.confidenceScore || 0.8,
      impact_score: rec.impactScore || 0.7,
      estimated_revenue_impact: rec.estimatedRevenueImpact || 0,
      estimated_cost_savings: 0,
      implementation_effort: rec.implementationEffort || 'medium',
      implementation_timeframe: rec.implementationTimeframe || '1-3 months',
      prerequisites: [],
      success_metrics: rec.successMetrics || [],
      risk_factors: [],
      data_sources: ['orders', 'business_metrics'],
      model_version: recommendations.metadata?.modelVersion || '1.0.0',
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }))

    const { data: recommendationRecords, error: insertError } = await supabaseClient
      .from('ai_recommendations_enhanced')
      .insert(recommendationInserts)
      .select()

    if (insertError) {
      console.error('Error storing recommendations:', insertError)
    }

    // Log the request for learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        recommendation_id: recommendationRecords?.[0]?.id,
        interaction_type: 'recommendation_request',
        action_taken: 'generated_recommendations',
        user_context: {
          recommendationType: requestData.recommendationType,
          priority: requestData.priority,
          category: requestData.category,
          recommendationCount: recommendations.recommendations.length
        },
        session_data: {
          timestamp: new Date().toISOString(),
          endpoint: 'ai-recommendations'
        }
      })

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          ...recommendations,
          recommendationIds: recommendationRecords?.map(r => r.id) || []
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
    console.error('AI Recommendations Error:', error)
    return errorHandler.handleError(error, corsHeaders)
  }
})