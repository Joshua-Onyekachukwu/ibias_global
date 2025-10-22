import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Lock, Check, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const PaymentMethodForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryDate: '',
    cvv: '',
    saveCard: true
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const formatCardNumber = (value) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Add space after every 4 digits
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    
    // Limit to 19 characters (16 digits + 3 spaces)
    return formatted.slice(0, 19);
  };

  const formatExpiryDate = (value) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as MM/YY
    if (digits.length > 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
    }
    
    return digits;
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setFormData(prev => ({ ...prev, cardNumber: formatted }));
    
    if (errors.cardNumber) {
      setErrors(prev => ({ ...prev, cardNumber: null }));
    }
  };

  const handleExpiryDateChange = (e) => {
    const formatted = formatExpiryDate(e.target.value);
    setFormData(prev => ({ ...prev, expiryDate: formatted }));
    
    if (errors.expiryDate) {
      setErrors(prev => ({ ...prev, expiryDate: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate card number (should be 16 digits)
    const cardDigits = formData.cardNumber.replace(/\D/g, '');
    if (!cardDigits || cardDigits.length !== 16) {
      newErrors.cardNumber = 'Please enter a valid 16-digit card number';
    }
    
    // Validate cardholder name
    if (!formData.cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name is required';
    }
    
    // Validate expiry date (should be MM/YY format)
    const expiryPattern = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!expiryPattern.test(formData.expiryDate)) {
      newErrors.expiryDate = 'Please enter a valid expiry date (MM/YY)';
    } else {
      // Check if card is expired
      const [month, year] = formData.expiryDate.split('/');
      const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
      const today = new Date();
      
      if (expiryDate < today) {
        newErrors.expiryDate = 'Card has expired';
      }
    }
    
    // Validate CVV (should be 3 or 4 digits)
    if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'Please enter a valid CVV (3 or 4 digits)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // In a real implementation, this would securely send card details to a payment processor
      // For this demo, we'll simulate a successful payment method update
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Format the data for submission (in a real app, you'd use a secure tokenization service)
      const paymentMethod = {
        type: 'card',
        last4: formData.cardNumber.slice(-4),
        expiry: formData.expiryDate,
        brand: getCardBrand(formData.cardNumber)
      };
      
      onSubmit(paymentMethod);
      toast.success('Payment method updated successfully');
    } catch (error) {
      toast.error('Failed to update payment method');
      console.error('Payment method update error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCardBrand = (cardNumber) => {
    const firstDigit = cardNumber.charAt(0);
    const firstTwoDigits = parseInt(cardNumber.substring(0, 2));
    
    if (firstDigit === '4') return 'Visa';
    if (firstDigit === '5') return 'Mastercard';
    if (firstDigit === '3' && (cardNumber.charAt(1) === '4' || cardNumber.charAt(1) === '7')) return 'Amex';
    if (firstTwoDigits >= 51 && firstTwoDigits <= 55) return 'Mastercard';
    if (firstDigit === '6') return 'Discover';
    
    return 'Unknown';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="flex items-center mb-6">
        <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg mr-3">
          <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Add Payment Method
        </h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Card Number
          </label>
          <div className="relative">
            <input
              type="text"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleCardNumberChange}
              placeholder="1234 5678 9012 3456"
              className={`w-full px-3 py-2 border ${
                errors.cardNumber 
                  ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
              } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
              maxLength={19}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="text-gray-400">
                {getCardBrand(formData.cardNumber) !== 'Unknown' && (
                  <span className="text-xs font-medium">{getCardBrand(formData.cardNumber)}</span>
                )}
              </div>
            </div>
          </div>
          {errors.cardNumber && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.cardNumber}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cardholder Name
          </label>
          <input
            type="text"
            name="cardholderName"
            value={formData.cardholderName}
            onChange={handleChange}
            placeholder="John Smith"
            className={`w-full px-3 py-2 border ${
              errors.cardholderName 
                ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
            } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
          />
          {errors.cardholderName && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.cardholderName}</p>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Expiry Date
            </label>
            <input
              type="text"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleExpiryDateChange}
              placeholder="MM/YY"
              className={`w-full px-3 py-2 border ${
                errors.expiryDate 
                  ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
              } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
              maxLength={5}
            />
            {errors.expiryDate && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.expiryDate}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              CVV
            </label>
            <input
              type="text"
              name="cvv"
              value={formData.cvv}
              onChange={handleChange}
              placeholder="123"
              className={`w-full px-3 py-2 border ${
                errors.cvv 
                  ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
              } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
              maxLength={4}
            />
            {errors.cvv && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.cvv}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            id="saveCard"
            name="saveCard"
            checked={formData.saveCard}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="saveCard" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
            Save this card for future payments
          </label>
        </div>
        
        <div className="flex items-center bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
          <Lock className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-2" />
          <span className="text-xs text-gray-600 dark:text-gray-300">
            Your payment information is encrypted and secure. We use industry-standard security measures to protect your data.
          </span>
        </div>
        
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Save Payment Method
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default PaymentMethodForm;