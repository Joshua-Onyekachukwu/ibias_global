import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../services/supabase';
import performanceMonitor from '../services/performanceMonitor';
import errorHandler from '../utils/errorHandler';
import { memoize } from '../utils/memoize';
import toast from 'react-hot-toast';

const DashboardContext = createContext();

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

export const DashboardProvider = ({ children }) => {
  const { user, userProfile } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    kpis: {
      revenue: { value: 125000, change: 12, trend: 'up' },
      customers: { value: 2847, change: 8, trend: 'up' },
      conversionRate: { value: 3.2, change: -2, trend: 'down' },
      churnRate: { value: 5.8, change: -1, trend: 'down' }
    },
    recentActivity: [],
    notifications: [],
    widgets: [
      { id: 'revenue-chart', type: 'chart', title: 'Revenue Overview', position: { x: 0, y: 0 } },
      { id: 'customer-analytics', type: 'analytics', title: 'Customer Analytics', position: { x: 1, y: 0 } },
      { id: 'sales-forecast', type: 'forecast', title: 'Sales Forecast', position: { x: 0, y: 1 } },
      { id: 'ai-insights', type: 'insights', title: 'AI Recommendations', position: { x: 1, y: 1 } }
    ]
  });

  const [liveData, setLiveData] = useState(() => {
    // Try to get from localStorage first
    const savedData = localStorage.getItem('ibias_live_data');
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error('Error parsing saved live data:', e);
      }
    }
    
    // Default values if no saved data
    return {
      revenue: 125000,
      customers: 2847,
      conversionRate: 3.2,
      churnRate: 5.8,
      orders: 1234,
      activeUsers: 456,
      avgOrderValue: 90,
      customerLifetimeValue: 248,
      lastUpdated: new Date().toISOString()
    };
  });

  const [integrations, setIntegrations] = useState([
    { id: 'shopify', name: 'Shopify', status: 'disconnected', lastSync: null },
    { id: 'google-analytics', name: 'Google Analytics', status: 'disconnected', lastSync: null },
    { id: 'hubspot', name: 'HubSpot', status: 'disconnected', lastSync: null }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Save liveData to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('ibias_live_data', JSON.stringify({
      ...liveData,
      lastUpdated: new Date().toISOString()
    }));
  }, [liveData]);

  // Load integrations from Supabase
  useEffect(() => {
    const loadIntegrations = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('store_integrations')
          .select('*')
          .eq('user_id', user.id);
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          const userIntegrations = data.map(integration => ({
            id: integration.platform,
            name: integration.platform.charAt(0).toUpperCase() + integration.platform.slice(1),
            status: integration.status,
            lastSync: integration.last_sync
          }));
          setIntegrations(userIntegrations);
        }
      } catch (error) {
        console.error('Error loading integrations:', error);
      }
    };
    
    loadIntegrations();
  }, [user]);

  // Simulate realistic data changes with proper trends - but less frequently
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData(prev => {
        // Calculate realistic changes based on current trends
        const revenueChange = Math.floor(prev.revenue * (Math.random() * 0.01 - 0.005)); // -0.5% to +0.5%
        const customerChange = Math.floor(Math.random() * 10) - 3; // -3 to +7
        const conversionChange = Math.round((Math.random() - 0.48) * 0.1 * 10) / 10; // Slight downward trend, rounded to 1 decimal
        const churnChange = Math.round((Math.random() - 0.52) * 0.1 * 10) / 10; // Slight downward trend, rounded to 1 decimal
        const orderChange = Math.floor(Math.random() * 5) - 1; // -1 to +4
        const userChange = Math.floor(Math.random() * 15) - 5; // -5 to +10
        
        // Ensure values stay within realistic ranges and use whole numbers for currency
        const newRevenue = Math.max(100000, Math.round(prev.revenue + revenueChange));
        const newCustomers = Math.max(2000, prev.customers + customerChange);
        const newConversion = Math.max(0.5, Math.min(8, Math.round(prev.conversionRate + conversionChange * 10) / 10));
        const newChurn = Math.max(0.1, Math.min(15, Math.round(prev.churnRate + churnChange * 10) / 10));
        const newOrders = Math.max(1000, prev.orders + orderChange);
        const newUsers = Math.max(300, prev.activeUsers + userChange);
        
        // Calculate derived metrics
        const newAvgOrderValue = Math.round(newRevenue / newOrders);
        const newLifetimeValue = Math.round((newRevenue / newCustomers) * (1 / (newChurn / 100)));
        
        return {
          revenue: newRevenue,
          customers: newCustomers,
          conversionRate: newConversion,
          churnRate: newChurn,
          orders: newOrders,
          activeUsers: newUsers,
          avgOrderValue: newAvgOrderValue,
          customerLifetimeValue: newLifetimeValue,
          lastUpdated: new Date().toISOString()
        };
      });
    }, 60000); // Update every 60 seconds instead of 5 seconds

    return () => clearInterval(interval);
  }, []);

  // Fetch dashboard data from Supabase
  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    
    const startTime = performanceMonitor.startTiming('fetch-dashboard-data');
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch analytics data using the normalized schema
      const { data: analyticsData, error: analyticsError } = await supabase
        .from('analytics_data')
        .select('*')
        .eq('user_id', user.id)
        .gte('metric_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]) // Last 30 days
        .order('metric_date', { ascending: false });
      
      if (analyticsError && analyticsError.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        console.warn('Analytics data fetch error:', analyticsError);
        // Don't throw here, just log and use defaults
      }
      
      // Process analytics data into KPI format
      const kpis = {
        revenue: { value: 125000, change: 12, trend: 'up' },
        customers: { value: 2847, change: 8, trend: 'up' },
        conversionRate: { value: 3.2, change: -2, trend: 'down' },
        churnRate: { value: 5.8, change: -1, trend: 'down' }
      };
      
      if (analyticsData && analyticsData.length > 0) {
        // Group metrics by type and get latest values
        const metricsByType = analyticsData.reduce((acc, item) => {
          if (!acc[item.metric_type] || new Date(item.metric_date) > new Date(acc[item.metric_type].metric_date)) {
            acc[item.metric_type] = item;
          }
          return acc;
        }, {});
        
        // Update KPIs with actual data
        if (metricsByType.revenue) {
          kpis.revenue.value = parseFloat(metricsByType.revenue.metric_value) || kpis.revenue.value;
        }
        if (metricsByType.customers) {
          kpis.customers.value = parseInt(metricsByType.customers.metric_value) || kpis.customers.value;
        }
        if (metricsByType.conversion_rate) {
          kpis.conversionRate.value = parseFloat(metricsByType.conversion_rate.metric_value) || kpis.conversionRate.value;
        }
        if (metricsByType.churn_rate) {
          kpis.churnRate.value = parseFloat(metricsByType.churn_rate.metric_value) || kpis.churnRate.value;
        }
        
        // Update live data from processed_data if available
        const latestRecord = analyticsData[0];
        if (latestRecord?.processed_data) {
          setLiveData(prev => ({
            ...prev,
            ...latestRecord.processed_data,
            lastUpdated: latestRecord.created_at || new Date().toISOString()
          }));
        }
      } else {
        // Create default analytics data using the correct schema
        const defaultMetrics = [
          {
            user_id: user.id,
            metric_type: 'revenue',
            metric_value: 125000,
            metric_date: new Date().toISOString().split('T')[0],
            time_period: 'monthly',
            processed_data: { ...liveData }
          },
          {
            user_id: user.id,
            metric_type: 'customers',
            metric_value: 2847,
            metric_date: new Date().toISOString().split('T')[0],
            time_period: 'monthly'
          },
          {
            user_id: user.id,
            metric_type: 'conversion_rate',
            metric_value: 3.2,
            metric_date: new Date().toISOString().split('T')[0],
            time_period: 'monthly'
          },
          {
            user_id: user.id,
            metric_type: 'churn_rate',
            metric_value: 5.8,
            metric_date: new Date().toISOString().split('T')[0],
            time_period: 'monthly'
          }
        ];
        
        const { error: createError } = await supabase
          .from('analytics_data')
          .insert(defaultMetrics);
        
        if (createError) {
          console.warn('Error creating default analytics data:', createError);
          // Don't throw, just log and continue with defaults
        }
      }
      
      // Update dashboard data with processed KPIs
      setDashboardData(prev => ({
        ...prev,
        kpis
      }));
      
      // Fetch recent activity from implementation tracking
      try {
        const { data: activityData, error: activityError } = await supabase
          .from('implementation_tracking')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);
        
        if (activityError && activityError.code !== 'PGRST116') {
          console.warn('Error fetching activity data:', activityError);
          // Use default activity data
          setDashboardData(prev => ({
            ...prev,
            recentActivity: [
              {
                id: '1',
                type: 'system',
                message: 'Dashboard initialized',
                timestamp: new Date().toISOString()
              }
            ]
          }));
        } else if (activityData && activityData.length > 0) {
          const activities = activityData.map(item => ({
            id: item.id,
            type: item.feature_type || 'system',
            message: item.status || 'Activity recorded',
            timestamp: item.created_at
          }));
          
          setDashboardData(prev => ({
            ...prev,
            recentActivity: activities
          }));
        } else {
          // No activity data, set default
          setDashboardData(prev => ({
            ...prev,
            recentActivity: [
              {
                id: '1',
                type: 'system',
                message: 'Welcome to IBIAS Dashboard',
                timestamp: new Date().toISOString()
              }
            ]
          }));
        }
      } catch (activityError) {
        console.warn('Failed to fetch activity data:', activityError);
        // Set default activity data on error
        setDashboardData(prev => ({
          ...prev,
          recentActivity: [
            {
              id: '1',
              type: 'system',
              message: 'Dashboard loaded with default data',
              timestamp: new Date().toISOString()
            }
          ]
        }));
      }
      
      // Fetch integrations
      try {
        const { data: integrationsData, error: integrationsError } = await supabase
          .from('store_integrations')
          .select('*')
          .eq('user_id', user.id);
        
        if (integrationsError && integrationsError.code !== 'PGRST116') {
          console.warn('Error fetching integrations:', integrationsError);
          // Set empty integrations array
          setIntegrations([]);
        } else if (integrationsData && integrationsData.length > 0) {
          const userIntegrations = integrationsData.map(integration => ({
            id: integration.platform,
            name: integration.platform.charAt(0).toUpperCase() + integration.platform.slice(1),
            status: integration.status || 'inactive',
            lastSync: integration.last_sync
          }));
          setIntegrations(userIntegrations);
        } else {
          // No integrations found
          setIntegrations([]);
        }
      } catch (integrationsError) {
        console.warn('Failed to fetch integrations:', integrationsError);
        setIntegrations([]);
      }
      
    } catch (error) {
      console.error('Critical error in fetchDashboardData:', error);
      errorHandler.captureError(error, { context: 'fetchDashboardData', userId: user?.id });
      
      // Provide fallback data even on critical errors
      setDashboardData(prev => ({
        ...prev,
        kpis: {
          revenue: { value: 125000, change: 12, trend: 'up' },
          customers: { value: 2847, change: 8, trend: 'up' },
          conversionRate: { value: 3.2, change: -2, trend: 'down' },
          churnRate: { value: 5.8, change: -1, trend: 'down' }
        },
        recentActivity: [
          {
            id: '1',
            type: 'system',
            message: 'Dashboard loaded with demo data',
            timestamp: new Date().toISOString()
          }
        ]
      }));
      
      setIntegrations([]);
      
      // Provide more specific error messages
      if (error.code === '42501') { // Permission denied in PostgreSQL
        setError('Database permission denied. Using demo data.');
        console.warn('Database permission denied. Make sure RLS policies allow authenticated users to access their own data.');
      } else if (error.message?.includes('Failed to fetch')) {
        setError('Network connection issue. Using cached data.');
        console.warn('Network error detected, dashboard running in offline mode');
      } else {
        setError('Dashboard loaded with demo data');
        console.warn('Using fallback data due to database error');
      }
    } finally {
      setIsLoading(false);
      performanceMonitor.endTiming('fetch-dashboard-data', startTime);
    }
  }, [user, liveData]);

  // Load dashboard data when user changes
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  // Update dashboard data in Supabase
  const updateDashboardData = useCallback(async (updates) => {
    if (!user) return;
    
    const startTime = performanceMonitor.startTiming('update-dashboard-data');
    setIsLoading(true);
    
    try {
      // Update local state
      setDashboardData(prev => {
        const newData = { 
          ...prev, 
          ...updates,
          lastUpdated: new Date().toISOString()
        };
        
        // Update analytics data in Supabase
        const analyticsUpdate = {
          user_id: user.id,
          revenue: newData.kpis?.revenue?.value || liveData.revenue,
          customers: newData.kpis?.customers?.value || liveData.customers,
          conversion_rate: newData.kpis?.conversionRate?.value || liveData.conversionRate,
          churn_rate: newData.kpis?.churnRate?.value || liveData.churnRate,
          live_data: liveData,
          updated_at: new Date().toISOString()
        };
        
        supabase
          .from('analytics_data')
          .upsert([analyticsUpdate])
          .then(({ error }) => {
            if (error) {
              console.error('Error updating analytics data:', error);
              toast.error('Failed to save dashboard updates');
            }
          });
        
        return newData;
      });
      
    } catch (error) {
      errorHandler.captureError(error, { 
        context: 'updateDashboardData', 
        userId: user.id,
        updates
      });
      
      if (error.code === '42501') {
        setError('Permission denied. Please check your database permissions.');
        toast.error('Permission denied when updating dashboard.');
      } else {
        setError('Failed to update dashboard data');
        toast.error('Failed to update dashboard data');
      }
      console.error('Error updating dashboard data:', error);
    } finally {
      setIsLoading(false);
      performanceMonitor.endTiming('update-dashboard-data', startTime);
    }
  }, [user, liveData]);

  // Update live data
  const updateLiveData = useCallback((updates) => {
    setLiveData(prev => {
      const updated = { ...prev, ...updates, lastUpdated: new Date().toISOString() };
      localStorage.setItem('ibias_live_data', JSON.stringify(updated));
      
      // If user is logged in, also update in Supabase
      if (user) {
        supabase
          .from('analytics_data')
          .upsert([{
            user_id: user.id,
            live_data: updated,
            updated_at: new Date().toISOString()
          }])
          .then(({ error }) => {
            if (error) console.error('Error updating live data in Supabase:', error);
          });
      }
      
      return updated;
    });
  }, [user]);

  // Memoized widget update function
  const updateWidget = useCallback((widgetId, updates) => {
    setDashboardData(prev => {
      const updatedWidgets = prev.widgets.map(widget => 
        widget.id === widgetId ? { ...widget, ...updates } : widget
      );
      
      const newData = {
        ...prev,
        widgets: updatedWidgets
      };
      
      // If user is logged in, also update in Supabase
      if (user) {
        supabase
          .from('analytics_data')
          .upsert([{
            user_id: user.id,
            widgets: updatedWidgets,
            updated_at: new Date().toISOString()
          }])
          .then(({ error }) => {
            if (error) console.error('Error updating widgets in Supabase:', error);
          });
      }
      
      return newData;
    });
  }, [user]);

  // Add notification
  const addNotification = useCallback((notification) => {
    const newNotification = { 
      id: Date.now(), 
      timestamp: new Date().toISOString(), 
      ...notification 
    };
    
    setDashboardData(prev => {
      const updatedNotifications = [
        newNotification,
        ...prev.notifications.slice(0, 9)
      ];
      
      // If user is logged in, also update in Supabase
      if (user) {
        // Add to analytics data
        supabase
          .from('analytics_data')
          .upsert([{
            user_id: user.id,
            notifications: updatedNotifications,
            updated_at: new Date().toISOString()
          }])
          .then(({ error }) => {
            if (error) console.error('Error updating notifications in Supabase:', error);
          });
      }
      
      return {
        ...prev,
        notifications: updatedNotifications
      };
    });
  }, [user]);

  // Connect integration
  const connectIntegration = useCallback(async (integrationId) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('store_integrations')
        .upsert([{
          user_id: user.id,
          platform: integrationId,
          status: 'connected',
          last_sync: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select();
      
      if (error) throw error;
      
      const newIntegrations = integrations.map(integration => 
        integration.id === integrationId 
          ? { ...integration, status: 'connected', lastSync: new Date().toISOString() }
          : integration
      );
      
      // If the integration doesn't exist in the array, add it
      if (!newIntegrations.find(i => i.id === integrationId)) {
        newIntegrations.push({
          id: integrationId,
          name: integrationId.charAt(0).toUpperCase() + integrationId.slice(1),
          status: 'connected',
          lastSync: new Date().toISOString()
        });
      }
      
      setIntegrations(newIntegrations);
      toast.success(`${integrationId} connected successfully`);
      return true;
    } catch (error) {
      console.error('Error connecting integration:', error);
      toast.error('Failed to connect integration');
      return false;
    }
  }, [user, integrations]);

  // Disconnect integration
  const disconnectIntegration = useCallback(async (integrationId) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('store_integrations')
        .update({
          status: 'disconnected',
          last_sync: null,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .eq('platform', integrationId);
      
      if (error) throw error;
      
      const newIntegrations = integrations.map(integration => 
        integration.id === integrationId 
          ? { ...integration, status: 'disconnected', lastSync: null }
          : integration
      );
      
      setIntegrations(newIntegrations);
      toast.success(`${integrationId} disconnected successfully`);
      return true;
    } catch (error) {
      console.error('Error disconnecting integration:', error);
      toast.error('Failed to disconnect integration');
      return false;
    }
  }, [user, integrations]);

  // Get KPI data (memoized)
  const getKPIData = memoize((kpiId) => {
    return dashboardData.kpis[kpiId] || null;
  });

  const value = {
    dashboardData,
    setDashboardData,
    liveData,
    updateLiveData,
    integrations,
    updateWidget,
    addNotification,
    connectIntegration,
    disconnectIntegration,
    isLoading,
    error,
    fetchDashboardData,
    updateDashboardData,
    getKPIData
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};