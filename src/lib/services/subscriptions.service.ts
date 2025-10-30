import { supabase } from '../supabase';

export interface SubscriptionPlan {
  id?: string;
  plan_name: string;
  description?: string;
  price_monthly?: number;
  price_yearly?: number;
  max_staff?: number;
  max_games?: number;
  features?: string[];
  created_at?: string;
}

export interface Subscription {
  id?: string;
  sports_center_id: string;
  tenant_id: string;
  plan_id?: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  amount?: number;
  status: 'Active' | 'Trial' | 'Expired' | 'Cancelled';
  created_at?: string;
}

class SubscriptionsService {
  /**
   * Get all subscription plans
   */
  async getAllPlans(): Promise<SubscriptionPlan[]> {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      return data?.map(plan => ({
        ...plan,
        features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features
      })) || [];
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      return [];
    }
  }

  /**
   * Get a subscription plan by ID
   */
  async getPlanById(id: string): Promise<SubscriptionPlan | null> {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      if (data) {
        data.features = typeof data.features === 'string' ? JSON.parse(data.features) : data.features;
      }
      
      return data;
    } catch (error) {
      console.error('Error fetching subscription plan:', error);
      return null;
    }
  }

  /**
   * Create a subscription plan
   */
  async createPlan(plan: SubscriptionPlan): Promise<SubscriptionPlan | null> {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .insert({
          ...plan,
          features: JSON.stringify(plan.features || [])
        })
        .select()
        .single();

      if (error) throw error;
      
      if (data) {
        data.features = typeof data.features === 'string' ? JSON.parse(data.features) : data.features;
      }
      
      return data;
    } catch (error) {
      console.error('Error creating subscription plan:', error);
      throw error;
    }
  }

  /**
   * Update a subscription plan
   */
  async updatePlan(id: string, updates: Partial<SubscriptionPlan>): Promise<SubscriptionPlan | null> {
    try {
      const updateData: any = { ...updates };
      if (updates.features) {
        updateData.features = JSON.stringify(updates.features);
      }

      const { data, error } = await supabase
        .from('subscription_plans')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      if (data) {
        data.features = typeof data.features === 'string' ? JSON.parse(data.features) : data.features;
      }
      
      return data;
    } catch (error) {
      console.error('Error updating subscription plan:', error);
      throw error;
    }
  }

  /**
   * Delete a subscription plan
   */
  async deletePlan(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting subscription plan:', error);
      throw error;
    }
  }

  /**
   * Get all subscriptions
   */
  async getAllSubscriptions(): Promise<Subscription[]> {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      return [];
    }
  }

  /**
   * Get subscriptions for a sports center
   */
  async getCenterSubscriptions(tenantId: string): Promise<Subscription[]> {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching center subscriptions:', error);
      return [];
    }
  }

  /**
   * Create a subscription
   */
  async createSubscription(subscription: Subscription): Promise<Subscription | null> {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .insert(subscription)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  /**
   * Update subscription status
   */
  async updateSubscriptionStatus(id: string, status: 'Active' | 'Trial' | 'Expired' | 'Cancelled'): Promise<void> {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating subscription status:', error);
      throw error;
    }
  }

  /**
   * Get subscription statistics
   */
  async getStatistics(): Promise<{
    total_subscriptions: number;
    active_count: number;
    trial_count: number;
    expired_count: number;
    total_revenue: number;
  }> {
    try {
      const { data: subscriptions, error } = await supabase
        .from('subscriptions')
        .select('status, amount');

      if (error) throw error;

      const total_subscriptions = subscriptions?.length || 0;
      const active_count = subscriptions?.filter(s => s.status === 'Active').length || 0;
      const trial_count = subscriptions?.filter(s => s.status === 'Trial').length || 0;
      const expired_count = subscriptions?.filter(s => s.status === 'Expired').length || 0;
      const total_revenue = subscriptions?.reduce((sum, s) => sum + (s.amount || 0), 0) || 0;

      return {
        total_subscriptions,
        active_count,
        trial_count,
        expired_count,
        total_revenue,
      };
    } catch (error) {
      console.error('Error fetching subscription statistics:', error);
      return {
        total_subscriptions: 0,
        active_count: 0,
        trial_count: 0,
        expired_count: 0,
        total_revenue: 0,
      };
    }
  }
}

export const subscriptionsService = new SubscriptionsService();
