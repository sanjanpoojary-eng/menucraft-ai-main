const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const SUPABASE_URL = "https://hlhxruvgngdrucqbovvc.supabase.co";
const SUPABASE_SERVICE_KEY = "YOUR_SERVICE_ROLE_KEY_HERE"; // You'll need to get this from Supabase dashboard

// Admin user details
const ADMIN_EMAIL = "admin@menucraft.in";
const ADMIN_PASSWORD = "admin@123";

// Create Supabase client with service role key for admin operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    
    // Step 1: Create the user in auth.users
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true, // Auto-confirm the email
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return;
    }

    console.log('Auth user created successfully:', authData.user.id);

    // Step 2: Create profile with admin user_type
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        user_type: 'admin',
      });

    if (profileError) {
      console.error('Error creating profile:', profileError);
      
      // If it's a constraint error, let's try to update the constraint first
      if (profileError.message.includes('profiles_user_type_check')) {
        console.log('Attempting to fix constraint...');
        
        // Drop and recreate the constraint
        const { error: constraintError } = await supabase.rpc('exec_sql', {
          sql: `
            ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;
            ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check 
            CHECK (user_type IN ('admin', 'restaurant_owner', 'customer'));
          `
        });

        if (constraintError) {
          console.error('Error updating constraint:', constraintError);
        } else {
          console.log('Constraint updated, retrying profile creation...');
          
          // Try creating profile again
          const { data: retryData, error: retryError } = await supabase
            .from('profiles')
            .insert({
              id: authData.user.id,
              user_type: 'admin',
            });

          if (retryError) {
            console.error('Error creating profile after constraint fix:', retryError);
          } else {
            console.log('Profile created successfully after constraint fix');
          }
        }
      }
      return;
    }

    console.log('Profile created successfully');
    console.log('Admin user created successfully!');
    console.log('Email:', ADMIN_EMAIL);
    console.log('Password:', ADMIN_PASSWORD);
    console.log('User ID:', authData.user.id);

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the function
createAdminUser(); 