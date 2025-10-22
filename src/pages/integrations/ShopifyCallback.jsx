import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ShopifyCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [message, setMessage] = useState('Processing Shopify authorization...');
  const [error, setError] = useState(null);

  // Helper function to create sample Shopify data for demo mode
  const createSampleShopifyData = async (userId, shopDomain) => {
    try {
      const sampleData = [
        {
          user_id: userId,
          integration_type: 'shopify',
          data_type: 'orders',
          data: {
            orders: Array.from({ length: 10 }, (_, i) => ({
              id: 1000 + i,
              order_number: `#${1000 + i}`,
              total_price: (Math.random() * 500 + 50).toFixed(2),
              created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
              financial_status: ['paid', 'pending', 'refunded'][Math.floor(Math.random() * 3)],
              fulfillment_status: ['fulfilled', 'partial', 'unfulfilled'][Math.floor(Math.random() * 3)]
            }))
          },
          synced_at: new Date().toISOString()
        },
        {
          user_id: userId,
          integration_type: 'shopify',
          data_type: 'products',
          data: {
            products: Array.from({ length: 15 }, (_, i) => ({
              id: 2000 + i,
              title: `Product ${i + 1}`,
              vendor: shopDomain,
              product_type: ['Electronics', 'Clothing', 'Home & Garden'][Math.floor(Math.random() * 3)],
              created_at: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
              status: 'active',
              variants: [{
                id: 3000 + i,
                price: (Math.random() * 200 + 10).toFixed(2),
                inventory_quantity: Math.floor(Math.random() * 100)
              }]
            }))
          },
          synced_at: new Date().toISOString()
        }
      ];

      for (const data of sampleData) {
        await supabase.from('integration_data').insert(data);
      }
    } catch (error) {
      console.warn('Failed to create sample Shopify data:', error);
    }
  };

  useEffect(() => {
    const handleCallback = async () => {
      try {
        setStatus('processing');
        
        // Get URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const error = urlParams.get('error');
        const errorDescription = urlParams.get('error_description');

        // Handle OAuth errors
        if (error) {
          const errorMsg = errorDescription || `OAuth error: ${error}`;
          if (error === 'access_denied') {
            throw new Error('Authorization was denied. Please try again and grant the required permissions.');
          }
          throw new Error(errorMsg);
        }

        if (!code || !state) {
          throw new Error('Missing authorization code or state parameter');
        }

        // Decode and validate state
        let stateData;
        try {
          stateData = JSON.parse(atob(state));
        } catch (error) {
          throw new Error('Invalid state parameter - possible security issue');
        }

        const { userId, shopDomain, timestamp, nonce } = stateData;
        
        if (!userId || !shopDomain || !timestamp) {
          throw new Error('Invalid state data');
        }

        // Check state timestamp (should be within last 10 minutes)
        const stateAge = Date.now() - timestamp;
        if (stateAge > 10 * 60 * 1000) {
          throw new Error('Authorization request has expired. Please try again.');
        }

        // Verify user is authenticated and matches state
        if (!user || user.id !== userId) {
          throw new Error('User authentication mismatch - please log in again');
        }

        // Verify against stored OAuth attempt
        const storedAttempt = localStorage.getItem('shopify_oauth_attempt');
        if (storedAttempt) {
          try {
            const attemptData = JSON.parse(storedAttempt);
            if (attemptData.state !== state) {
              throw new Error('State mismatch - possible security issue');
            }
          } catch (error) {
            console.warn('Could not verify stored OAuth attempt:', error);
          }
          // Clean up stored attempt
          localStorage.removeItem('shopify_oauth_attempt');
        }

        // Exchange code for access token
        const clientId = import.meta.env.VITE_SHOPIFY_CLIENT_ID;
        const clientSecret = import.meta.env.VITE_SHOPIFY_CLIENT_SECRET;
        
        let accessToken;
        let storeInfo;
        let scope;

        if (!clientId || !clientSecret || clientId === 'your_shopify_client_id') {
          // Demo mode - simulate successful OAuth
          console.warn('Using demo mode for Shopify OAuth');
          accessToken = `demo_token_${Date.now()}_${nonce}`;
          scope = 'read_orders,read_products,read_customers,read_analytics,read_inventory';
          storeInfo = {
            id: Math.floor(Math.random() * 1000000),
            name: `${shopDomain.charAt(0).toUpperCase() + shopDomain.slice(1)} Store`,
            email: `admin@${shopDomain}.com`,
            domain: `${shopDomain}.myshopify.com`,
            currency: 'USD',
            timezone: 'America/New_York',
            plan_name: 'basic',
            created_at: new Date().toISOString(),
            country_name: 'United States',
            phone: '+1-555-0123',
            address1: '123 Commerce St',
            city: 'New York',
            province: 'NY',
            zip: '10001'
          };
        } else {
          // Real OAuth flow
          const tokenResponse = await fetch(`https://${shopDomain}.myshopify.com/admin/oauth/access_token`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              client_id: clientId,
              client_secret: clientSecret,
              code: code,
            }),
          });

          if (!tokenResponse.ok) {
            const errorText = await tokenResponse.text();
            throw new Error(`Failed to exchange code for access token: ${errorText}`);
          }

          const tokenData = await tokenResponse.json();
          accessToken = tokenData.access_token;
          scope = tokenData.scope;

          // Get store information
          const storeResponse = await fetch(`https://${shopDomain}.myshopify.com/admin/api/2023-10/shop.json`, {
            headers: {
              'X-Shopify-Access-Token': accessToken,
              'Content-Type': 'application/json',
            },
          });

          if (!storeResponse.ok) {
            throw new Error('Failed to fetch store information');
          }

          const storeData = await storeResponse.json();
          storeInfo = storeData.shop;
        }

        // Save integration to Supabase
        const integrationData = {
          user_id: userId,
          integration_type: 'shopify',
          status: 'connected',
          credentials: {
            shop_domain: shopDomain,
            access_token: accessToken,
            scope: scope || 'read_orders,read_products,read_customers,read_analytics,read_inventory'
          },
          metadata: {
            store_info: storeInfo,
            connected_at: new Date().toISOString(),
            oauth_completed_at: new Date().toISOString(),
            integration_version: '1.0'
          }
        };

        const { error: saveError } = await supabase
          .from('user_integrations')
          .upsert(integrationData, {
            onConflict: 'user_id,integration_type'
          });

        if (saveError) {
          throw new Error(`Failed to save integration: ${saveError.message}`);
        }

        // Also save to integration_data table for analytics
        const { error: dataError } = await supabase
          .from('integration_data')
          .insert({
            user_id: userId,
            integration_type: 'shopify',
            data_type: 'store_info',
            data: storeInfo,
            synced_at: new Date().toISOString()
          });

        if (dataError) {
          console.warn('Failed to save integration data:', dataError);
        }

        // Trigger initial data sync (in demo mode, create sample data)
        if (clientId === 'your_shopify_client_id' || !clientId) {
          await createSampleShopifyData(userId, shopDomain);
        }

        setStatus('success');
        toast.success(`Shopify store "${storeInfo.name}" connected successfully!`);
        
        // Redirect to integrations page after a short delay
        setTimeout(() => {
          navigate('/integrations?connected=shopify');
        }, 2000);

      } catch (error) {
        console.error('Shopify callback error:', error);
        setMessage(error.message);
        setStatus('error');
        toast.error(error.message || 'Failed to complete Shopify integration');
        
        // Clean up any stored OAuth attempt
        localStorage.removeItem('shopify_oauth_attempt');
        
        // Redirect to integrations page after error
        setTimeout(() => {
          navigate('/integrations?error=shopify_oauth');
        }, 3000);
      }
    };

    handleCallback();
  }, [user, navigate]);

  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader className="h-12 w-12 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-12 w-12 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-12 w-12 text-red-500" />;
      default:
        return <Loader className="h-12 w-12 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'text-blue-600';
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 max-w-md w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mb-6"
        >
          {getStatusIcon()}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`text-2xl font-bold mb-4 ${getStatusColor()}`}
        >
          {status === 'processing' && 'Connecting to Shopify'}
          {status === 'success' && 'Connection Successful!'}
          {status === 'error' && 'Connection Failed'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-600 dark:text-gray-400 mb-6"
        >
          {message}
        </motion.p>

        {status === 'processing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center space-x-2 text-sm text-gray-500 dark:text-gray-400"
          >
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </motion.div>
        )}

        {status === 'success' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-sm text-gray-500 dark:text-gray-400"
          >
            Redirecting to integrations page...
          </motion.p>
        )}

        {status === 'error' && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            onClick={() => navigate('/integrations')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Integrations
          </motion.button>
        )}
      </motion.div>
    </div>
  );
};

export default ShopifyCallback;