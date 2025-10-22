import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import revenueCatService from '../services/revenueCat';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';

const SubscriptionContext = createContext();

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

export const SubscriptionProvider = ({ children }) => {
  const { user, updateUserProfile } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [offerings, setOfferings] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [customerInfo, setCustomerInfo] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState(null);

  // Initialize RevenueCat when user is available
  useEffect(() => {
    const initializeRevenueCat = async () => {
      if (user && !isInitialized) {
        setIsLoading(true);
        try {
          // First, check if subscription exists in Supabase
          const { data: subscriptionData, error: subscriptionError } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', user.id)
            .single();
          
          if (subscriptionError && subscriptionError.code === 'PGRST116') {
            // Create a default subscription document if it doesn't exist
            const { error: insertError } = await supabase
              .from('subscriptions')
              .insert([{
                user_id: user.id,
                plan: 'free',
                status: 'active'
              }]);
            
            if (insertError) console.error('Error creating subscription:', insertError);
          } else if (subscriptionData) {
            // If subscription exists, update user profile with plan info
            if (subscriptionData.plan) {
              await updateUserProfile({ plan: subscriptionData.plan });
            }
          }
          
          const success = await revenueCatService.initialize(user.id);
          if (success) {
            setIsInitialized(true);
            
            // Fetch initial data
            const offerings = revenueCatService.offerings;
            const customerInfo = await revenueCatService.getCustomerInfo(user.id);
            const activeSubscription = revenueCatService.getActiveSubscription();
            const transactions = await revenueCatService.getTransactionHistory();
            
            setOfferings(offerings);
            setCustomerInfo(customerInfo);
            setCurrentSubscription(activeSubscription);
            setTransactions(transactions);
            
            // Update user profile with subscription info - use getCurrentPlan instead of getPlanFromEntitlements
            const plan = revenueCatService.getCurrentPlan();
            if (plan) {
              await updateUserProfile({ plan });
            }
          }
        } catch (error) {
          console.error('RevenueCat initialization error:', error);
          setError('Failed to initialize payment system');
          toast.error('Failed to initialize payment system');
        } finally {
          setIsLoading(false);
        }
      }
    };

    initializeRevenueCat();
  }, [user, isInitialized, updateUserProfile]);

  const purchasePackage = async (packageIdentifier) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await revenueCatService.purchasePackage(packageIdentifier);
      
      if (result.success) {
        // Update local state
        setCurrentSubscription(revenueCatService.getActiveSubscription());
        setCustomerInfo(await revenueCatService.getCustomerInfo(user.id));
        
        // Update user profile with new plan - use getCurrentPlan instead of getPlanFromEntitlements
        const plan = revenueCatService.getCurrentPlan();
        if (plan) {
          await updateUserProfile({ plan });
          
          // Also update the subscription document in Supabase
          if (user) {
            const { error: updateError } = await supabase
              .from('subscriptions')
              .update({
                plan,
                status: 'active',
                package_identifier: packageIdentifier
              })
              .eq('user_id', user.id);
            
            if (updateError) console.error('Error updating subscription:', updateError);
          }
        }
        
        toast.success('Subscription purchased successfully!');
        return result;
      } else {
        setError(result.error || 'Failed to complete purchase');
        toast.error(result.error || 'Failed to complete purchase');
        return result;
      }
    } catch (error) {
      const errorMessage = error.message || 'An error occurred during purchase';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubscription = async (productIdentifier) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await revenueCatService.cancelSubscription(productIdentifier);
      
      if (result.success) {
        // Update local state
        setCurrentSubscription(revenueCatService.getActiveSubscription());
        setCustomerInfo(await revenueCatService.getCustomerInfo(user.id));
        
        // Update subscription document in Supabase
        if (user) {
          const { error: updateError } = await supabase
            .from('subscriptions')
            .update({
              status: 'canceled',
              will_renew: false
            })
            .eq('user_id', user.id);
          
          if (updateError) console.error('Error updating subscription:', updateError);
        }
        
        toast.success('Subscription canceled successfully');
        return result;
      } else {
        setError(result.error || 'Failed to cancel subscription');
        toast.error(result.error || 'Failed to cancel subscription');
        return result;
      }
    } catch (error) {
      const errorMessage = error.message || 'An error occurred while canceling subscription';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const restorePurchases = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await revenueCatService.restorePurchases();
      
      if (result.success) {
        // Update local state
        setCurrentSubscription(revenueCatService.getActiveSubscription());
        setCustomerInfo(await revenueCatService.getCustomerInfo(user.id));
        
        // Update user profile with restored plan - use getCurrentPlan instead of getPlanFromEntitlements
        const plan = revenueCatService.getCurrentPlan();
        if (plan) {
          await updateUserProfile({ plan });
          
          // Also update the subscription document in Supabase
          if (user) {
            const { error: updateError } = await supabase
              .from('subscriptions')
              .update({
                plan,
                status: 'active'
              })
              .eq('user_id', user.id);
            
            if (updateError) console.error('Error updating subscription:', updateError);
          }
        }
        
        toast.success('Purchases restored successfully');
        return result;
      } else {
        setError(result.error || 'Failed to restore purchases');
        toast.error(result.error || 'Failed to restore purchases');
        return result;
      }
    } catch (error) {
      const errorMessage = error.message || 'An error occurred while restoring purchases';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const generateInvoice = async (transaction) => {
    try {
      const success = await revenueCatService.generateInvoice(transaction);
      
      if (success) {
        toast.success('Invoice generated successfully');
        return true;
      } else {
        toast.error('Failed to generate invoice');
        return false;
      }
    } catch (error) {
      toast.error('Error generating invoice');
      return false;
    }
  };

  const refreshTransactionHistory = async () => {
    setIsLoading(true);
    
    try {
      const transactions = await revenueCatService.getTransactionHistory();
      setTransactions(transactions);
      return transactions;
    } catch (error) {
      toast.error('Failed to refresh transaction history');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    isInitialized,
    isLoading,
    offerings,
    currentSubscription,
    customerInfo,
    transactions,
    error,
    purchasePackage,
    cancelSubscription,
    restorePurchases,
    generateInvoice,
    refreshTransactionHistory,
    hasActiveEntitlement: (entitlementId) => revenueCatService.hasActiveEntitlement(entitlementId),
    getCurrentPlan: () => revenueCatService.getCurrentPlan()
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};