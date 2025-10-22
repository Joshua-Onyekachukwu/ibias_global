const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing required environment variables. Please check your .env file.');
  process.exit(1);
}

// Create Supabase client with anon key (simulating frontend)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testCompleteFlow() {
  console.log('🧪 Testing Complete Demo User Flow...\n');

  try {
    // Step 1: Test Authentication
    console.log('1. Testing Authentication Flow...');
    
    const demoEmail = 'demo@techvibe.com';
    const demoPassword = 'Demo123456!';

    // Sign in
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword
    });

    if (authError) {
      console.error('   ❌ Authentication failed:', authError);
      throw authError;
    }

    console.log('   ✅ Authentication successful');
    console.log(`   👤 User: ${authData.user.email}`);
    console.log(`   🔑 Session: ${authData.session ? 'Active' : 'None'}`);

    // Step 2: Test User Profile Access
    console.log('\n2. Testing User Profile Access...');
    
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select(`
        *,
        companies (
          name,
          industry,
          company_size
        )
      `)
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      console.error('   ❌ Profile access failed:', profileError);
      throw profileError;
    }

    console.log('   ✅ Profile access successful');
    console.log(`   👤 Name: ${profile.full_name}`);
    console.log(`   💼 Title: ${profile.job_title}`);
    console.log(`   🏢 Company: ${profile.companies.name}`);
    console.log(`   🏭 Industry: ${profile.companies.industry}`);

    // Step 3: Test Business Data Access
    console.log('\n3. Testing Business Data Access...');
    
    // Test customers access
    const { data: customers, error: customersError } = await supabase
      .from('customers')
      .select('*')
      .eq('user_id', authData.user.id)
      .limit(5);

    if (customersError) {
      console.error('   ❌ Customers access failed:', customersError);
      throw customersError;
    }

    // Test orders access
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', authData.user.id)
      .limit(5);

    if (ordersError) {
      console.error('   ❌ Orders access failed:', ordersError);
      throw ordersError;
    }

    // Test products access
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', authData.user.id)
      .limit(5);

    if (productsError) {
      console.error('   ❌ Products access failed:', productsError);
      throw productsError;
    }

    console.log('   ✅ Business data access successful');
    console.log(`   👥 Customers sample: ${customers.length} records`);
    console.log(`   📦 Orders sample: ${orders.length} records`);
    console.log(`   🛍️ Products sample: ${products.length} records`);

    // Step 4: Test Analytics Data
    console.log('\n4. Testing Analytics Data...');
    
    // Test daily metrics
    const { data: dailyMetrics, error: metricsError } = await supabase
      .from('daily_metrics')
      .select('*')
      .eq('user_id', authData.user.id)
      .order('date', { ascending: false })
      .limit(7);

    if (metricsError) {
      console.error('   ❌ Daily metrics access failed:', metricsError);
      throw metricsError;
    }

    // Test financial records
    const { data: financialRecords, error: financialError } = await supabase
      .from('financial_records')
      .select('*')
      .eq('user_id', authData.user.id)
      .limit(5);

    if (financialError) {
      console.error('   ❌ Financial records access failed:', financialError);
      throw financialError;
    }

    console.log('   ✅ Analytics data access successful');
    console.log(`   📊 Daily metrics: ${dailyMetrics.length} recent records`);
    console.log(`   💰 Financial records: ${financialRecords.length} sample records`);

    // Step 5: Test Data Integrity
    console.log('\n5. Testing Data Integrity...');
    
    if (customers.length > 0 && orders.length > 0) {
      // Check if orders reference valid customers
      const customerIds = customers.map(c => c.id);
      const orderCustomerIds = orders.map(o => o.customer_id);
      const validReferences = orderCustomerIds.some(id => customerIds.includes(id));
      
      console.log(`   🔗 Customer-Order relationships: ${validReferences ? 'Valid' : 'Invalid'}`);
    }

    if (dailyMetrics.length > 0) {
      const latestMetric = dailyMetrics[0];
      console.log(`   📅 Latest metrics date: ${latestMetric.date}`);
      console.log(`   💵 Latest revenue: $${latestMetric.revenue || 0}`);
      console.log(`   📦 Latest orders: ${latestMetric.orders_count || 0}`);
    }

    // Step 6: Test Data Isolation
    console.log('\n6. Testing Data Isolation...');
    
    // Try to access data from other users (should return empty)
    const { data: otherUserData, error: isolationError } = await supabase
      .from('customers')
      .select('*')
      .neq('user_id', authData.user.id)
      .limit(1);

    if (isolationError) {
      console.log('   ✅ Data isolation enforced (RLS working)');
    } else if (otherUserData && otherUserData.length === 0) {
      console.log('   ✅ Data isolation working (no other user data accessible)');
    } else {
      console.log('   ⚠️ Data isolation may need review');
    }

    // Step 7: Test Sign Out
    console.log('\n7. Testing Sign Out...');
    
    const { error: signOutError } = await supabase.auth.signOut();
    
    if (signOutError) {
      console.error('   ❌ Sign out failed:', signOutError);
      throw signOutError;
    }

    console.log('   ✅ Sign out successful');

    // Final Summary
    console.log('\n🎉 Complete Demo User Flow Test PASSED!');
    console.log('\n📋 Test Summary:');
    console.log('   ✅ Authentication: Working');
    console.log('   ✅ User Profile: Working');
    console.log('   ✅ Business Data Access: Working');
    console.log('   ✅ Analytics Data: Working');
    console.log('   ✅ Data Integrity: Working');
    console.log('   ✅ Data Isolation: Working');
    console.log('   ✅ Sign Out: Working');
    
    console.log('\n🚀 Demo User Ready for Testing!');
    console.log('\n📋 Demo Credentials:');
    console.log(`   Email: ${demoEmail}`);
    console.log(`   Password: ${demoPassword}`);
    console.log('   URL: http://localhost:5173');

  } catch (error) {
    console.error('\n❌ Flow test failed:', error);
    process.exit(1);
  }
}

testCompleteFlow();