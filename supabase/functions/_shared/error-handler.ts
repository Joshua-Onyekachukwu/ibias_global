// Error handling utilities for Supabase Edge Functions

export interface ErrorResponse {
  error: string
  code?: string
  details?: any
  timestamp: string
  requestId: string
}

class ErrorHandler {
  handleError(error: any, corsHeaders: Record<string, string>): Response {
    const requestId = crypto.randomUUID()
    const timestamp = new Date().toISOString()
    
    console.error(`[${requestId}] Error at ${timestamp}:`, error)
    
    // Handle different types of errors
    if (error.name === 'ValidationError') {
      return new Response(
        JSON.stringify({
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: error.message,
          timestamp,
          requestId
        } as ErrorResponse),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    if (error.name === 'AuthenticationError') {
      return new Response(
        JSON.stringify({
          error: 'Authentication failed',
          code: 'AUTH_ERROR',
          details: error.message,
          timestamp,
          requestId
        } as ErrorResponse),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    if (error.name === 'RateLimitError') {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded',
          code: 'RATE_LIMIT_ERROR',
          details: error.message,
          timestamp,
          requestId
        } as ErrorResponse),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    if (error.name === 'AIServiceError') {
      return new Response(
        JSON.stringify({
          error: 'AI service temporarily unavailable',
          code: 'AI_SERVICE_ERROR',
          details: 'Please try again later',
          timestamp,
          requestId
        } as ErrorResponse),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    if (error.message && error.message.includes('timeout')) {
      return new Response(
        JSON.stringify({
          error: 'Request timeout',
          code: 'TIMEOUT_ERROR',
          details: 'The request took too long to process',
          timestamp,
          requestId
        } as ErrorResponse),
        {
          status: 408,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Generic server error
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR',
        details: 'An unexpected error occurred',
        timestamp,
        requestId
      } as ErrorResponse),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
  
  createError(name: string, message: string, details?: any): Error {
    const error = new Error(message)
    error.name = name
    if (details) {
      (error as any).details = details
    }
    return error
  }
}

export const errorHandler = new ErrorHandler()