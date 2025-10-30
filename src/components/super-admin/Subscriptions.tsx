import React, { useState, useEffect } from 'react';
import { CreditCard, Filter, Download, Calendar } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AdminHeader } from '../layout/AdminHeader';
import { subscriptionsService, Subscription } from '../../lib/services/subscriptions.service';
import { sportsCentersService, SportsCenter } from '../../lib/services/sports-centers.service';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface SubscriptionsProps {
  onLogout?: () => void;
}

export function Subscriptions({ onLogout }: SubscriptionsProps) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [centers, setCenters] = useState<SportsCenter[]>([]);
  const [filteredSubs, setFilteredSubs] = useState<Subscription[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterSubscriptions();
  }, [filterStatus, subscriptions]);

  const loadData = async () => {
    setLoading(true);
    const [subsData, centersData] = await Promise.all([
      subscriptionsService.getAllSubscriptions(),
      sportsCentersService.getAllCenters(),
    ]);
    setSubscriptions(subsData);
    setCenters(centersData);
    setLoading(false);
  };

  const filterSubscriptions = () => {
    if (filterStatus === 'all') {
      setFilteredSubs(subscriptions);
      return;
    }
    setFilteredSubs(subscriptions.filter(sub => sub.status === filterStatus));
  };

  const getCenterName = (tenantId: string) => {
    const center = centers.find(c => c.tenant_id === tenantId);
    return center?.center_name || 'Unknown Center';
  };

  const getStatusBadge = (status: string) => {
    const statusColors: { [key: string]: { bg: string; text: string } } = {
      Active: { bg: '#DCFCE7', text: '#22C55E' },
      Trial: { bg: '#FEF3E2', text: '#F9B233' },
      Expired: { bg: '#FEE2E2', text: '#DC2626' },
      Cancelled: { bg: '#F1F5F9', text: '#64748B' },
    };

    const colors = statusColors[status] || statusColors.Cancelled;

    return (
      <Badge
        variant="secondary"
        style={{ backgroundColor: colors.bg, color: colors.text }}
      >
        {status}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleExport = () => {
    // Create CSV content
    const headers = ['Center Name', 'Plan', 'Start Date', 'End Date', 'Amount', 'Status'];
    const rows = filteredSubs.map(sub => [
      getCenterName(sub.tenant_id),
      sub.plan_name,
      formatDate(sub.start_date),
      formatDate(sub.end_date),
      `₹${sub.amount}`,
      sub.status,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      <AdminHeader
        title="Subscriptions & Billing"
        subtitle="Manage all subscription records"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Filter and Export */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2">
                <Filter className="h-4 w-4" style={{ color: '#64748B' }} />
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subscriptions</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Trial">Trial</SelectItem>
                    <SelectItem value="Expired">Expired</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleExport}
                variant="outline"
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Export to CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions List */}
        {loading ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <p className="text-center" style={{ color: '#64748B' }}>Loading subscriptions...</p>
            </CardContent>
          </Card>
        ) : filteredSubs.length === 0 ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p className="mb-2" style={{ color: '#1E293B' }}>No subscriptions found</p>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  {filterStatus !== 'all' ? 'Try changing the filter' : 'Subscriptions will appear here'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredSubs.map((sub) => (
              <Card key={sub.id} className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Subscription Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#E0F2F7' }}>
                          <CreditCard className="h-6 w-6" style={{ color: '#21A6C3' }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 style={{ color: '#1E293B' }}>{getCenterName(sub.tenant_id)}</h3>
                            {getStatusBadge(sub.status)}
                          </div>
                          <p className="text-sm mb-2" style={{ color: '#64748B' }}>
                            Plan: {sub.plan_name}
                          </p>
                          <div className="flex flex-wrap gap-3 text-xs" style={{ color: '#64748B' }}>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(sub.start_date)} - {formatDate(sub.end_date)}</span>
                            </div>
                            {sub.amount && (
                              <>
                                <span>•</span>
                                <span style={{ color: '#22C55E' }}>₹{sub.amount.toLocaleString()}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Duration Badge */}
                    <div className="text-right">
                      <Badge variant="outline">
                        {Math.ceil((new Date(sub.end_date).getTime() - new Date(sub.start_date).getTime()) / (1000 * 60 * 60 * 24 * 30))} months
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Summary Card */}
        {!loading && filteredSubs.length > 0 && (
          <Card className="shadow-md border-0" style={{ borderLeft: '4px solid #21A6C3' }}>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Total Subscriptions</p>
                  <p className="text-xl" style={{ color: '#1E293B' }}>{filteredSubs.length}</p>
                </div>
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Active</p>
                  <p className="text-xl" style={{ color: '#22C55E' }}>
                    {filteredSubs.filter(s => s.status === 'Active').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Trial</p>
                  <p className="text-xl" style={{ color: '#F9B233' }}>
                    {filteredSubs.filter(s => s.status === 'Trial').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Total Revenue</p>
                  <p className="text-xl" style={{ color: '#1E293B' }}>
                    ₹{filteredSubs.reduce((sum, s) => sum + (s.amount || 0), 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
