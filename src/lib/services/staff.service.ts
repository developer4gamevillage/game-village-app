import { supabase } from '../supabase';

export interface StaffAccount {
  id: string;
  tenant_id: string;
  name: string;
  username: string;
  password_hash?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateStaffData {
  name: string;
  username: string;
  password: string;
}

export interface UpdateStaffData {
  name?: string;
  username?: string;
  password?: string;
  is_active?: boolean;
}

class StaffService {
  /**
   * Hash password (simple base64 for demo - use bcrypt in production)
   */
  private hashPassword(password: string): string {
    return btoa(password);
  }

  /**
   * Get max staff limit for a tenant based on their subscription plan
   */
  async getMaxStaffLimit(tenantId: string): Promise<number> {
    try {
      // Get the sports center to find their plan
      const { data: center, error: centerError } = await supabase
        .from('sports_centers')
        .select('plan_type')
        .eq('tenant_id', tenantId)
        .single();

      if (centerError) {
        console.error('[Staff Service] Error fetching center:', centerError);
        return 5; // Default to 5 if error
      }

      // Get the subscription plan details
      const { data: plan, error: planError } = await supabase
        .from('subscription_plans')
        .select('max_staff')
        .eq('plan_name', center.plan_type)
        .single();

      if (planError) {
        console.error('[Staff Service] Error fetching plan:', planError);
        return 5; // Default to 5 if error
      }

      // -1 means unlimited
      return plan.max_staff ?? 5;
    } catch (error) {
      console.error('[Staff Service] Error getting max staff limit:', error);
      return 5;
    }
  }

  /**
   * Get current staff count for a tenant
   */
  async getCurrentStaffCount(tenantId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', tenantId)
        .eq('role', 'staff');

      if (error) {
        console.error('[Staff Service] Error counting staff:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('[Staff Service] Error getting staff count:', error);
      return 0;
    }
  }

  /**
   * Check if can add more staff (returns true if under limit or unlimited)
   */
  async canAddStaff(tenantId: string): Promise<{ canAdd: boolean; current: number; max: number; message?: string }> {
    try {
      const maxStaff = await this.getMaxStaffLimit(tenantId);
      const currentCount = await this.getCurrentStaffCount(tenantId);

      // -1 means unlimited
      if (maxStaff === -1) {
        return {
          canAdd: true,
          current: currentCount,
          max: -1,
        };
      }

      const canAdd = currentCount < maxStaff;
      
      return {
        canAdd,
        current: currentCount,
        max: maxStaff,
        message: canAdd ? undefined : `You have reached the maximum number of staff accounts (${maxStaff}) for your plan.`,
      };
    } catch (error) {
      console.error('[Staff Service] Error checking staff limit:', error);
      return {
        canAdd: false,
        current: 0,
        max: 0,
        message: 'Error checking staff limit',
      };
    }
  }

  /**
   * Get all staff accounts for a tenant
   */
  async getAllStaff(tenantId: string): Promise<StaffAccount[]> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('role', 'staff')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Staff Service] Error fetching staff:', error);
        return [];
      }

