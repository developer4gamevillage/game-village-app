import React, { useState, useEffect } from 'react';
import { Building2, TrendingUp, AlertCircle, IndianRupee, Calendar } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { AdminHeader } from '../layout/AdminHeader';
import { sportsCentersService, SportsCenter } from '../../lib/services/sports-centers.service';
import { subscriptionsService } from '../../lib/services/subscriptions.service';

interface SuperAdminDashboardProps {
  onLogout?: () => void;
}

export function SuperAdminDashboard({ onLogout }: SuperAdminDashboardProps) {
  const [stats, setStats] = useState({
    total_centers: 0,
    active_subscriptions: 0,
    expired_subscriptions: 0,
    trial_subscriptions: 0,
  });
  const [subscriptionStats, setSubscriptionStats] = useState({
    total_revenue: 0,
  });
  const [expiringCenters, setExpiringCenters] = useState<SportsCenter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const centerStats = await sportsCentersService.getStatistics();
    const subStats = await subscriptionsService.getStatistics();
    const expiring = await sportsCentersService.getExpiringSubscriptions();

    setStats(centerStats);
    setSubscriptionStats({ total_revenue: subStats.total_revenue });
    setExpiringCenters(expiring);
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getDaysUntilExpiry = (endDate: string) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <AdminHeader
        title="Super Admin Dashboard"
        subtitle="Manage all sports centers & subscriptions"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Welcome Section */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <h2 className="mb-2" style={{ color: '#1E293B' }}>Welcome Back, Super Admin! 👋</h2>
            <p className="text-sm" style={{ color: '#64748B' }}>
              Here's an overview of all sports centers and their subscriptions
            </p>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sports Centers */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                  <Building2 className="h-6 w-6" style={{ color: '#21A6C3' }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#64748B' }}>Total Centers</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>{stats.total_centers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Subscriptions */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#DCFCE7' }}>
                  <TrendingUp className="h-6 w-6" style={{ color: '#22C55E' }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#64748B' }}>Active</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>{stats.active_subscriptions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Expired Subscriptions */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FEE2E2' }}>
                  <AlertCircle className="h-6 w-6" style={{ color: '#DC2626' }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#64748B' }}>Expired</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>{stats.expired_subscriptions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Revenue */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FEF3E2' }}>
                  <IndianRupee className="h-6 w-6" style={{ color: '#F9B233' }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#64748B' }}>Total Revenue</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>₹{subscriptionStats.total_revenue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Expiring Subscriptions Alert */}
        {expiringCenters.length > 0 && (
          <Card className="shadow-md border-0" style={{ borderLeft: '4px solid #F9B233' }}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#F9B233' }} />
                <div className="flex-1">
                  <h3 className="mb-2" style={{ color: '#1E293B' }}>
                    Subscriptions Expiring Soon ({expiringCenters.length})
                  </h3>
                  <div className="space-y-3">
                    {expiringCenters.slice(0, 5).map((center) => (
                      <div key={center.id} className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                        <div className="flex-1">
                          <p className="mb-1" style={{ color: '#1E293B' }}>{center.center_name}</p>
                          <p className="text-xs" style={{ color: '#64748B' }}>
                            Admin: {center.admin_name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs mb-1" style={{ color: '#64748B' }}>
                            Expires in {getDaysUntilExpiry(center.subscription_end)} days
                          </p>
                          <p className="text-xs" style={{ color: '#64748B' }}>
                            {formatDate(center.subscription_end)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {expiringCenters.length > 5 && (
                    <p className="text-xs mt-3" style={{ color: '#64748B' }}>
                      +{expiringCenters.length - 5} more expiring soon
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Plan Distribution */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <h3 className="mb-4" style={{ color: '#1E293B' }}>Subscription Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#DCFCE7' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#22C55E' }}></div>
                    <span className="text-sm" style={{ color: '#1E293B' }}>Active</span>
                  </div>
                  <span style={{ color: '#1E293B' }}>{stats.active_subscriptions}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FEF3E2' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#F9B233' }}></div>
                    <span className="text-sm" style={{ color: '#1E293B' }}>Trial</span>
                  </div>
                  <span style={{ color: '#1E293B' }}>{stats.trial_subscriptions}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FEE2E2' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#DC2626' }}></div>
                    <span className="text-sm" style={{ color: '#1E293B' }}>Expired</span>
                  </div>
                  <span style={{ color: '#1E293B' }}>{stats.expired_subscriptions}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity Placeholder */}
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <h3 className="mb-4" style={{ color: '#1E293B' }}>Platform Health</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: '#64748B' }}>Active Centers</span>
                  <Badge variant="default" style={{ backgroundColor: '#22C55E' }}>
                    {stats.active_subscriptions}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: '#64748B' }}>Requires Attention</span>
                  <Badge variant="secondary" style={{ backgroundColor: '#F9B233', color: 'white' }}>
                    {expiringCenters.length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: '#64748B' }}>Total Revenue</span>
                  <span style={{ color: '#22C55E' }}>₹{subscriptionStats.total_revenue.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Card */}
        <Card className="shadow-md border-0" style={{ borderLeft: '4px solid #21A6C3' }}>
          <CardContent className="pt-6">
            <p className="text-sm" style={{ color: '#64748B' }}>
              💡 <strong>Quick Tip:</strong> Use the navigation tabs below to manage sports centers, 
              subscriptions, view detailed reports, or configure system settings.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
