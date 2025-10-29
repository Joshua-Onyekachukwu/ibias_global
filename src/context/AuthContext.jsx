import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, auth as supabaseAuth } from '../services/supabase';
import toast from 'react-hot-toast';
import secureStorage from '../utils/secureStorage';
import errorHandler from '../utils/errorHandler';
import performanceMonitor from '../services/performanceMonitor';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user profile from Supabase
  const fetchUserProfile = useCallback(async (uid) => {
    const startTime = performanceMonitor.startTiming('fetch-user-profile');
    try {
      console.log('AuthContext: Fetching user profile for:', uid);
      
      // Check cache first
      const cachedProfile = secureStorage.getItem(`user_profile_${uid}`);
      if (cachedProfile) {
        console.log('AuthContext: Using cached profile');
        setUserProfile(cachedProfile);
        performanceMonitor.endTiming('fetch-user-profile', startTime);
        return cachedProfile;
      }

      // Fetch from Supabase if not in cache
      console.log('AuthContext: Querying user_profiles table for id:', uid);
      
      let profileData = null;
      let error = null;
      
      try {
        // Add timeout to prevent hanging
        const queryPromise = supabase
          .from('user_profiles')
          .select('*')
          .eq('id', uid)
          .single();
        
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Profile query timeout')), 5000)
        );
        
        const result = await Promise.race([queryPromise, timeoutPromise]);
        profileData = result.data;
        error = result.error;
        
        console.log('AuthContext: Profile query result:', { profileData, error });
      } catch (timeoutError) {
        console.warn('AuthContext: Profile query timed out or failed:', timeoutError);
        error = timeoutError;
      }
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.warn('AuthContext: Error fetching profile, will create default:', error);
        // Create a default profile if fetch fails
        const defaultProfile = {
          id: uid,
          full_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User',
          job_title: '',
          role: 'user',
          onboarding_completed: true, // Allow access to dashboard even without profile
          preferences: {
            theme: 'system',
            ai_settings: {
              temperature: 0.7,
              preferred_model: 'gpt-4',
              max_recommendations: 10
            },
            notifications: {
              push: true,
              email: true,
              ai_insights: true,
              weekly_summary: true
            }
          }
        };
        setUserProfile(defaultProfile);
        performanceMonitor.endTiming('fetch-user-profile', startTime);
        return defaultProfile;
      }
      
      if (profileData) {
        console.log('AuthContext: Profile fetched successfully');
        setUserProfile(profileData);
        
        // Cache the profile
        secureStorage.setItem(`user_profile_${uid}`, profileData, true);
        
        performanceMonitor.endTiming('fetch-user-profile', startTime);
        return profileData;
      }
      
      console.log('AuthContext: No profile found, creating default');
      // Create default profile if none exists
      const defaultProfile = {
        id: uid,
        full_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User',
        job_title: '',
        role: 'user',
        onboarding_completed: true, // Allow access to dashboard
        preferences: {
          theme: 'system',
          ai_settings: {
            temperature: 0.7,
            preferred_model: 'gpt-4',
            max_recommendations: 10
          },
          notifications: {
            push: true,
            email: true,
            ai_insights: true,
            weekly_summary: true
          }
        }
      };
      setUserProfile(defaultProfile);
      
      performanceMonitor.endTiming('fetch-user-profile', startTime);
      return defaultProfile;
    } catch (error) {
      performanceMonitor.endTiming('fetch-user-profile', startTime);
      errorHandler.captureError(error, { context: 'fetchUserProfile', uid });
      console.error('AuthContext: Error fetching user profile, using default:', error);
      
      // Fallback to default profile to prevent blocking
      const defaultProfile = {
        user_id: uid,
        email: '',
        full_name: '',
        company_name: '',
        industry: '',
        subscription_tier: 'free',
        onboarding_completed: true, // Allow access to dashboard
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setUserProfile(defaultProfile);
      return defaultProfile;
    }
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    console.log('AuthContext: Initializing authentication...');
    
    // Set a timeout to ensure loading state resolves even if auth fails
    const loadingTimeout = setTimeout(() => {
      console.warn('AuthContext: Loading timeout reached, setting loading to false');
      setLoading(false);
    }, 10000); // 10 second timeout

    // Get initial session
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        clearTimeout(loadingTimeout);
        
        if (error) {
          console.error('AuthContext: Error getting session:', error);
          setUser(null);
          setUserProfile(null);
          setLoading(false);
          return;
        }

        console.log('AuthContext: Initial session check:', session ? 'User found' : 'No user');
        
        if (session?.user) {
          setUser(session.user);
          fetchUserProfile(session.user.id);
        } else {
          setUser(null);
          setUserProfile(null);
        }
        setLoading(false);
      })
      .catch((error) => {
        clearTimeout(loadingTimeout);
        console.error('AuthContext: Failed to get session:', error);
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('AuthContext: Auth state changed:', event, session ? 'User present' : 'No user');
      
      try {
        if (session?.user) {
          setUser(session.user);
          
          // Try to fetch existing profile
          const profile = await fetchUserProfile(session.user.id);
          
          // If no profile exists (new user), create one
          if (!profile && event === 'SIGNED_IN') {
            try {
              await createUserProfile(session.user);
            } catch (error) {
              console.error('Error creating user profile:', error);
            }
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
      } catch (error) {
        console.error('AuthContext: Error in auth state change handler:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      clearTimeout(loadingTimeout);
      subscription.unsubscribe();
    };
  }, [fetchUserProfile]);

  // Create user profile in Supabase
  const createUserProfile = async (user, additionalData = {}) => {
    const startTime = performanceMonitor.startTiming('create-user-profile');
    try {
      const userProfile = {
        id: user.id,
        full_name: user.user_metadata?.full_name || additionalData.displayName || '',
        job_title: additionalData.job_title || '',
        role: 'user',
        onboarding_completed: false,
        ...additionalData
      };
      
      const { data, error } = await supabase
        .from('user_profiles')
        .upsert(userProfile)
        .select()
        .single();
      
      if (error) throw error;
      
      setUserProfile(data);
      
      // Cache the profile
      secureStorage.setItem(`user_profile_${user.id}`, data, true);
      
      performanceMonitor.endTiming('create-user-profile', startTime);
      return data;
    } catch (error) {
      performanceMonitor.endTiming('create-user-profile', startTime);
      errorHandler.captureError(error, { context: 'createUserProfile', userId: user.id });
      console.error('Error creating user profile:', error);
      throw error;
    }
  };

  // Sign up with email and password
  const signUp = errorHandler.withErrorHandling(async (email, password, name) => {
    const startTime = performanceMonitor.startTiming('sign-up');
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          }
        }
      });
      
      if (error) throw error;
      
      if (data.user) {
        await createUserProfile(data.user, { displayName: name });
        toast.success('Account created successfully! Please check your email to verify your account.');
      }
      
      performanceMonitor.endTiming('sign-up', startTime);
      return data;
    } catch (error) {
      performanceMonitor.endTiming('sign-up', startTime);
      console.error('Sign up error:', error);
      toast.error(error.message || 'Failed to create account');
      throw error;
    }
  }, { context: 'signUp' });

  // Sign in with email and password
  const signIn = errorHandler.withErrorHandling(async (email, password) => {
    const startTime = performanceMonitor.startTiming('sign-in');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      toast.success('Welcome back!');
      performanceMonitor.endTiming('sign-in', startTime);
      return data;
    } catch (error) {
      performanceMonitor.endTiming('sign-in', startTime);
      console.error('Sign in error:', error);
      toast.error('Invalid email or password');
      throw error;
    }
  }, { context: 'signIn' });

  // Sign in with Google
  const signInWithGoogle = errorHandler.withErrorHandling(async () => {
    const startTime = performanceMonitor.startTiming('google-sign-in');
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      });
      
      if (error) throw error;
      
      // Note: For OAuth, the user will be redirected and the profile creation
      // will happen in the auth state change listener
      performanceMonitor.endTiming('google-sign-in', startTime);
      return data;
    } catch (error) {
      performanceMonitor.endTiming('google-sign-in', startTime);
      console.error('Google sign in error:', error);
      toast.error('Failed to sign in with Google. Please try again.');
      throw error;
    }
  }, { context: 'signInWithGoogle' });

  // Sign out
  const logout = errorHandler.withErrorHandling(async () => {
    const startTime = performanceMonitor.startTiming('logout');
    try {
      // Clear cached user data first
      if (user) {
        secureStorage.removeItem(`user_profile_${user.id}`);
      }
      
      // Clear all cached data
      secureStorage.clear();
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      if (error) throw error;
      
      // Manually clear state to ensure immediate logout
      setUser(null);
      setUserProfile(null);
      
      toast.success('Signed out successfully');
      performanceMonitor.endTiming('logout', startTime);
    } catch (error) {
      performanceMonitor.endTiming('logout', startTime);
      console.error('Logout error:', error);
      toast.error('Failed to sign out');
      throw error;
    }
  }, { context: 'logout' });

  // Reset password
  const resetPassword = errorHandler.withErrorHandling(async (email) => {
    const startTime = performanceMonitor.startTiming('reset-password');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      
      if (error) throw error;
      
      toast.success('Password reset email sent!');
      performanceMonitor.endTiming('reset-password', startTime);
    } catch (error) {
      performanceMonitor.endTiming('reset-password', startTime);
      console.error('Reset password error:', error);
      toast.error('Failed to send reset email');
      throw error;
    }
  }, { context: 'resetPassword' });

  // Update user profile
  const updateUserProfile = errorHandler.withErrorHandling(async (updates) => {
    const startTime = performanceMonitor.startTiming('update-user-profile');
    try {
      if (user) {
        const updatedData = {
          ...updates,
          updated_at: new Date().toISOString()
        };
        
        const { data, error } = await supabase
          .from('user_profiles')
          .update(updatedData)
          .eq('id', user.id)
          .select()
          .single();
        
        if (error) throw error;
        
        // Update local state
        setUserProfile(data);
        
        // Update cache
        secureStorage.setItem(`user_profile_${user.id}`, data, true);
        
        toast.success('Profile updated successfully!');
        performanceMonitor.endTiming('update-user-profile', startTime);
      }
    } catch (error) {
      performanceMonitor.endTiming('update-user-profile', startTime);
      console.error('Update profile error:', error);
      toast.error('Failed to update profile');
      throw error;
    }
  }, { context: 'updateUserProfile' });

  const value = {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
    createUserProfile,
    fetchUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};