const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkAndUpdateDemo() {
  try {
    console.log('🔍 Checking demo user and data...\n');
    
    // Check if demo user exists
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();
    if (userError) throw userError;
    
    const demoUser = users.users.find(u => u.email === 'demo@techvibe.com');
    console.log('Demo user exists:', !!demoUser);
    
    if (demoUser) {
      console.log('Demo user ID:', demoUser.id);
      
      // Update demo user with first and last name
      const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(
        demoUser.id,
        {
          user_metadata: {
            first_name: 'Alex',
            last_name: 'Johnson',
            company: 'TechVibe Electronics',
            role: 'CEO'
          }
        }
      );
      
      if (updateError) {
        console.error('❌ Error updating user:', updateError.message);
      } else {
        console.log('✅ Demo user updated with name: Alex Johnson');
      }
    } else {
      console.log('❌ Demo user not found');
    }
    
    console.log('\n📊 Checking existing data counts...');
    
    // Check existing data counts
    const tables = ['customers', 'products', 'suppliers', 'orders', 'order_items', 'daily_metrics'];
    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ ${table}: Error - ${error.message}`);
      } else {
        console.log(`✅ ${table}: ${count} records`);
      }
    }
    
    // Check if we have any data at all
    const { data: customerSample, error: customerError } = await supabase
      .from('customers')
      .select('*')
      .limit(3);
      
    if (!customerError && customerSample && customerSample.length > 0) {
      console.log('\n📋 Sample customer data:');
      customerSample.forEach(customer => {
        console.log(`  - ${customer.first_name} ${customer.last_name} (${customer.email})`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkAndUpdateDemo();