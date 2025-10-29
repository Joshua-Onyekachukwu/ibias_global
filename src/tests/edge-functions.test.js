// Test Supabase Edge Functions for AI endpoints
// This test verifies that all AI Edge Functions are deployed and accessible

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables from .env.local
config({ path: '.env.local' })

// Test configuration - MUST use environment variables
const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY

// Validate required environment variables
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing required environment variables:')
  if (!SUPABASE_URL) console.error('  - VITE_SUPABASE_URL')
  if (!SUPABASE_ANON_KEY) console.error('  - VITE_SUPABASE_ANON_KEY')
  console.error('Please ensure your .env file is properly configured.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Test functions
async function testAIHealthEndpoint() {
  console.log('\n🔍 Testing AI Health Endpoint...')
  
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ AI Health endpoint is accessible')
      console.log('📊 Health Status:', data.status)
      console.log('🔧 Services:', Object.keys(data.services || {}))
      console.log('🌐 Endpoints:', Object.keys(data.endpoints || {}))
      return true
    } else {
      console.log('❌ AI Health endpoint failed:', response.status, response.statusText)
      return false
    }
  } catch (error) {
    console.log('❌ AI Health endpoint error:', error.message)
    return false
  }
}

async function testAIInsightsEndpoint() {
  console.log('\n🔍 Testing AI Insights Endpoint...')
  
  try {
    // First, we need to authenticate
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'demo@techvibe.com',
      password: 'demo123'
    })
    
    if (authError) {
      console.log('❌ Authentication failed:', authError.message)
      return false
    }
    
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        timeRange: '30d',
        includeForecasts: true,
        includeSegmentation: true,
        includeAnomalies: true
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ AI Insights endpoint is accessible')
      console.log('📈 Generated insights successfully')
      console.log('🎯 Confidence:', data.data?.confidence || 'N/A')
      return true
    } else {
      console.log('❌ AI Insights endpoint failed:', response.status, response.statusText)
      const errorText = await response.text()
      console.log('Error details:', errorText)
      return false
    }
  } catch (error) {
    console.log('❌ AI Insights endpoint error:', error.message)
    return false
  }
}

async function testAIRevenueForecastEndpoint() {
  console.log('\n🔍 Testing AI Revenue Forecast Endpoint...')
  
  try {
    // Use existing auth session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      console.log('❌ No active session for revenue forecast test')
      return false
    }
    
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-revenue-forecast`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        forecastHorizon: 30,
        forecastPeriod: 'daily',
        includeSeasonality: true,
        includeConfidenceIntervals: true
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ AI Revenue Forecast endpoint is accessible')
      console.log('📊 Forecast generated successfully')
      console.log('💰 Predictions count:', data.data?.predictions?.length || 0)
      return true
    } else {
      console.log('❌ AI Revenue Forecast endpoint failed:', response.status, response.statusText)
      const errorText = await response.text()
      console.log('Error details:', errorText)
      return false
    }
  } catch (error) {
    console.log('❌ AI Revenue Forecast endpoint error:', error.message)
    return false
  }
}

async function testAICustomerSegmentationEndpoint() {
  console.log('\n🔍 Testing AI Customer Segmentation Endpoint...')
  
  try {
    // Use existing auth session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      console.log('❌ No active session for customer segmentation test')
      return false
    }
    
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-customer-segmentation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        segmentationType: 'behavioral',
        timeRange: '90d',
        includeChurnRisk: true,
        includeGrowthPotential: true
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ AI Customer Segmentation endpoint is accessible')
      console.log('👥 Segments generated successfully')
      console.log('📊 Segments count:', data.data?.segments?.length || 0)
      return true
    } else {
      console.log('❌ AI Customer Segmentation endpoint failed:', response.status, response.statusText)
      const errorText = await response.text()
      console.log('Error details:', errorText)
      return false
    }
  } catch (error) {
    console.log('❌ AI Customer Segmentation endpoint error:', error.message)
    return false
  }
}

async function testAIRecommendationsEndpoint() {
  console.log('\n🔍 Testing AI Recommendations Endpoint...')
  
  try {
    // Use existing auth session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      console.log('❌ No active session for recommendations test')
      return false
    }
    
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-recommendations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        recommendationType: 'all',
        priority: 'high',
        category: 'all',
        includeROI: true,
        includeImplementationPlan: true
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ AI Recommendations endpoint is accessible')
      console.log('💡 Recommendations generated successfully')
      console.log('📋 Recommendations count:', data.data?.recommendations?.length || 0)
      return true
    } else {
      console.log('❌ AI Recommendations endpoint failed:', response.status, response.statusText)
      const errorText = await response.text()
      console.log('Error details:', errorText)
      return false
    }
  } catch (error) {
    console.log('❌ AI Recommendations endpoint error:', error.message)
    return false
  }
}

// Main test runner
async function runEdgeFunctionTests() {
  console.log('🚀 Starting Supabase Edge Functions Tests...')
  console.log('🔗 Supabase URL:', SUPABASE_URL)
  
  const results = []
  
  // Test all endpoints
  results.push(await testAIHealthEndpoint())
  results.push(await testAIInsightsEndpoint())
  results.push(await testAIRevenueForecastEndpoint())
  results.push(await testAICustomerSegmentationEndpoint())
  results.push(await testAIRecommendationsEndpoint())
  
  // Summary
  const passed = results.filter(r => r).length
  const total = results.length
  
  console.log('\n📊 Test Results Summary:')
  console.log(`✅ Passed: ${passed}/${total}`)
  console.log(`❌ Failed: ${total - passed}/${total}`)
  
  if (passed === total) {
    console.log('\n🎉 All Edge Functions are deployed and working correctly!')
    console.log('✨ AI infrastructure is ready for production use.')
  } else {
    console.log('\n⚠️  Some Edge Functions need attention.')
    console.log('🔧 Check the deployment status and configuration.')
  }
  
  // Sign out
  await supabase.auth.signOut()
  console.log('🔐 Signed out successfully')
}

// Run the tests
runEdgeFunctionTests().catch(console.error)