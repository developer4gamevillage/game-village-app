import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Power, Eye, EyeOff, Lock, UserPlus, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { AdminHeader } from '../layout/AdminHeader';
import { toast } from 'sonner@2.0.3';
import { staffService, StaffAccount, CreateStaffData, UpdateStaffData } from '../../lib/services/staff.service';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';

interface StaffAccountsProps {
  onLogout: () => void;
  tenantId: string;
}

export function StaffAccounts({ onLogout, tenantId }: StaffAccountsProps) {
  const [staffList, setStaffList] = useState<StaffAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffAccount | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; staff: StaffAccount | null }>({
    open: false,
    staff: null,
  });
  
  // Staff limit info
  const [staffLimit, setStaffLimit] = useState<{ current: number; max: number; canAdd: boolean }>({
    current: 0,
    max: 5,
    canAdd: true,
  });

  const [formData, setFormData] = useState<CreateStaffData>({
    name: '',
    username: '',
    password: '',
  });

  useEffect(() => {
    loadStaffData();
  }, [tenantId]);

  const loadStaffData = async () => {
    setLoading(true);
    try {
      // Load staff list
      const staff = await staffService.getAllStaff(tenantId);
      setStaffList(staff);

      // Load staff limit info
      const limitInfo = await staffService.canAddStaff(tenantId);
      setStaffLimit({
        current: limitInfo.current,
        max: limitInfo.max,
        canAdd: limitInfo.canAdd,
      });
    } catch (error) {
      console.error('[StaffAccounts] Error loading data:', error);
      toast.error('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      password: '',
    });
    setEditingStaff(null);
    setShowPassword(false);
    setUsernameAvailable(null);
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username.trim()) {
      setUsernameAvailable(null);
      return;
    }

    const available = await staffService.isUsernameAvailable(username, editingStaff?.id);
    setUsernameAvailable(available);
  };

  const handleEdit = (staff: StaffAccount) => {
    setFormData({
      name: staff.name,
      username: staff.username,
      password: '', // Empty for security
    });
    setEditingStaff(staff);
    setShowPassword(false);
    setUsernameAvailable(null);
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    if (!formData.username.trim()) {
      toast.error('Please enter a username');
      return;
    }

    if (usernameAvailable === false) {
      toast.error('This username is already taken. Please use a different username.');
      return;
    }

    // Username validation (alphanumeric and underscore only)
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      toast.error('Username can only contain letters, numbers, and underscores');
      return;
    }

    // Password validation (required for new, optional for edit)
    if (!editingStaff && !formData.password) {
      toast.error('Please enter a password');
      return;
    }

    if (formData.password && formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsSaving(true);

    try {
      if (editingStaff) {
        // Update existing staff
        const updates: UpdateStaffData = {
          name: formData.name,
          username: formData.username,
        };

        // Only update password if provided
        if (formData.password) {
          updates.password = formData.password;
        }

        await staffService.updateStaff(editingStaff.id, updates);
        toast.success('Staff account updated successfully!');
      } else {
        // Create new staff
        await staffService.createStaff(tenantId, formData);
        toast.success('Staff account created successfully!');
      }

      setIsDialogOpen(false);
      resetForm();
      await loadStaffData();
    } catch (error: any) {
      console.error('[StaffAccounts] Error saving staff:', error);
      toast.error(error.message || 'Failed to save staff account');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.staff) return;

    try {
      const success = await staffService.deleteStaff(deleteDialog.staff.id);
      if (success) {
        toast.success('Staff account deleted successfully');
        setDeleteDialog({ open: false, staff: null });
        await loadStaffData();
      } else {
        toast.error('Failed to delete staff account');
      }
    } catch (error) {
      console.error('[StaffAccounts] Error deleting staff:', error);
      toast.error('Failed to delete staff account');
    }
  };

  const handleToggleStatus = async (staff: StaffAccount) => {
    try {
      const success = await staffService.toggleStaffStatus(staff.id);
      if (success) {
        toast.success(staff.is_active ? 'Staff deactivated' : 'Staff activated');
        await loadStaffData();
      } else {
        toast.error('Failed to update staff status');
      }
    } catch (error) {
      console.error('[StaffAccounts] Error toggling status:', error);
      toast.error('Failed to update staff status');
    }
  };

  const handleAddClick = () => {
    if (!staffLimit.canAdd) {
      toast.error(
        staffLimit.max === -1
          ? 'Cannot add staff at this time'
          : `You have reached the maximum number of staff accounts (${staffLimit.max}) for your plan. Please upgrade to add more staff.`
      );
      return;
    }
    resetForm();
    setIsDialogOpen(true);
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <AdminHeader
        title="Staff Accounts"
        subtitle="Manage staff members and their access"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Staff Limit Info Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#F0F9FF' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#21A6C3' }}>
                  <UserPlus className="h-5 w-5" style={{ color: '#FFFFFF' }} />
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>
                    Staff Accounts
                  </p>
                  <p style={{ color: '#1E293B' }}>
                    {staffLimit.current} of {staffLimit.max === -1 ? 'Unlimited' : staffLimit.max} used
                  </p>
                </div>
              </div>
              {!staffLimit.canAdd && staffLimit.max !== -1 && (
                <Badge variant="secondary" className="gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Limit Reached
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Warning if at limit */}
        {!staffLimit.canAdd && staffLimit.max !== -1 && (
          <Alert style={{ backgroundColor: '#FEF3E2', borderColor: '#F9B233' }}>
            <AlertCircle className="h-4 w-4" style={{ color: '#F9B233' }} />
            <AlertDescription style={{ color: '#1E293B' }}>
              You've reached the maximum number of staff accounts ({staffLimit.max}) for your plan. 
              Please contact your Super Admin to upgrade your plan to add more staff members.
            </AlertDescription>
          </Alert>
        )}

        {/* Staff Management Card */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Staff Members
            </CardTitle>
            <CardDescription>
              Create and manage staff accounts with username and password authentication
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Add Staff Dialog */}
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button
                  className="w-full mb-4 shadow-md"
                  style={{ backgroundColor: '#21A6C3' }}
                  onClick={handleAddClick}
                  disabled={!staffLimit.canAdd && staffLimit.max !== -1}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Staff Account
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" style={{ color: '#21A6C3' }} />
                    {editingStaff ? 'Edit Staff Account' : 'Create Staff Account'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingStaff
                      ? 'Update staff member details and credentials.'
                      : 'Add a new staff member with username and password authentication.'}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter staff member's name"
                      autoComplete="off"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => {
                        // Only allow alphanumeric and underscore
                        const value = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                        setFormData({ ...formData, username: value.toLowerCase() });
                        if (value.trim()) {
                          checkUsernameAvailability(value);
                        } else {
                          setUsernameAvailable(null);
                        }
                      }}
                      onBlur={() => {
                        if (formData.username.trim()) {
                          checkUsernameAvailability(formData.username);
                        }
                      }}
                      placeholder="staff_username"
                      autoComplete="off"
                      autoCapitalize="off"
                      className={
                        usernameAvailable === false ? 'border-red-500' : 
                        usernameAvailable === true ? 'border-green-500' : ''
                      }
                    />
                    {usernameAvailable === false && (
                      <p className="text-xs" style={{ color: '#DC2626' }}>
                        This username is already taken (checked across all users)
                      </p>
                    )}
                    {usernameAvailable === true && (
                      <p className="text-xs" style={{ color: '#22C55E' }}>
                        Username is available
                      </p>
                    )}
                    <p className="text-xs" style={{ color: '#64748B' }}>
                      Letters, numbers, and underscores only. Must be unique across all admins and staff.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">
                      Password {editingStaff ? '(leave empty to keep current)' : '*'}
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder={editingStaff ? 'Enter new password to change' : 'Minimum 6 characters'}
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                        ) : (
                          <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs" style={{ color: '#64748B' }}>
                      {editingStaff ? 'Only enter a new password if you want to change it' : 'Minimum 6 characters required'}
                    </p>
                  </div>

                  {editingStaff && (
                    <Alert style={{ backgroundColor: '#F0F9FF', borderColor: '#21A6C3' }}>
                      <AlertCircle className="h-4 w-4" style={{ color: '#21A6C3' }} />
                      <AlertDescription style={{ color: '#1E293B' }}>
                        Staff will use their username and password to log in to the mobile app.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    style={{ backgroundColor: '#21A6C3' }}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : editingStaff ? 'Update' : 'Create'} Account
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Staff List */}
            {loading ? (
              <div className="text-center py-8" style={{ color: '#64748B' }}>
                Loading staff accounts...
              </div>
            ) : staffList.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#64748B' }}>No staff accounts yet</p>
                <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                  Click "Add Staff Account" to create your first staff member
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {staffList.map((staff) => (
                  <div
                    key={staff.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                    style={{ backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p style={{ color: '#1E293B' }}>{staff.name}</p>
                        {staff.is_active ? (
                          <Badge style={{ backgroundColor: '#22C55E', color: '#FFFFFF' }}>Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </div>
                      <p className="text-sm flex items-center gap-2" style={{ color: '#64748B' }}>
                        <Lock className="h-3 w-3" />
                        @{staff.username}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(staff)}
                        >
                          <Edit2 className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteDialog({ open: true, staff })}
                          style={{ borderColor: '#DC2626', color: '#DC2626' }}
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>
                        <div className="flex items-center gap-2 ml-2">
                          <Switch
                            checked={staff.is_active}
                            onCheckedChange={() => handleToggleStatus(staff)}
                          />
                          <Power
                            className="h-4 w-4"
                            style={{ color: staff.is_active ? '#22C55E' : '#94A3B8' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Important Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg h-fit" style={{ backgroundColor: '#F0F9FF' }}>
                <Lock className="h-4 w-4" style={{ color: '#21A6C3' }} />
              </div>
              <div>
                <p style={{ color: '#1E293B' }}>Staff Login</p>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  Staff members will use their username and password to log in to the staff mobile app.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-2 rounded-lg h-fit" style={{ backgroundColor: '#F0F9FF' }}>
                <Users className="h-4 w-4" style={{ color: '#21A6C3' }} />
              </div>
              <div>
                <p style={{ color: '#1E293B' }}>Account Limits</p>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  The number of staff accounts you can create is determined by your subscription plan. Contact your Super Admin to upgrade if you need more.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-2 rounded-lg h-fit" style={{ backgroundColor: '#F0F9FF' }}>
                <Power className="h-4 w-4" style={{ color: '#21A6C3' }} />
              </div>
              <div>
                <p style={{ color: '#1E293B' }}>Active/Inactive Status</p>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  Inactive staff members cannot log in to the app. Toggle the switch to activate or deactivate an account.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Staff Account?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteDialog.staff?.name}</strong>? 
              This action cannot be undone and the staff member will immediately lose access to the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              style={{ backgroundColor: '#DC2626' }}
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
