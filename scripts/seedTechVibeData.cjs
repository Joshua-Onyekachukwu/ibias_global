const { createClient } = require('@supabase/supabase-js');
const { CSVImportService } = require('../src/utils/csvImportService.js');
const fs = require('fs/promises');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

// Supabase configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase configuration. Please check your environment variables.');
  process.exit(1);
}

// Demo user configuration
const DEMO_USER = {
  email: 'demo@techvibe.com',
  password: 'TechVibe2024!',
  firstName: 'Alex',
  lastName: 'Johnson',
  companyName: 'TechVibe Electronics',
  role: 'CEO'
};

async function createDemoUser(supabase) {
  console.log('🔐 Creating demo user account...');
  
  try {
    // Check if demo user already exists
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const demoUserExists = existingUser.users.find(user => user.email === DEMO_USER.email);
    
    if (demoUserExists) {
      console.log('✅ Demo user already exists:', DEMO_USER.email);
      
      // Update user metadata with first and last name
      const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(
        demoUserExists.id,
        {
          user_metadata: {
            first_name: DEMO_USER.firstName,
            last_name: DEMO_USER.lastName,
            company_name: DEMO_USER.companyName,
            role: DEMO_USER.role
          }
        }
      );
      
      if (updateError) {
        console.warn('⚠️ Warning: Could not update user metadata:', updateError.message);
      } else {
        console.log('✅ Demo user updated with name: Alex Johnson');
      }
      
      return demoUserExists.id;
    }

    // Create new demo user
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      email_confirm: true,
      user_metadata: {
        first_name: DEMO_USER.firstName,
        last_name: DEMO_USER.lastName,
        company_name: DEMO_USER.companyName,
        role: DEMO_USER.role
      }
    });

    if (createError) {
      throw createError;
    }

    console.log('✅ Demo user created successfully:', DEMO_USER.email);
    return newUser.user.id;
  } catch (error) {
    console.error('❌ Error creating demo user:', error.message);
    throw error;
  }
}

async function readCSVFiles() {
  console.log('📁 Reading CSV files...');
  
  const csvPath = path.join(__dirname, '..', 'business-data-csv');
  
  try {
    const files = {
      customers: await fs.readFile(path.join(csvPath, 'customers.csv'), 'utf-8'),
      products: await fs.readFile(path.join(csvPath, 'products.csv'), 'utf-8'),
      orders: await fs.readFile(path.join(csvPath, 'orders.csv'), 'utf-8'),
      order_items: await fs.readFile(path.join(csvPath, 'order_items.csv'), 'utf-8'),
      suppliers: await fs.readFile(path.join(csvPath, 'suppliers.csv'), 'utf-8'),
      marketing_campaigns: await fs.readFile(path.join(csvPath, 'marketing_campaigns.csv'), 'utf-8'),
      financial_records: await fs.readFile(path.join(csvPath, 'financial_records.csv'), 'utf-8'),
      inventory_movements: await fs.readFile(path.join(csvPath, 'inventory_movements.csv'), 'utf-8'),
      daily_metrics: await fs.readFile(path.join(csvPath, 'daily_metrics.csv'), 'utf-8')
    };

    console.log('✅ All CSV files loaded successfully');
    return files;
  } catch (error) {
    console.error('❌ Error reading CSV files:', error.message);
    throw error;
  }
}

async function verifyImport(supabase) {
  console.log('\n🔍 Verifying import...');
  
  const tables = [
    'customers', 'products', 'orders', 'order_items', 
    'suppliers', 'marketing_campaigns', 'financial_records', 
    'inventory_movements', 'daily_metrics'
  ];
  
  for (const table of tables) {
    try {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ ${table}: Error - ${error.message}`);
      } else {
        console.log(`✅ ${table}: ${count} records`);
      }
    } catch (error) {
      console.log(`❌ ${table}: Error - ${error.message}`);
    }
  }
}

async function main() {
  try {
    console.log('🚀 Starting TechVibe Electronics data seeding...\n');
    
    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Create demo user
    const userId = await createDemoUser(supabase);
    
    // Read CSV files
    const csvFiles = await readCSVFiles();
    
    // Import data using the CSV import service
    console.log('📊 Starting data import...');
    const importService = new CSVImportService(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, userId);
    
    try {
      const result = await importService.importAllData(csvFiles);
      
      console.log('\n📈 Import Results:');
      console.log('================');
      console.log(`Status: ${result.success ? '✅ SUCCESS' : '❌ FAILED'}`);
      console.log(`Message: ${result.message}`);
      console.log(`Total Records: ${result.totalRecords}`);
      console.log(`Imported Records: ${result.importedRecords}`);
      
      if (result.errors.length > 0) {
        console.log('\n❌ Errors:');
        result.errors.forEach(error => console.log(`  - ${error}`));
      }
      
      console.log('\n📋 Table Details:');
      result.progress.forEach(progress => {
        const status = progress.status === 'completed' ? '✅' : 
                      progress.status === 'error' ? '❌' : 
                      progress.status === 'processing' ? '⏳' : '⏸️';
        console.log(`  ${status} ${progress.table}: ${progress.processed}/${progress.total} records`);
        if (progress.error) {
          console.log(`    Error: ${progress.error}`);
        }
      });
    } catch (importError) {
      console.error('❌ Import failed:', importError.message);
    }
    
    // Verify import
    await verifyImport(supabase);
    
    // Display demo account information
    console.log('\n🎯 Demo Account Information:');
    console.log('============================');
    console.log(`Email: ${DEMO_USER.email}`);
    console.log(`Password: ${DEMO_USER.password}`);
    console.log(`Name: ${DEMO_USER.firstName} ${DEMO_USER.lastName}`);
    console.log(`Company: ${DEMO_USER.companyName}`);
    console.log(`Role: ${DEMO_USER.role}`);
    console.log('\n📝 You can use these credentials to log in and explore the TechVibe Electronics demo data.');
    
    console.log('\n✅ Data seeding completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Data seeding failed:', error.message);
    process.exit(1);
  }
}

main();