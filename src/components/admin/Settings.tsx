import React, { useState, useEffect } from 'react';
import { LogOut, Users, Plus, Edit2, Trash2, Power, Eye, EyeOff, Lock, UserPlus, AlertCircle, Gamepad2, User, Shield, Phone, KeyRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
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
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { staffService, StaffAccount, CreateStaffData, UpdateStaffData } from '../../lib/services/staff.service';
import { GameIcon } from '../shared/GameIcon';
import { parseWholeAmount } from '../../lib/utils';

// Predefined icon options for games
const ICON_OPTIONS = [
  { value: '⚽', label: 'Football' },
  { value: '🏏', label: 'Cricket' },
  { value: '🏀', label: 'Basketball' },
  { value: '🏐', label: 'Volleyball' },
  { value: '🏸', label: 'Badminton' },
  { value: '🏓', label: 'Table Tennis' },
  { value: '🎱', label: 'Pool Table' },
  { value: '🪙', label: 'Carroms' },
  { value: '🏊', label: 'Swimming' },
  { value: '🎮', label: 'PlayStation' },
  { value: '♟️', label: 'Chess' },
  { value: '🎾', label: 'Tennis' },
];

interface SettingsProps {
  onLogout: () => void;
  onNavigate?: (screen: string) => void;
}

export function Settings({ onLogout, onNavigate }: SettingsProps) {
  const { users, tenantId, currentUser, games, addGame, updateGame, deleteGame } = useApp();

  // Admin Password Change State
  const [adminPasswordDialog, setAdminPasswordDialog] = useState(false);
  const [adminPasswordData, setAdminPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showAdminOldPassword, setShowAdminOldPassword] = useState(false);
  const [showAdminNewPassword, setShowAdminNewPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);
  const [isChangingAdminPassword, setIsChangingAdminPassword] = useState(false);

  // Staff Management State
  const [staffList, setStaffList] = useState<StaffAccount[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffAccount | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [deleteStaffDialog, setDeleteStaffDialog] = useState<{ open: boolean; staff: StaffAccount | null }>({
    open: false,
    staff: null,
  });
  const [staffLimit, setStaffLimit] = useState<{ current: number; max: number; canAdd: boolean }>({
    current: 0,
    max: 5,
    canAdd: true,
  });
  const [staffFormData, setStaffFormData] = useState<CreateStaffData>({
    name: '',
    username: '',
    password: '',
  });

  // Game Management State
  const [isGameDialogOpen, setIsGameDialogOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<string | null>(null);
  const [gameFormData, setGameFormData] = useState({
    name: '',
    duration30: '',
    duration60: '',
    price30: '',
    price60: '',
  });
  const [selectedIcon, setSelectedIcon] = useState<string>('');
  const [deleteGameDialog, setDeleteGameDialog] = useState<{ open: boolean; gameId: string | null }>({
    open: false,
    gameId: null,
  });

  // Load staff data on mount
  useEffect(() => {
    if (tenantId) {
      loadStaffData();
    }
  }, [tenantId]);

  const loadStaffData = async () => {
    if (!tenantId) return;
    
    setLoadingStaff(true);
    try {
      const staff = await staffService.getAllStaff(tenantId);
      setStaffList(staff);

      const limitInfo = await staffService.canAddStaff(tenantId);
      setStaffLimit({
        current: limitInfo.current,
        max: limitInfo.max,
        canAdd: limitInfo.canAdd,
      });
    } catch (error) {
      console.error('[Settings] Error loading staff:', error);
      toast.error('Failed to load staff data');
    } finally {
      setLoadingStaff(false);
    }
  };

  // ====== STAFF MANAGEMENT FUNCTIONS ======
  const resetStaffForm = () => {
    setStaffFormData({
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

  const handleEditStaff = (staff: StaffAccount) => {
    setStaffFormData({
      name: staff.name,
      username: staff.username,
      password: '',
    });
    setEditingStaff(staff);
    setShowPassword(false);
    setUsernameAvailable(null);
    setIsStaffDialogOpen(true);
  };

  const handleSaveStaff = async () => {
    if (!tenantId) return;

    if (!staffFormData.name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    if (!staffFormData.username.trim()) {
      toast.error('Please enter a username');
      return;
    }

    if (usernameAvailable === false) {
      toast.error('This username is already taken. Please use a different username.');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(staffFormData.username)) {
      toast.error('Username can only contain letters, numbers, and underscores');
      return;
    }

    if (!editingStaff && !staffFormData.password) {
      toast.error('Please enter a password');
      return;
    }

    if (staffFormData.password && staffFormData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsSaving(true);

    try {
      if (editingStaff) {
        const updates: UpdateStaffData = {
          name: staffFormData.name,
          username: staffFormData.username,
        };

        if (staffFormData.password) {
          updates.password = staffFormData.password;
        }

        await staffService.updateStaff(editingStaff.id, updates);
        toast.success('Staff account updated successfully!');
      } else {
        await staffService.createStaff(tenantId, staffFormData);
        toast.success('Staff account created successfully!');
      }

      setIsStaffDialogOpen(false);
      resetStaffForm();
      await loadStaffData();
    } catch (error: any) {
      console.error('[Settings] Error saving staff:', error);
      toast.error(error.message || 'Failed to save staff account');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!deleteStaffDialog.staff) return;

    try {
      const success = await staffService.deleteStaff(deleteStaffDialog.staff.id);
      if (success) {
        toast.success('Staff account deleted successfully');
        setDeleteStaffDialog({ open: false, staff: null });
        await loadStaffData();
      } else {
        toast.error('Failed to delete staff account');
      }
    } catch (error) {
      console.error('[Settings] Error deleting staff:', error);
      toast.error('Failed to delete staff account');
    }
  };

  const handleToggleStaffStatus = async (staff: StaffAccount) => {
    try {
      const success = await staffService.toggleStaffStatus(staff.id);
      if (success) {
        toast.success(staff.is_active ? 'Staff deactivated' : 'Staff activated');
        await loadStaffData();
      } else {
        toast.error('Failed to update staff status');
      }
    } catch (error) {
      console.error('[Settings] Error toggling status:', error);
      toast.error('Failed to update staff status');
    }
  };

  const handleAddStaffClick = () => {
    if (!staffLimit.canAdd) {
      toast.error(
        staffLimit.max === -1
          ? 'Cannot add staff at this time'
          : `You have reached the maximum number of staff accounts (${staffLimit.max}) for your plan. Please upgrade to add more staff.`
      );
      return;
    }
    resetStaffForm();
    setIsStaffDialogOpen(true);
  };

  // ====== GAME MANAGEMENT FUNCTIONS ======
  const resetGameForm = () => {
    setGameFormData({
      name: '',
      duration30: '',
      duration60: '',
      price30: '',
      price60: '',
    });
    setEditingGame(null);
    setSelectedIcon('');
  };

  const handleEditGame = (gameId: string) => {
    const game = games.find(g => g.id === gameId);
    if (!game) return;
    
    setGameFormData({
      name: game.name,
      duration30: game.durations.includes(30) ? '30' : '',
      duration60: game.durations.includes(60) ? '60' : '',
      price30: game.pricePerSlot[30]?.toString() || '',
      price60: game.pricePerSlot[60]?.toString() || '',
    });
    
    setSelectedIcon(game.icon);
    setEditingGame(gameId);
    setIsGameDialogOpen(true);
  };

  const handleSaveGame = () => {
    if (!gameFormData.name) {
      toast.error('Please enter game name');
      return;
    }

    if (!selectedIcon) {
      toast.error('Please select an icon');
      return;
    }

    const durations: number[] = [];
    const pricePerSlot: { [key: number]: number } = {};

    if (gameFormData.duration30 && gameFormData.price30) {
      durations.push(30);
      pricePerSlot[30] = parseWholeAmount(gameFormData.price30);
    }

    if (gameFormData.duration60 && gameFormData.price60) {
      durations.push(60);
      pricePerSlot[60] = parseWholeAmount(gameFormData.price60);
    }

    if (durations.length === 0) {
      toast.error('Please configure at least one slot duration and price');
      return;
    }

    const gameData = {
      name: gameFormData.name,
      icon: selectedIcon,
      durations,
      pricePerSlot,
      isActive: true,
    };

    if (editingGame) {
      updateGame(editingGame, gameData);
      toast.success('Game updated successfully!');
    } else {
      addGame(gameData);
      toast.success('Game added successfully!');
    }

    setIsGameDialogOpen(false);
    resetGameForm();
  };

  const handleDeleteGame = () => {
    if (!deleteGameDialog.gameId) return;

    deleteGame(deleteGameDialog.gameId);
    toast.success('Game deleted successfully');
    setDeleteGameDialog({ open: false, gameId: null });
  };

  const handleToggleGameStatus = (gameId: string) => {
    const game = games.find(g => g.id === gameId);
    if (!game) return;

    updateGame(gameId, { isActive: !game.isActive });
    toast.success(game.isActive ? 'Game deactivated' : 'Game activated');
  };

  // Admin Password Change Functions
  const resetAdminPasswordForm = () => {
    setAdminPasswordData({
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setShowAdminOldPassword(false);
    setShowAdminNewPassword(false);
    setShowAdminConfirmPassword(false);
  };

  const handleSaveAdminPassword = async () => {
    if (!tenantId || !currentUser?.username) return;

    // Validation
    if (!adminPasswordData.oldPassword) {
      toast.error('Please enter your current password');
      return;
    }

    if (!adminPasswordData.newPassword) {
      toast.error('Please enter a new password');
      return;
    }

    if (adminPasswordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (adminPasswordData.newPassword !== adminPasswordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (adminPasswordData.oldPassword === adminPasswordData.newPassword) {
      toast.error('New password must be different from current password');
      return;
    }

    setIsChangingAdminPassword(true);

    try {
      const { sportsCentersService } = await import('../../lib/services/sports-centers.service');
      const result = await sportsCentersService.changeAdminPassword(
        tenantId,
        currentUser.username,
        adminPasswordData.oldPassword,
        adminPasswordData.newPassword
      );

      if (result.success) {
        toast.success(result.message);
        setAdminPasswordDialog(false);
        resetAdminPasswordForm();
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      console.error('[Settings] Error changing admin password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setIsChangingAdminPassword(false);
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#1E293B' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center flex-shrink-0">
              <User className="h-6 w-6 sm:h-7 sm:w-7" style={{ color: '#1E293B' }} />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl text-white truncate">{currentUser?.name}</h1>
              <p className="text-xs sm:text-sm text-white/90 capitalize truncate">{currentUser?.role.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* Profile Information Section */}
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

        {/* Security Section */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => setAdminPasswordDialog(true)}
              className="w-full shadow-md"
            >
              <Lock className="mr-2 h-4 w-4" />
              Change My Password
            </Button>
          </CardContent>
        </Card>

        {/* Staff Management Section */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5" style={{ color: '#21A6C3' }} />
              <CardTitle>Add Staff</CardTitle>
            </div>
            <CardDescription className="mt-1">
              Manage your staff members and their access
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleAddStaffClick}
              disabled={!staffLimit.canAdd && staffLimit.max !== -1}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add New Staff
            </Button>

            {/* Staff Limit Info */}
            <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F0F9FF' }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#21A6C3' }}>
                  <UserPlus className="h-4 w-4" style={{ color: '#FFFFFF' }} />
                </div>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  {staffLimit.current} of {staffLimit.max === -1 ? 'Unlimited' : staffLimit.max} staff accounts
                </p>
              </div>
              {!staffLimit.canAdd && staffLimit.max !== -1 && (
                <Badge variant="secondary" className="gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Limit Reached
                </Badge>
              )}
            </div>

            {/* Warning if at limit */}
            {!staffLimit.canAdd && staffLimit.max !== -1 && (
              <Alert style={{ backgroundColor: '#FEF3E2', borderColor: '#F9B233' }}>
                <AlertCircle className="h-4 w-4" style={{ color: '#F9B233' }} />
                <AlertDescription style={{ color: '#1E293B' }}>
                  You've reached the maximum number of staff accounts ({staffLimit.max}) for your plan.
                </AlertDescription>
              </Alert>
            )}

            {/* Staff List */}
            {loadingStaff ? (
              <div className="text-center py-8" style={{ color: '#64748B' }}>
                Loading staff accounts...
              </div>
            ) : staffList.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#64748B' }}>No staff accounts yet</p>
                <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                  Click "Add New Staff" to create your first staff member
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {staffList.map((staff) => (
                  <div
                    key={staff.id}
                    className="p-4 rounded-lg border"
                    style={{ backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p style={{ color: '#1E293B' }}>{staff.name}</p>
                        {staff.is_active ? (
                          <Badge style={{ backgroundColor: '#22C55E', color: '#FFFFFF' }}>Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={staff.is_active}
                          onCheckedChange={() => handleToggleStaffStatus(staff)}
                        />
                        <Power
                          className="h-4 w-4"
                          style={{ color: staff.is_active ? '#22C55E' : '#94A3B8' }}
                        />
                      </div>
                    </div>

                    <p className="text-sm flex items-center gap-2 mb-4" style={{ color: '#64748B' }}>
                      <Lock className="h-3 w-3" />
                      @{staff.username}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditStaff(staff)}
                        className="w-full"
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteStaffDialog({ open: true, staff })}
                        className="w-full"
                        style={{ borderColor: '#DC2626', color: '#DC2626' }}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Game Management Section */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Gamepad2 className="h-5 w-5" style={{ color: '#21A6C3' }} />
              <CardTitle>Add New Game</CardTitle>
            </div>
            <CardDescription className="mt-1">
              Manage your games and pricing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                resetGameForm();
                setIsGameDialogOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add New Game
            </Button>

            {/* Games List */}
            {games.length === 0 ? (
              <div className="text-center py-8">
                <Gamepad2 className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#64748B' }}>No games yet</p>
                <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                  Click "Add New Game" to create your first game
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {games.map((game) => (
                  <div
                    key={game.id}
                    className="p-4 rounded-lg border"
                    style={{ 
                      backgroundColor: '#F8FAFC', 
                      borderColor: '#E2E8F0',
                      opacity: game.isActive ? 1 : 0.6 
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                          <GameIcon icon={game.icon} size="md" />
                        </div>
                        <div>
                          <p style={{ color: '#1E293B' }}>{game.name}</p>
                          <p className="text-xs" style={{ color: '#64748B' }}>
                            {game.durations.map(d => `${d} min`).join(', ')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={game.isActive}
                          onCheckedChange={() => handleToggleGameStatus(game.id)}
                        />
                        <Power
                          className="h-4 w-4"
                          style={{ color: game.isActive ? '#22C55E' : '#94A3B8' }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditGame(game.id)}
                        className="w-full"
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteGameDialog({ open: true, gameId: game.id })}
                        className="w-full"
                        style={{ borderColor: '#DC2626', color: '#DC2626' }}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Logout Section */}
        <Card className="shadow-md border-0" style={{ borderColor: '#FEE2E2' }}>
          <CardContent className="pt-6 pb-6">
            <Button
              onClick={onLogout}
              variant="outline"
              className="w-full"
              style={{ borderColor: '#DC2626', color: '#DC2626' }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout from Admin Panel
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Staff Create/Edit Dialog */}
      <Dialog
        open={isStaffDialogOpen}
        onOpenChange={(open) => {
          setIsStaffDialogOpen(open);
          if (!open) resetStaffForm();
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" style={{ color: '#21A6C3' }} />
              {editingStaff ? 'Edit Staff Account' : 'Create Staff Account'}
            </DialogTitle>
            <DialogDescription>
              {editingStaff
                ? 'Update staff member details and change their password if needed.'
                : 'Add a new staff member with username and password authentication.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={staffFormData.name}
                onChange={(e) => setStaffFormData({ ...staffFormData, name: e.target.value })}
                placeholder="Enter staff member's name"
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                value={staffFormData.username}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                  setStaffFormData({ ...staffFormData, username: value.toLowerCase() });
                  if (value.trim()) {
                    checkUsernameAvailability(value);
                  } else {
                    setUsernameAvailable(null);
                  }
                }}
                onBlur={() => {
                  if (staffFormData.username.trim()) {
                    checkUsernameAvailability(staffFormData.username);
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
                  This username is already taken
                </p>
              )}
              {usernameAvailable === true && (
                <p className="text-xs" style={{ color: '#22C55E' }}>
                  Username is available
                </p>
              )}
              <p className="text-xs" style={{ color: '#64748B' }}>
                Letters, numbers, and underscores only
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
                  value={staffFormData.password}
                  onChange={(e) => setStaffFormData({ ...staffFormData, password: e.target.value })}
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
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsStaffDialogOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveStaff}
              style={{ backgroundColor: '#21A6C3' }}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : editingStaff ? 'Update' : 'Create'} Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Staff Dialog */}
      <AlertDialog
        open={deleteStaffDialog.open}
        onOpenChange={(open) => setDeleteStaffDialog({ ...deleteStaffDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Staff Account?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteStaffDialog.staff?.name}</strong>? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteStaff}
              style={{ backgroundColor: '#DC2626' }}
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Game Create/Edit Dialog */}
      <Dialog
        open={isGameDialogOpen}
        onOpenChange={(open) => {
          setIsGameDialogOpen(open);
          if (!open) resetGameForm();
        }}
      >
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5" style={{ color: '#21A6C3' }} />
              {editingGame ? 'Edit Game' : 'Add New Game'}
            </DialogTitle>
            <DialogDescription>
              Configure game details and pricing
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="gameName">Game Name *</Label>
              <Input
                id="gameName"
                value={gameFormData.name}
                onChange={(e) => setGameFormData({ ...gameFormData, name: e.target.value })}
                placeholder="e.g., Football, Cricket"
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <Label>Select Icon *</Label>
              <div className="grid grid-cols-4 gap-2">
                {ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon.value}
                    type="button"
                    onClick={() => setSelectedIcon(icon.value)}
                    className="p-3 rounded-lg border-2 transition-all hover:shadow-md"
                    style={{
                      borderColor: selectedIcon === icon.value ? '#21A6C3' : '#E2E8F0',
                      backgroundColor: selectedIcon === icon.value ? '#E0F2F7' : '#FFFFFF',
                    }}
                  >
                    <div className="text-2xl text-center">{icon.value}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Slot Configuration</Label>
              
              {/* 30 Min Slot */}
              <div className="p-3 rounded-lg border" style={{ borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' }}>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    id="duration30"
                    checked={gameFormData.duration30 === '30'}
                    onChange={(e) => setGameFormData({
                      ...gameFormData,
                      duration30: e.target.checked ? '30' : '',
                      price30: e.target.checked ? gameFormData.price30 : ''
                    })}
                    className="h-4 w-4 rounded"
                  />
                  <Label htmlFor="duration30" className="cursor-pointer">30 Minutes Slot</Label>
                </div>
                {gameFormData.duration30 && (
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={gameFormData.price30}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      setGameFormData({ ...gameFormData, price30: value });
                    }}
                    placeholder="Price (₹)"
                  />
                )}
              </div>

              {/* 60 Min Slot */}
              <div className="p-3 rounded-lg border" style={{ borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' }}>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    id="duration60"
                    checked={gameFormData.duration60 === '60'}
                    onChange={(e) => setGameFormData({
                      ...gameFormData,
                      duration60: e.target.checked ? '60' : '',
                      price60: e.target.checked ? gameFormData.price60 : ''
                    })}
                    className="h-4 w-4 rounded"
                  />
                  <Label htmlFor="duration60" className="cursor-pointer">60 Minutes Slot</Label>
                </div>
                {gameFormData.duration60 && (
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={gameFormData.price60}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      setGameFormData({ ...gameFormData, price60: value });
                    }}
                    placeholder="Price (₹)"
                  />
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsGameDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveGame}
              style={{ backgroundColor: '#21A6C3' }}
            >
              {editingGame ? 'Update' : 'Add'} Game
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Game Dialog */}
      <AlertDialog
        open={deleteGameDialog.open}
        onOpenChange={(open) => setDeleteGameDialog({ ...deleteGameDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Game?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this game? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGame}
              style={{ backgroundColor: '#DC2626' }}
            >
              Delete Game
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Admin Password Change Dialog */}
      <Dialog
        open={adminPasswordDialog}
        onOpenChange={(open) => {
          setAdminPasswordDialog(open);
          if (!open) resetAdminPasswordForm();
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
              <Label htmlFor="adminOldPassword">Current Password *</Label>
              <div className="relative">
                <Input
                  id="adminOldPassword"
                  type={showAdminOldPassword ? 'text' : 'password'}
                  value={adminPasswordData.oldPassword}
                  onChange={(e) => setAdminPasswordData({ ...adminPasswordData, oldPassword: e.target.value })}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowAdminOldPassword(!showAdminOldPassword)}
                >
                  {showAdminOldPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adminNewPassword">New Password *</Label>
              <div className="relative">
                <Input
                  id="adminNewPassword"
                  type={showAdminNewPassword ? 'text' : 'password'}
                  value={adminPasswordData.newPassword}
                  onChange={(e) => setAdminPasswordData({ ...adminPasswordData, newPassword: e.target.value })}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowAdminNewPassword(!showAdminNewPassword)}
                >
                  {showAdminNewPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adminConfirmPassword">Confirm New Password *</Label>
              <div className="relative">
                <Input
                  id="adminConfirmPassword"
                  type={showAdminConfirmPassword ? 'text' : 'password'}
                  value={adminPasswordData.confirmPassword}
                  onChange={(e) => setAdminPasswordData({ ...adminPasswordData, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowAdminConfirmPassword(!showAdminConfirmPassword)}
                >
                  {showAdminConfirmPassword ? (
                    <EyeOff className="h-4 w-4" style={{ color: '#64748B' }} />
                  ) : (
                    <Eye className="h-4 w-4" style={{ color: '#64748B' }} />
                  )}
                </Button>
              </div>
              {adminPasswordData.newPassword && adminPasswordData.confirmPassword && 
               adminPasswordData.newPassword !== adminPasswordData.confirmPassword && (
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
              onClick={() => setAdminPasswordDialog(false)}
              disabled={isChangingAdminPassword}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveAdminPassword}
              style={{ backgroundColor: '#21A6C3' }}
              disabled={isChangingAdminPassword}
            >
              {isChangingAdminPassword ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
