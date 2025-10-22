import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Check, 
  Download, 
  AlertCircle,
  Crown,
  Zap,
  BarChart3,
  RefreshCw,
  ArrowRight,
  CheckCircle,
  Shield,
  Clock,
  X,
  FileText,
  ExternalLink,
  Sparkles,
  CreditCard as StripeIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import BillingHistory from '../components/billing/BillingHistory';
import SubscriptionDetails from '../components/billing/SubscriptionDetails';
import PlanFeatureComparison from '../components/billing/PlanFeatureComparison';
import PaymentMethodForm from '../components/billing/PaymentMethodForm';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';

const Billing = () => {
  const { userProfile, updateUserProfile } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState(userProfile?.plan || 'free');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null);

  useEffect(() => {
    // Set the selected plan based on the user's current plan
    if (userProfile?.plan) {
      setSelectedPlan(userProfile.plan);
    }
    
    // Load subscription data
    loadSubscriptionData();
  }, [userProfile]);

  const loadSubscriptionData = async () => {
    setIsLoading(true);
    
    try {
      // Load subscription data from Supabase if user is logged in
      if (userProfile?.id) {
        const { data: subscriptionData, error: subscriptionError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', userProfile.id)
          .single();
        
        if (subscriptionData && !subscriptionError) {
          // Set the selected plan based on the subscription data
          if (subscriptionData.plan) {
            setSelectedPlan(subscriptionData.plan);
          }
          
          // Create subscription object
          if (subscriptionData.plan !== 'free') {
            setCurrentSubscription({
              identifier: subscriptionData.package_identifier || `${subscriptionData.plan}_${billingCycle}`,
              isActive: subscriptionData.status === 'active',
              willRenew: subscriptionData.will_renew !== false,
              periodType: subscriptionData.billing_cycle?.toUpperCase() || billingCycle.toUpperCase(),
              latestPurchaseDate: subscriptionData.updated_at || new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
              expirationDate: subscriptionData.expiration_date || getExpirationDate(billingCycle),
            });
          }
          
          // Load transactions
          const { data: transactionData, error: transactionError } = await supabase
            .from('billing_transactions')
            .select('*')
            .eq('user_id', userProfile.id)
            .order('created_at', { ascending: false });
          
          if (transactionData && !transactionError) {
            setTransactions(transactionData.map(t => ({
              id: t.id,
              date: t.created_at,
              productIdentifier: t.product_identifier,
              amount: t.amount,
              status: t.status
            })));
          }
        }
      }
      
      // If no subscription data found, load mock data
      if (!currentSubscription) {
        loadMockData();
      }
    } catch (error) {
      console.error('Error loading subscription data:', error);
      loadMockData();
    } finally {
      setIsLoading(false);
    }
  };

  const loadMockData = () => {
    // Mock transactions
    if (transactions.length === 0) {
      setTransactions([
        {
          id: 'txn_1234567890',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          productIdentifier: 'pro_monthly',
          amount: 49.99,
          status: 'completed'
        },
        {
          id: 'txn_0987654321',
          date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          productIdentifier: 'pro_monthly',
          amount: 49.99,
          status: 'completed'
        }
      ]);
    }
    
    // Mock subscription
    if (selectedPlan !== 'free' && !currentSubscription) {
      setCurrentSubscription({
        identifier: `${selectedPlan}_${billingCycle}`,
        isActive: true,
        willRenew: true,
        periodType: billingCycle.toUpperCase(),
        latestPurchaseDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        expirationDate: getExpirationDate(billingCycle),
      });
    }
    
    // Mock payment method
    if (!paymentMethod) {
      setPaymentMethod({
        type: 'card',
        last4: '4242',
        expiry: '12/25',
        brand: 'Visa'
      });
    }
  };

  const getExpirationDate = (periodType) => {
    const now = new Date();
    let expirationDate = new Date(now);
    
    if (periodType === 'monthly') {
      expirationDate.setMonth(now.getMonth() + 1);
    } else if (periodType === 'yearly') {
      expirationDate.setFullYear(now.getFullYear() + 1);
    }
    
    return expirationDate.toISOString();
  };

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      description: 'Perfect for getting started',
      features: [
        '1 data integration',
        'Basic analytics dashboard',
        'Email support',
        'Up to 1,000 data points/month',
        'Basic reporting'
      ],
      limitations: [
        'Limited AI insights',
        'No team collaboration',
        'No custom reports'
      ],
      color: 'gray',
      icon: BarChart3
    },
    {
      id: 'pro',
      name: 'Pro',
      price: { monthly: 49, yearly: 490 },
      description: 'For growing businesses',
      features: [
        'Unlimited integrations',
        'Advanced analytics',
        'AI-powered insights',
        'Priority support',
        'Custom reports',
        'Team collaboration (up to 5 users)',
        'Up to 100K data points/month',
        'Advanced forecasting',
        'Export capabilities'
      ],
      popular: true,
      color: 'blue',
      icon: Zap
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: { monthly: 199, yearly: 1990 },
      description: 'For large organizations',
      features: [
        'Everything in Pro',
        'Unlimited team members',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        'Advanced security',
        'Unlimited data points',
        'White-label options',
        'Custom training',
        'Phone support'
      ],
      color: 'purple',
      icon: Crown
    }
  ];

  const currentPlan = plans.find(plan => plan.id === selectedPlan) || plans[0];
  
  const nextBillingDate = currentSubscription ? new Date(currentSubscription.expirationDate) : new Date();
  if (!currentSubscription) {
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
  }

  const handlePlanChange = async (planId) => {
    if (planId === userProfile?.plan) return;
    
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;
    
    if (plan.id !== 'free' && !paymentMethod) {
      setShowPaymentForm(true);
      return;
    }
    
    setProcessingPayment(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update user profile with new plan
      await updateUserProfile({
        plan: planId
      });
      
      setSelectedPlan(planId);
      
      // Create or update subscription in Firestore
      if (userProfile?.uid) {
        const subscriptionRef = doc(db, 'subscriptions', userProfile.uid);
        const expirationDate = getExpirationDate(billingCycle);
        
        await setDoc(subscriptionRef, {
          plan: planId,
          status: 'active',
          billingCycle,
          packageIdentifier: `${planId}_${billingCycle}`,
          updatedAt: new Date().toISOString(),
          expirationDate,
          willRenew: true
        }, { merge: true });
        
        if (planId !== 'free') {
          setCurrentSubscription({
            identifier: `${planId}_${billingCycle}`,
            isActive: true,
            willRenew: true,
            periodType: billingCycle.toUpperCase(),
            latestPurchaseDate: new Date().toISOString(),
            expirationDate,
          });
          
          // Add a new transaction
          const newTransaction = {
            id: `txn_${Date.now()}`,
            date: new Date().toISOString(),
            productIdentifier: `${planId}_${billingCycle}`,
            amount: plan.price[billingCycle],
            status: 'completed'
          };
          
          const updatedTransactions = [newTransaction, ...transactions];
          setTransactions(updatedTransactions);
          
          // Save transactions to Firestore
          const billingRef = doc(db, 'billing', userProfile.uid);
          await setDoc(billingRef, {
            transactions: updatedTransactions,
            updatedAt: new Date().toISOString()
          }, { merge: true });
        } else {
          setCurrentSubscription(null);
        }
      }
      
      toast.success(`Successfully changed to ${plan.name} plan!`);
    } catch (error) {
      console.error('Plan change error:', error);
      toast.error('Failed to process payment');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update subscription in state
      setCurrentSubscription({
        ...currentSubscription,
        willRenew: false
      });
      
      // Update subscription in Firestore
      if (userProfile?.uid) {
        const subscriptionRef = doc(db, 'subscriptions', userProfile.uid);
        await setDoc(subscriptionRef, {
          willRenew: false,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      
      setShowCancelConfirm(false);
      toast.success('Subscription canceled successfully');
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      toast.error('Failed to cancel subscription');
    }
  };

  const handleDownloadInvoice = async (transaction) => {
    toast.success('Generating invoice...');
    
    // Simulate download delay
    setTimeout(() => {
      toast.success('Invoice downloaded successfully');
    }, 1500);
  };

  const handleRefreshTransactionHistory = async () => {
    setIsLoading(true);
    
    try {
      // Load transactions from Firestore
      if (userProfile?.uid) {
        const billingRef = doc(db, 'billing', userProfile.uid);
        const billingDoc = await getDoc(billingRef);
        
        if (billingDoc.exists()) {
          setTransactions(billingDoc.data().transactions || []);
        }
      }
      
      toast.success('Transaction history refreshed');
    } catch (error) {
      console.error('Error refreshing transactions:', error);
      toast.error('Failed to refresh transaction history');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentMethodSubmit = async (paymentMethodData) => {
    setPaymentMethod(paymentMethodData);
    setShowPaymentForm(false);
    
    // Save payment method to Firestore
    if (userProfile?.uid) {
      try {
        const billingRef = doc(db, 'billing', userProfile.uid);
        await setDoc(billingRef, {
          paymentMethod: {
            ...paymentMethodData,
            updatedAt: new Date().toISOString()
          }
        }, { merge: true });
      } catch (error) {
        console.error('Error saving payment method:', error);
      }
    }
    
    // If user was trying to upgrade, continue with the process
    if (selectedPlan !== 'free' && selectedPlan !== userProfile?.plan) {
      handlePlanChange(selectedPlan);
    }
  };

  const getSavings = (plan) => {
    const monthlyCost = plan.price.monthly * 12;
    const yearlyCost = plan.price.yearly;
    return monthlyCost - yearlyCost;
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Billing & Subscription
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Manage your subscription and billing information
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={loadSubscriptionData}
              className="flex items-center px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Current Subscription */}
        <SubscriptionDetails 
          subscription={currentSubscription}
          plan={currentPlan}
          onDownloadInvoice={() => handleDownloadInvoice(transactions[0])}
          onCancelSubscription={() => setShowCancelConfirm(true)}
        />

        {/* Cancel Confirmation Modal */}
        {showCancelConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md mx-4"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="bg-red-100 dark:bg-red-900/20 p-3 rounded-full">
                  <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
                Cancel Subscription?
              </h3>
              
              <p className="text-gray-600 dark:text-gray-300 text-center mb-6">
                Are you sure you want to cancel your {currentPlan.name} plan? You'll lose access to premium features at the end of your current billing period.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Keep Subscription
                </button>
                
                <button
                  onClick={handleCancelSubscription}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Payment Method Form Modal */}
        {showPaymentForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl mx-4 w-full">
              <PaymentMethodForm 
                onSubmit={handlePaymentMethodSubmit}
                onCancel={() => setShowPaymentForm(false)}
              />
            </div>
          </div>
        )}

        {/* Billing Cycle Toggle */}
        <div className="flex justify-center">
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                billingCycle === 'yearly'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Yearly
              <span className="ml-2 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 text-xs px-2 py-1 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Plans */}
        <PlanFeatureComparison 
          plans={plans.map(plan => ({
            ...plan,
            price: {
              monthly: plan.price.monthly,
              yearly: plan.price.yearly
            }
          }))}
          currentPlan={selectedPlan}
          onSelectPlan={handlePlanChange}
        />

        {/* Payment Method */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg mr-3">
                <StripeIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Payment Method
              </h3>
            </div>
            <button 
              onClick={() => setShowPaymentForm(true)}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
            >
              {paymentMethod ? 'Update' : 'Add Payment Method'}
            </button>
          </div>
          
          {paymentMethod ? (
            <div className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
              <CreditCard className="h-8 w-8 text-gray-400 mr-4" />
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">
                  •••• •••• •••• {paymentMethod.last4}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Expires {paymentMethod.expiry}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{paymentMethod.brand}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Primary</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No payment method</h4>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Add a payment method to subscribe to a paid plan
              </p>
              <button 
                onClick={() => setShowPaymentForm(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Payment Method
              </button>
            </div>
          )}
          
          <div className="mt-4 flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Shield className="h-4 w-4 mr-2 text-green-500" />
            Your payment information is processed securely by Stripe
          </div>
        </motion.div>

        {/* Billing History */}
        <BillingHistory 
          transactions={transactions}
          isLoading={isLoading}
          onDownloadInvoice={handleDownloadInvoice}
          onRefresh={handleRefreshTransactionHistory}
        />

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Frequently Asked Questions
          </h3>
          
          <div className="space-y-4">
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                How does billing work?
              </h4>
              <p className="text-gray-600 dark:text-gray-300">
                You'll be charged at the beginning of each billing cycle. For monthly plans, you'll be billed every month on the same date. For annual plans, you'll be billed once a year.
              </p>
            </div>
            
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Can I cancel my subscription?
              </h4>
              <p className="text-gray-600 dark:text-gray-300">
                Yes, you can cancel your subscription at any time. You'll continue to have access to your plan until the end of your current billing period.
              </p>
            </div>
            
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                How do I change my plan?
              </h4>
              <p className="text-gray-600 dark:text-gray-300">
                You can upgrade or downgrade your plan at any time. If you upgrade, you'll be charged the prorated difference immediately. If you downgrade, the change will take effect at the end of your current billing period.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Do you offer refunds?
              </h4>
              <p className="text-gray-600 dark:text-gray-300">
                We offer a 14-day money-back guarantee for all new subscriptions. If you're not satisfied with our service, contact our support team within 14 days of your purchase for a full refund.
              </p>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <p className="text-gray-600 dark:text-gray-300">
                Need help with billing?
              </p>
              <a 
                href="mailto:support@ibias.com" 
                className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Contact Support
                <ExternalLink className="h-4 w-4 ml-2" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Billing;