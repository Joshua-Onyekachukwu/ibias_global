// AI Recommendations Edge Function
// Generates actionable business recommendations using AI models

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

    // Initialize AI Orchestrator
    const aiOrchestrator = new AIOrchestrator(supabaseClient, user.id)
    await aiOrchestrator.initialize()

    // Generate recommendations
    const recommendations = await aiOrchestrator.generateActionableRecommendations({
      type: requestData.recommendationType,
      priority: requestData.priority,
      category: requestData.category,
      timeRange: requestData.timeRange,
      includeROI: requestData.includeROI,
      includeImplementationPlan: requestData.includeImplementationPlan,
      maxRecommendations: requestData.maxRecommendations
    })

    // Store recommendations in database
    const recommendationInserts = recommendations.recommendations.map(rec => ({
      user_id: user.id,
      model_id: recommendations.modelId,
      recommendation_type: rec.type,
      category: rec.category,
      title: rec.title,
      description: rec.description,
      detailed_analysis: rec.detailedAnalysis,
      recommended_actions: rec.actions,
      priority_score: rec.priorityScore,
      confidence_score: rec.confidenceScore,
      impact_score: rec.impactScore,
      estimated_revenue_impact: rec.estimatedRevenueImpact,
      estimated_cost_savings: rec.estimatedCostSavings,
      implementation_effort: rec.implementationEffort,
      implementation_timeframe: rec.implementationTimeframe,
      prerequisites: rec.prerequisites,
      success_metrics: rec.successMetrics,
      risk_factors: rec.riskFactors,
      data_sources: rec.dataSources,
      model_version: recommendations.modelVersion,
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