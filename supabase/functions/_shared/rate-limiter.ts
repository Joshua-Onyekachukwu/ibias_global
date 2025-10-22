// Rate limiting utilities for Supabase Edge Functions

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: number
}

class RateLimiter {
  private cache = new Map<string, { count: number; resetTime: number }>()

  async checkLimit(
    userId: string, 
    endpoint: string, 
    maxRequests: number, 
    windowSeconds: number
  ): Promise<RateLimitResult> {
    const key = `${userId}:${endpoint}`
    const now = Date.now()
    const windowMs = windowSeconds * 1000
    
    // Get current rate limit data
    const current = this.cache.get(key)
    
    // If no data or window has expired, reset
    if (!current || now >= current.resetTime) {
      const resetTime = now + windowMs
      this.cache.set(key, { count: 1, resetTime })
      
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime
      }
    }
    
    // Check if limit exceeded
    if (current.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: current.resetTime
      }
    }
    
    // Increment count
    current.count++
    this.cache.set(key, current)
    
    return {
      allowed: true,
      remaining: maxRequests - current.count,
      resetTime: current.resetTime
    }
  }

  // Clean up expired entries periodically
  cleanup(): void {
    const now = Date.now()
    for (const [key, data] of this.cache.entries()) {
      if (now >= data.resetTime) {
        this.cache.delete(key)
      }
    }
  }
}

export const rateLimiter = new RateLimiter()

// Clean up every 5 minutes
setInterval(() => {
  rateLimiter.cleanup()
}, 5 * 60 * 1000)