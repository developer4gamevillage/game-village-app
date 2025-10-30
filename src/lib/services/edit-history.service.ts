import { supabase } from '../supabase';

export interface EditHistoryLog {
  user_name: string;
  user_role: string;
  action_type: 'create' | 'update' | 'delete';
  module: string;
  entity_type: string;
  entity_id: string;
  entity_name?: string;
  changes?: any;
  timestamp?: string;
}

export interface ParsedHistoryEntry {
  timestamp: string;
  user: string;
  role: string;
  action: string;
  description: string;
  fullText: string;
}

class EditHistoryService {
  /**
   * Format a date in a readable format
   */
  private formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    return date.toLocaleString('en-US', options);
  }

  /**
   * Generate a human-readable description of changes
   */
  private generateChangeDescription(log: EditHistoryLog): string {
    const { action_type, entity_type, entity_name, changes } = log;

    // CREATE action
    if (action_type === 'create') {
      return `Created new ${entity_type}${entity_name ? `: "${entity_name}"` : ''}`;
    }

    // DELETE action
    if (action_type === 'delete') {
      return `Deleted ${entity_type}${entity_name ? `: "${entity_name}"` : ''}`;
    }

    // UPDATE action - describe what changed
    if (action_type === 'update' && changes) {
      const changedFields: string[] = [];
      
      Object.keys(changes).forEach(field => {
        const oldValue = changes[field].old;
        const newValue = changes[field].new;
        
        // Format field name (convert snake_case to Title Case)
        const fieldName = field
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        // Handle different field types
        if (field === 'status') {
          changedFields.push(`Status: ${oldValue} → ${newValue}`);
        } else if (field === 'amount' || field === 'total_amount' || field === 'paid_amount') {
          changedFields.push(`${fieldName}: ₹${oldValue} → ₹${newValue}`);
        } else if (field.includes('time')) {
          changedFields.push(`${fieldName}: ${oldValue} → ${newValue}`);
        } else if (field === 'date') {
          changedFields.push(`Date: ${oldValue} → ${newValue}`);
        } else if (oldValue !== newValue) {
          // Truncate long values
          const truncate = (val: any) => {
            const str = String(val);
            return str.length > 50 ? str.substring(0, 47) + '...' : str;
          };
          changedFields.push(`${fieldName}: ${truncate(oldValue)} → ${truncate(newValue)}`);
        }
      });

      if (changedFields.length > 0) {
        return `Updated ${entity_name ? `"${entity_name}"` : entity_type}: ${changedFields.join(', ')}`;
      }
    }

    return `Updated ${entity_type}${entity_name ? `: "${entity_name}"` : ''}`;
  }

  /**
   * Create a text-based history entry
   */
  private createHistoryEntry(log: EditHistoryLog): string {
    const timestamp = this.formatDate(new Date());
    const description = this.generateChangeDescription(log);
    
    return `[${timestamp}] ${log.user_name} (${log.user_role}): ${description}`;
  }

  /**
   * Get the table name for an entity type
   */
  private getTableName(entityType: string): string {
    const tableMap: { [key: string]: string } = {
      'booking': 'bookings',
      'expense': 'expenses',
      'game': 'games'
    };
    return tableMap[entityType] || entityType + 's';
  }

  /**
   * Log an edit action by appending to the record's edit_history field
   */
  async logEdit(log: EditHistoryLog): Promise<void> {
    try {
      const tableName = this.getTableName(log.entity_type);
      const historyEntry = this.createHistoryEntry(log);

      // Fetch current edit_history
      const { data: currentRecord, error: fetchError } = await supabase
        .from(tableName)
        .select('edit_history')
        .eq('id', log.entity_id)
        .single();

      if (fetchError) {
        console.error('Error fetching current edit history:', fetchError);
        return;
      }

      // Append new entry to existing history
      const currentHistory = currentRecord?.edit_history || '';
      const updatedHistory = currentHistory 
        ? `${historyEntry}\n${currentHistory}` 
        : historyEntry;

      // Update the record with new history
      const { error: updateError } = await supabase
        .from(tableName)
        .update({ edit_history: updatedHistory })
        .eq('id', log.entity_id);

      if (updateError) {
        console.error('Error updating edit history:', updateError);
      }
    } catch (error: any) {
      console.error('Failed to log edit history:', error);
    }
  }

  /**
   * Get edit history for a specific entity
   */
  async getEntityHistory(entityId: string, entityType: string): Promise<ParsedHistoryEntry[]> {
    try {
      const tableName = this.getTableName(entityType);
      
      const { data, error } = await supabase
        .from(tableName)
        .select('edit_history')
        .eq('id', entityId)
        .single();

      if (error) {
        console.error('Error fetching entity history:', error);
        return [];
      }

      if (!data?.edit_history) {
        return [];
      }

      return this.parseHistoryText(data.edit_history);
    } catch (error) {
      console.error('Failed to fetch entity history:', error);
      return [];
    }
  }

  /**
   * Parse text-based history into structured entries
   */
  parseHistoryText(historyText: string): ParsedHistoryEntry[] {
    if (!historyText || historyText.trim() === '') {
      return [];
    }

    const entries: ParsedHistoryEntry[] = [];
    const lines = historyText.split('\n').filter(line => line.trim());

    lines.forEach(line => {
      // Parse format: [timestamp] user (role): description
      const match = line.match(/^\[(.*?)\]\s+(.*?)\s+\((.*?)\):\s+(.*)$/);
      
      if (match) {
        const [, timestamp, user, role, description] = match;
        
        // Extract action type from description
        let action = 'update';
        if (description.toLowerCase().startsWith('created')) {
          action = 'create';
        } else if (description.toLowerCase().startsWith('deleted')) {
          action = 'delete';
        }

        entries.push({
          timestamp,
          user,
          role,
          action,
          description,
          fullText: line
        });
      }
    });

    return entries;
  }

  /**
   * Get all edit history across all entities (for admin analytics)
   */
  async getAllHistory(): Promise<{ bookings: any[], expenses: any[], games: any[] }> {
    try {
      // Fetch all records with edit history
      const [bookingsData, expensesData, gamesData] = await Promise.all([
        supabase.from('bookings').select('id, game_name, edit_history').not('edit_history', 'is', null).not('edit_history', 'eq', ''),
        supabase.from('expenses').select('id, expense_name, edit_history').not('edit_history', 'is', null).not('edit_history', 'eq', ''),
        supabase.from('games').select('id, name, edit_history').not('edit_history', 'is', null).not('edit_history', 'eq', '')
      ]);

      const bookings = bookingsData.data?.map(b => ({
        ...b,
        entity_type: 'booking',
        entity_name: b.game_name,
        parsed_history: this.parseHistoryText(b.edit_history || '')
      })) || [];

      const expenses = expensesData.data?.map(e => ({
        ...e,
        entity_type: 'expense',
        entity_name: e.expense_name,
        parsed_history: this.parseHistoryText(e.edit_history || '')
      })) || [];

      const games = gamesData.data?.map(g => ({
        ...g,
        entity_type: 'game',
        entity_name: g.name,
        parsed_history: this.parseHistoryText(g.edit_history || '')
      })) || [];

      return { bookings, expenses, games };
    } catch (error) {
      console.error('Failed to fetch all history:', error);
      return { bookings: [], expenses: [], games: [] };
    }
  }

  /**
   * Get edit statistics across all entities
   */
  async getStatistics(): Promise<{
    total_edits: number;
    edits_by_user: { [key: string]: number };
    edits_by_module: { [key: string]: number };
    recent_activity: ParsedHistoryEntry[];
  }> {
    try {
      const allHistory = await this.getAllHistory();
      
      const allEntries: (ParsedHistoryEntry & { module: string })[] = [];
      
      // Collect all parsed entries
      allHistory.bookings.forEach(b => {
        b.parsed_history.forEach((entry: ParsedHistoryEntry) => {
          allEntries.push({ ...entry, module: 'Bookings' });
        });
      });
      
      allHistory.expenses.forEach(e => {
        e.parsed_history.forEach((entry: ParsedHistoryEntry) => {
          allEntries.push({ ...entry, module: 'Expenses' });
        });
      });
      
      allHistory.games.forEach(g => {
        g.parsed_history.forEach((entry: ParsedHistoryEntry) => {
          allEntries.push({ ...entry, module: 'Games' });
        });
      });

      // Count by user
      const edits_by_user: { [key: string]: number } = {};
      allEntries.forEach(entry => {
        edits_by_user[entry.user] = (edits_by_user[entry.user] || 0) + 1;
      });

      // Count by module
      const edits_by_module: { [key: string]: number } = {};
      allEntries.forEach(entry => {
        edits_by_module[entry.module] = (edits_by_module[entry.module] || 0) + 1;
      });

      // Sort by timestamp (most recent first)
      allEntries.sort((a, b) => {
        const dateA = new Date(a.timestamp);
        const dateB = new Date(b.timestamp);
        return dateB.getTime() - dateA.getTime();
      });

      return {
        total_edits: allEntries.length,
        edits_by_user,
        edits_by_module,
        recent_activity: allEntries.slice(0, 10)
      };
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      return {
        total_edits: 0,
        edits_by_user: {},
        edits_by_module: {},
        recent_activity: []
      };
    }
  }

  /**
   * Get edit count for a specific user
   */
  async getUserEditCount(userName: string): Promise<number> {
    try {
      const allHistory = await this.getAllHistory();
      let count = 0;

      // Count entries from this user
      [allHistory.bookings, allHistory.expenses, allHistory.games].forEach(entities => {
        entities.forEach((entity: any) => {
          entity.parsed_history.forEach((entry: ParsedHistoryEntry) => {
            if (entry.user === userName) {
              count++;
            }
          });
        });
      });

      return count;
    } catch (error) {
      console.error('Failed to fetch user edit count:', error);
      return 0;
    }
  }
}

export const editHistoryService = new EditHistoryService();
