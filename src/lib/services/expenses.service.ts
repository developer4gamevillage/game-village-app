import { supabase } from '../supabase';
import { editHistoryService } from './edit-history.service';

export interface Expense {
  id: string;
  gameId?: string;
  gameName?: string;
  gameIcon?: string;
  item: string;
  amount: number;
  description?: string;
  date: string;
  staffName: string;
  cash_amount?: number;
  upi_amount?: number;
}

export const expensesService = {
  // Get all expenses (filtered by tenant_id)
  async getAllExpenses(tenantId?: string): Promise<Expense[]> {
    console.log('📥 Fetching all expenses for tenant:', tenantId);
    
    let query = supabase
      .from('expenses')
      .select('*')
      .order('updated_at', { ascending: false })
      .order('date', { ascending: false });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('❌ Error fetching expenses:', error);
      throw error;
    }

    if (!data) {
      console.log('⚠️ No expense data returned from database');
      return [];
    }

    console.log('✅ Fetched expenses from DB:', data.length, 'expenses');
    console.log('📊 Raw expense data:', data);

    const mappedExpenses = data.map(expense => ({
      id: expense.id,
      gameId: expense.game_id || undefined,
      gameName: expense.game_name || undefined,
      gameIcon: expense.game_icon || undefined,
      item: expense.item,
      amount: expense.amount,
      description: expense.description || undefined,
      date: expense.date,
      staffName: expense.staff_name,
      cash_amount: expense.cash_amount || undefined,
      upi_amount: expense.upi_amount || undefined,
    }));
    
    console.log('🔄 Mapped expenses:', mappedExpenses);
    return mappedExpenses;
  },

  // Get expenses by date range (filtered by tenant_id)
  async getExpensesByDateRange(startDate: string, endDate: string, tenantId?: string): Promise<Expense[]> {
    let query = supabase
      .from('expenses')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('updated_at', { ascending: false })
      .order('date', { ascending: false });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error || !data) {
      console.error('Error fetching expenses by date range:', error);
      return [];
    }

    return data.map(expense => ({
      id: expense.id,
      gameId: expense.game_id || undefined,
      gameName: expense.game_name || undefined,
      gameIcon: expense.game_icon || undefined,
      item: expense.item,
      amount: expense.amount,
      description: expense.description || undefined,
      date: expense.date,
      staffName: expense.staff_name,
      cash_amount: expense.cash_amount || undefined,
      upi_amount: expense.upi_amount || undefined,
    }));
  },

  // Get expenses by game (filtered by tenant_id)
  async getExpensesByGame(gameId: string, tenantId?: string): Promise<Expense[]> {
    let query = supabase
      .from('expenses')
      .select('*')
      .eq('game_id', gameId)
      .order('date', { ascending: false });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error || !data) {
      console.error('Error fetching expenses by game:', error);
      return [];
    }

    return data.map(expense => ({
      id: expense.id,
      gameId: expense.game_id || undefined,
      gameName: expense.game_name || undefined,
      gameIcon: expense.game_icon || undefined,
      item: expense.item,
      amount: expense.amount,
      description: expense.description || undefined,
      date: expense.date,
      staffName: expense.staff_name,
      cash_amount: expense.cash_amount || undefined,
      upi_amount: expense.upi_amount || undefined,
    }));
  },

  // Add new expense (requires tenant_id)
  async addExpense(expense: Omit<Expense, 'id'>, userName: string, userRole: string, tenantId: string): Promise<Expense | null> {
    console.log('💾 Adding expense to database:');
    console.log('  - Tenant ID:', tenantId);
    console.log('  - Item:', expense.item);
    console.log('  - Amount:', expense.amount);
    console.log('  - Date:', expense.date);
    console.log('  - Cash:', expense.cash_amount);
    console.log('  - UPI:', expense.upi_amount);
    
    const insertData = {
      tenant_id: tenantId,
      game_id: expense.gameId || null,
      game_name: expense.gameName || null,
      game_icon: expense.gameIcon || null,
      item: expense.item,
      amount: expense.amount,
      description: expense.description || null,
      date: expense.date,
      staff_name: expense.staffName,
      cash_amount: expense.cash_amount || 0,
      upi_amount: expense.upi_amount || 0,
    };
    
    console.log('📦 Insert data:', insertData);
    
    const { data, error } = await supabase
      .from('expenses')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('❌ Error adding expense to database:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      return null;
    }
    
    if (!data) {
      console.error('❌ No data returned after insert');
      return null;
    }
    
    console.log('✅ Expense added to database successfully:', data);

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'create',
      module: 'Expenses',
      entity_type: 'expense',
      entity_id: data.id,
      entity_name: `${expense.item} - ${expense.date}`,
      changes: {
        action: 'Created new expense',
        details: expense,
      },
    });

    return {
      id: data.id,
      gameId: data.game_id || undefined,
      gameName: data.game_name || undefined,
      gameIcon: data.game_icon || undefined,
      item: data.item,
      amount: data.amount,
      description: data.description || undefined,
      date: data.date,
      staffName: data.staff_name,
      cash_amount: data.cash_amount || undefined,
      upi_amount: data.upi_amount || undefined,
    };
  },

  // Update expense
  async updateExpense(id: string, updates: Partial<Omit<Expense, 'id'>>, userName: string, userRole: string): Promise<Expense | null> {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.gameId !== undefined) updateData.game_id = updates.gameId || null;
    if (updates.gameName !== undefined) updateData.game_name = updates.gameName || null;
    if (updates.gameIcon !== undefined) updateData.game_icon = updates.gameIcon || null;
    if (updates.item !== undefined) updateData.item = updates.item;
    if (updates.amount !== undefined) updateData.amount = updates.amount;
    if (updates.description !== undefined) updateData.description = updates.description || null;
    if (updates.date !== undefined) updateData.date = updates.date;
    if (updates.staffName !== undefined) updateData.staff_name = updates.staffName;
    if (updates.cash_amount !== undefined) updateData.cash_amount = updates.cash_amount;
    if (updates.upi_amount !== undefined) updateData.upi_amount = updates.upi_amount;

    const { data, error } = await supabase
      .from('expenses')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('Error updating expense:', error);
      return null;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'update',
      module: 'Expenses',
      entity_type: 'expense',
      entity_id: data.id,
      entity_name: `${data.item} - ${data.date}`,
      changes: {
        action: 'Updated expense',
        updates: updates,
      },
    });

    return {
      id: data.id,
      gameId: data.game_id || undefined,
      gameName: data.game_name || undefined,
      gameIcon: data.game_icon || undefined,
      item: data.item,
      amount: data.amount,
      description: data.description || undefined,
      date: data.date,
      staffName: data.staff_name,
      cash_amount: data.cash_amount || undefined,
      upi_amount: data.upi_amount || undefined,
    };
  },

  // Delete expense
  async deleteExpense(id: string, expenseName: string, userName: string, userRole: string): Promise<boolean> {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting expense:', error);
      return false;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'delete',
      module: 'Expenses',
      entity_type: 'expense',
      entity_id: id,
      entity_name: expenseName,
      changes: {
        action: 'Deleted expense',
      },
    });

    return true;
  },

  // Subscribe to expenses changes (real-time)
  subscribeToExpenses(callback: (payload: any) => void) {
    const channel = supabase
      .channel('expenses-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'expenses' },
        callback
      )
      .subscribe();

    return channel;
  },
};
