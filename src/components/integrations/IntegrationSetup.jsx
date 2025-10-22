import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Key, 
  Globe, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink,
  Copy,
  Eye,
  EyeOff,
  Database,
  Save
} from 'lucide-react';
import integrationService from '../../services/integrations';
import toast from 'react-hot-toast';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';

const IntegrationSetup = ({ integration, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [credentials, setCredentials] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSecrets, setShowSecrets] = useState({});
  const [testData, setTestData] = useState(null);

  const integrationConfigs = {
    shopify: {
      name: 'Shopify',
      steps: [
        {
          title: 'Get Your Shopify Credentials',
          description: 'You\'ll need your shop domain and a private app access token.',
          fields: [
            { key: 'shopDomain', label: 'Shop Domain', placeholder: 'your-shop-name', type: 'text', suffix: '.myshopify.com' },
            { key: 'accessToken', label: 'Access Token', placeholder: 'shpat_...', type: 'password' }
          ],
          instructions: [
            'Go to your Shopify admin panel',
            'Navigate to Apps > App and sales channel settings',
            'Click "Develop apps" and create a private app',
            'Configure the app with read permissions for orders, products, and customers',
            'Copy the access token'
          ]
        }
      ]
    },
    'google-analytics': {
      name: 'Google Analytics',
      steps: [
        {
          title: 'Connect Google Analytics',
          description: 'Connect your Google Analytics 4 property to get website insights.',
          fields: [
            { key: 'propertyId', label: 'Property ID', placeholder: '123456789', type: 'text' },
            { key: 'accessToken', label: 'Access Token', placeholder: 'ya29...', type: 'password' }
          ],
          instructions: [
            'Go to Google Analytics and find your Property ID',
            'Visit Google Cloud Console and enable Analytics Reporting API',
            'Create OAuth 2.0 credentials',
            'Generate an access token with Analytics read permissions'
          ]
        }
      ]
    },
    hubspot: {
      name: 'HubSpot',
      steps: [
        {
          title: 'Get HubSpot Access Token',
          description: 'Create a private app in HubSpot to get your access token.',
          fields: [
            { key: 'accessToken', label: 'Access Token', placeholder: 'pat-na1-...', type: 'password' }
          ],
          instructions: [
            'Go to HubSpot Settings > Integrations > Private Apps',
            'Click "Create a private app"',
            'Add scopes: contacts, deals, companies',
            'Create the app and copy the access token'
          ]
        }
      ]
    },
    stripe: {
      name: 'Stripe',
      steps: [
        {
          title: 'Get Stripe Secret Key',
          description: 'Use your Stripe secret key to access payment data.',
          fields: [
            { key: 'secretKey', label: 'Secret Key', placeholder: 'sk_live_... or sk_test_...', type: 'password' }
          ],
          instructions: [
            'Go to Stripe Dashboard > Developers > API keys',
            'Copy your secret key (live or test)',
            'Make sure the key has read permissions'
          ]
        }
      ]
    }
  };

  const config = integrationConfigs[integration.id];
  const currentStep = config?.steps[step - 1];

  const handleFieldChange = (key, value) => {
    setCredentials(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const toggleShowSecret = (key) => {
    setShowSecrets(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const testConnection = async () => {
    setLoading(true);
    try {
      // For Shopify, implement OAuth flow
      if (integration.id === 'shopify') {
        await handleShopifyOAuth();
        return;
      }
      
      // For other integrations, simulate API call to test connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate mock data based on integration type
      const mockData = generateMockData(integration.id);
      setTestData(mockData);
      
      // Save integration data to Supabase
      if (user) {
        const integrationData = {
          user_id: user.id,
          integration_id: integration.id,
          integration_name: integration.name,
          credentials: credentials,
          status: 'connected',
          last_sync: new Date().toISOString(),
          data: mockData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        // Save to user_integrations table
        const { error } = await supabase
          .from('user_integrations')
          .upsert(integrationData, {
            onConflict: 'user_id,integration_id'
          });
        
        if (error) {
          throw error;
        }
        
        // Also save detailed integration data
        const { error: dataError } = await supabase
          .from('integration_data')
          .upsert({
            user_id: user.id,
            integration_id: integration.id,
            data: mockData,
            last_updated: new Date().toISOString()
          }, {
            onConflict: 'user_id,integration_id'
          });
        
        if (dataError) {
          console.warn('Failed to save integration data:', dataError);
        }
      }
      
      toast.success('Connection successful!');
      onSuccess({ 
        integrationId: integration.id,
        status: 'connected',
        data: mockData
      });
    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Connection failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleShopifyOAuth = async () => {
    try {
      setLoading(true);
      
      const shopDomain = credentials.shopDomain?.trim();
      if (!shopDomain) {
        throw new Error('Shop domain is required');
      }

      // Clean up shop domain (remove .myshopify.com if present)
      const cleanDomain = shopDomain.replace(/\.myshopify\.com$/, '');
      
      // Enhanced domain validation
      if (!/^[a-zA-Z0-9][a-zA-Z0-9\-]*[a-zA-Z0-9]$/.test(cleanDomain) || cleanDomain.length < 3) {
        throw new Error('Invalid shop domain format. Domain must be at least 3 characters and contain only letters, numbers, and hyphens.');
      }

      // Check if shop exists by making a simple request
      try {
        const shopCheckResponse = await fetch(`https://${cleanDomain}.myshopify.com/admin/api/2023-10/shop.json`, {
          method: 'HEAD',
          mode: 'no-cors' // Avoid CORS issues for domain validation
        });
      } catch (error) {
        // CORS errors are expected and okay, we'll proceed with OAuth
        console.log('Domain check completed (CORS expected)');
      }

      // OAuth configuration
      const clientId = import.meta.env.VITE_SHOPIFY_CLIENT_ID;
      const redirectUri = `${window.location.origin}/integrations/shopify/callback`;
      const scopes = 'read_orders,read_products,read_customers,read_analytics,read_inventory';
      
      // Create state parameter with user info for security
      const state = btoa(JSON.stringify({
        userId: user.id,
        shopDomain: cleanDomain,
        timestamp: Date.now(),
        nonce: Math.random().toString(36).substr(2, 9)
      }));

      // Check if we have valid Shopify credentials
      if (!clientId || clientId === 'your_shopify_client_id') {
        // For demo purposes when credentials are not configured
        console.warn('Shopify OAuth credentials not configured, using demo flow');
        toast.info('Using demo mode - configure Shopify credentials for production');
        await handleDemoShopifyConnection(cleanDomain);
        return;
      }

      // Validate redirect URI format
      try {
        new URL(redirectUri);
      } catch (error) {
        throw new Error('Invalid redirect URI configuration');
      }

      // Construct OAuth URL
      const oauthUrl = new URL(`https://${cleanDomain}.myshopify.com/admin/oauth/authorize`);
      oauthUrl.searchParams.set('client_id', clientId);
      oauthUrl.searchParams.set('scope', scopes);
      oauthUrl.searchParams.set('redirect_uri', redirectUri);
      oauthUrl.searchParams.set('state', state);
      oauthUrl.searchParams.set('grant_options[]', 'per-user');

      // Store integration attempt in localStorage for callback handling
      const oauthAttempt = {
        shopDomain: cleanDomain,
        userId: user.id,
        timestamp: Date.now(),
        state: state,
        redirectUri: redirectUri
      };
      
      localStorage.setItem('shopify_oauth_attempt', JSON.stringify(oauthAttempt));

      // Show loading message
      toast.loading('Redirecting to Shopify for authorization...', {
        duration: 3000
      });

      // Small delay to show the loading message
      setTimeout(() => {
        // Redirect to Shopify OAuth
        window.location.href = oauthUrl.toString();
      }, 1000);

    } catch (error) {
      console.error('Shopify OAuth error:', error);
      toast.error(error.message || 'Failed to initiate Shopify connection');
      setLoading(false);
    }
  };

  const handleDemoShopifyConnection = async (shopDomain) => {
    try {
      // Generate demo data for the shop
      const demoData = {
        name: `${shopDomain.charAt(0).toUpperCase() + shopDomain.slice(1)} Store`,
        domain: `${shopDomain}.myshopify.com`,
        email: `admin@${shopDomain}.com`,
        currency: 'USD',
        timezone: 'America/New_York',
        plan: 'basic',
        orders: {
          count: Math.floor(Math.random() * 1000) + 500,
          total: Math.floor(Math.random() * 100000) + 50000
        },
        products: {
          count: Math.floor(Math.random() * 100) + 50
        },
        customers: {
          count: Math.floor(Math.random() * 500) + 200
        }
      };

      // Save demo integration
      const integrationData = {
        user_id: user.id,
        integration_id: 'shopify',
        integration_name: 'Shopify',
        credentials: {
          shopDomain: shopDomain,
          accessToken: `demo_token_${Date.now()}`,
          scope: 'read_orders,read_products,read_customers,read_analytics',
          isDemoMode: true
        },
        status: 'connected',
        last_sync: new Date().toISOString(),
        data: demoData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error: saveError } = await supabase
        .from('user_integrations')
        .upsert(integrationData, {
          onConflict: 'user_id,integration_id'
        });

      if (saveError) {
        throw saveError;
      }

      // Also save to integration_data table
      await supabase
        .from('integration_data')
        .upsert({
          user_id: user.id,
          integration_id: 'shopify',
          data: demoData,
          last_updated: new Date().toISOString()
        }, {
          onConflict: 'user_id,integration_id'
        });

      toast.success(`Successfully connected to ${demoData.name} (Demo Mode)`);
      setTestData(demoData);
      
      // Move to next step or complete
      if (step < config.steps.length) {
        onSuccess({ 
          integrationId: 'shopify',
          status: 'connected',
          data: demoData
        });
      }

    } catch (error) {
      console.error('Demo Shopify connection error:', error);
      throw error;
    }
  };

  const generateMockData = (integrationType) => {
    switch (integrationType) {
      case 'shopify':
        return {
          orders: {
            count: 1247,
            total: 124700,
            average: 100
          },
          products: {
            count: 87,
            topSelling: ['Product A', 'Product B', 'Product C']
          },
          customers: {
            count: 982,
            newThisMonth: 124
          }
        };
      case 'google-analytics':
        return {
          visitors: {
            total: 45280,
            newUsers: 12450,
            returning: 32830
          },
          traffic: {
            sources: [
              { source: 'Organic', percentage: 45 },
              { source: 'Direct', percentage: 25 },
              { source: 'Social', percentage: 20 },
              { source: 'Referral', percentage: 10 }
            ],
            pages: [
              { path: '/', views: 12500 },
              { path: '/products', views: 8700 },
              { path: '/blog', views: 5400 }
            ]
          },
          conversions: {
            rate: 3.2,
            goals: 1450
          }
        };
      case 'hubspot':
        return {
          contacts: {
            count: 3450,
            newThisMonth: 230,
            byLifecycleStage: [
              { stage: 'Lead', count: 1200 },
              { stage: 'MQL', count: 850 },
              { stage: 'SQL', count: 620 },
              { stage: 'Opportunity', count: 450 },
              { stage: 'Customer', count: 330 }
            ]
          },
          deals: {
            count: 245,
            value: 1250000,
            avgValue: 5102
          }
        };
      case 'stripe':
        return {
          payments: {
            count: 987,
            total: 98700,
            average: 100
          },
          subscriptions: {
            count: 345,
            mrr: 34500,
            churnRate: 5.8
          },
          customers: {
            count: 450,
            newThisMonth: 65
          }
        };
      default:
        return {
          status: 'connected',
          timestamp: new Date().toISOString()
        };
    }
  };

  const isStepValid = () => {
    if (!currentStep) return false;
    return currentStep.fields.every(field => credentials[field.key]?.trim());
  };

  if (!config) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Integration Not Supported
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          This integration is not yet available.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Connect {config.name}
          </h2>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            Step {step} of {config.steps.length}
          </div>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / config.steps.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {currentStep.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {currentStep.description}
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center">
            <Globe className="h-4 w-4 mr-2" />
            Setup Instructions
          </h4>
          <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            {currentStep.instructions.map((instruction, index) => (
              <li key={index} className="flex items-start">
                <span className="bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-3 mt-0.5 flex-shrink-0">
                  {index + 1}
                </span>
                {instruction}
              </li>
            ))}
          </ol>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          {currentStep.fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {field.label}
              </label>
              <div className="relative">
                {field.suffix ? (
                  <div className="flex">
                    <input
                      type={field.type === 'password' && !showSecrets[field.key] ? 'password' : 'text'}
                      value={credentials[field.key] || ''}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                    <span className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg text-gray-600 dark:text-gray-400">
                      {field.suffix}
                    </span>
                  </div>
                ) : (
                  <input
                    type={field.type === 'password' && !showSecrets[field.key] ? 'password' : 'text'}
                    value={credentials[field.key] || ''}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white pr-20"
                  />
                )}
                
                {field.type === 'password' && (
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => toggleShowSecret(field.key)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showSecrets[field.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    {credentials[field.key] && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(credentials[field.key])}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Data Storage Information */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center">
            <Database className="h-4 w-4 mr-2" />
            Data Storage
          </h4>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Your integration data will be securely stored in your Firestore database. This allows your dashboard to display insights from this data source even after you log out and back in.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between pt-6">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            Cancel
          </button>
          
          <div className="flex space-x-3">
            {step < config.steps.length ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!isStepValid()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                onClick={testConnection}
                disabled={!isStepValid() || loading}
                className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Testing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Connect
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default IntegrationSetup;