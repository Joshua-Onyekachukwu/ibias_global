require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const Papa = require('papaparse');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixOrdersData() {
  console.log('🔧 Fixing orders data...');
  
  // First, get all existing customer IDs
  const { data: customers, error: customersError } = await supabase
    .from('customers')
    .select('id');
    
  if (customersError) {
    console.error('Error fetching customers:', customersError);
    return;
  }
  
  const validCustomerIds = new Set(customers.map(c => c.id));
  console.log(`Found ${validCustomerIds.size} valid customer IDs`);
  
  // Read orders CSV
  const ordersCSV = fs.readFileSync('./business-data-csv/orders.csv', 'utf8');
  const ordersData = Papa.parse(ordersCSV, { header: true, skipEmptyLines: true }).data;
  
  // Filter orders to only include those with valid customer IDs
  const validOrders = ordersData.filter(order => {
    const customerId = parseInt(order.customer_id);
    return validCustomerIds.has(customerId);
  });
  
  console.log(`Filtered orders: ${validOrders.length} out of ${ordersData.length} have valid customer IDs`);
  
  // Get demo user ID
  const { data: demoUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', 'demo@techvibe.com')
    .single();
    
  if (!demoUser) {
    console.error('Demo user not found');
    return;
  }
  
  // Transform and insert orders in batches
  const batchSize = 100;
  let imported = 0;
  let errors = 0;
  
  for (let i = 0; i < validOrders.length; i += batchSize) {
    const batch = validOrders.slice(i, i + batchSize);
    const transformedBatch = batch.map(order => ({
      id: parseInt(order.id),
      user_id: demoUser.id,
      customer_id: parseInt(order.customer_id),
      order_date: order.order_date.split('T')[0], // Extract date part
      status: order.status.toLowerCase(),
      payment_method: order.payment_method,
      shipping_address: order.shipping_address,
      shipping_city: order.shipping_city,
      shipping_state: order.shipping_state,
      shipping_zip: order.shipping_zip,
      shipping_cost: parseFloat(order.shipping_cost),
      tax_amount: parseFloat(order.tax_amount),
      total_amount: parseFloat(order.total_amount),
      created_at: order.created_at
    }));
    
    const { data, error } = await supabase
      .from('orders')
      .upsert(transformedBatch, { onConflict: 'id' });
      
    if (error) {
      console.error(`Batch ${Math.floor(i/batchSize) + 1} error:`, error.message);
      errors++;
    } else {
      imported += transformedBatch.length;
      console.log(`Imported batch ${Math.floor(i/batchSize) + 1}: ${transformedBatch.length} orders`);
    }
  }
  
  console.log(`✅ Orders import completed: ${imported} imported, ${errors} errors`);
}

async function fixDailyMetricsData() {
  console.log('🔧 Fixing daily metrics data...');
  
  // Get demo user ID
  const { data: demoUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', 'demo@techvibe.com')
    .single();
    
  if (!demoUser) {
    console.error('Demo user not found');
    return;
  }
  
  // Read daily metrics CSV
  const metricsCSV = fs.readFileSync('./business-data-csv/daily_metrics.csv', 'utf8');
  const metricsData = Papa.parse(metricsCSV, { header: true, skipEmptyLines: true }).data;
  
  console.log(`Processing ${metricsData.length} daily metrics records`);
  
  // Transform and insert metrics in batches
  const batchSize = 50;
  let imported = 0;
  let errors = 0;
  
  for (let i = 0; i < metricsData.length; i += batchSize) {
    const batch = metricsData.slice(i, i + batchSize);
    const transformedBatch = batch.map(metric => {
      // Ensure numeric values are within reasonable bounds and precision
      const revenue = Math.min(parseFloat(metric.revenue) || 0, 999999999.99);
      const avgOrderValue = Math.min(parseFloat(metric.avg_order_value) || 0, 999999.99);
      const conversionRate = Math.min(parseFloat(metric.conversion_rate) || 0, 100.00);
      const cartAbandonmentRate = Math.min(parseFloat(metric.cart_abandonment_rate) || 0, 100.00);
      const returnRate = Math.min(parseFloat(metric.return_rate) || 0, 100.00);
      
      return {
        user_id: demoUser.id,
        date: metric.date,
        revenue: Math.round(revenue * 100) / 100, // 2 decimal places
        orders: parseInt(metric.orders) || 0,
        new_customers: parseInt(metric.new_customers) || 0,
        website_visitors: parseInt(metric.website_visitors) || 0,
        conversion_rate: Math.round(conversionRate * 100) / 100, // 2 decimal places
        avg_order_value: Math.round(avgOrderValue * 100) / 100, // 2 decimal places
        cart_abandonment_rate: Math.round(cartAbandonmentRate * 100) / 100, // 2 decimal places
        return_rate: Math.round(returnRate * 100) / 100 // 2 decimal places
      };
    });
    
    const { data, error } = await supabase
      .from('daily_metrics')
      .upsert(transformedBatch, { onConflict: 'user_id,date' });
      
    if (error) {
      console.error(`Batch ${Math.floor(i/batchSize) + 1} error:`, error.message);
      errors++;
    } else {
      imported += transformedBatch.length;
      console.log(`Imported batch ${Math.floor(i/batchSize) + 1}: ${transformedBatch.length} metrics`);
    }
  }
  
  console.log(`✅ Daily metrics import completed: ${imported} imported, ${errors} errors`);
}

async function fixOrderItemsData() {
  console.log('🔧 Fixing order items data...');
  
  // Get all existing order IDs
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('id');
    
  if (ordersError) {
    console.error('Error fetching orders:', ordersError);
    return;
  }
  
  const validOrderIds = new Set(orders.map(o => o.id));
  console.log(`Found ${validOrderIds.size} valid order IDs`);
  
  // Get all existing product IDs
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id');
    
  if (productsError) {
    console.error('Error fetching products:', productsError);
    return;
  }
  
  const validProductIds = new Set(products.map(p => p.id));
  console.log(`Found ${validProductIds.size} valid product IDs`);
  
  // Get demo user ID
  const { data: demoUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', 'demo@techvibe.com')
    .single();
    
  if (!demoUser) {
    console.error('Demo user not found');
    return;
  }
  
  // Read order items CSV
  const orderItemsCSV = fs.readFileSync('./business-data-csv/order_items.csv', 'utf8');
  const orderItemsData = Papa.parse(orderItemsCSV, { header: true, skipEmptyLines: true }).data;
  
  // Filter order items to only include those with valid order and product IDs
  const validOrderItems = orderItemsData.filter(item => {
    const orderId = parseInt(item.order_id);
    const productId = parseInt(item.product_id);
    return validOrderIds.has(orderId) && validProductIds.has(productId) && item.product_name && item.product_name.trim();
  });
  
  console.log(`Filtered order items: ${validOrderItems.length} out of ${orderItemsData.length} have valid references`);
  
  // Transform and insert order items in batches
  const batchSize = 100;
  let imported = 0;
  let errors = 0;
  
  for (let i = 0; i < validOrderItems.length; i += batchSize) {
    const batch = validOrderItems.slice(i, i + batchSize);
    const transformedBatch = batch.map(item => ({
      id: parseInt(item.id),
      user_id: demoUser.id,
      order_id: parseInt(item.order_id),
      product_id: parseInt(item.product_id),
      product_name: item.product_name.trim(),
      quantity: parseInt(item.quantity),
      unit_price: parseFloat(item.unit_price),
      total_price: parseFloat(item.total_price)
    }));
    
    const { data, error } = await supabase
      .from('order_items')
      .upsert(transformedBatch, { onConflict: 'id' });
      
    if (error) {
      console.error(`Batch ${Math.floor(i/batchSize) + 1} error:`, error.message);
      errors++;
    } else {
      imported += transformedBatch.length;
      console.log(`Imported batch ${Math.floor(i/batchSize) + 1}: ${transformedBatch.length} order items`);
    }
  }
  
  console.log(`✅ Order items import completed: ${imported} imported, ${errors} errors`);
}

async function verifyImport() {
  console.log('🔍 Verifying import...');
  
  const tables = ['customers', 'products', 'suppliers', 'orders', 'order_items', 'marketing_campaigns', 'financial_records', 'inventory_movements', 'daily_metrics'];
  
  for (const table of tables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
      
    if (error) {
      console.error(`Error counting ${table}:`, error);
    } else {
      console.log(`${table}: ${count} records`);
    }
  }
}

async function main() {
  try {
    console.log('🚀 Starting data import fixes...');
    
    await fixOrdersData();
    await fixOrderItemsData();
    await fixDailyMetricsData();
    await verifyImport();
    
    console.log('✅ All data import fixes completed successfully!');
  } catch (error) {
    console.error('❌ Error during data import fixes:', error);
    process.exit(1);
  }
}

main();