import dataProcessor from './dataProcessor';

class IntegrationService {
  constructor() {
    this.integrations = new Map();
    this.setupIntegrations();
  }

  setupIntegrations() {
    // Shopify Integration
    this.integrations.set('shopify', {
      name: 'Shopify',
      authenticate: this.authenticateShopify.bind(this),
      fetchData: this.fetchShopifyData.bind(this),
      webhookHandler: this.handleShopifyWebhook.bind(this)
    });

    // Google Analytics Integration
    this.integrations.set('google-analytics', {
      name: 'Google Analytics',
      authenticate: this.authenticateGA.bind(this),
      fetchData: this.fetchGAData.bind(this),
      webhookHandler: null
    });

    // HubSpot Integration
    this.integrations.set('hubspot', {
      name: 'HubSpot',
      authenticate: this.authenticateHubSpot.bind(this),
      fetchData: this.fetchHubSpotData.bind(this),
      webhookHandler: this.handleHubSpotWebhook.bind(this)
    });

    // Stripe Integration
    this.integrations.set('stripe', {
      name: 'Stripe',
      authenticate: this.authenticateStripe.bind(this),
      fetchData: this.fetchStripeData.bind(this),
      webhookHandler: this.handleStripeWebhook.bind(this)
    });
  }

  async connectIntegration(integrationId, credentials) {
    try {
      const integration = this.integrations.get(integrationId);
      if (!integration) {
        throw new Error(`Integration ${integrationId} not found`);
      }

      // Authenticate with the service
      const authResult = await integration.authenticate(credentials);
      if (!authResult.success) {
        throw new Error(authResult.error);
      }

      // Store credentials securely (in production, encrypt these)
      const connectionData = {
        integrationId,
        credentials: authResult.credentials,
        connectedAt: new Date().toISOString(),
        status: 'connected',
        lastSync: null
      };

      // Save to user's integration settings
      await this.saveIntegrationConnection(connectionData);

      return {
        success: true,
        message: `Successfully connected to ${integration.name}`,
        data: connectionData
      };
    } catch (error) {
      console.error('Integration connection error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async syncIntegrationData(integrationId, userId) {
    try {
      const integration = this.integrations.get(integrationId);
      const connectionData = await this.getIntegrationConnection(integrationId, userId);

      if (!integration || !connectionData) {
        throw new Error('Integration not found or not connected');
      }

      // Fetch data from the integration
      const rawData = await integration.fetchData(connectionData.credentials);
      
      // Process the data
      const processedData = await dataProcessor.processData(integrationId, rawData);
      
      if (!processedData.success) {
        throw new Error(processedData.error);
      }

      // Update last sync time
      await this.updateLastSync(integrationId, userId);

      return {
        success: true,
        data: processedData.data,
        metadata: processedData.metadata
      };
    } catch (error) {
      console.error('Data sync error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Shopify Integration Methods
  async authenticateShopify(credentials) {
    const { shopDomain, accessToken } = credentials;
    
    try {
      // Test the connection
      const response = await fetch(`https://${shopDomain}.myshopify.com/admin/api/2023-10/shop.json`, {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Invalid Shopify credentials');
      }

      return {
        success: true,
        credentials: { shopDomain, accessToken }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async fetchShopifyData(credentials) {
    const { shopDomain, accessToken } = credentials;
    const baseUrl = `https://${shopDomain}.myshopify.com/admin/api/2023-10`;
    
    const headers = {
      'X-Shopify-Access-Token': accessToken,
      'Content-Type': 'application/json'
    };

    try {
      // Fetch orders, products, and customers in parallel
      const [ordersRes, productsRes, customersRes] = await Promise.all([
        fetch(`${baseUrl}/orders.json?status=any&limit=250`, { headers }),
        fetch(`${baseUrl}/products.json?limit=250`, { headers }),
        fetch(`${baseUrl}/customers.json?limit=250`, { headers })
      ]);

      const [orders, products, customers] = await Promise.all([
        ordersRes.json(),
        productsRes.json(),
        customersRes.json()
      ]);

      return {
        orders: orders.orders || [],
        products: products.products || [],
        customers: customers.customers || []
      };
    } catch (error) {
      throw new Error(`Shopify data fetch failed: ${error.message}`);
    }
  }

  handleShopifyWebhook(payload, headers) {
    // Handle Shopify webhooks for real-time updates
    const topic = headers['x-shopify-topic'];
    
    switch (topic) {
      case 'orders/create':
      case 'orders/updated':
        return this.handleOrderUpdate(payload);
      case 'customers/create':
      case 'customers/update':
        return this.handleCustomerUpdate(payload);
      default:
        console.log('Unhandled Shopify webhook:', topic);
    }
  }

  // Google Analytics Integration Methods
  async authenticateGA(credentials) {
    // In production, implement OAuth2 flow
    const { accessToken, refreshToken, propertyId } = credentials;
    
    try {
      // Test the connection
      const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
          metrics: [{ name: 'sessions' }]
        })
      });

      if (!response.ok) {
        throw new Error('Invalid Google Analytics credentials');
      }

      return {
        success: true,
        credentials: { accessToken, refreshToken, propertyId }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async fetchGAData(credentials) {
    const { accessToken, propertyId } = credentials;
    
    try {
      const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
          dimensions: [{ name: 'date' }],
          metrics: [
            { name: 'sessions' },
            { name: 'users' },
            { name: 'bounceRate' },
            { name: 'averageSessionDuration' }
          ]
        })
      });

      const data = await response.json();
      
      return {
        reports: data.rows?.map(row => ({
          date: row.dimensionValues[0].value,
          sessions: row.metricValues[0].value,
          users: row.metricValues[1].value,
          bounceRate: row.metricValues[2].value,
          avgSessionDuration: row.metricValues[3].value
        })) || []
      };
    } catch (error) {
      throw new Error(`Google Analytics data fetch failed: ${error.message}`);
    }
  }

  // HubSpot Integration Methods
  async authenticateHubSpot(credentials) {
    const { accessToken } = credentials;
    
    try {
      const response = await fetch('https://api.hubapi.com/contacts/v1/lists/all/contacts/all', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Invalid HubSpot credentials');
      }

      return {
        success: true,
        credentials: { accessToken }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async fetchHubSpotData(credentials) {
    const { accessToken } = credentials;
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    try {
      const [contactsRes, dealsRes] = await Promise.all([
        fetch('https://api.hubapi.com/contacts/v1/lists/all/contacts/all?count=100', { headers }),
        fetch('https://api.hubapi.com/deals/v1/deal/paged?limit=100', { headers })
      ]);

      const [contacts, deals] = await Promise.all([
        contactsRes.json(),
        dealsRes.json()
      ]);

      return {
        contacts: contacts.contacts || [],
        deals: deals.deals || []
      };
    } catch (error) {
      throw new Error(`HubSpot data fetch failed: ${error.message}`);
    }
  }

  handleHubSpotWebhook(payload, headers) {
    // Handle HubSpot webhooks
    console.log('HubSpot webhook received:', payload);
  }

  // Stripe Integration Methods
  async authenticateStripe(credentials) {
    const { secretKey } = credentials;
    
    try {
      const response = await fetch('https://api.stripe.com/v1/account', {
        headers: {
          'Authorization': `Bearer ${secretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      if (!response.ok) {
        throw new Error('Invalid Stripe credentials');
      }

      return {
        success: true,
        credentials: { secretKey }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async fetchStripeData(credentials) {
    const { secretKey } = credentials;
    const headers = {
      'Authorization': `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    };

    try {
      const [paymentsRes, customersRes] = await Promise.all([
        fetch('https://api.stripe.com/v1/payment_intents?limit=100', { headers }),
        fetch('https://api.stripe.com/v1/customers?limit=100', { headers })
      ]);

      const [payments, customers] = await Promise.all([
        paymentsRes.json(),
        customersRes.json()
      ]);

      return {
        payments: payments.data || [],
        customers: customers.data || []
      };
    } catch (error) {
      throw new Error(`Stripe data fetch failed: ${error.message}`);
    }
  }

  handleStripeWebhook(payload, headers) {
    // Handle Stripe webhooks
    const eventType = payload.type;
    
    switch (eventType) {
      case 'payment_intent.succeeded':
        return this.handlePaymentSuccess(payload.data.object);
      case 'customer.created':
        return this.handleCustomerCreated(payload.data.object);
      default:
        console.log('Unhandled Stripe webhook:', eventType);
    }
  }

  // Helper methods for webhook handling
  async handleOrderUpdate(order) {
    // Process order update
    console.log('Order updated:', order.id);
  }

  async handleCustomerUpdate(customer) {
    // Process customer update
    console.log('Customer updated:', customer.id);
  }

  async handlePaymentSuccess(paymentIntent) {
    // Process successful payment
    console.log('Payment succeeded:', paymentIntent.id);
  }

  async handleCustomerCreated(customer) {
    // Process new customer
    console.log('Customer created:', customer.id);
  }

  // Storage methods (implement with your database)
  async saveIntegrationConnection(connectionData) {
    // In production, save to Firestore
    const connections = JSON.parse(localStorage.getItem('integrationConnections') || '[]');
    connections.push(connectionData);
    localStorage.setItem('integrationConnections', JSON.stringify(connections));
  }

  async getIntegrationConnection(integrationId, userId) {
    // In production, fetch from Firestore
    const connections = JSON.parse(localStorage.getItem('integrationConnections') || '[]');
    return connections.find(conn => conn.integrationId === integrationId);
  }

  async updateLastSync(integrationId, userId) {
    // Update last sync timestamp
    const connections = JSON.parse(localStorage.getItem('integrationConnections') || '[]');
    const connectionIndex = connections.findIndex(conn => conn.integrationId === integrationId);
    
    if (connectionIndex !== -1) {
      connections[connectionIndex].lastSync = new Date().toISOString();
      localStorage.setItem('integrationConnections', JSON.stringify(connections));
    }
  }

  // Public methods
  getAvailableIntegrations() {
    return Array.from(this.integrations.entries()).map(([id, integration]) => ({
      id,
      name: integration.name,
      connected: false // This should check actual connection status
    }));
  }

  async disconnectIntegration(integrationId, userId) {
    // Remove integration connection
    const connections = JSON.parse(localStorage.getItem('integrationConnections') || '[]');
    const filteredConnections = connections.filter(conn => conn.integrationId !== integrationId);
    localStorage.setItem('integrationConnections', JSON.stringify(filteredConnections));
    
    return { success: true };
  }
}

export default new IntegrationService();