      return (data || []).map(user => ({
        id: user.id,
        tenant_id: user.tenant_id,
        name: user.name,
        username: user.username || user.pin, // Fallback to PIN if username not set
        is_active: user.is_active,
        created_at: user.created_at,
        updated_at: user.updated_at,
      }));
    } catch (error) {
      console.error('[Staff Service] Error getting staff:', error);
      return [];
    }
  }

  /**
   * Create a new staff account
   */
  async createStaff(tenantId: string, staffData: CreateStaffData): Promise<StaffAccount | null> {
    try {
      // Check if can add more staff
      const limitCheck = await this.canAddStaff(tenantId);
      if (!limitCheck.canAdd) {
        throw new Error(limitCheck.message || 'Cannot add more staff accounts');
      }

      // Check if username already exists (system-wide across both admin and staff)
      const usernameAvailable = await this.isUsernameAvailable(staffData.username);
      if (!usernameAvailable) {
        throw new Error(`Username "${staffData.username}" is already taken. Please use a different username.`);
      }

      // Hash the password
      const passwordHash = this.hashPassword(staffData.password);

      // Generate a random 4-digit PIN for backward compatibility
      const pin = Math.floor(1000 + Math.random() * 9000).toString();

      // Create the staff account
      const { data, error } = await supabase
        .from('users')
        .insert({
          tenant_id: tenantId,
          name: staffData.name,
          username: staffData.username,
          password_hash: passwordHash,
          pin: pin, // Keep PIN for backward compatibility
          role: 'staff',
          is_active: true,
        })
        .select()
        .single();

      if (error) {
        console.error('[Staff Service] Error creating staff:', error);
        throw error;
      }

      return {
        id: data.id,
        tenant_id: data.tenant_id,
        name: data.name,
        username: data.username,
        is_active: data.is_active,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };
    } catch (error) {
      console.error('[Staff Service] Error creating staff account:', error);
      throw error;
    }
  }

  /**
   * Update a staff account
   */
  async updateStaff(staffId: string, updates: UpdateStaffData): Promise<StaffAccount | null> {
    try {
      const updateData: any = {
        updated_at: new Date().toISOString(),
      };

      if (updates.name !== undefined) {
        updateData.name = updates.name;
      }

      if (updates.username !== undefined) {
        // Check if username already exists (system-wide across both admin and staff, excluding current user)
        const usernameAvailable = await this.isUsernameAvailable(updates.username, staffId);
        if (!usernameAvailable) {
          throw new Error(`Username "${updates.username}" is already taken. Please use a different username.`);
        }
        updateData.username = updates.username;
      }

      if (updates.password !== undefined && updates.password !== '') {
        updateData.password_hash = this.hashPassword(updates.password);
      }

      if (updates.is_active !== undefined) {
        updateData.is_active = updates.is_active;
      }

      const { data, error } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', staffId)
        .select()
        .single();

      if (error) {
        console.error('[Staff Service] Error updating staff:', error);
        throw error;
      }

      return {
        id: data.id,
        tenant_id: data.tenant_id,
        name: data.name,
        username: data.username,
        is_active: data.is_active,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };
    } catch (error) {
      console.error('[Staff Service] Error updating staff account:', error);
      throw error;
    }
  }

  /**
   * Delete a staff account
   */
  async deleteStaff(staffId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', staffId)
        .eq('role', 'staff'); // Safety check to only delete staff

      if (error) {
        console.error('[Staff Service] Error deleting staff:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('[Staff Service] Error deleting staff account:', error);
      return false;
    }
  }

  /**
   * Toggle staff active status
   */
  async toggleStaffStatus(staffId: string): Promise<boolean> {
    try {
      // Get current status
      const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('is_active')
        .eq('id', staffId)
        .single();

      if (fetchError || !user) {
        throw fetchError || new Error('User not found');
      }

      // Update to opposite status
      const { error: updateError } = await supabase
        .from('users')
        .update({
          is_active: !user.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', staffId);

      if (updateError) {
        throw updateError;
      }

      return true;
    } catch (error) {
      console.error('[Staff Service] Error toggling staff status:', error);
      return false;
    }
  }

  /**
   * Check if username is available (system-wide across both admin and staff)
   * Checks both users.username and sports_centers.admin_username
   * Also protects reserved Super Admin username
   */
  async isUsernameAvailable(username: string, excludeStaffId?: string): Promise<boolean> {
    try {
      const trimmedUsername = username.trim();
      
      // PROTECTED: Prevent anyone from using the Super Admin username
      if (trimmedUsername === 'GameVillageSuper') {
        console.warn('[Staff Service] ⛔ Attempt to use reserved Super Admin username blocked');
        return false;
      }

      // Check in users table for staff usernames
      let staffQuery = supabase
        .from('users')
        .select('id')
        .eq('username', trimmedUsername);

      if (excludeStaffId) {
        staffQuery = staffQuery.neq('id', excludeStaffId);
      }

      const { data: staffData, error: staffError } = await staffQuery;
      if (staffError) throw staffError;

      // If username exists in users table, it's taken
      if (staffData && staffData.length > 0) {
        return false;
      }

      // Check in sports_centers table for admin usernames
      const { data: adminData, error: adminError } = await supabase
        .from('sports_centers')
        .select('id')
        .eq('admin_username', trimmedUsername);

      if (adminError) throw adminError;

      // If username exists in admin table, it's taken
      if (adminData && adminData.length > 0) {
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
   * Verify staff login credentials
   */
  async verifyStaffLogin(tenantId: string, username: string, password: string): Promise<StaffAccount | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('username', username)
        .eq('role', 'staff')
        .eq('is_active', true)
        .single();

      if (error || !data) {
        return null;
      }

      // Verify password
      const passwordHash = this.hashPassword(password);
      if (data.password_hash !== passwordHash) {
        return null;
      }

      return {
        id: data.id,
        tenant_id: data.tenant_id,
        name: data.name,
        username: data.username,
        is_active: data.is_active,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };
    } catch (error) {
      console.error('[Staff Service] Error verifying staff login:', error);
      return null;
    }
  }

  /**
   * Change own password for staff member (requires old password verification)
   */
  async changeOwnPassword(staffId: string, tenantId: string, oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('[Staff Service] Attempting to change password for staff ID:', staffId);
      
      // Get staff record
      const { data: staffData, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', staffId)
        .eq('tenant_id', tenantId)
        .eq('role', 'staff')
        .single();

      if (fetchError || !staffData) {
        console.error('[Staff Service] Error fetching staff:', fetchError);
        return { success: false, message: 'Staff account not found' };
      }

      console.log('[Staff Service] Found staff:', staffData.name);

      // Check if password hash exists
      if (!staffData.password_hash) {
        console.error('[Staff Service] No password hash found for staff');
        return { success: false, message: 'Password not configured. Please contact Admin.' };
      }

      // Verify old password
      const oldPasswordHash = this.hashPassword(oldPassword);
      console.log('[Staff Service] Verifying old password...');
      
      if (staffData.password_hash !== oldPasswordHash) {
        console.error('[Staff Service] Old password verification failed');
        return { success: false, message: 'Current password is incorrect' };
      }

      console.log('[Staff Service] Old password verified successfully');

      // Validate new password
      if (newPassword.length < 6) {
        return { success: false, message: 'New password must be at least 6 characters' };
      }

      if (oldPassword === newPassword) {
        return { success: false, message: 'New password must be different from current password' };
      }

      // Update password - use both id and tenant_id for safety
      const newPasswordHash = this.hashPassword(newPassword);
      console.log('[Staff Service] Updating password in database...');
      
      const { error: updateError } = await supabase
        .from('users')
        .update({
          password_hash: newPasswordHash,
          updated_at: new Date().toISOString(),
        })
        .eq('id', staffId)
        .eq('tenant_id', tenantId);

      if (updateError) {
        console.error('[Staff Service] Error updating password:', updateError);
        return { success: false, message: 'Failed to update password' };
      }

      console.log('[Staff Service] Password updated successfully');
      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      console.error('[Staff Service] Error changing password:', error);
      return { success: false, message: 'An error occurred while changing password' };
    }
  }
}

export const staffService = new StaffService();
