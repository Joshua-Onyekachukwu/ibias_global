const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing required environment variables. Please check your .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDemoLogin() {
  console.log('🔐 Testing Demo User Login Flow...\n');

  try {
    // Test demo user credentials
    const demoEmail = 'demo@techvibe.com';
    const demoPassword = 'demo123456';

    console.log(`📧 Attempting to sign in with: ${demoEmail}`);

    // Attempt to sign in
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword
    });

    if (authError) {
      console.error('❌ Authentication failed:', authError.message);
      
      // Check if user exists
      console.log('\n🔍 Checking if demo user exists in auth.users...');
      const { data: userData, error: userError } = await supabase
        .from('auth.users')
        .select('*')
        .eq('email', demoEmail)
        .single();

      if (userError) {
        console.log('❌ Demo user not found in auth.users');
        console.log('🔧 Creating demo user...');
        
        // Create demo user
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: demoEmail,
          password: demoPassword,
          options: {
            data: {
              full_name: 'Alex Johnson',
              company: 'TechVibe Electronics'
            }
          }
        });

        if (signUpError) {
          console.error('❌ Failed to create demo user:', signUpError.message);
          return;
        }

        console.log('✅ Demo user created successfully');
        console.log('📧 Please check email for confirmation link or manually confirm user');
        return;
      } else {
        console.log('✅ Demo user exists in database');
        console.log('❓ User might need email confirmation');
      }
      return;
    }

    console.log('✅ Authentication successful!');
    console.log(`👤 User ID: ${authData.user.id}`);
    console.log(`📧 Email: ${authData.user.email}`);
    console.log(`✅ Email confirmed: ${authData.user.email_confirmed_at ? 'Yes' : 'No'}`);

    // Check user profile
    console.log('\n👤 Checking user profile...');
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', authData.user.id)
      .single();

    if (profileError) {
      console.log('❌ No profile found, creating one...');
      
      // Create user profile
      const { data: newProfile, error: createProfileError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: authData.user.id,
          email: demoEmail,
          full_name: 'Alex Johnson',
          company_name: 'TechVibe Electronics',
          industry: 'E-commerce',
          role: 'CEO',
          subscription_tier: 'premium',
          onboarding_completed: true
        })
        .select()
        .single();

      if (createProfileError) {
        console.error('❌ Failed to create profile:', createProfileError.message);
      } else {
        console.log('✅ User profile created successfully');
      }
    } else {
      console.log('✅ User profile found:');
      console.log(`   Name: ${profileData.full_name}`);
      console.log(`   Company: ${profileData.company_name}`);
      console.log(`   Industry: ${profileData.industry}`);
      console.log(`   Onboarding: ${profileData.onboarding_completed ? 'Completed' : 'Pending'}`);
    }

    // Check business data
    console.log('\n📊 Checking business data...');
    const { data: customerCount } = await supabase
      .from('customers')
      .select('id', { count: 'exact' })
      .eq('user_id', authData.user.id);

    const { data: orderCount } = await supabase
      .from('orders')
      .select('id', { count: 'exact' })
      .eq('user_id', authData.user.id);

    const { data: productCount } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('user_id', authData.user.id);

    console.log(`📈 Business Data Summary:`);
    console.log(`   Customers: ${customerCount?.length || 0}`);
    console.log(`   Orders: ${orderCount?.length || 0}`);
    console.log(`   Products: ${productCount?.length || 0}`);

    // Sign out
    await supabase.auth.signOut();
    console.log('\n🚪 Signed out successfully');

    console.log('\n🎉 Demo user login test completed successfully!');

  } catch (error) {
    console.error('💥 Unexpected error:', error.message);
  }
}

testDemoLogin();