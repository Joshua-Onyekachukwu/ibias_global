const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with service role key for admin operations
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables. Please check your .env file.');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function confirmDemoUser() {
  console.log('🔧 Confirming Demo User Email...\n');

  try {
    const demoEmail = 'demo@techvibe.com';

    // Get the user by email
    const { data: users, error: getUserError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (getUserError) {
      console.error('❌ Error fetching users:', getUserError.message);
      return;
    }

    const demoUser = users.users.find(user => user.email === demoEmail);
    
    if (!demoUser) {
      console.log('❌ Demo user not found');
      return;
    }

    console.log(`👤 Found demo user: ${demoUser.id}`);
    console.log(`📧 Email confirmed: ${demoUser.email_confirmed_at ? 'Yes' : 'No'}`);

    if (!demoUser.email_confirmed_at) {
      console.log('🔧 Confirming email...');
      
      // Confirm the user's email
      const { data: updateData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        demoUser.id,
        {
          email_confirm: true
        }
      );

      if (updateError) {
        console.error('❌ Error confirming email:', updateError.message);
        return;
      }

      console.log('✅ Email confirmed successfully!');
    } else {
      console.log('✅ Email already confirmed');
    }

    // Create or update user profile
    console.log('\n👤 Setting up user profile...');
    
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .upsert({
        user_id: demoUser.id,
        email: demoEmail,
        full_name: 'Alex Johnson',
        company_name: 'TechVibe Electronics',
        industry: 'E-commerce',
        role: 'CEO',
        subscription_tier: 'premium',
        onboarding_completed: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (profileError) {
      console.error('❌ Error creating profile:', profileError.message);
    } else {
      console.log('✅ User profile created/updated successfully');
    }

    // Test login with confirmed user
    console.log('\n🔐 Testing login with confirmed user...');
    
    const supabaseClient = createClient(supabaseUrl, process.env.VITE_SUPABASE_ANON_KEY);
    
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: demoEmail,
      password: 'demo123456'
    });

    if (authError) {
      console.error('❌ Login test failed:', authError.message);
    } else {
      console.log('✅ Login test successful!');
      console.log(`👤 User ID: ${authData.user.id}`);
      console.log(`📧 Email: ${authData.user.email}`);
      
      // Sign out
      await supabaseClient.auth.signOut();
    }

    console.log('\n🎉 Demo user setup completed successfully!');
    console.log('📝 Demo user credentials:');
    console.log('   Email: demo@techvibe.com');
    console.log('   Password: demo123456');

  } catch (error) {
    console.error('💥 Unexpected error:', error.message);
  }
}

confirmDemoUser();