// Authentication utilities for Supabase Edge Functions

import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

export interface User {
  id: string
  email?: string
  role?: string
}

export async function authenticateUser(req: Request, supabaseClient: SupabaseClient): Promise<User | null> {
  try {
    // Get the authorization header
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return null
    }

    // Extract the token
    const token = authHeader.replace('Bearer ', '')
    if (!token) {
      return null
    }

    // Verify the token with Supabase
    const { data: { user }, error } = await supabaseClient.auth.getUser(token)
    
    if (error || !user) {
      console.error('Authentication error:', error)
      return null
    }

    return {
      id: user.id,
      email: user.email,
      role: user.user_metadata?.role || 'user'
    }
  } catch (error) {
    console.error('Authentication error:', error)
    return null
  }
}

export async function validateRequest(req: Request, schema: Record<string, any>): Promise<any> {
  try {
    const body = await req.json()
    const validated: any = {}

    for (const [key, rules] of Object.entries(schema)) {
      const value = body[key]
      
      // Check if required
      if (rules.required && (value === undefined || value === null)) {
        throw new Error(`Missing required field: ${key}`)
      }

      // Use default if not provided
      if (value === undefined || value === null) {
        validated[key] = rules.default
        continue
      }

      // Type validation
      switch (rules.type) {
        case 'string':
          if (typeof value !== 'string') {
            throw new Error(`Field ${key} must be a string`)
          }
          validated[key] = value
          break
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            throw new Error(`Field ${key} must be a number`)
          }
          validated[key] = value
          break
        case 'boolean':
          if (typeof value !== 'boolean') {
            throw new Error(`Field ${key} must be a boolean`)
          }
          validated[key] = value
          break
        case 'array':
          if (!Array.isArray(value)) {
            throw new Error(`Field ${key} must be an array`)
          }
          validated[key] = value
          break
        case 'object':
          if (typeof value !== 'object' || Array.isArray(value)) {
            throw new Error(`Field ${key} must be an object`)
          }
          validated[key] = value
          break
        default:
          validated[key] = value
      }

      // Additional validations
      if (rules.min !== undefined && value < rules.min) {
        throw new Error(`Field ${key} must be at least ${rules.min}`)
      }
      if (rules.max !== undefined && value > rules.max) {
        throw new Error(`Field ${key} must be at most ${rules.max}`)
      }
      if (rules.enum && !rules.enum.includes(value)) {
        throw new Error(`Field ${key} must be one of: ${rules.enum.join(', ')}`)
      }
    }

    return validated
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Invalid JSON in request body')
    }
    throw error
  }
}