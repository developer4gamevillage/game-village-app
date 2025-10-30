import React, { useState, useEffect } from 'react';
import {
  Building2,
  User,
  Mail,
  Phone,
  Calendar,
  CreditCard,
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  Users,
  X,
  Activity,
  BarChart3,
  Key,
  Edit2,
  Check,
  X as XIcon,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Separator } from '../ui/separator';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { SportsCenter, sportsCentersService } from '../../lib/services/sports-centers.service';
import { toast } from 'sonner@2.0.3';

interface ViewCenterModalProps {
  center: SportsCenter;
  onClose: () => void;
}

export function ViewCenterModal({ center, onClose }: ViewCenterModalProps) {
  const [currentCenter, setCurrentCenter] = useState(center);
  const [isEditingCredentials, setIsEditingCredentials] = useState(false);
  const [credentialsForm, setCredentialsForm] = useState({
    username: center.admin_username || '',
    new_password: '',
    confirm_password: '',
  });
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [updatingCredentials, setUpdatingCredentials] = useState(false);
  const [showExistingPassword, setShowExistingPassword] = useState(false);
  const [existingPassword, setExistingPassword] = useState('');
  const [stats, setStats] = useState<{
    total_games: number;
    active_games: number;
    total_bookings: number;
    total_revenue: number;
    total_expenses: number;
    total_staff: number;
    total_admins: number;
    bookings_this_month: number;
    revenue_this_month: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, [currentCenter.tenant_id]);

  const loadStatistics = async () => {
    setLoading(true);
    const data = await sportsCentersService.getCenterStatistics(currentCenter.tenant_id);
    setStats(data);
    setLoading(false);
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username.trim() || username.length < 3 || username === center.admin_username) {
      setUsernameAvailable(null);
      return;
    }

    const available = await sportsCentersService.isUsernameAvailable(username, center.id);
    setUsernameAvailable(available);
  };

  const handleEditCredentials = () => {
    setIsEditingCredentials(true);
    setCredentialsForm({
      username: currentCenter.admin_username || '',
      new_password: '',
      confirm_password: '',
    });
    setUsernameAvailable(null);
    
    // Decode the existing password from base64 hash
    try {
      if (currentCenter.admin_password_hash) {
        const decodedPassword = atob(currentCenter.admin_password_hash);
        setExistingPassword(decodedPassword);
      }
    } catch (error) {
      console.error('Error decoding password:', error);
      setExistingPassword('');
    }
    setShowExistingPassword(false);
  };

  const handleCancelEdit = () => {
    setIsEditingCredentials(false);
    setCredentialsForm({
      username: currentCenter.admin_username || '',
      new_password: '',
      confirm_password: '',
    });
    setUsernameAvailable(null);
    setShowExistingPassword(false);
    setExistingPassword('');
  };

  const handleSaveCredentials = async () => {
    // Validation
    if (!credentialsForm.username.trim() || credentialsForm.username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }

    if (usernameAvailable === false) {
      toast.error('Username is already taken');
      return;
    }

    if (!credentialsForm.new_password || credentialsForm.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (credentialsForm.new_password !== credentialsForm.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }

    setUpdatingCredentials(true);

    try {
      await sportsCentersService.updateAdminCredentials(
        currentCenter.id!,
        credentialsForm.username,
        credentialsForm.new_password
      );

      toast.success('Admin credentials updated successfully');
      
      // Reload center data
      const updatedCenter = await sportsCentersService.getCenterById(currentCenter.id!);
      if (updatedCenter) {
        setCurrentCenter(updatedCenter);
      }
      
      setIsEditingCredentials(false);
      setCredentialsForm({
        username: credentialsForm.username,
        new_password: '',
        confirm_password: '',
      });
      setShowExistingPassword(false);
      setExistingPassword('');
    } catch (error) {
      console.error('Error updating credentials:', error);
      
      // Check if it's an RLS error
      if ((error as any)?.code === '42501') {
        toast.error('Database permission error. Please run the SQL fix in Supabase. Check console for details.');
      } else {
        toast.error('Failed to update admin credentials');
      }
    } finally {
      setUpdatingCredentials(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors: { [key: string]: { bg: string; text: string } } = {
      Active: { bg: '#DCFCE7', text: '#22C55E' },
      Trial: { bg: '#FEF3E2', text: '#F9B233' },
      Suspended: { bg: '#FEE2E2', text: '#DC2626' },
      Inactive: { bg: '#F1F5F9', text: '#64748B' },
    };

    const colors = statusColors[status] || statusColors.Inactive;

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
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining(currentCenter.subscription_end);

  return (
    <>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center" 
                  style={{ backgroundColor: '#E0F2F7' }}
                >
                  <Building2 className="h-6 w-6" style={{ color: '#21A6C3' }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    {currentCenter.center_name}
                    {getStatusBadge(currentCenter.status)}
                  </div>
                  <p className="text-sm mt-1" style={{ color: '#64748B' }}>
                    {currentCenter.tenant_id}
                  </p>
                </div>
              </DialogTitle>
            </div>
            <DialogDescription>
              Comprehensive overview of sports center details, including administrator information, subscription status, operations metrics, and financial performance.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Admin Information */}
            <Card className="border-0 shadow-sm" style={{ backgroundColor: '#F8FAFC' }}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <User className="h-4 w-4" style={{ color: '#21A6C3' }} />
                    Administrator Information
                  </CardTitle>
                  {!isEditingCredentials && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleEditCredentials}
                      className="gap-2"
                      style={{ color: '#21A6C3', borderColor: '#21A6C3' }}
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit Credentials
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4" style={{ color: '#64748B' }} />
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Admin Name</p>
                      <p className="text-sm" style={{ color: '#1E293B' }}>{currentCenter.admin_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4" style={{ color: '#64748B' }} />
                    <div>
                      <p className="text-xs" style={{ color: '#64748B' }}>Email</p>
                      <p className="text-sm" style={{ color: '#1E293B' }}>{currentCenter.admin_email}</p>
                    </div>
                  </div>
                  {currentCenter.admin_phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4" style={{ color: '#64748B' }} />
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Phone</p>
                        <p className="text-sm" style={{ color: '#1E293B' }}>{currentCenter.admin_phone}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                {/* Login Credentials */}
                <div>
                  <p className="text-xs mb-3" style={{ color: '#64748B' }}>Admin Panel Login Credentials</p>
                  
                  {!isEditingCredentials ? (
                    // View Mode
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <Key className="h-4 w-4" style={{ color: '#64748B' }} />
                        <div>
                          <p className="text-xs" style={{ color: '#64748B' }}>Username</p>
                          <p className="text-sm font-mono" style={{ color: '#1E293B' }}>
                            {currentCenter.admin_username || 'Not set'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Key className="h-4 w-4" style={{ color: '#64748B' }} />
                        <div>
                          <p className="text-xs" style={{ color: '#64748B' }}>Password</p>
                          <p className="text-sm font-mono" style={{ color: '#1E293B' }}>
                            ••••••••
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Edit Mode
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="username">Username *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                          <Input
                            id="username"
                            type="text"
                            value={credentialsForm.username}
                            onChange={(e) => {
                              const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                              setCredentialsForm({ ...credentialsForm, username: value });
                              if (value.length >= 3) {
                                checkUsernameAvailability(value);
                              } else {
                                setUsernameAvailable(null);
                              }
                            }}
                            placeholder="e.g., johndoe"
                            className={`pl-10 ${
                              usernameAvailable === false ? 'border-red-500' : 
                              usernameAvailable === true ? 'border-green-500' : ''
                            }`}
                          />
                        </div>
                        {usernameAvailable === false && (
                          <p className="text-xs mt-1" style={{ color: '#DC2626' }}>
                            Username is already taken
                          </p>
                        )}
                        {usernameAvailable === true && (
                          <p className="text-xs mt-1" style={{ color: '#22C55E' }}>
                            Username is available
                          </p>
                        )}
                      </div>

                      {/* Existing Password Display */}
                      {existingPassword && (
                        <div className="p-4 rounded-lg" style={{ backgroundColor: '#F1F5F9' }}>
                          <Label className="mb-2 block">Current Password</Label>
                          <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                              <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                              <Input
                                type={showExistingPassword ? 'text' : 'password'}
                                value={existingPassword}
                                readOnly
                                className="pl-10 pr-10 bg-white"
                                style={{ color: '#1E293B' }}
                              />
                              <button
                                type="button"
                                onClick={() => setShowExistingPassword(!showExistingPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
                              >
                                {showExistingPassword ? (
                                  <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                                ) : (
                                  <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                                )}
                              </button>
                            </div>
                          </div>
                          <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                            This is the password before reset
                          </p>
                        </div>
                      )}

                      <Separator />

                      <p className="text-sm" style={{ color: '#64748B' }}>Enter new password to reset</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="new_password">New Password *</Label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                            <Input
                              id="new_password"
                              type="password"
                              value={credentialsForm.new_password}
                              onChange={(e) => setCredentialsForm({ ...credentialsForm, new_password: e.target.value })}
                              placeholder="Minimum 6 characters"
                              className="pl-10"
                              autoComplete="new-password"
                            />
                          </div>
                          <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                            At least 6 characters
                          </p>
                        </div>

                        <div>
                          <Label htmlFor="confirm_password">Confirm Password *</Label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                            <Input
                              id="confirm_password"
                              type="password"
                              value={credentialsForm.confirm_password}
                              onChange={(e) => setCredentialsForm({ ...credentialsForm, confirm_password: e.target.value })}
                              placeholder="Re-enter password"
                              className={`pl-10 ${
                                credentialsForm.confirm_password && credentialsForm.new_password !== credentialsForm.confirm_password
                                  ? 'border-red-500'
                                  : credentialsForm.confirm_password && credentialsForm.new_password === credentialsForm.confirm_password
                                  ? 'border-green-500'
                                  : ''
                              }`}
                              autoComplete="new-password"
                            />
                          </div>
                          {credentialsForm.confirm_password && credentialsForm.new_password !== credentialsForm.confirm_password && (
                            <p className="text-xs mt-1" style={{ color: '#DC2626' }}>
                              Passwords do not match
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                          disabled={updatingCredentials}
                          className="gap-2"
                        >
                          <XIcon className="h-3 w-3" />
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSaveCredentials}
                          disabled={updatingCredentials}
                          className="gap-2"
                          style={{ backgroundColor: '#21A6C3' }}
                        >
                          <Check className="h-3 w-3" />
                          {updatingCredentials ? 'Saving...' : 'Save Credentials'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          {/* Subscription Information */}
          <Card className="border-0 shadow-sm" style={{ backgroundColor: '#F8FAFC' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4" style={{ color: '#21A6C3' }} />
                Subscription Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Plan Type</p>
                  <Badge 
                    variant="outline" 
                    className="px-3 py-1"
                    style={{ 
                      backgroundColor: '#E0F2F7', 
                      color: '#21A6C3',
                      borderColor: '#21A6C3' 
                    }}
                  >
                    {center.plan_type}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>Start Date</p>
                  <p className="text-sm" style={{ color: '#1E293B' }}>
                    {formatDate(center.subscription_start)}
                  </p>
                </div>
                <div>
                  <p className="text-xs mb-1" style={{ color: '#64748B' }}>End Date</p>
                  <p className="text-sm" style={{ color: '#1E293B' }}>
                    {formatDate(center.subscription_end)}
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between p-3 rounded-lg" 
                style={{ 
                  backgroundColor: daysRemaining < 0 
                    ? '#FEE2E2' 
                    : daysRemaining <= 30 
                    ? '#FEF3E2' 
                    : '#DCFCE7' 
                }}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" 
                    style={{ 
                      color: daysRemaining < 0 
                        ? '#DC2626' 
                        : daysRemaining <= 30 
                        ? '#F9B233' 
                        : '#22C55E' 
                    }} 
                  />
                  <span className="text-sm" 
                    style={{ 
                      color: daysRemaining < 0 
                        ? '#DC2626' 
                        : daysRemaining <= 30 
                        ? '#F9B233' 
                        : '#22C55E' 
                    }}
                  >
                    {daysRemaining < 0 
                      ? 'Subscription expired' 
                      : daysRemaining === 0 
                      ? 'Expires today' 
                      : daysRemaining === 1 
                      ? 'Expires tomorrow' 
                      : `${daysRemaining} days remaining`}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Statistics */}
          {loading ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-8 text-center">
                <p style={{ color: '#64748B' }}>Loading statistics...</p>
              </CardContent>
            </Card>
          ) : stats && (
            <>
              {/* Operations Overview */}
              <Card className="border-0 shadow-sm" style={{ backgroundColor: '#F8FAFC' }}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" style={{ color: '#21A6C3' }} />
                    Operations Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'white' }}>
                      <Activity className="h-5 w-5 mx-auto mb-2" style={{ color: '#21A6C3' }} />
                      <p className="text-2xl mb-1" style={{ color: '#1E293B' }}>
                        {stats.active_games}/{stats.total_games}
                      </p>
                      <p className="text-xs" style={{ color: '#64748B' }}>Active Games</p>
                    </div>
                    <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'white' }}>
                      <TrendingUp className="h-5 w-5 mx-auto mb-2" style={{ color: '#22C55E' }} />
                      <p className="text-2xl mb-1" style={{ color: '#1E293B' }}>
                        {stats.total_bookings}
                      </p>
                      <p className="text-xs" style={{ color: '#64748B' }}>Total Bookings</p>
                    </div>
                    <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'white' }}>
                      <Users className="h-5 w-5 mx-auto mb-2" style={{ color: '#F9B233' }} />
                      <p className="text-2xl mb-1" style={{ color: '#1E293B' }}>
                        {stats.total_admins + stats.total_staff}
                      </p>
                      <p className="text-xs" style={{ color: '#64748B' }}>
                        Total Users ({stats.total_admins}A / {stats.total_staff}S)
                      </p>
                    </div>
                    <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'white' }}>
                      <Calendar className="h-5 w-5 mx-auto mb-2" style={{ color: '#8B5CF6' }} />
                      <p className="text-2xl mb-1" style={{ color: '#1E293B' }}>
                        {stats.bookings_this_month}
                      </p>
                      <p className="text-xs" style={{ color: '#64748B' }}>This Month</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Financial Overview */}
              <Card className="border-0 shadow-sm" style={{ backgroundColor: '#F8FAFC' }}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <IndianRupee className="h-4 w-4" style={{ color: '#21A6C3' }} />
                    Financial Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg" style={{ backgroundColor: '#DCFCE7' }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm" style={{ color: '#22C55E' }}>Total Revenue</p>
                        <TrendingUp className="h-4 w-4" style={{ color: '#22C55E' }} />
                      </div>
                      <p className="text-2xl" style={{ color: '#166534' }}>
                        {formatCurrency(stats.total_revenue)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#22C55E' }}>
                        All-time earnings
                      </p>
                    </div>
                    <div className="p-4 rounded-lg" style={{ backgroundColor: '#FEE2E2' }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm" style={{ color: '#DC2626' }}>Total Expenses</p>
                        <ShoppingCart className="h-4 w-4" style={{ color: '#DC2626' }} />
                      </div>
                      <p className="text-2xl" style={{ color: '#991B1B' }}>
                        {formatCurrency(stats.total_expenses)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#DC2626' }}>
                        All-time spending
                      </p>
                    </div>
                    <div className="p-4 rounded-lg" style={{ backgroundColor: '#E0F2F7' }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm" style={{ color: '#21A6C3' }}>Net Profit</p>
                        <IndianRupee className="h-4 w-4" style={{ color: '#21A6C3' }} />
                      </div>
                      <p className="text-2xl" style={{ color: '#0E7490' }}>
                        {formatCurrency(stats.total_revenue - stats.total_expenses)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#21A6C3' }}>
                        Revenue - Expenses
                      </p>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="p-3 rounded-lg" style={{ backgroundColor: '#FEF3E2' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" style={{ color: '#F9B233' }} />
                        <span className="text-sm" style={{ color: '#92400E' }}>
                          This Month's Revenue
                        </span>
                      </div>
                      <span className="text-lg" style={{ color: '#92400E' }}>
                        {formatCurrency(stats.revenue_this_month)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Metadata */}
          {currentCenter.created_at && (
            <div className="text-xs text-center" style={{ color: '#94A3B8' }}>
              Created on {formatDate(currentCenter.created_at)}
              {currentCenter.updated_at && currentCenter.updated_at !== currentCenter.created_at && (
                <> • Last updated {formatDate(currentCenter.updated_at)}</>
              )}
            </div>
          )}
        </div>

          <div className="flex justify-end pt-4">
            <Button onClick={onClose} style={{ backgroundColor: '#21A6C3' }}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
