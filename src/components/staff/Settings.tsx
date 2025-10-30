import React, { useState } from 'react';
import { User, LogOut, Shield, Phone, KeyRound, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Alert, AlertDescription } from '../ui/alert';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { staffService } from '../../lib/services/staff.service';

interface SettingsProps {
  onLogout: () => void;
  onNavigate?: (screen: string) => void;
}

export function Settings({ onLogout, onNavigate }: SettingsProps) {
  const { currentUser, tenantId } = useApp();

  // Password Change State
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const resetPasswordForm = () => {
    setPasswordData({
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSavePassword = async () => {
    if (!currentUser || !tenantId) return;

    // Validation
    if (!passwordData.oldPassword) {
      toast.error('Please enter your current password');
      return;
    }

    if (!passwordData.newPassword) {
      toast.error('Please enter a new password');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.oldPassword === passwordData.newPassword) {
      toast.error('New password must be different from current password');
      return;
    }

    setIsChangingPassword(true);

    try {
      const result = await staffService.changeOwnPassword(
        currentUser.id,
        tenantId,
        passwordData.oldPassword,
        passwordData.newPassword
      );

      if (result.success) {
        toast.success(result.message);
        setPasswordDialog(false);
        resetPasswordForm();
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      console.error('[Settings] Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#21A6C3' }}>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center flex-shrink-0">
              <User className="h-6 w-6 sm:h-7 sm:w-7" style={{ color: '#21A6C3' }} />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl text-white truncate">{currentUser?.name}</h1>
              <p className="text-xs sm:text-sm text-white/90 capitalize truncate">{currentUser?.role.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Profile Information */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
              <Shield className="h-5 w-5" style={{ color: '#64748B' }} />
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Role</p>
                <p style={{ color: '#1E293B' }} className="capitalize">
                  {currentUser?.role.replace('_', ' ')}
                </p>
              </div>
            </div>

            {currentUser?.username && (
              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                <Lock className="h-5 w-5" style={{ color: '#64748B' }} />
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>Username</p>
                  <p style={{ color: '#1E293B' }}>@{currentUser.username}</p>
                </div>
              </div>
            )}

            {currentUser?.mobile && (
              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                <Phone className="h-5 w-5" style={{ color: '#64748B' }} />
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>Mobile Number</p>
                  <p style={{ color: '#1E293B' }}>{currentUser.mobile}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
              <User className="h-5 w-5" style={{ color: '#64748B' }} />
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Status</p>
                <p style={{ color: '#22C55E' }}>Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Password Change Card */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              onClick={() => setPasswordDialog(true)}
              className="w-full shadow-md"
            >
              <Lock className="mr-2 h-4 w-4" />
              Change My Password
            </Button>
          </CardContent>
        </Card>

        {/* Logout Button */}
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full"
          style={{ borderColor: '#DC2626', color: '#DC2626' }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>

      {/* Password Change Dialog */}
      <Dialog
        open={passwordDialog}
        onOpenChange={(open) => {
          setPasswordDialog(open);
          if (!open) resetPasswordForm();
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Change My Password
            </DialogTitle>
            <DialogDescription>
              Update your password to keep your account secure
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="oldPassword">Current Password *</Label>
              <div className="relative">
                <Input
                  id="oldPassword"
                  type={showOldPassword ? 'text' : 'password'}
                  value={passwordData.oldPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                >
                  {showOldPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password *</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password *</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
              {passwordData.newPassword && passwordData.confirmPassword && 
               passwordData.newPassword !== passwordData.confirmPassword && (
                <p className="text-xs" style={{ color: '#DC2626' }}>
                  Passwords do not match
                </p>
              )}
            </div>

            <Alert style={{ backgroundColor: '#F0F9FF', borderColor: '#21A6C3' }}>
              <AlertCircle className="h-4 w-4" style={{ color: '#21A6C3' }} />
              <AlertDescription style={{ color: '#1E293B' }}>
                You will need to use your new password to log in next time.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPasswordDialog(false)}
              disabled={isChangingPassword}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSavePassword}
              style={{ backgroundColor: '#21A6C3' }}
              disabled={isChangingPassword}
            >
              {isChangingPassword ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
