class DataProcessor {
  constructor() {
    this.processors = new Map();
    this.cache = new Map();
    this.setupProcessors();
  }

  setupProcessors() {
    // E-commerce data processor
    this.processors.set('ecommerce', {
      transform: (rawData) => this.transformEcommerceData(rawData),
      validate: (data) => this.validateEcommerceData(data),
      aggregate: (data) => this.aggregateEcommerceData(data)
    });

    // Analytics data processor
    this.processors.set('analytics', {
      transform: (rawData) => this.transformAnalyticsData(rawData),
      validate: (data) => this.validateAnalyticsData(data),
      aggregate: (data) => this.aggregateAnalyticsData(data)
    });

    // CRM data processor
    this.processors.set('crm', {
      transform: (rawData) => this.transformCRMData(rawData),
      validate: (data) => this.validateCRMData(data),
      aggregate: (data) => this.aggregateCRMData(data)
    });
  }

  async processData(source, rawData, options = {}) {
    try {
      const processor = this.processors.get(source);
      if (!processor) {
        throw new Error(`No processor found for source: ${source}`);
      }

      // Transform raw data
      const transformedData = processor.transform(rawData);
      
      // Validate data
      const validationResult = processor.validate(transformedData);
      if (!validationResult.isValid) {
        throw new Error(`Data validation failed: ${validationResult.errors.join(', ')}`);
      }

      // Aggregate data
      const aggregatedData = processor.aggregate(transformedData);

      // Cache processed data
      const cacheKey = `${source}_${Date.now()}`;
      this.cache.set(cacheKey, {
        data: aggregatedData,
        timestamp: Date.now(),
        source
      });

      return {
        success: true,
        data: aggregatedData,
        metadata: {
          source,
          processedAt: new Date().toISOString(),
          recordCount: Array.isArray(transformedData) ? transformedData.length : 1
        }
      };
    } catch (error) {
      console.error('Data processing error:', error);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  // E-commerce data transformers
  transformEcommerceData(rawData) {
    if (!rawData || !Array.isArray(rawData.orders)) {
      return { orders: [], products: [], customers: [] };
    }

    return {
      orders: rawData.orders.map(order => ({
        id: order.id,
        customerId: order.customer_id,
        total: parseFloat(order.total_price || 0),
        date: new Date(order.created_at),
        status: order.financial_status,
        items: order.line_items?.map(item => ({
          productId: item.product_id,
          quantity: parseInt(item.quantity),
          price: parseFloat(item.price)
        })) || []
      })),
      products: rawData.products?.map(product => ({
        id: product.id,
        title: product.title,
        price: parseFloat(product.variants?.[0]?.price || 0),
        inventory: parseInt(product.variants?.[0]?.inventory_quantity || 0)
      })) || [],
      customers: rawData.customers?.map(customer => ({
        id: customer.id,
        email: customer.email,
        totalSpent: parseFloat(customer.total_spent || 0),
        ordersCount: parseInt(customer.orders_count || 0),
        createdAt: new Date(customer.created_at)
      })) || []
    };
  }

  validateEcommerceData(data) {
    const errors = [];
    
    if (!data.orders || !Array.isArray(data.orders)) {
      errors.push('Orders data is missing or invalid');
    }

    if (data.orders.some(order => !order.id || isNaN(order.total))) {
      errors.push('Some orders have invalid ID or total');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  aggregateEcommerceData(data) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const recentOrders = data.orders.filter(order => order.date >= thirtyDaysAgo);
    
    return {
      revenue: {
        total: recentOrders.reduce((sum, order) => sum + order.total, 0),
        average: recentOrders.length > 0 ? recentOrders.reduce((sum, order) => sum + order.total, 0) / recentOrders.length : 0,
        count: recentOrders.length
      },
      customers: {
        total: data.customers.length,
        new: data.customers.filter(customer => customer.createdAt >= thirtyDaysAgo).length,
        returning: data.customers.filter(customer => customer.ordersCount > 1).length
      },
      products: {
        total: data.products.length,
        lowStock: data.products.filter(product => product.inventory < 10).length,
        topSelling: this.getTopSellingProducts(data.orders, data.products)
      },
      trends: this.calculateTrends(recentOrders)
    };
  }

  // Analytics data transformers
  transformAnalyticsData(rawData) {
    if (!rawData || !rawData.reports) {
      return { sessions: [], pageviews: [], conversions: [] };
    }

    return {
      sessions: rawData.reports.map(report => ({
        date: new Date(report.date),
        sessions: parseInt(report.sessions || 0),
        users: parseInt(report.users || 0),
        bounceRate: parseFloat(report.bounceRate || 0),
        avgSessionDuration: parseFloat(report.avgSessionDuration || 0)
      })),
      pageviews: rawData.pageviews?.map(pv => ({
        page: pv.page,
        views: parseInt(pv.views),
        uniqueViews: parseInt(pv.uniqueViews)
      })) || [],
      conversions: rawData.conversions?.map(conv => ({
        goal: conv.goal,
        completions: parseInt(conv.completions),
        value: parseFloat(conv.value || 0)
      })) || []
    };
  }

  validateAnalyticsData(data) {
    const errors = [];
    
    if (!data.sessions || !Array.isArray(data.sessions)) {
      errors.push('Sessions data is missing or invalid');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  aggregateAnalyticsData(data) {
    const totalSessions = data.sessions.reduce((sum, session) => sum + session.sessions, 0);
    const totalUsers = data.sessions.reduce((sum, session) => sum + session.users, 0);
    
    return {
      traffic: {
        sessions: totalSessions,
        users: totalUsers,
        avgBounceRate: data.sessions.reduce((sum, session) => sum + session.bounceRate, 0) / data.sessions.length,
        avgSessionDuration: data.sessions.reduce((sum, session) => sum + session.avgSessionDuration, 0) / data.sessions.length
      },
      pages: {
        topPages: data.pageviews.sort((a, b) => b.views - a.views).slice(0, 10),
        totalPageviews: data.pageviews.reduce((sum, pv) => sum + pv.views, 0)
      },
      conversions: {
        total: data.conversions.reduce((sum, conv) => sum + conv.completions, 0),
        value: data.conversions.reduce((sum, conv) => sum + conv.value, 0),
        rate: totalSessions > 0 ? (data.conversions.reduce((sum, conv) => sum + conv.completions, 0) / totalSessions) * 100 : 0
      }
    };
  }

  // CRM data transformers
  transformCRMData(rawData) {
    return {
      contacts: rawData.contacts?.map(contact => ({
        id: contact.id,
        email: contact.email,
        status: contact.lifecycle_stage,
        score: parseInt(contact.hubspot_score || 0),
        lastActivity: new Date(contact.last_activity_date)
      })) || [],
      deals: rawData.deals?.map(deal => ({
        id: deal.id,
        amount: parseFloat(deal.amount || 0),
        stage: deal.deal_stage,
        probability: parseFloat(deal.probability || 0),
        closeDate: new Date(deal.close_date)
      })) || []
    };
  }

  validateCRMData(data) {
    return { isValid: true, errors: [] };
  }

  aggregateCRMData(data) {
    return {
      contacts: {
        total: data.contacts.length,
        qualified: data.contacts.filter(c => c.score > 50).length,
        active: data.contacts.filter(c => {
          const daysSinceActivity = (Date.now() - c.lastActivity.getTime()) / (1000 * 60 * 60 * 24);
          return daysSinceActivity <= 30;
        }).length
      },
      deals: {
        total: data.deals.length,
        value: data.deals.reduce((sum, deal) => sum + deal.amount, 0),
        weighted: data.deals.reduce((sum, deal) => sum + (deal.amount * deal.probability / 100), 0)
      }
    };
  }

  // Helper methods
  getTopSellingProducts(orders, products) {
    const productSales = {};
    
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = 0;
        }
        productSales[item.productId] += item.quantity;
      });
    });

    return Object.entries(productSales)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([productId, quantity]) => {
        const product = products.find(p => p.id === productId);
        return {
          id: productId,
          title: product?.title || 'Unknown Product',
          quantity,
          revenue: quantity * (product?.price || 0)
        };
      });
  }

  calculateTrends(orders) {
    const dailyRevenue = {};
    
    orders.forEach(order => {
      const date = order.date.toISOString().split('T')[0];
      if (!dailyRevenue[date]) {
        dailyRevenue[date] = 0;
      }
      dailyRevenue[date] += order.total;
    });

    const dates = Object.keys(dailyRevenue).sort();
    const revenues = dates.map(date => dailyRevenue[date]);
    
    // Simple trend calculation
    const trend = revenues.length > 1 ? 
      ((revenues[revenues.length - 1] - revenues[0]) / revenues[0]) * 100 : 0;

    return {
      direction: trend > 0 ? 'up' : trend < 0 ? 'down' : 'stable',
      percentage: Math.abs(trend),
      dailyData: dates.map(date => ({
        date,
        revenue: dailyRevenue[date]
      }))
    };
  }

  // Cache management
  getCachedData(source, maxAge = 300000) { // 5 minutes default
    const entries = Array.from(this.cache.entries());
    const validEntries = entries.filter(([key, value]) => {
      return value.source === source && 
             (Date.now() - value.timestamp) < maxAge;
    });

    return validEntries.length > 0 ? validEntries[0][1].data : null;
  }

  clearCache(source = null) {
    if (source) {
      const keysToDelete = Array.from(this.cache.keys()).filter(key => 
        this.cache.get(key).source === source
      );
      keysToDelete.forEach(key => this.cache.delete(key));
    } else {
      this.cache.clear();
    }
  }
}

export default new DataProcessor();