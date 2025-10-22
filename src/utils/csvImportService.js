import { createClient } from '@supabase/supabase-js';
import Papa from 'papaparse';

export class CSVImportService {
  constructor(supabaseUrl, supabaseKey, userId) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
    this.userId = userId;
  }

  // Parse CSV file content
  parseCSV(csvContent) {
    return new Promise((resolve, reject) => {
      Papa.parse(csvContent, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim().toLowerCase(),
        transform: (value) => value.trim(),
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`));
          } else {
            resolve(results.data);
          }
        },
        error: (error) => reject(error)
      });
    });
  }

  // Validate and transform data for database insertion
  transformCustomerData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      first_name: row.first_name,
      last_name: row.last_name,
      email: row.email,
      phone: row.phone || null,
      address: row.address || null,
      city: row.city || null,
      state: row.state || null,
      zip_code: row.zip_code || null,
      country: row.country || 'USA',
      date_joined: row.date_joined,
      total_spent: parseFloat(row.total_spent) || 0,
      order_count: parseInt(row.order_count) || 0,
      customer_segment: row.customer_segment || null,
      acquisition_channel: row.acquisition_channel || null
    }));
  }

  transformProductData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      name: row.name,
      description: row.description || null,
      category: row.category || null,
      brand: row.brand || null,
      price: parseFloat(row.price),
      cost: parseFloat(row.cost),
      sku: row.sku,
      stock_quantity: parseInt(row.stock_quantity) || 0,
      weight: row.weight ? parseInt(row.weight) : null,
      dimensions: row.dimensions || null,
      rating: row.rating ? parseFloat(row.rating) : null,
      review_count: parseInt(row.review_count) || 0,
      is_active: row.is_active === 'true' || row.is_active === '1',
      created_at: row.created_at
    }));
  }

  transformOrderData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      customer_id: parseInt(row.customer_id),
      order_date: row.order_date,
      status: row.status,
      payment_method: row.payment_method || null,
      shipping_address: row.shipping_address || null,
      shipping_city: row.shipping_city || null,
      shipping_state: row.shipping_state || null,
      shipping_zip: row.shipping_zip || null,
      shipping_cost: parseFloat(row.shipping_cost) || 0,
      tax_amount: parseFloat(row.tax_amount) || 0,
      total_amount: parseFloat(row.total_amount),
      created_at: row.created_at
    }));
  }

  transformOrderItemData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      order_id: parseInt(row.order_id),
      product_id: parseInt(row.product_id),
      product_name: row.product_name,
      quantity: parseInt(row.quantity),
      unit_price: parseFloat(row.unit_price),
      total_price: parseFloat(row.total_price)
    }));
  }

  transformSupplierData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      name: row.name,
      contact_person: row.contact_person || null,
      email: row.email || null,
      phone: row.phone || null,
      address: row.address || null,
      city: row.city || null,
      country: row.country || 'USA',
      payment_terms: row.payment_terms || null,
      rating: row.rating ? parseFloat(row.rating) : null,
      is_active: row.is_active === 'true' || row.is_active === '1'
    }));
  }

  transformMarketingCampaignData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      name: row.name,
      type: row.type,
      start_date: row.start_date,
      end_date: row.end_date || null,
      budget: parseFloat(row.budget),
      spent: parseFloat(row.spent) || 0,
      impressions: parseInt(row.impressions) || 0,
      clicks: parseInt(row.clicks) || 0,
      conversions: parseInt(row.conversions) || 0,
      status: row.status
    }));
  }

  transformFinancialRecordData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      date: row.date,
      type: row.type,
      category: row.category,
      amount: parseFloat(row.amount),
      description: row.description || null,
      reference: row.reference || null,
      account: row.account || null
    }));
  }

  transformInventoryMovementData(data) {
    return data.map(row => ({
      id: parseInt(row.id),
      product_id: parseInt(row.product_id),
      product_name: row.product_name,
      movement_type: row.movement_type,
      quantity: parseInt(row.quantity),
      date: row.date,
      reference: row.reference || null,
      location: row.location || null,
      notes: row.notes || null
    }));
  }

  transformDailyMetricData(data) {
    return data.map(row => ({
      date: row.date,
      revenue: parseFloat(row.revenue) || 0,
      orders: parseInt(row.orders) || 0,
      new_customers: parseInt(row.new_customers) || 0,
      website_visitors: parseInt(row.website_visitors) || 0,
      conversion_rate: parseFloat(row.conversion_rate) || 0,
      avg_order_value: parseFloat(row.avg_order_value) || 0,
      cart_abandonment_rate: parseFloat(row.cart_abandonment_rate) || 0,
      return_rate: parseFloat(row.return_rate) || 0
    }));
  }

  // Insert data into Supabase with user_id
  async insertData(tableName, data, batchSize = 100) {
    try {
      let inserted = 0;
      const dataWithUserId = data.map(item => ({ ...item, user_id: this.userId }));

      // Insert in batches to avoid timeout
      for (let i = 0; i < dataWithUserId.length; i += batchSize) {
        const batch = dataWithUserId.slice(i, i + batchSize);
        const { error } = await this.supabase
          .from(tableName)
          .insert(batch);

        if (error) {
          throw error;
        }
        inserted += batch.length;
      }

      return { success: true, inserted };
    } catch (error) {
      return { success: false, error: error.message, inserted: 0 };
    }
  }

  // Main import function
  async importAllData(csvFiles) {
    const progress = [];
    const errors = [];
    let totalRecords = 0;
    let importedRecords = 0;

    // Define import order to respect foreign key constraints
    const importOrder = [
      { key: 'customers', table: 'customers', transformer: this.transformCustomerData.bind(this) },
      { key: 'suppliers', table: 'suppliers', transformer: this.transformSupplierData.bind(this) },
      { key: 'products', table: 'products', transformer: this.transformProductData.bind(this) },
      { key: 'orders', table: 'orders', transformer: this.transformOrderData.bind(this) },
      { key: 'order_items', table: 'order_items', transformer: this.transformOrderItemData.bind(this) },
      { key: 'marketing_campaigns', table: 'marketing_campaigns', transformer: this.transformMarketingCampaignData.bind(this) },
      { key: 'financial_records', table: 'financial_records', transformer: this.transformFinancialRecordData.bind(this) },
      { key: 'inventory_movements', table: 'inventory_movements', transformer: this.transformInventoryMovementData.bind(this) },
      { key: 'daily_metrics', table: 'daily_metrics', transformer: this.transformDailyMetricData.bind(this) }
    ];

    for (const { key, table, transformer } of importOrder) {
      const progressItem = {
        table,
        processed: 0,
        total: 0,
        status: 'pending'
      };
      progress.push(progressItem);

      if (!csvFiles[key]) {
        progressItem.status = 'error';
        progressItem.error = `CSV file for ${table} not provided`;
        errors.push(progressItem.error);
        continue;
      }

      try {
        progressItem.status = 'processing';
        
        // Parse CSV
        const rawData = await this.parseCSV(csvFiles[key]);
        progressItem.total = rawData.length;
        totalRecords += rawData.length;

        // Transform data
        const transformedData = transformer(rawData);

        // Insert data
        const result = await this.insertData(table, transformedData);
        
        if (result.success) {
          progressItem.status = 'completed';
          progressItem.processed = result.inserted;
          importedRecords += result.inserted;
        } else {
          progressItem.status = 'error';
          progressItem.error = result.error;
          errors.push(`${table}: ${result.error}`);
        }
      } catch (error) {
        progressItem.status = 'error';
        progressItem.error = error.message;
        errors.push(`${table}: ${error.message}`);
      }
    }

    const success = errors.length === 0;
    const message = success 
      ? `Successfully imported ${importedRecords} records across ${progress.length} tables`
      : `Import completed with ${errors.length} errors. ${importedRecords} records imported.`;

    return {
      success,
      message,
      progress,
      totalRecords,
      importedRecords,
      errors
    };
  }

  // Helper method to read CSV files from the file system (for Node.js environment)
  static async readCSVFiles(basePath) {
    const fs = await import('fs/promises');
    const path = await import('path');
    
    const files = {
      customers: await fs.readFile(path.join(basePath, 'customers.csv'), 'utf-8'),
      products: await fs.readFile(path.join(basePath, 'products.csv'), 'utf-8'),
      orders: await fs.readFile(path.join(basePath, 'orders.csv'), 'utf-8'),
      order_items: await fs.readFile(path.join(basePath, 'order_items.csv'), 'utf-8'),
      suppliers: await fs.readFile(path.join(basePath, 'suppliers.csv'), 'utf-8'),
      marketing_campaigns: await fs.readFile(path.join(basePath, 'marketing_campaigns.csv'), 'utf-8'),
      financial_records: await fs.readFile(path.join(basePath, 'financial_records.csv'), 'utf-8'),
      inventory_movements: await fs.readFile(path.join(basePath, 'inventory_movements.csv'), 'utf-8'),
      daily_metrics: await fs.readFile(path.join(basePath, 'daily_metrics.csv'), 'utf-8')
    };

    return files;
  }
}