import { supabase } from '../supabase';

export interface User {
  id: string;
  name: string;
  pin: string;
  role: 'admin' | 'staff';
  isActive: boolean;
  tenant_id?: string;
  username?: string;
}

// Simple password hashing (for demo purposes - in production, use proper bcrypt/scrypt)
const hashPassword = async (password: string): Promise<string> => {
  // For production, use a proper hashing library
  // This is a simple base64 encoding for demo purposes
  return btoa(password);
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  try {
    return btoa(password) === hash;
  } catch {
    return false;
  }
};

// Custom error types for better error handling
export class AdminLoginError extends Error {
  constructor(
    message: string,
    public errorType: 'no_center' | 'no_password' | 'wrong_password' | 'user_creation_failed',
    public details?: any
  ) {
    super(message);
    this.name = 'AdminLoginError';
  }
}

export const authService = {
  // Hash password utility (exposed for Super Admin to create credentials)
  hashPassword,
  
  // Unified login - automatically detects user type
  async unifiedLogin(usernameOrPin: string, passwordOrEmpty: string): Promise<{ user: User | null; userType: 'super_admin' | 'admin' | 'staff' | null; tenantId: string | null }> {
    try {
      console.log('[Auth] Unified login attempt for:', usernameOrPin);
      
      // 1. Try Super Admin login (username + password)
      console.log('[Auth] Attempting Super Admin login');
      const { data: superAdminData, error: superAdminError } = await supabase
        .from('super_admins')
        .select('*')
        .eq('username', usernameOrPin)
        .maybeSingle();

      if (!superAdminError && superAdminData && superAdminData.password_hash) {
        const isValidPassword = await verifyPassword(passwordOrEmpty, superAdminData.password_hash);
        
        if (isValidPassword) {
          console.log('[Auth] ✅ Super Admin login successful');
          const user: User = {
            id: superAdminData.id,
            name: superAdminData.name,
            pin: superAdminData.pin || '000000',
            role: 'admin', // Note: we use 'admin' role in User type
            isActive: true,
          };
          return { user, userType: 'super_admin', tenantId: 'super_admin' };
        }
      }
      
      // 2. Try Admin login (username + password from sports_centers)
      console.log('[Auth] Attempting Admin login');
      const { data: centerData, error: centerError } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('admin_username', usernameOrPin)
        .eq('status', 'Active')
        .single();

      if (!centerError && centerData && centerData.admin_password_hash) {
        const isValidPassword = await verifyPassword(passwordOrEmpty, centerData.admin_password_hash);
        
        if (isValidPassword) {
          console.log('[Auth] ✅ Admin login successful for center:', centerData.center_name);
          
          // Get or create admin user
          let { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('tenant_id', centerData.tenant_id)
            .eq('role', 'admin')
            .eq('is_active', true)
            .maybeSingle();

          // Auto-create admin user if doesn't exist
          if (!userData) {
            console.log('[Auth] Creating admin user for tenant:', centerData.tenant_id);
            
            // Try RPC function first
            try {
              const { data: rpcData, error: rpcError } = await supabase.rpc('create_or_update_admin_user', {
                p_tenant_id: centerData.tenant_id,
                p_name: centerData.admin_name,
                p_pin: centerData.admin_pin,
              });

              if (!rpcError && rpcData && rpcData.length > 0) {
                userData = rpcData[0];
              }
            } catch (rpcErr) {
              console.log('[Auth] RPC not available, using direct insert');
            }
            
            // Fallback to direct insert
            if (!userData) {
              const { data: newUser, error: createError } = await supabase
                .from('users')
                .insert({
                  tenant_id: centerData.tenant_id,
                  name: centerData.admin_name,
                  pin: centerData.admin_pin,
                  role: 'admin',
                  is_active: true,
                })
                .select()
                .single();
                
              if (createError) {
                console.error('[Auth] Failed to create admin user:', createError);
                if (createError.code === '42501') {
                  throw createError; // RLS error
                }
              } else {
                userData = newUser;
              }
            }
          }
          
          if (userData) {
            const user: User = {
              id: userData.id,
              name: userData.name,
              pin: userData.pin,
              role: 'admin',
              isActive: userData.is_active,
              tenant_id: userData.tenant_id,
              username: usernameOrPin,
            };
            return { user, userType: 'admin', tenantId: centerData.tenant_id };
          }
        }
      }
      
      // 3. Try Staff login (username + password from users table)
      console.log('[Auth] Attempting Staff login');
      const { data: staffData, error: staffError } = await supabase
        .from('users')
        .select('*')
        .eq('username', usernameOrPin)
        .eq('role', 'staff')
        .eq('is_active', true)
        .maybeSingle();

      if (!staffError && staffData && staffData.password_hash) {
        const isValidPassword = await verifyPassword(passwordOrEmpty, staffData.password_hash);
        
        if (isValidPassword) {
          console.log('[Auth] ✅ Staff login successful for user:', staffData.name);
          const user: User = {
            id: staffData.id,
            name: staffData.name,
            pin: staffData.pin,
            role: 'staff',
            isActive: staffData.is_active,
            tenant_id: staffData.tenant_id,
            username: usernameOrPin,
          };
          return { user, userType: 'staff', tenantId: staffData.tenant_id };
        }
      }
      
      console.log('[Auth] ❌ Login failed - invalid credentials');
      return { user: null, userType: null, tenantId: null };
    } catch (error) {
      console.error('[Auth] Unified login error:', error);
      throw error;
    }
  },
  
  // Login Admin with username and password
  async loginAdminWithUsernamePassword(username: string, password: string): Promise<User | null> {
    try {
      console.log('[Auth] Attempting admin login for username:', username);
      
      // Get the sports center by admin username
      const { data: centerData, error: centerError } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('admin_username', username)
        .eq('status', 'Active')
        .single();

      if (centerError) {
        // PGRST116 means no rows found
        if (centerError.code === 'PGRST116') {
          console.error('[Auth] No active sports center found with username:', username);
          console.error('[Auth] Possible reasons:');
          console.error('[Auth] 1. Username is incorrect');
          console.error('[Auth] 2. Admin credentials have not been set yet in Super Admin panel');
          console.error('[Auth] 3. Sports center status is not "Active"');
          console.error('[Auth] 4. Sports center does not exist');
          console.error('');
          console.error('[Auth] ACTION: Login as Super Admin → Sports Center Management → View Center → Edit Credentials');
          throw new AdminLoginError(
            'No active sports center found with this username',
            'no_center',
            { username, originalError: centerError }
          );
        }
        
        console.error('[Auth] Database error fetching center:', centerError);
        return null;
      }

      if (!centerData) {
        console.error('[Auth] No center found for username:', username);
        throw new AdminLoginError(
          'No sports center found',
          'no_center',
          { username }
        );
      }

      console.log('[Auth] Found center:', centerData.center_name, 'with tenant_id:', centerData.tenant_id);

      // Check if password hash exists
      if (!centerData.admin_password_hash) {
        console.error('[Auth] No password hash found for center. Password not set yet.');
        console.error('[Auth] ACTION: Contact Super Admin to set password in Sports Center Management');
        throw new AdminLoginError(
          'Password not configured for this center',
          'no_password',
          { username, centerName: centerData.center_name }
        );
      }

      console.log('[Auth] Password hash exists, verifying...');

      // Verify password
      const isValidPassword = await verifyPassword(password, centerData.admin_password_hash);
      if (!isValidPassword) {
        console.error('[Auth] Password verification failed for username:', username);
        console.error('[Auth] Please ensure you are entering the correct password.');
        console.error('[Auth] If you forgot your password, contact your Super Admin to reset it in Sports Center Management.');
        throw new AdminLoginError(
          'Invalid password',
          'wrong_password',
          { username }
        );
      }

      console.log('[Auth] Password verified successfully');

      // Get the admin user record
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('tenant_id', centerData.tenant_id)
        .eq('role', 'admin')
        .eq('is_active', true)
        .maybeSingle();

      if (userError && userError.code !== 'PGRST116') {
        console.error('[Auth] Error fetching user:', userError);
        return null;
      }

      if (!userData) {
        console.error('[Auth] No admin user found for tenant_id:', centerData.tenant_id);
        console.error('[Auth] Creating admin user automatically...');
        console.log('');
        console.log('ℹ️  This is normal for first-time login after setting credentials.');
        console.log('');
        
        // Try using RPC function first (bypasses RLS)
        try {
          console.log('[Auth] Attempting to create admin user via RPC function...');
          const { data: rpcData, error: rpcError } = await supabase.rpc('create_or_update_admin_user', {
            p_tenant_id: centerData.tenant_id,
            p_name: centerData.admin_name,
            p_pin: centerData.admin_pin,
          });

          if (rpcError) {
            console.log('[Auth] RPC function error:', rpcError.message);
            console.log('[Auth] Error code:', rpcError.code);
            if (rpcError.message?.includes('function') && rpcError.message?.includes('does not exist')) {
              console.log('[Auth] ⚠️  RPC function not found - need to run CORRECTED_RLS_FIX.sql');
            }
          }

          if (!rpcError && rpcData && rpcData.length > 0) {
            const newUser = rpcData[0];
            console.log('[Auth] ✅ Admin user created successfully via RPC function!');
            console.log('[Auth] User ID:', newUser.id);
            console.log('[Auth] User Name:', newUser.name);
            console.log('');
            
            return {
              id: newUser.id,
              name: newUser.name,
              pin: newUser.pin,
              role: 'admin',
              isActive: newUser.is_active,
              tenant_id: newUser.tenant_id,
              username: username,
            };
          }
          
          console.log('[Auth] RPC function not available, trying direct insert...');
        } catch (rpcError: any) {
          console.log('[Auth] RPC function failed:', rpcError?.message || 'Unknown error');
          console.log('[Auth] Trying direct insert as fallback...');
        }
        
        // Fallback: Auto-create admin user if it doesn't exist
        console.log('[Auth] Attempting direct INSERT to users table...');
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            tenant_id: centerData.tenant_id,
            name: centerData.admin_name,
            pin: centerData.admin_pin,
            role: 'admin',
            is_active: true,
          })
          .select()
          .single();

        if (createError || !newUser) {
          console.error('[Auth] ❌ Failed to create admin user');
          console.error('[Auth] Error code:', (createError as any)?.code);
          console.error('[Auth] Error message:', createError?.message);
          console.error('');
          
          if ((createError as any)?.code === '42501') {
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.error('🔥 DATABASE PERMISSION ERROR (RLS Policy Missing)');
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.error('');
            console.error('WHAT THIS MEANS:');
            console.error('The database needs permission policies to create users.');
            console.error('This is a one-time database setup issue.');
            console.error('');
            console.error('HOW TO FIX (60 seconds):');
            console.error('');
            console.error('1. Open Supabase Dashboard');
            console.error('   → https://supabase.com/dashboard');
            console.error('');
            console.error('2. Go to SQL Editor → New Query');
            console.error('');
            console.error('3. Copy ENTIRE contents of file:');
            console.error('   → CORRECTED_RLS_FIX.sql');
            console.error('');
            console.error('4. Paste into SQL Editor and click RUN');
            console.error('');
            console.error('5. Hard reload browser (Ctrl+Shift+R)');
            console.error('');
            console.error('6. Try login again - it will work! ✅');
            console.error('');
            console.error('📖 Read: 🔧_ADMIN_USER_ERROR_FIX.md for detailed guide');
            console.error('');
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.error('');
            
            // Throw the error so it can be caught and displayed in UI
            throw createError;
          }
          
          console.error('[Auth] Unexpected error during user creation');
          console.error('[Auth] Please check database connection and table structure');
          return null;
        }

        console.log('[Auth] ✅ Admin user created successfully via direct insert!');
        console.log('[Auth] User ID:', newUser.id);
        console.log('[Auth] User Name:', newUser.name);
        console.log('');
        
        return {
          id: newUser.id,
          name: newUser.name,
          pin: newUser.pin,
          role: 'admin',
          isActive: newUser.is_active,
          tenant_id: newUser.tenant_id,
          username: username,
        };
      }

      console.log('[Auth] Login successful for user:', userData.name);

      return {
        id: userData.id,
        name: userData.name,
        pin: userData.pin,
        role: 'admin',
        isActive: userData.is_active,
        tenant_id: userData.tenant_id,
        username: username,
      };
    } catch (error) {
      console.error('[Auth] Admin login error:', error);
      return null;
    }
  },

  // Login with PIN (for Staff - backward compatibility)
  async loginWithPin(pin: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('pin', pin)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      pin: data.pin,
      role: data.role,
      isActive: data.is_active,
      tenant_id: data.tenant_id,
    };
  },

  // Login Staff with username and password
  async loginStaffWithUsernamePassword(username: string, password: string): Promise<User | null> {
    try {
      console.log('[Auth] Attempting staff login for username:', username);
      
      // Get staff user by username
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('role', 'staff')
        .eq('is_active', true)
        .maybeSingle();

      if (userError && userError.code !== 'PGRST116') {
        console.error('[Auth] Error fetching staff user:', userError);
        return null;
      }

      if (!userData) {
        console.log('[Auth] No active staff found with username:', username);
        return null;
      }

      // Check if password hash exists
      if (!userData.password_hash) {
        console.error('[Auth] No password hash found for staff. Password not set.');
        return null;
      }

      // Verify password
      const isValidPassword = await verifyPassword(password, userData.password_hash);
      if (!isValidPassword) {
        console.error('[Auth] Password verification failed for username:', username);
        return null;
      }

      console.log('[Auth] Staff login successful for user:', userData.name);

      return {
        id: userData.id,
        name: userData.name,
        pin: userData.pin,
        role: 'staff',
        isActive: userData.is_active,
        tenant_id: userData.tenant_id,
        username: username,
      };
    } catch (error) {
      console.error('[Auth] Staff login error:', error);
      return null;
    }
  },

  // Get all users (filtered by tenant_id)
  async getAllUsers(tenantId?: string): Promise<User[]> {
    let query = supabase
      .from('users')
      .select('*')
      .order('name', { ascending: true });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching users:', error);
      throw error;
    }

    if (!data) {
      return [];
    }

    return data.map(user => ({
      id: user.id,
      name: user.name,
      pin: user.pin,
      role: user.role,
      isActive: user.is_active,
      tenant_id: user.tenant_id,
    }));
  },

  // Add new user (requires tenant_id)
  async addUser(user: Omit<User, 'id' | 'isActive'>, tenantId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .insert({
        tenant_id: tenantId,
        name: user.name,
        pin: user.pin,
        role: user.role,
        is_active: true,
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Error adding user:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      pin: data.pin,
      role: data.role,
      isActive: data.is_active,
      tenant_id: data.tenant_id,
    };
  },

  // Update user
  async updateUser(id: string, updates: Partial<Omit<User, 'id'>>): Promise<User | null> {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.pin !== undefined) updateData.pin = updates.pin;
    if (updates.role !== undefined) updateData.role = updates.role;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('Error updating user:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      pin: data.pin,
      role: data.role,
      isActive: data.is_active,
    };
  },

  // Delete user
  async deleteUser(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting user:', error);
      return false;
    }

    return true;
  },
};
