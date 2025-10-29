// Enhanced AI Customer Segmentation Edge Function
// Generates customer segments using ML models with Hugging Face integration

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { validateRequest, authenticateUser } from '../_shared/auth.ts'
import { MLCustomerSegmentation } from '../_shared/ai-models-enhanced.ts'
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

    // Initialize ML Customer Segmentation
    const mlSegmentation = new MLCustomerSegmentation(Deno.env.get('HUGGINGFACE_API_KEY'))
    
    // Fetch customer data for segmentation
    const { data: customers, error: customersError } = await supabaseClient
      .from('customers')
      .select('*')
      .eq('user_id', user.id)

    if (customersError) {
      throw new Error(`Failed to fetch customers: ${customersError.message}`)
    }

    const { data: orders, error: ordersError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('user_id', user.id)

    const { data: orderItems, error: itemsError } = await supabaseClient
      .from('order_items')
      .select('*')
      .in('order_id', orders?.map(o => o.id) || [])

    // Generate ML-based customer segmentation
    const segmentation = await mlSegmentation.generateMLSegmentation(
      { 
        customers: customers || [], 
        orders: orders || [], 
        orderItems: orderItems || [] 
      },
      {
        segmentationType: requestData.segmentationType,
        timeRange: requestData.timeRange,
        includePersonalization: true,
        maxSegments: requestData.maxSegments
      }
    )

    // Store ML segments in database
    const segmentInserts = segmentation.segments.map(segment => ({
      user_id: user.id,
      model_id: segmentation.metadata?.modelId || 'ml-segmentation-v2',
      segment_name: segment.name,
      segment_type: requestData.segmentationType,
      segment_description: segment.description,
      segment_criteria: segment.characteristics,
      customer_count: segment.size,
      avg_customer_value: segment.characteristics?.avgSpending || 0,
      avg_order_frequency: segment.characteristics?.avgLoyalty || 0,
      churn_risk_score: segment.characteristics?.avgRecency || 0,
      growth_potential: segment.percentage || 0,
      segment_characteristics: segment.characteristics,
      recommended_actions: segment.personalization?.recommendedActions || [],
      performance_metrics: {
        size: segment.size,
        percentage: segment.percentage,
        marketingApproach: segment.personalization?.marketingApproach,
        retentionStrategy: segment.personalization?.retentionStrategy
      }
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