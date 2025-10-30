import React, { useState, useEffect } from 'react';
import { History, Filter, Calendar, User, Activity } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AdminHeader } from '../layout/AdminHeader';
import { editHistoryService, ParsedHistoryEntry } from '../../lib/services/edit-history.service';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface EditHistoryProps {
  onLogout?: () => void;
}

interface HistoryWithModule extends ParsedHistoryEntry {
  module: string;
  entityId: string;
  entityName: string;
}

export function EditHistory({ onLogout }: EditHistoryProps) {
  const [allHistory, setAllHistory] = useState<HistoryWithModule[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [filterModule, setFilterModule] = useState<string>('all');
  const [filterUser, setFilterUser] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    
    // Fetch all history from all tables
    const data = await editHistoryService.getAllHistory();
    const statistics = await editHistoryService.getStatistics();

    // Flatten all history entries into a single array
    const allEntries: HistoryWithModule[] = [];

    data.bookings.forEach((booking: any) => {
      booking.parsed_history.forEach((entry: ParsedHistoryEntry) => {
        allEntries.push({
          ...entry,
          module: 'Bookings',
          entityId: booking.id,
          entityName: booking.game_name || 'Booking'
        });
      });
    });

    data.expenses.forEach((expense: any) => {
      expense.parsed_history.forEach((entry: ParsedHistoryEntry) => {
        allEntries.push({
          ...entry,
          module: 'Expenses',
          entityId: expense.id,
          entityName: expense.expense_name || 'Expense'
        });
      });
    });

    data.games.forEach((game: any) => {
      game.parsed_history.forEach((entry: ParsedHistoryEntry) => {
        allEntries.push({
          ...entry,
          module: 'Games',
          entityId: game.id,
          entityName: game.name || 'Game'
        });
      });
    });

    // Sort by timestamp (most recent first)
    allEntries.sort((a, b) => {
      const dateA = new Date(a.timestamp);
      const dateB = new Date(b.timestamp);
      return dateB.getTime() - dateA.getTime();
    });

    setAllHistory(allEntries);
    setStats(statistics);
    setLoading(false);
  };

  const filteredHistory = allHistory.filter((entry) => {
    if (filterModule !== 'all' && entry.module !== filterModule) return false;
    if (filterUser !== 'all' && entry.user !== filterUser) return false;
    return true;
  });

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return '#22C55E';
      case 'update':
        return '#F9B233';
      case 'delete':
        return '#DC2626';
      default:
        return '#64748B';
    }
  };

  const getActionBadgeVariant = (action: string): "default" | "secondary" | "destructive" => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'default';
      case 'delete':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return `Today at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
      } else if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
      } else {
        return date.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch (e) {
      return timestamp;
    }
  };

  const uniqueModules = ['all', ...Array.from(new Set(allHistory.map((entry) => entry.module)))];
  const uniqueUsers = ['all', ...Array.from(new Set(allHistory.map((entry) => entry.user)))];

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <AdminHeader
        title="Edit History"
        subtitle="Track all changes made in the app"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 gap-3">
            <Card className="shadow-md border-0">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                    <Activity className="h-5 w-5" style={{ color: '#21A6C3' }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748B' }}>Total Edits</p>
                    <p className="text-xl" style={{ color: '#1E293B' }}>{stats.total_edits}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-md border-0">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FEF3E2' }}>
                    <User className="h-5 w-5" style={{ color: '#F9B233' }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748B' }}>Active Users</p>
                    <p className="text-xl" style={{ color: '#1E293B' }}>
                      {Object.keys(stats.edits_by_user).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* User Edit Statistics */}
        {stats && Object.keys(stats.edits_by_user).length > 0 && (
          <Card className="shadow-md border-0">
            <CardContent className="pt-4">
              <p className="mb-3" style={{ color: '#1E293B' }}>Edit Count by User</p>
              <div className="space-y-2">
                {Object.entries(stats.edits_by_user)
                  .sort(([, a]: any, [, b]: any) => b - a)
                  .map(([user, count]) => (
                    <div key={user} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                          <User className="h-4 w-4" style={{ color: '#21A6C3' }} />
                        </div>
                        <span className="text-sm" style={{ color: '#1E293B' }}>{user}</span>
                      </div>
                      <Badge variant="secondary">{count} edits</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" style={{ color: '#64748B' }} />
              <p style={{ color: '#1E293B' }}>Filters</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1 block" style={{ color: '#64748B' }}>Module</label>
                <Select value={filterModule} onValueChange={setFilterModule}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueModules.map((module) => (
                      <SelectItem key={module} value={module}>
                        {module === 'all' ? 'All Modules' : module}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: '#64748B' }}>User</label>
                <Select value={filterUser} onValueChange={setFilterUser}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueUsers.map((user) => (
                      <SelectItem key={user} value={user}>
                        {user === 'all' ? 'All Users' : user}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Logs */}
        <div className="space-y-3">
          {loading ? (
            <Card className="shadow-md border-0">
              <CardContent className="pt-4">
                <p className="text-center" style={{ color: '#64748B' }}>Loading edit history...</p>
              </CardContent>
            </Card>
          ) : allHistory.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="pt-4">
                <div className="text-center py-8">
                  <History className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                  <p className="mb-2" style={{ color: '#1E293B' }}>No Edit History Yet</p>
                  <p className="mb-4 text-sm" style={{ color: '#64748B' }}>
                    Start making changes to bookings, expenses, or games to see edit history here.
                  </p>
                  <div className="text-left p-4 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                    <p className="text-xs mb-2" style={{ color: '#64748B' }}>Setup Required:</p>
                    <ol className="text-xs space-y-1" style={{ color: '#64748B' }}>
                      <li>1. Open Supabase SQL Editor</li>
                      <li>2. Run SQL_MIGRATION_INLINE_EDIT_HISTORY.sql</li>
                      <li>3. Make changes in the app to start tracking</li>
                    </ol>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : filteredHistory.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="pt-4">
                <div className="text-center py-8">
                  <History className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                  <p style={{ color: '#64748B' }}>No edit history found for selected filters</p>
                  <p className="text-xs mt-2" style={{ color: '#94A3B8' }}>
                    Try changing the filter options
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            filteredHistory.map((entry, index) => (
              <Card key={`${entry.entityId}-${index}`} className="shadow-md border-0">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${getActionColor(entry.action)}20` }}
                    >
                      <History className="h-5 w-5" style={{ color: getActionColor(entry.action) }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Badge variant={getActionBadgeVariant(entry.action)}>
                          {entry.action.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{entry.module}</Badge>
                      </div>
                      <p className="mb-2" style={{ color: '#1E293B' }}>
                        {entry.description}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: '#64748B' }}>
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{entry.user} ({entry.role})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatTimestamp(entry.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
