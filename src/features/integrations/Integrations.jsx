import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plug, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  Settings, 
  Trash2,
  RefreshCw,
  ExternalLink,
  Search,
  Filter,
  Zap,
  Clock,
  TrendingUp,
  Shield,
  Star,
  Database,
  Save
} from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import IntegrationSetup from '../../components/integrations/IntegrationSetup';
import toast from 'react-hot-toast';
import { supabase } from '../../services/supabase';

const Integrations = () => {
  const { integrations, connectIntegration, disconnectIntegration } = useDashboard();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [connecting, setConnecting] = useState(null);
  const [showSetup, setShowSetup] = useState(null);
  const [savedIntegrations, setSavedIntegrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load saved integrations from Supabase
    const loadIntegrations = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        const { data: integrationData, error } = await supabase
          .from('user_integrations')
          .select('*')
          .eq('user_id', user.id);
        
        if (integrationData && !error) {
          setSavedIntegrations(integrationData.map(item => ({
            id: item.integration_id,
            name: item.integration_name,
            status: item.status,
            lastSync: item.last_sync
          })));
        } else if (error && error.code === 'PGRST116') {
          // No data found, create default integrations
          const defaultIntegrations = [
            { id: 'shopify', name: 'Shopify', status: 'disconnected', lastSync: null },
            { id: 'google-analytics', name: 'Google Analytics', status: 'disconnected', lastSync: null },
            { id: 'hubspot', name: 'HubSpot', status: 'disconnected', lastSync: null }
          ];
          
          // Insert default integrations
          const { error: insertError } = await supabase
            .from('user_integrations')
            .insert(defaultIntegrations.map(integration => ({
              user_id: user.id,
              integration_id: integration.id,
              integration_name: integration.name,
              status: integration.status,
              last_sync: integration.lastSync
            })));
          
          if (!insertError) {
            setSavedIntegrations(defaultIntegrations);
          }
        }
      } catch (error) {
        console.error('Error loading integrations:', error);
        toast.error('Failed to load integrations');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadIntegrations();
  }, [user]);

  const availableIntegrations = [
    {
      id: 'shopify',
      name: 'Shopify',
      description: 'Connect your Shopify store for comprehensive e-commerce analytics and insights',
      category: 'E-commerce',
      logo: '🛍️',
      popular: true,
      features: ['Sales tracking', 'Customer analytics', 'Inventory management', 'Order processing'],
      pricing: 'Free',
      setupTime: '5 min',
      dataPoints: '50+ metrics'
    },
    {
      id: 'woocommerce',
      name: 'WooCommerce',
      description: 'Import comprehensive data from your WordPress WooCommerce store',
      category: 'E-commerce',
      logo: '🛒',
      features: ['Order tracking', 'Customer data', 'Product analytics', 'Revenue reports'],
      pricing: 'Free',
      setupTime: '10 min',
      dataPoints: '40+ metrics'
    },
    {
      id: 'google-analytics',
      name: 'Google Analytics',
      description: 'Import website traffic, user behavior, and conversion data',
      category: 'Analytics',
      logo: '📊',
      popular: true,
      features: ['Traffic analysis', 'Conversion tracking', 'User behavior', 'Goal tracking'],
      pricing: 'Free',
      setupTime: '3 min',
      dataPoints: '100+ metrics'
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      description: 'Connect your HubSpot CRM for comprehensive customer insights',
      category: 'CRM',
      logo: '🎯',
      features: ['Contact management', 'Deal tracking', 'Email analytics', 'Lead scoring'],
      pricing: 'Free',
      setupTime: '5 min',
      dataPoints: '60+ metrics'
    },
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Payment processing analytics and financial insights',
      category: 'Payments',
      logo: '💳',
      features: ['Payment data', 'Revenue tracking', 'Customer billing', 'Subscription metrics'],
      pricing: 'Free',
      setupTime: '3 min',
      dataPoints: '30+ metrics'
    },
    {
      id: 'mailchimp',
      name: 'Mailchimp',
      description: 'Email marketing campaign analytics and subscriber insights',
      category: 'Marketing',
      logo: '📧',
      features: ['Campaign performance', 'Subscriber analytics', 'Open rates', 'Click tracking'],
      pricing: 'Free',
      setupTime: '5 min',
      dataPoints: '25+ metrics'
    },
    {
      id: 'facebook-ads',
      name: 'Facebook Ads',
      description: 'Social media advertising performance and audience insights',
      category: 'Advertising',
      logo: '📱',
      features: ['Ad performance', 'Audience insights', 'ROI tracking', 'Campaign analytics'],
      pricing: 'Free',
      setupTime: '7 min',
      dataPoints: '35+ metrics'
    },
    {
      id: 'google-ads',
      name: 'Google Ads',
      description: 'Search and display advertising analytics with keyword insights',
      category: 'Advertising',
      logo: '🔍',
      features: ['Keyword performance', 'Ad spend tracking', 'Conversion data', 'Quality scores'],
      pricing: 'Free',
      setupTime: '5 min',
      dataPoints: '45+ metrics'
    },
    {
      id: 'salesforce',
      name: 'Salesforce',
      description: 'Enterprise CRM data and sales pipeline analytics',
      category: 'CRM',
      logo: '☁️',
      features: ['Sales pipeline', 'Lead management', 'Opportunity tracking', 'Team performance'],
      pricing: 'Pro',
      setupTime: '10 min',
      dataPoints: '80+ metrics'
    },
    {
      id: 'quickbooks',
      name: 'QuickBooks',
      description: 'Financial data and accounting insights for your business',
      category: 'Finance',
      logo: '💰',
      features: ['Financial reports', 'Cash flow', 'Expense tracking', 'Tax preparation'],
      pricing: 'Pro',
      setupTime: '8 min',
      dataPoints: '40+ metrics'
    }
  ];

  const categories = [...new Set(availableIntegrations.map(i => i.category))];

  const handleConnect = async (integrationId) => {
    setShowSetup(availableIntegrations.find(i => i.id === integrationId));
  };

  const handleSetupSuccess = async (data) => {
    try {
      setConnecting(data.integrationId);
      
      // Update local state
      const updatedIntegrations = savedIntegrations.map(integration => 
        integration.id === data.integrationId 
          ? { ...integration, status: 'connected', lastSync: new Date() }
          : integration
      );
      
      // If the integration doesn't exist in the array, add it
      if (!updatedIntegrations.find(i => i.id === data.integrationId)) {
        const newIntegration = availableIntegrations.find(i => i.id === data.integrationId);
        if (newIntegration) {
          updatedIntegrations.push({
            id: newIntegration.id,
            name: newIntegration.name,
            status: 'connected',
            lastSync: new Date()
          });
        }
      }
      
      setSavedIntegrations(updatedIntegrations);
      
      // Save to Supabase
      if (user) {
        // Update or insert integration status
        const { error } = await supabase
          .from('user_integrations')
          .upsert({
            user_id: user.id,
            integration_id: data.integrationId,
            integration_name: availableIntegrations.find(i => i.id === data.integrationId)?.name || data.integrationId,
            status: 'connected',
            last_sync: new Date().toISOString()
          });
        
        if (error) {
          console.error('Error saving integration:', error);
        }
      }
      
      // Call the context method
      connectIntegration(data.integrationId);
      
      setShowSetup(null);
      toast.success(`Successfully connected ${data.integrationId}!`);
    } catch (error) {
      console.error('Error connecting integration:', error);
      toast.error('Failed to connect integration');
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (integrationId) => {
    try {
      // Update local state
      const updatedIntegrations = savedIntegrations.map(integration => 
        integration.id === integrationId 
          ? { ...integration, status: 'disconnected', lastSync: null }
          : integration
      );
      
      setSavedIntegrations(updatedIntegrations);
      
      // Save to Supabase
      if (user) {
        const { error } = await supabase
          .from('user_integrations')
          .update({
            status: 'disconnected',
            last_sync: null
          })
          .eq('user_id', user.id)
          .eq('integration_id', integrationId);
        
        if (error) {
          console.error('Error updating integration:', error);
        }
      }
      
      // Call the context method
      disconnectIntegration(integrationId);
      
      toast.success('Integration disconnected successfully');
    } catch (error) {
      console.error('Error disconnecting integration:', error);
      toast.error('Failed to disconnect integration');
    }
  };

  const handleSync = async (integrationId) => {
    try {
      setConnecting(integrationId);
      
      // Simulate data syncing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update last sync time
      const updatedIntegrations = savedIntegrations.map(integration => 
        integration.id === integrationId 
          ? { ...integration, lastSync: new Date() }
          : integration
      );
      
      setSavedIntegrations(updatedIntegrations);
      
      // Save to Supabase
      if (user) {
        const { error } = await supabase
          .from('user_integrations')
          .update({
            last_sync: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .eq('integration_id', integrationId);
        
        if (error) {
          console.error('Error updating sync time:', error);
        }
      }
      
      toast.success('Data synced successfully');
      
      // Simulate saving data to dashboard
      await new Promise(resolve => setTimeout(resolve, 500));
      toast.success('Dashboard updated with new data');
    } catch (error) {
      console.error('Error syncing data:', error);
      toast.error('Failed to sync data');
    } finally {
      setConnecting(null);
    }
  };

  const handleSaveIntegrations = async () => {
    try {
      if (!user) {
        toast.error('You must be logged in to save integrations');
        return;
      }
      
      setIsLoading(true);
      
      // Save to Supabase - upsert all integrations
      const integrationsToSave = savedIntegrations.map(integration => ({
        user_id: user.id,
        integration_id: integration.id,
        integration_name: integration.name,
        status: integration.status,
        last_sync: integration.lastSync
      }));
      
      const { error } = await supabase
        .from('user_integrations')
        .upsert(integrationsToSave);
      
      if (error) {
        throw error;
      }
      
      toast.success('Integrations saved successfully');
    } catch (error) {
      console.error('Error saving integrations:', error);
      toast.error('Failed to save integrations');
    } finally {
      setIsLoading(false);
    }
  };

  const getIntegrationStatus = (integrationId) => {
    const integration = savedIntegrations.find(i => i.id === integrationId);
    return integration?.status || 'disconnected';
  };

  const filteredIntegrations = availableIntegrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || getIntegrationStatus(integration.id) === filterStatus;
    const matchesCategory = filterCategory === 'all' || integration.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const connectedCount = savedIntegrations.filter(i => i.status === 'connected').length;
  const popularIntegrations = availableIntegrations.filter(i => i.popular);

  if (showSetup) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => setShowSetup(null)}
              className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              ← Back to Integrations
            </button>
          </div>
          <IntegrationSetup
            integration={showSetup}
            onClose={() => setShowSetup(null)}
            onSuccess={handleSetupSuccess}
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Enhanced Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  Integrations
                </h1>
                <p className="text-purple-100 text-lg mb-4">
                  Connect your favorite tools and platforms to unlock powerful insights
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {connectedCount} Connected
                  </div>
                  <div className="flex items-center">
                    <Plug className="h-4 w-4 mr-2" />
                    {availableIntegrations.length} Available
                  </div>
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 mr-2" />
                    Enterprise Security
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="text-2xl font-bold">{connectedCount}</div>
                  <div className="text-purple-100 text-sm">Active Integrations</div>
                </div>
                
                <button
                  onClick={handleSaveIntegrations}
                  disabled={isLoading}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Save Changes
                </button>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full"></div>
        </div>

        {/* Data Storage Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4"
        >
          <div className="flex items-start">
            <Database className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-1">Integration Data Storage</h4>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                All integration connections are securely stored in your Supabase database. When you connect an integration, 
                the data is processed and saved to your dashboard. You can sync data at any time to refresh your analytics.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Popular Integrations */}
        {popularIntegrations.length > 0 && (
          <div>
            <div className="flex items-center mb-6">
              <Star className="h-5 w-5 text-yellow-500 mr-2" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Popular Integrations</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularIntegrations.map((integration, index) => {
                const isConnected = getIntegrationStatus(integration.id) === 'connected';
                
                return (
                  <motion.div
                    key={integration.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300 relative group"
                  >
                    <div className="absolute top-4 right-4">
                      <span className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 text-xs px-2 py-1 rounded-full font-medium">
                        Popular
                      </span>
                    </div>
                    
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="text-3xl mr-3">{integration.logo}</div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {integration.name}
                          </h3>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {integration.category}
                          </span>
                        </div>
                      </div>
                      
                      {isConnected && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                      {integration.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {integration.setupTime}
                      </span>
                      <span className="flex items-center">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {integration.dataPoints}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        integration.pricing === 'Free' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                      }`}>
                        {integration.pricing}
                      </span>
                    </div>
                    
                    {isConnected ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleSync(integration.id)}
                            disabled={connecting === integration.id}
                            className="flex items-center px-3 py-1 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {connecting === integration.id ? (
                              <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                            ) : (
                              <RefreshCw className="h-4 w-4 mr-1" />
                            )}
                            Sync
                          </button>
                          <button
                            onClick={() => handleDisconnect(integration.id)}
                            disabled={connecting === integration.id}
                            className="flex items-center px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Disconnect
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleConnect(integration.id)}
                        disabled={connecting === integration.id}
                        className="w-full py-2 px-4 rounded-lg font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
                      >
                        {connecting === integration.id ? (
                          <div className="flex items-center justify-center">
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Connecting...
                          </div>
                        ) : (
                          'Connect'
                        )}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="connected">Connected</option>
                <option value="disconnected">Available</option>
              </select>
            </div>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Integration Categories */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((category) => {
            const categoryCount = availableIntegrations.filter(i => i.category === category).length;
            const connectedInCategory = availableIntegrations.filter(i => 
              i.category === category && getIntegrationStatus(i.id) === 'connected'
            ).length;
            
            return (
              <motion.div 
                key={category} 
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow cursor-pointer"
                whileHover={{ y: -2 }}
              >
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{category}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {connectedInCategory}/{categoryCount} connected
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-2">
                  <div 
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${(connectedInCategory / categoryCount) * 100}%` }}
                  ></div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* All Integrations Grid */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">All Integrations</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegrations.map((integration, index) => {
              const isConnected = getIntegrationStatus(integration.id) === 'connected';
              const isConnecting = connecting === integration.id;
              
              return (
                <motion.div
                  key={integration.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="text-3xl mr-3">{integration.logo}</div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {integration.name}
                        </h3>
                        <div className="flex items-center mt-1">
                          <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">
                            {integration.category}
                          </span>
                          {integration.popular && (
                            <span className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 text-xs px-2 py-1 rounded-full">
                              Popular
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      {isConnected ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                    {integration.description}
                  </p>
                  
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Key Features:
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {integration.features.slice(0, 3).map((feature, idx) => (
                        <span
                          key={idx}
                          className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-2 py-1 rounded"
                        >
                          {feature}
                        </span>
                      ))}
                      {integration.features.length > 3 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          +{integration.features.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {integration.setupTime}
                    </span>
                    <span className="flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {integration.dataPoints}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      integration.pricing === 'Free' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                    }`}>
                      {integration.pricing}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    {isConnected ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleSync(integration.id)}
                          disabled={connecting === integration.id}
                          className="flex items-center px-3 py-1 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {connecting === integration.id ? (
                            <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4 mr-1" />
                          )}
                          Sync
                        </button>
                        <button
                          onClick={() => handleDisconnect(integration.id)}
                          disabled={connecting === integration.id}
                          className="flex items-center px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Disconnect
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleConnect(integration.id)}
                        disabled={connecting === integration.id}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {connecting === integration.id ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4 mr-2" />
                            Connect
                          </>
                        )}
                      </button>
                    )}
                    
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {filteredIntegrations.length === 0 && (
          <div className="text-center py-12">
            <Plug className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No integrations found
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Integrations;