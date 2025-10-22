class RevenueCatService {
  constructor() {
    this.isInitialized = false;
    this.offerings = {
      current: {
        identifier: 'default',
        availablePackages: [
          { identifier: 'pro_monthly', product: { title: 'Pro Monthly' } },
          { identifier: 'pro_yearly', product: { title: 'Pro Yearly' } },
          { identifier: 'enterprise_monthly', product: { title: 'Enterprise Monthly' } },
          { identifier: 'enterprise_yearly', product: { title: 'Enterprise Yearly' } }
        ]
      }
    };
    this.mockSubscriptions = new Map();
  }

  async initialize(userId) {
    try {
      // In a real implementation, this would initialize the RevenueCat SDK
      // For this demo, we'll just simulate it
      
      // Load any existing subscription from localStorage
      const savedSubscription = localStorage.getItem(`subscription_${userId}`);
      if (savedSubscription) {
        this.mockSubscriptions.set(userId, JSON.parse(savedSubscription));
      }
      
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('RevenueCat initialization error:', error);
      return false;
    }
  }

  async getCustomerInfo(userId) {
    // Mock customer info for development
    const subscription = this.mockSubscriptions.get(userId);
    
    return {
      originalAppUserId: userId || 'mock-user-id',
      entitlements: {
        active: subscription ? { [subscription.plan]: { identifier: subscription.plan } } : {},
        all: {}
      },
      activeSubscriptions: subscription ? [subscription.productIdentifier] : [],
      allPurchasedProductIdentifiers: subscription ? [subscription.productIdentifier] : [],
      nonSubscriptionTransactions: [],
      firstSeen: new Date().toISOString(),
      originalApplicationVersion: '1.0.0',
      requestDate: new Date().toISOString(),
      latestExpirationDate: subscription ? subscription.expirationDate : null,
      originalPurchaseDate: subscription ? subscription.purchaseDate : null,
      managementURL: null
    };
  }

  async purchasePackage(packageIdentifier) {
    try {
      // In a real implementation, this would call the RevenueCat SDK
      // For this demo, we'll just simulate it
      
      // Parse the package identifier to get the plan
      const planType = packageIdentifier.split('_')[0]; // 'pro' or 'enterprise'
      const billingCycle = packageIdentifier.split('_')[1]; // 'monthly' or 'yearly'
      
      // Create a mock subscription
      const subscription = {
        productIdentifier: packageIdentifier,
        plan: planType,
        billingCycle: billingCycle,
        purchaseDate: new Date().toISOString(),
        expirationDate: this.getExpirationDate(billingCycle),
        isActive: true,
        willRenew: true
      };
      
      // Save to our mock database
      this.mockSubscriptions.set('mock-user-id', subscription);
      
      // Save to localStorage for persistence
      localStorage.setItem(`subscription_mock-user-id`, JSON.stringify(subscription));
      
      return {
        success: true,
        package: { identifier: packageIdentifier }
      };
    } catch (error) {
      console.error('Purchase error:', error);
      return {
        success: false,
        error: error.message || 'Failed to purchase package'
      };
    }
  }

  async cancelSubscription(productIdentifier) {
    try {
      // In a real implementation, this would call the RevenueCat SDK
      // For this demo, we'll just simulate it
      
      const subscription = this.mockSubscriptions.get('mock-user-id');
      if (subscription && subscription.productIdentifier === productIdentifier) {
        subscription.willRenew = false;
        
        // Update our mock database
        this.mockSubscriptions.set('mock-user-id', subscription);
        
        // Save to localStorage for persistence
        localStorage.setItem(`subscription_mock-user-id`, JSON.stringify(subscription));
      }
      
      return {
        success: true,
        message: 'Subscription canceled'
      };
    } catch (error) {
      console.error('Cancel subscription error:', error);
      return {
        success: false,
        error: error.message || 'Failed to cancel subscription'
      };
    }
  }

  async restorePurchases() {
    try {
      // In a real implementation, this would call the RevenueCat SDK
      // For this demo, we'll just return the current subscription
      
      return {
        success: true,
        restoredEntitlements: this.mockSubscriptions.get('mock-user-id') || {}
      };
    } catch (error) {
      console.error('Restore purchases error:', error);
      return {
        success: false,
        error: error.message || 'Failed to restore purchases'
      };
    }
  }

  async generateInvoice(transaction) {
    try {
      // In a real implementation, this would generate an invoice
      // For this demo, we'll just simulate it
      
      return true;
    } catch (error) {
      console.error('Generate invoice error:', error);
      return false;
    }
  }

  async getTransactionHistory() {
    try {
      // In a real implementation, this would fetch transaction history
      // For this demo, we'll return mock data
      
      const subscription = this.mockSubscriptions.get('mock-user-id');
      if (!subscription) return [];
      
      return [
        {
          id: `txn_${Date.now()}`,
          date: subscription.purchaseDate,
          productIdentifier: subscription.productIdentifier,
          amount: subscription.plan === 'pro' ? 49.99 : 199.99,
          status: 'completed'
        }
      ];
    } catch (error) {
      console.error('Get transaction history error:', error);
      return [];
    }
  }

  getActiveSubscription() {
    const subscription = this.mockSubscriptions.get('mock-user-id');
    return subscription && subscription.isActive ? subscription : null;
  }

  hasActiveEntitlement(entitlementId) {
    const subscription = this.mockSubscriptions.get('mock-user-id');
    return subscription && subscription.isActive && subscription.plan === entitlementId;
  }

  getCurrentPlan() {
    const subscription = this.mockSubscriptions.get('mock-user-id');
    return subscription && subscription.isActive ? subscription.plan : 'free';
  }

  getExpirationDate(billingCycle) {
    const now = new Date();
    const expirationDate = new Date(now);
    
    if (billingCycle === 'monthly') {
      expirationDate.setMonth(now.getMonth() + 1);
    } else if (billingCycle === 'yearly') {
      expirationDate.setFullYear(now.getFullYear() + 1);
    }
    
    return expirationDate.toISOString();
  }
}

export default new RevenueCatService();