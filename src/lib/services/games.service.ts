import { supabase } from '../supabase';
import { editHistoryService } from './edit-history.service';

export interface Game {
  id: string;
  name: string;
  icon: string;
  durations: number[];
  pricing: Record<string, number>;
  isActive: boolean;
}

export const gamesService = {
  // Get all games (filtered by tenant_id)
  async getAllGames(tenantId?: string): Promise<Game[]> {
    let query = supabase
      .from('games')
      .select('*')
      .order('name', { ascending: true });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching games:', error);
      throw error;
    }

    if (!data) {
      return [];
    }

    return data.map(game => ({
      id: game.id,
      name: game.name,
      icon: game.icon,
      durations: game.durations,
      pricing: game.pricing,
      isActive: game.is_active,
    }));
  },

  // Get active games only (filtered by tenant_id)
  async getActiveGames(tenantId?: string): Promise<Game[]> {
    let query = supabase
      .from('games')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error || !data) {
      console.error('Error fetching active games:', error);
      return [];
    }

    return data.map(game => ({
      id: game.id,
      name: game.name,
      icon: game.icon,
      durations: game.durations,
      pricing: game.pricing,
      isActive: game.is_active,
    }));
  },

  // Add new game (requires tenant_id)
  async addGame(game: Omit<Game, 'id' | 'isActive'>, userName: string, userRole: string, tenantId: string): Promise<Game | null> {
    const { data, error } = await supabase
      .from('games')
      .insert({
        tenant_id: tenantId,
        name: game.name,
        icon: game.icon,
        durations: game.durations,
        pricing: game.pricing,
        is_active: true,
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Error adding game:', error);
      return null;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'create',
      module: 'Games',
      entity_type: 'game',
      entity_id: data.id,
      entity_name: game.name,
      changes: {
        action: 'Created new game',
        details: game,
      },
    });

    return {
      id: data.id,
      name: data.name,
      icon: data.icon,
      durations: data.durations,
      pricing: data.pricing,
      isActive: data.is_active,
    };
  },

  // Update game
  async updateGame(id: string, updates: Partial<Omit<Game, 'id'>>, userName: string, userRole: string): Promise<Game | null> {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.icon !== undefined) updateData.icon = updates.icon;
    if (updates.durations !== undefined) updateData.durations = updates.durations;
    if (updates.pricing !== undefined) updateData.pricing = updates.pricing;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;

    const { data, error } = await supabase
      .from('games')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('Error updating game:', error);
      return null;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'update',
      module: 'Games',
      entity_type: 'game',
      entity_id: data.id,
      entity_name: data.name,
      changes: {
        action: 'Updated game',
        updates: updates,
      },
    });

    return {
      id: data.id,
      name: data.name,
      icon: data.icon,
      durations: data.durations,
      pricing: data.pricing,
      isActive: data.is_active,
    };
  },

  // Delete game
  async deleteGame(id: string, gameName: string, userName: string, userRole: string): Promise<boolean> {
    const { error } = await supabase
      .from('games')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting game:', error);
      return false;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'delete',
      module: 'Games',
      entity_type: 'game',
      entity_id: id,
      entity_name: gameName,
      changes: {
        action: 'Deleted game',
      },
    });

    return true;
  },

  // Toggle game active status
  async toggleGameStatus(id: string, gameName: string, isActive: boolean, userName: string, userRole: string): Promise<boolean> {
    const { error } = await supabase
      .from('games')
      .update({ 
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error toggling game status:', error);
      return false;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'update',
      module: 'Games',
      entity_type: 'game',
      entity_id: id,
      entity_name: gameName,
      changes: {
        action: `${isActive ? 'Activated' : 'Deactivated'} game`,
        status: isActive,
      },
    });

    return true;
  },
};
