import { useState, useEffect, useCallback } from 'react';
import aiService from '../services/ai';

export const useRealTimeDashboard = (refreshInterval = 30000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);
      
      // Generate mock business data
      const businessData = {
        revenue: generateRevenueData(),
        customers: generateCustomerData(),
        orders: generateOrderData(),
        products: generateProductData()
      };

      // Get AI insights
      const insights = await aiService.generateInsights(businessData);
      
      setData({
        ...businessData,
        insights,
        kpis: calculateKPIs(businessData),
        trends: calculateTrends(businessData)
      });
      
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message);
      // Fallback to mock data
      setData(getMockDashboardData());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    
    const interval = setInterval(fetchDashboardData, refreshInterval);
    
    return () => clearInterval(interval);
  }, [fetchDashboardData, refreshInterval]);

  const generateRevenueData = () => {
    const now = new Date();
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      
      data.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        revenue: Math.floor(Math.random() * 50000) + 20000,
        orders: Math.floor(Math.random() * 500) + 200,
        customers: Math.floor(Math.random() * 300) + 150
      });
    }
    
    return data;
  };

  const generateCustomerData = () => {
    return {
      total: Math.floor(Math.random() * 10000) + 5000,
      new: Math.floor(Math.random() * 500) + 100,
      returning: Math.floor(Math.random() * 1000) + 500,
      churnRate: Math.random() * 10 + 5
    };
  };

  const generateOrderData = () => {
    return {
      total: Math.floor(Math.random() * 2000) + 500,
      pending: Math.floor(Math.random() * 50) + 10,
      completed: Math.floor(Math.random() * 1800) + 400,
      avgOrderValue: Math.floor(Math.random() * 200) + 50
    };
  };

  const generateProductData = () => {
    return {
      total: Math.floor(Math.random() * 500) + 100,
      lowStock: Math.floor(Math.random() * 20) + 5,
      outOfStock: Math.floor(Math.random() * 10) + 2,
      topSelling: [
        { name: 'Product A', sales: Math.floor(Math.random() * 100) + 50 },
        { name: 'Product B', sales: Math.floor(Math.random() * 80) + 40 },
        { name: 'Product C', sales: Math.floor(Math.random() * 60) + 30 }
      ]
    };
  };

  const calculateKPIs = (businessData) => {
    const currentRevenue = businessData.revenue[businessData.revenue.length - 1]?.revenue || 0;
    const previousRevenue = businessData.revenue[businessData.revenue.length - 2]?.revenue || 0;
    const revenueChange = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    return {
      totalRevenue: currentRevenue,
      revenueChange: Math.round(revenueChange * 100) / 100,
      totalCustomers: businessData.customers.total,
      customerGrowth: Math.round((Math.random() * 20 - 10) * 100) / 100,
      totalOrders: businessData.orders.total,
      orderGrowth: Math.round((Math.random() * 15 - 5) * 100) / 100,
      avgOrderValue: businessData.orders.avgOrderValue,
      aovChange: Math.round((Math.random() * 10 - 5) * 100) / 100
    };
  };

  const calculateTrends = (businessData) => {
    return {
      revenue: businessData.revenue.map(item => ({
        period: item.month,
        value: item.revenue,
        change: Math.random() * 20 - 10
      })),
      customers: businessData.revenue.map(item => ({
        period: item.month,
        value: item.customers,
        change: Math.random() * 15 - 5
      }))
    };
  };

  const getMockDashboardData = () => ({
    revenue: [
      { month: 'Jan', revenue: 45000, orders: 320, customers: 180 },
      { month: 'Feb', revenue: 38000, orders: 280, customers: 165 },
      { month: 'Mar', revenue: 52000, orders: 380, customers: 220 },
      { month: 'Apr', revenue: 48000, orders: 350, customers: 200 },
      { month: 'May', revenue: 61000, orders: 420, customers: 250 },
      { month: 'Jun', revenue: 55000, orders: 390, customers: 230 },
      { month: 'Jul', revenue: 67000, orders: 450, customers: 280 }
    ],
    customers: {
      total: 8500,
      new: 320,
      returning: 780,
      churnRate: 8.5
    },
    orders: {
      total: 1250,
      pending: 25,
      completed: 1180,
      avgOrderValue: 125
    },
    products: {
      total: 350,
      lowStock: 12,
      outOfStock: 3,
      topSelling: [
        { name: 'Wireless Headphones', sales: 89 },
        { name: 'Smart Watch', sales: 67 },
        { name: 'Laptop Stand', sales: 54 }
      ]
    },
    kpis: {
      totalRevenue: 67000,
      revenueChange: 12.5,
      totalCustomers: 8500,
      customerGrowth: 8.2,
      totalOrders: 1250,
      orderGrowth: 5.8,
      avgOrderValue: 125,
      aovChange: 3.2
    },
    insights: {
      summary: 'Strong performance with 12.5% revenue growth',
      recommendations: [
        'Focus on customer retention programs',
        'Optimize inventory for top-selling products',
        'Expand marketing for high-value segments'
      ]
    }
  });

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh: fetchDashboardData
  };
};