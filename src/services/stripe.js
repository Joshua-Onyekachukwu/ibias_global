class StripeService {
  constructor() {
    this.publishableKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_demo_key';
    this.isInitialized = false;
    this.stripe = null;
    this.elements = null;
  }

  async initialize() {
    if (this.isInitialized) return this.stripe;
    
    try {
      // Load Stripe.js dynamically
      if (!window.Stripe) {
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        document.body.appendChild(script);
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
        });
      }
      
      // Initialize Stripe
      this.stripe = window.Stripe(this.publishableKey);
      this.isInitialized = true;
      
      return this.stripe;
    } catch (error) {
      console.error('Stripe initialization error:', error);
      throw error;
    }
  }

  async createPaymentMethod(cardElement, billingDetails) {
    try {
      const stripe = await this.initialize();
      
      const result = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: billingDetails
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.paymentMethod;
    } catch (error) {
      console.error('Create payment method error:', error);
      throw error;
    }
  }

  async createSubscription(priceId, paymentMethodId, customerId) {
    try {
      // In a real implementation, this would call your backend API
      // which would then use Stripe's server-side SDK to create a subscription
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      return {
        id: `sub_${Date.now()}`,
        status: 'active',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).getTime() / 1000,
        customer: customerId,
        items: {
          data: [
            {
              price: {
                id: priceId
              }
            }
          ]
        }
      };
    } catch (error) {
      console.error('Create subscription error:', error);
      throw error;
    }
  }

  async cancelSubscription(subscriptionId) {
    try {
      // In a real implementation, this would call your backend API
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        id: subscriptionId,
        status: 'canceled',
        cancel_at_period_end: true
      };
    } catch (error) {
      console.error('Cancel subscription error:', error);
      throw error;
    }
  }

  async createCheckoutSession(priceId, successUrl, cancelUrl) {
    try {
      const stripe = await this.initialize();
      
      // In a real implementation, this would call your backend API
      // which would create a Checkout Session and return the ID
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const sessionId = `cs_test_${Date.now()}`;
      
      // Redirect to Checkout
      const { error } = await stripe.redirectToCheckout({
        sessionId
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      return { sessionId };
    } catch (error) {
      console.error('Create checkout session error:', error);
      throw error;
    }
  }

  async retrievePaymentMethod(paymentMethodId) {
    try {
      // In a real implementation, this would call your backend API
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        id: paymentMethodId,
        type: 'card',
        card: {
          brand: 'visa',
          last4: '4242',
          exp_month: 12,
          exp_year: 2025
        }
      };
    } catch (error) {
      console.error('Retrieve payment method error:', error);
      throw error;
    }
  }

  async createSetupIntent() {
    try {
      // In a real implementation, this would call your backend API
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        client_secret: `seti_${Date.now()}_secret_${Math.random().toString(36).substring(2)}`
      };
    } catch (error) {
      console.error('Create setup intent error:', error);
      throw error;
    }
  }

  async generateInvoice(transaction) {
    try {
      // In a real implementation, this would call your backend API
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real implementation, this would return a URL to download the invoice
      return {
        url: `https://example.com/invoices/${transaction.id}.pdf`
      };
    } catch (error) {
      console.error('Generate invoice error:', error);
      throw error;
    }
  }
}

export default new StripeService();