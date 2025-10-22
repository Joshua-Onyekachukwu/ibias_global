// AI Customer Segmentation Edge Function
// Generates customer segments using AI models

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
    const rateLimitResult = await rateLimiter.checkLimit(user.id, 'customer-segmentation', 3, 3600) // 3 requests per hour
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
      segmentationType: { type: 'string', required: false, default: 'behavioral' },
      timeRange: { type: 'string', required: false, default: '90d' },
      includeChurnRisk: { type: 'boolean', required: false, default: true },
      includeGrowthPotential: { type: 'boolean', required: false, default: true },
      minSegmentSize: { type: 'number', required: false, default: 10 },
      maxSegments: { type: 'number', required: false, default: 8 }
    })

    // Initialize AI Orchestrator
    const aiOrchestrator = new AIOrchestrator(supabaseClient, user.id)
    await aiOrchestrator.initialize()

    // Generate customer segmentation
    const segmentation = await aiOrchestrator.generateCustomerSegmentation({
      type: requestData.segmentationType,
      timeRange: requestData.timeRange,
      includeChurnRisk: requestData.includeChurnRisk,
      includeGrowthPotential: requestData.includeGrowthPotential,
      minSegmentSize: requestData.minSegmentSize,
      maxSegments: requestData.maxSegments
    })

    // Store segments in database
    const segmentInserts = segmentation.segments.map(segment => ({
      user_id: user.id,
      model_id: segmentation.modelId,
      segment_name: segment.name,
      segment_type: requestData.segmentationType,
      segment_description: segment.description,
      segment_criteria: segment.criteria,
      customer_count: segment.customerCount,
      avg_customer_value: segment.avgCustomerValue,
      avg_order_frequency: segment.avgOrderFrequency,
      churn_risk_score: segment.churnRiskScore,
      growth_potential: segment.growthPotential,
      segment_characteristics: segment.characteristics,
      recommended_actions: segment.recommendedActions,
      performance_metrics: segment.performanceMetrics
    }))

    const { data: segmentRecords, error: insertError } = await supabaseClient
      .from('customer_segments')
      .insert(segmentInserts)
      .select()

    if (insertError) {
      console.error('Error storing segments:', insertError)
    }

    // Log the request for learning
    await supabaseClient
      .from('ai_learning_log_enhanced')
      .insert({
        user_id: user.id,
        segment_id: segmentRecords?.[0]?.id,
        interaction_type: 'segmentation_request',
        action_taken: 'generated_segments',
        user_context: {
          segmentationType: requestData.segmentationType,
          timeRange: requestData.timeRange,
          segmentCount: segmentation.segments.length
        },
        session_data: {
          timestamp: new Date().toISOString(),
          endpoint: 'ai-customer-segmentation'
        }
      })

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          ...segmentation,
          segmentIds: segmentRecords?.map(r => r.id) || []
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
    console.error('Customer Segmentation Error:', error)
    return errorHandler.handleError(error, corsHeaders)
  }
})