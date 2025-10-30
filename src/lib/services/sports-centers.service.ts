import { supabase } from '../supabase';

export interface SportsCenter {
  id?: string;
  tenant_id: string;
  center_name: string;
  admin_name: string;
  admin_email: string;
  admin_phone?: string;
  admin_pin: string;
  admin_username?: string;
  admin_password_hash?: string;
  logo_url?: string;
  plan_type: string;
  subscription_start: string;
  subscription_end: string;
  status: 'Active' | 'Inactive' | 'Suspended' | 'Trial';
  created_at?: string;
  updated_at?: string;
}

export interface CreateCenterData {
  center_name: string;
  admin_name: string;
  admin_email: string;
  admin_phone?: string;
  admin_username: string;
  admin_password: string;
  logo_url?: string;
  plan_type: string;
  subscription_start: string;
  subscription_end: string;
}

class SportsCentersService {
  /**
   * Generate a unique tenant ID
   */
  generateTenantId(): string {
    return `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all sports centers
   */
  async getAllCenters(): Promise<SportsCenter[]> {
    try {
      const { data, error } = await supabase
        .from('sports_centers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching sports centers:', error);
      return [];
    }
  }

  /**
   * Get a single sports center by ID
   */
  async getCenterById(id: string): Promise<SportsCenter | null> {
    try {
      const { data, error } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching sports center:', error);
      return null;
    }
  }

  /**
   * Get a sports center by tenant ID
   */
  async getCenterByTenantId(tenantId: string): Promise<SportsCenter | null> {
    try {
      const { data, error } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('tenant_id', tenantId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching sports center by tenant:', error);
      return null;
    }
  }

  /**
   * Create a new sports center
   */
  async createCenter(centerData: CreateCenterData): Promise<SportsCenter | null> {
    try {
      // Check if username already exists (system-wide across both admin and staff)
      const usernameAvailable = await this.isUsernameAvailable(centerData.admin_username);
      if (!usernameAvailable) {
        throw new Error(`Username "${centerData.admin_username}" is already taken. Please use a different username.`);
      }

      const tenantId = this.generateTenantId();

      // Hash the admin password
      const passwordHash = btoa(centerData.admin_password);

      // Generate a random 6-digit PIN for the admin user (for internal use)
      const adminPin = Math.floor(100000 + Math.random() * 900000).toString();

      const newCenter: Partial<SportsCenter> = {
        tenant_id: tenantId,
        center_name: centerData.center_name,
        admin_name: centerData.admin_name,
        admin_email: centerData.admin_email,
        admin_phone: centerData.admin_phone,
        admin_pin: adminPin,
        admin_username: centerData.admin_username,
        admin_password_hash: passwordHash,
        logo_url: centerData.logo_url,
        plan_type: centerData.plan_type,
        subscription_start: centerData.subscription_start,
        subscription_end: centerData.subscription_end,
        status: 'Active',
      };

      const { data, error } = await supabase
        .from('sports_centers')
        .insert(newCenter)
        .select()
        .single();

      if (error) throw error;

      // Create the admin user for this center
      await this.createAdminUser(data.tenant_id, centerData.admin_name, adminPin);

      return data;
    } catch (error) {
      console.error('Error creating sports center:', error);
      throw error;
    }
  }

  /**
   * Create admin user for a sports center
   */
  private async createAdminUser(tenantId: string, name: string, pin: string): Promise<void> {
    try {
      // Try using RPC function first (bypasses RLS)
      try {
        const { error } = await supabase.rpc('create_or_update_admin_user', {
          p_tenant_id: tenantId,
          p_name: name,
          p_pin: pin,
        });

        if (!error) {
          console.log('[SportsCenters] Admin user created via RPC function');
          return;
        }
      } catch (rpcError) {
        console.log('[SportsCenters] RPC function not available, using direct insert');
      }

      // Fallback to direct insert
      await supabase
        .from('users')
        .insert({
          tenant_id: tenantId,
          name: name,
          pin: pin,
          role: 'admin',
          is_active: true,
        });
    } catch (error) {
      console.error('Error creating admin user:', error);
      if ((error as any)?.code === '42501') {
        console.error('⚠️ RLS POLICY ERROR - See /🚨_FINAL_FIX_RLS_FUNCTIONS.sql for fix');
      }
    }
  }

  /**
   * Update a sports center
   */
  async updateCenter(id: string, updates: Partial<SportsCenter>): Promise<SportsCenter | null> {
    try {
      const { data, error } = await supabase
        .from('sports_centers')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating sports center:', error);
      throw error;
    }
  }

  /**
   * Update center status
   */
  async updateStatus(id: string, status: 'Active' | 'Inactive' | 'Suspended' | 'Trial'): Promise<void> {
    try {
      const { error } = await supabase
        .from('sports_centers')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating center status:', error);
      throw error;
    }
  }

  /**
   * Delete a sports center
   */
  async deleteCenter(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('sports_centers')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting sports center:', error);
      throw error;
    }
  }

  /**
   * Get statistics for super admin dashboard
   */
  async getStatistics(): Promise<{
    total_centers: number;
    active_subscriptions: number;
    expired_subscriptions: number;
    trial_subscriptions: number;
  }> {
    try {
      const { data: centers, error } = await supabase
        .from('sports_centers')
        .select('status');

      if (error) throw error;

      const total_centers = centers?.length || 0;
      const active_subscriptions = centers?.filter(c => c.status === 'Active').length || 0;
      const trial_subscriptions = centers?.filter(c => c.status === 'Trial').length || 0;
      const expired_subscriptions = centers?.filter(c => c.status === 'Inactive').length || 0;

      return {
        total_centers,
        active_subscriptions,
        expired_subscriptions,
        trial_subscriptions,
      };
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return {
        total_centers: 0,
        active_subscriptions: 0,
        expired_subscriptions: 0,
        trial_subscriptions: 0,
      };
    }
  }

  /**
   * Get expiring subscriptions (within 30 days)
   */
  async getExpiringSubscriptions(): Promise<SportsCenter[]> {
    try {
      const today = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      const { data, error } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('status', 'Active')
        .lte('subscription_end', thirtyDaysFromNow.toISOString().split('T')[0])
        .gte('subscription_end', today.toISOString().split('T')[0])
        .order('subscription_end', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching expiring subscriptions:', error);
      return [];
    }
  }

  /**
   * Get detailed statistics for a specific sports center
   */
  async getCenterStatistics(tenantId: string): Promise<{
    total_games: number;
    active_games: number;
    total_bookings: number;
    total_revenue: number;
    total_expenses: number;
    total_staff: number;
    total_admins: number;
    bookings_this_month: number;
    revenue_this_month: number;
  }> {
    try {
      // Get games count
      const { data: games } = await supabase
        .from('games')
        .select('id, is_active')
        .eq('tenant_id', tenantId);

      // Get bookings count and revenue
      const { data: bookings } = await supabase
        .from('bookings')
        .select('amount, date')
        .eq('tenant_id', tenantId);

      // Get expenses total
      const { data: expenses } = await supabase
        .from('expenses')
        .select('amount')
        .eq('tenant_id', tenantId);

      // Get users count
      const { data: users } = await supabase
        .from('users')
        .select('role')
        .eq('tenant_id', tenantId);

      // Calculate this month's data
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

      const bookingsThisMonth = bookings?.filter(b => b.date >= firstDayOfMonth) || [];
      const revenueThisMonth = bookingsThisMonth.reduce((sum, b) => sum + (b.amount || 0), 0);

      return {
        total_games: games?.length || 0,
        active_games: games?.filter(g => g.is_active).length || 0,
        total_bookings: bookings?.length || 0,
        total_revenue: bookings?.reduce((sum, b) => sum + (b.amount || 0), 0) || 0,
        total_expenses: expenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0,
        total_staff: users?.filter(u => u.role === 'staff').length || 0,
        total_admins: users?.filter(u => u.role === 'admin').length || 0,
        bookings_this_month: bookingsThisMonth.length,
        revenue_this_month: revenueThisMonth,
      };
    } catch (error) {
      console.error('Error fetching center statistics:', error);
      return {
        total_games: 0,
        active_games: 0,
        total_bookings: 0,
        total_revenue: 0,
        total_expenses: 0,
        total_staff: 0,
        total_admins: 0,
        bookings_this_month: 0,
        revenue_this_month: 0,
      };
    }
  }

  /**
   * Update admin credentials (username and password)
   */
  async updateAdminCredentials(centerId: string, username: string, password: string): Promise<void> {
    try {
      console.log('[SportsCenters] Updating credentials for center:', centerId);
      console.log('[SportsCenters] New username:', username);
      console.log('[SportsCenters] Password length:', password.length);
      
      const passwordHash = btoa(password);
      console.log('[SportsCenters] Password hash created:', passwordHash.substring(0, 10) + '...');

      // Update sports center credentials
      const { data, error } = await supabase
        .from('sports_centers')
        .update({
          admin_username: username,
          admin_password_hash: passwordHash,
          updated_at: new Date().toISOString(),
        })
        .eq('id', centerId)
        .select();

      if (error) {
        console.error('[SportsCenters] Error updating credentials:', error);
        throw error;
      }

      console.log('[SportsCenters] Credentials updated successfully');
      
      // Ensure admin user exists for this center
      if (data && data.length > 0) {
        const center = data[0];
        await this.ensureAdminUserExists(center.tenant_id, center.admin_name, center.admin_pin);
      }
    } catch (error) {
      console.error('[SportsCenters] Error updating admin credentials:', error);
      throw error;
    }
  }

  /**
   * Ensure admin user exists for a sports center
   */
  private async ensureAdminUserExists(tenantId: string, name: string, pin: string): Promise<void> {
    try {
      console.log('[SportsCenters] Checking if admin user exists for tenant:', tenantId);
      
      // Try using RPC function first (bypasses RLS)
      try {
        console.log('[SportsCenters] Attempting to create/update admin user via RPC function...');
        const { data, error } = await supabase.rpc('create_or_update_admin_user', {
          p_tenant_id: tenantId,
          p_name: name,
          p_pin: pin,
        });

        if (!error) {
          console.log('[SportsCenters] Admin user created/updated successfully via RPC');
          return;
        }
        
        console.log('[SportsCenters] RPC function not available, falling back to direct insert...');
      } catch (rpcError) {
        console.log('[SportsCenters] RPC function failed, falling back to direct insert...');
      }

      // Fallback: Check if admin user already exists
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('role', 'admin')
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('[SportsCenters] Error checking for admin user:', checkError);
        throw checkError;
      }

      if (existingUser) {
        console.log('[SportsCenters] Admin user already exists:', existingUser.id);
        return;
      }

      // Create admin user if it doesn't exist
      console.log('[SportsCenters] Creating admin user for tenant:', tenantId);
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          tenant_id: tenantId,
          name: name,
          pin: pin,
          role: 'admin',
          is_active: true,
        })
        .select()
        .single();

      if (createError) {
        console.error('[SportsCenters] Error creating admin user:', createError);
        
        // If it's an RLS error, provide helpful message
        if (createError.code === '42501') {
          console.error('');
          console.error('⚠️⚠️⚠️ RLS POLICY ERROR ⚠️⚠️⚠️');
          console.error('');
          console.error('You need to run SQL in Supabase to fix this!');
          console.error('');
          console.error('Steps:');
          console.error('1. Go to Supabase Dashboard → SQL Editor');
          console.error('2. Run this SQL:');
          console.error('');
          console.error('   CREATE POLICY "Allow insert access to users" ON users');
          console.error('   FOR INSERT WITH CHECK (true);');
          console.error('');
          console.error('See /🚨_FINAL_FIX_RLS_FUNCTIONS.sql for complete fix');
          console.error('');
          console.error('⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️');
          console.error('');
        }
        
        throw createError;
      }

      console.log('[SportsCenters] Admin user created successfully:', newUser.id);
    } catch (error) {
      console.error('[SportsCenters] Error ensuring admin user exists:', error);
      throw error;
    }
  }

  /**
   * Reset admin password only
   */
  async resetAdminPassword(centerId: string, newPassword: string): Promise<void> {
    try {
      const passwordHash = btoa(newPassword);

      const { error } = await supabase
        .from('sports_centers')
        .update({
          admin_password_hash: passwordHash,
          updated_at: new Date().toISOString(),
        })
        .eq('id', centerId);

      if (error) throw error;
    } catch (error) {
      console.error('Error resetting admin password:', error);
      throw error;
    }
  }

  /**
   * Check if username is available (system-wide across both admin and staff)
   * Checks both sports_centers.admin_username and users.username
   * Also protects reserved Super Admin username
   */
  async isUsernameAvailable(username: string, excludeCenterId?: string): Promise<boolean> {
    try {
      const trimmedUsername = username.trim();
      
      // PROTECTED: Prevent anyone from using the Super Admin username
      if (trimmedUsername === 'GameVillageSuper') {
        console.warn('[SportsCenters] ⛔ Attempt to use reserved Super Admin username blocked');
        return false;
      }

      // Check in sports_centers table for admin usernames
      let adminQuery = supabase
        .from('sports_centers')
        .select('id')
        .eq('admin_username', trimmedUsername);

      if (excludeCenterId) {
        adminQuery = adminQuery.neq('id', excludeCenterId);
      }

      const { data: adminData, error: adminError } = await adminQuery;
      if (adminError) throw adminError;

      // If username exists in admin table, it's taken
      if (adminData && adminData.length > 0) {
        return false;
      }

      // Check in users table for staff usernames
      const { data: staffData, error: staffError } = await supabase
        .from('users')
        .select('id')
        .eq('username', trimmedUsername);

      if (staffError) throw staffError;

      // If username exists in users table, it's taken
      if (staffData && staffData.length > 0) {
        return false;
      }

      // Username is available in both tables
      return true;
    } catch (error) {
      console.error('Error checking username availability:', error);
      return false;
    }
  }

  /**
   * Change own password for admin (requires old password verification)
   */
  async changeAdminPassword(tenantId: string, username: string, oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('[Sports Centers] Attempting to change password for username:', username);
      
      // Get sports center record
      const { data: centerData, error: fetchError } = await supabase
        .from('sports_centers')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('admin_username', username)
        .single();

      if (fetchError || !centerData) {
        console.error('[Sports Centers] Error fetching center:', fetchError);
        return { success: false, message: 'Sports center not found' };
      }

      console.log('[Sports Centers] Found center:', centerData.center_name);

      // Check if password hash exists
      if (!centerData.admin_password_hash) {
        console.error('[Sports Centers] No password hash found for admin');
        return { success: false, message: 'Password not configured. Please contact Super Admin.' };
      }

      // Verify old password
      const oldPasswordHash = btoa(oldPassword);
      console.log('[Sports Centers] Verifying old password...');
      
      if (centerData.admin_password_hash !== oldPasswordHash) {
        console.error('[Sports Centers] Old password verification failed');
        return { success: false, message: 'Current password is incorrect' };
      }

      console.log('[Sports Centers] Old password verified successfully');

      // Validate new password
      if (newPassword.length < 6) {
        return { success: false, message: 'New password must be at least 6 characters' };
      }

      if (oldPassword === newPassword) {
        return { success: false, message: 'New password must be different from current password' };
      }

      // Update password - use both tenant_id and admin_username for safety
      const newPasswordHash = btoa(newPassword);
      console.log('[Sports Centers] Updating password in database...');
      
      const { error: updateError } = await supabase
        .from('sports_centers')
        .update({
          admin_password_hash: newPasswordHash,
          updated_at: new Date().toISOString(),
        })
        .eq('tenant_id', tenantId)
        .eq('admin_username', username);

      if (updateError) {
        console.error('[Sports Centers Service] Error updating password:', updateError);
        return { success: false, message: 'Failed to update password' };
      }

      console.log('[Sports Centers] Password updated successfully');
      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      console.error('[Sports Centers Service] Error changing password:', error);
      return { success: false, message: 'An error occurred while changing password' };
    }
  }
}

export const sportsCentersService = new SportsCentersService();
