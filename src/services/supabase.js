import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Auth helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email, password, userData = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    })
    return { data, error }
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  getCurrentUser: () => {
    return supabase.auth.getUser()
  },

  // Get current session
  getCurrentSession: () => {
    return supabase.auth.getSession()
  },

  // Listen to auth changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback)
  },

  // Reset password
  resetPassword: async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    return { data, error }
  },

  // Update password
  updatePassword: async (password) => {
    const { data, error } = await supabase.auth.updateUser({
      password
    })
    return { data, error }
  }
}

// Database helper functions
export const db = {
  // User profiles
  getUserProfile: async (userId) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()
    return { data, error }
  },

  createUserProfile: async (profile) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .insert([profile])
      .select()
      .single()
    return { data, error }
  },

  updateUserProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()
    return { data, error }
  },

  // Store integrations
  getStoreIntegrations: async (userId) => {
    const { data, error } = await supabase
      .from('store_integrations')
      .select('*')
      .eq('user_id', userId)
    return { data, error }
  },

  createStoreIntegration: async (integration) => {
    const { data, error } = await supabase
      .from('store_integrations')
      .insert([integration])
      .select()
      .single()
    return { data, error }
  },

  updateStoreIntegration: async (integrationId, updates) => {
    const { data, error } = await supabase
      .from('store_integrations')
      .update(updates)
      .eq('id', integrationId)
      .select()
      .single()
    return { data, error }
  },

  // AI recommendations
  getAIRecommendations: async (userId, limit = 10) => {
    const { data, error } = await supabase
      .from('ai_recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
    return { data, error }
  },

  createAIRecommendation: async (recommendation) => {
    const { data, error } = await supabase
      .from('ai_recommendations')
      .insert([recommendation])
      .select()
      .single()
    return { data, error }
  },

  updateAIRecommendation: async (recommendationId, updates) => {
    const { data, error } = await supabase
      .from('ai_recommendations')
      .update(updates)
      .eq('id', recommendationId)
      .select()
      .single()
    return { data, error }
  },

  // Analytics data
  getAnalyticsData: async (userId, startDate, endDate) => {
    let query = supabase
      .from('analytics_data')
      .select('*')
      .eq('user_id', userId)
      .order('data_date', { ascending: false })

    if (startDate) {
      query = query.gte('data_date', startDate)
    }
    if (endDate) {
      query = query.lte('data_date', endDate)
    }

    const { data, error } = await query
    return { data, error }
  },

  createAnalyticsData: async (analyticsData) => {
    const { data, error } = await supabase
      .from('analytics_data')
      .upsert([analyticsData], {
        onConflict: 'user_id,data_date'
      })
      .select()
    return { data, error }
  },

  // Implementation tracking
  getImplementationTracking: async (recommendationId) => {
    const { data, error } = await supabase
      .from('implementation_tracking')
      .select('*')
      .eq('recommendation_id', recommendationId)
      .order('implemented_at', { ascending: false })
    return { data, error }
  },

  createImplementationTracking: async (tracking) => {
    const { data, error } = await supabase
      .from('implementation_tracking')
      .insert([tracking])
      .select()
      .single()
    return { data, error }
  }
}

// Real-time subscriptions
export const realtime = {
  subscribeToRecommendations: (userId, callback) => {
    return supabase
      .channel('ai_recommendations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ai_recommendations',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  },

  subscribeToAnalytics: (userId, callback) => {
    return supabase
      .channel('analytics_data')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analytics_data',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  },

  unsubscribe: (subscription) => {
    return supabase.removeChannel(subscription)
  }
}

export default supabase