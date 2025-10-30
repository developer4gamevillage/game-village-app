import React, { useState, useEffect } from 'react';
import { TrendingUp, Download, Calendar, IndianRupee } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { AdminHeader } from '../layout/AdminHeader';
import { supabase } from '../../lib/supabase';
import { sportsCentersService, SportsCenter } from '../../lib/services/sports-centers.service';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface GlobalReportsProps {
  onLogout?: () => void;
}

export function GlobalReports({ onLogout }: GlobalReportsProps) {
  const [centers, setCenters] = useState<SportsCenter[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [stats, setStats] = useState({
    total_bookings: 0,
    total_revenue: 0,
    total_expenses: 0,
    net_profit: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCenters();
    // Set default dates (current month)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      loadStats();
    }
  }, [selectedCenter, startDate, endDate]);

  const loadCenters = async () => {
    const data = await sportsCentersService.getAllCenters();
    setCenters(data);
  };

  const loadStats = async () => {
    setLoading(true);

    try {
      // Build query based on selected center
      let bookingsQuery = supabase
        .from('bookings')
        .select('total_amount, paid_amount')
        .gte('date', startDate)
        .lte('date', endDate);

      let expensesQuery = supabase
        .from('expenses')
        .select('amount')
        .gte('date', startDate)
        .lte('date', endDate);

      // Filter by tenant if specific center selected
      if (selectedCenter !== 'all') {
        const center = centers.find(c => c.id === selectedCenter);
        if (center) {
          bookingsQuery = bookingsQuery.eq('tenant_id', center.tenant_id);
          expensesQuery = expensesQuery.eq('tenant_id', center.tenant_id);
        }
      }

      const [bookingsResult, expensesResult] = await Promise.all([
        bookingsQuery,
        expensesQuery,
      ]);

      const bookings = bookingsResult.data || [];
      const expenses = expensesResult.data || [];

      const total_revenue = bookings.reduce((sum, b) => sum + (b.paid_amount || 0), 0);
      const total_expenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

      setStats({
        total_bookings: bookings.length,
        total_revenue,
        total_expenses,
        net_profit: total_revenue - total_expenses,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    // Build detailed export data
    let bookingsQuery = supabase
      .from('bookings')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);

    let expensesQuery = supabase
      .from('expenses')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);

    if (selectedCenter !== 'all') {
      const center = centers.find(c => c.id === selectedCenter);
      if (center) {
        bookingsQuery = bookingsQuery.eq('tenant_id', center.tenant_id);
        expensesQuery = expensesQuery.eq('tenant_id', center.tenant_id);
      }
    }

    const [bookingsResult, expensesResult] = await Promise.all([
      bookingsQuery,
      expensesQuery,
    ]);

    // Create comprehensive report
    const report = {
      period: `${startDate} to ${endDate}`,
      center: selectedCenter === 'all' ? 'All Centers' : centers.find(c => c.id === selectedCenter)?.center_name,
      summary: stats,
      bookings: bookingsResult.data || [],
      expenses: expensesResult.data || [],
    };

    // Download as JSON
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `global-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      <AdminHeader
        title="Global Reports & Analytics"
        subtitle="View combined analytics across all centers"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Filters */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <Label>Sports Center</Label>
                <Select value={selectedCenter} onValueChange={setSelectedCenter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Centers</SelectItem>
                    {centers.map((center) => (
                      <SelectItem key={center.id} value={center.id!}>
                        {center.center_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={handleExport}
                variant="outline"
                className="w-full gap-2"
              >
                <Download className="h-4 w-4" />
                Export Full Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        {loading ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <p className="text-center" style={{ color: '#64748B' }}>Loading analytics...</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                      <Calendar className="h-6 w-6" style={{ color: '#21A6C3' }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Total Bookings</p>
                      <p className="text-2xl" style={{ color: '#1E293B' }}>{stats.total_bookings}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#DCFCE7' }}>
                      <IndianRupee className="h-6 w-6" style={{ color: '#22C55E' }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Total Revenue</p>
                      <p className="text-2xl" style={{ color: '#1E293B' }}>₹{stats.total_revenue.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FEE2E2' }}>
                      <TrendingUp className="h-6 w-6" style={{ color: '#DC2626' }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Total Expenses</p>
                      <p className="text-2xl" style={{ color: '#1E293B' }}>₹{stats.total_expenses.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: stats.net_profit >= 0 ? '#DCFCE7' : '#FEE2E2' }}>
                      <IndianRupee className="h-6 w-6" style={{ color: stats.net_profit >= 0 ? '#22C55E' : '#DC2626' }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Net Profit</p>
                      <p className="text-2xl" style={{ color: stats.net_profit >= 0 ? '#22C55E' : '#DC2626' }}>
                        ₹{stats.net_profit.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Breakdown */}
            <Card className="shadow-md border-0">
              <CardContent className="pt-6">
                <h3 className="mb-4" style={{ color: '#1E293B' }}>Financial Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                    <span className="text-sm" style={{ color: '#64748B' }}>Period</span>
                    <span style={{ color: '#1E293B' }}>
                      {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                    <span className="text-sm" style={{ color: '#64748B' }}>Center</span>
                    <span style={{ color: '#1E293B' }}>
                      {selectedCenter === 'all' ? 'All Centers' : centers.find(c => c.id === selectedCenter)?.center_name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#DCFCE7' }}>
                    <span className="text-sm" style={{ color: '#64748B' }}>Revenue per Booking</span>
                    <span style={{ color: '#22C55E' }}>
                      ₹{stats.total_bookings > 0 ? Math.round(stats.total_revenue / stats.total_bookings).toLocaleString() : 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FEF3E2' }}>
                    <span className="text-sm" style={{ color: '#64748B' }}>Profit Margin</span>
                    <span style={{ color: '#F9B233' }}>
                      {stats.total_revenue > 0 ? ((stats.net_profit / stats.total_revenue) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
