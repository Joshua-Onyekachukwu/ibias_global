const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables. Please check your .env file.');
  process.exit(1);
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function setupDemoUser() {
  console.log('🚀 Setting up TechVibe Electronics demo user...\n');

  try {
    // Step 1: Create or get the company
    console.log('1. Creating/Getting TechVibe Electronics company...');
    
    // Check if company exists
    const { data: existingCompany, error: companyCheckError } = await supabase
      .from('companies')
      .select('*')
      .eq('slug', 'techvibe-electronics')
      .single();

    let companyId;
    
    if (existingCompany) {
      console.log('   ✅ Company already exists:', existingCompany.name);
      companyId = existingCompany.id;
    } else {
      // Create new company
      const { data: newCompany, error: companyError } = await supabase
        .from('companies')
        .insert({
          name: 'TechVibe Electronics',
          slug: 'techvibe-electronics',
          industry: 'Electronics & Technology',
          company_size: '201-1000',
          website_url: 'https://techvibe-electronics.com',
          subscription_plan: 'growth',
          subscription_status: 'active',
          billing_email: 'billing@techvibe-electronics.com',
          settings: {
            timezone: 'America/New_York',
            currency: 'USD',
            date_format: 'MM/DD/YYYY'
          }
        })
        .select()
        .single();

      if (companyError) {
        console.error('   ❌ Error creating company:', companyError);
        throw companyError;
      }

      console.log('   ✅ Company created:', newCompany.name);
      companyId = newCompany.id;
    }

    // Step 2: Create or update the demo user
    console.log('\n2. Creating/Updating demo user...');
    
    const demoEmail = 'demo@techvibe.com';
    const demoPassword = 'Demo123456!';

    // Check if user exists in auth.users
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('   ❌ Error listing users:', listError);
      throw listError;
    }

    let demoUser = users.find(user => user.email === demoEmail);
    
    if (!demoUser) {
      // Create new user
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: demoEmail,
        password: demoPassword,
        email_confirm: true,
        user_metadata: {
          full_name: 'Alex Johnson',
          first_name: 'Alex',
          last_name: 'Johnson'
        }
      });

      if (createError) {
        console.error('   ❌ Error creating user:', createError);
        throw createError;
      }

      demoUser = newUser.user;
      console.log('   ✅ Demo user created:', demoUser.email);
    } else {
      // Update existing user password and confirm email
      const { error: updateError } = await supabase.auth.admin.updateUserById(demoUser.id, {
        password: demoPassword,
        email_confirm: true,
        user_metadata: {
          full_name: 'Alex Johnson',
          first_name: 'Alex',
          last_name: 'Johnson'
        }
      });

      if (updateError) {
        console.error('   ❌ Error updating user:', updateError);
        throw updateError;
      }

      console.log('   ✅ Demo user updated:', demoUser.email);
    }

    // Step 3: Create or update user profile
    console.log('\n3. Creating/Updating user profile...');
    
    const { data: existingProfile, error: profileCheckError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', demoUser.id)
      .single();

    const profileData = {
      id: demoUser.id,
      company_id: companyId,
      full_name: 'Alex Johnson',
      job_title: 'Chief Executive Officer',
      role: 'admin',
      permissions: ['read', 'write', 'admin'],
      preferences: {
        theme: 'light',
        notifications: true,
        dashboard_layout: 'default'
      },
      onboarding_completed: true,
      last_active_at: new Date().toISOString()
    };

    if (existingProfile) {
      // Update existing profile
      const { error: updateProfileError } = await supabase
        .from('user_profiles')
        .update(profileData)
        .eq('id', demoUser.id);

      if (updateProfileError) {
        console.error('   ❌ Error updating profile:', updateProfileError);
        throw updateProfileError;
      }

      console.log('   ✅ User profile updated');
    } else {
      // Create new profile
      const { error: createProfileError } = await supabase
        .from('user_profiles')
        .insert(profileData);

      if (createProfileError) {
        console.error('   ❌ Error creating profile:', createProfileError);
        throw createProfileError;
      }

      console.log('   ✅ User profile created');
    }

    // Step 4: Test login
    console.log('\n4. Testing demo user login...');
    
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword
    });

    if (loginError) {
      console.error('   ❌ Login test failed:', loginError);
      throw loginError;
    }

    console.log('   ✅ Login test successful');

    // Step 5: Verify business data association
    console.log('\n5. Verifying business data association...');
    
    const { count: customerCount } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', demoUser.id);

    const { count: orderCount } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', demoUser.id);

    const { count: productCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', demoUser.id);

    console.log(`   📊 Associated data:`);
    console.log(`      - Customers: ${customerCount || 0}`);
    console.log(`      - Orders: ${orderCount || 0}`);
    console.log(`      - Products: ${productCount || 0}`);

    // Sign out
    await supabase.auth.signOut();

    console.log('\n🎉 Demo user setup completed successfully!');
    console.log('\n📋 Demo User Credentials:');
    console.log(`   Email: ${demoEmail}`);
    console.log(`   Password: ${demoPassword}`);
    console.log(`   Company: TechVibe Electronics`);
    console.log(`   Role: CEO (Admin)`);

  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
}

setupDemoUser();