import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { sportsCentersService } from '../../lib/services/sports-centers.service';
import { subscriptionsService, SubscriptionPlan } from '../../lib/services/subscriptions.service';
import { toast } from 'sonner@2.0.3';

interface AddCenterModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AddCenterModal({ onClose, onSuccess }: AddCenterModalProps) {
  const [formData, setFormData] = useState({
    center_name: '',
    admin_name: '',
    admin_email: '',
    admin_phone: '',
    admin_username: '',
    admin_password: '',
    confirm_password: '',
    plan_type: 'Basic',
    subscription_start: new Date().toISOString().split('T')[0],
    subscription_end: '',
    logo_url: '',
  });
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPlans();
    // Set default end date to 1 year from now
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    setFormData(prev => ({
      ...prev,
      subscription_end: oneYearFromNow.toISOString().split('T')[0]
    }));
  }, []);

  const loadPlans = async () => {
    const data = await subscriptionsService.getAllPlans();
    setPlans(data);
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username.trim() || username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    const available = await sportsCentersService.isUsernameAvailable(username);
    setUsernameAvailable(available);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setLogoPreview(base64String);
      setFormData({ ...formData, logo_url: base64String });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoPreview('');
    setFormData({ ...formData, logo_url: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.center_name.trim()) {
      toast.error('Please enter center name');
      return;
    }
    if (!formData.admin_name.trim()) {
      toast.error('Please enter admin name');
      return;
    }
    if (!formData.admin_email.trim()) {
      toast.error('Please enter admin email');
      return;
    }
    if (!formData.admin_username.trim() || formData.admin_username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    if (usernameAvailable === false) {
      toast.error('Username is already taken');
      return;
    }
    if (!formData.admin_password || formData.admin_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (formData.admin_password !== formData.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const newCenter = await sportsCentersService.createCenter(formData);
      
      if (newCenter) {
        // Create initial subscription record
        const selectedPlan = plans.find(p => p.plan_name === formData.plan_type);
        
        await subscriptionsService.createSubscription({
          sports_center_id: newCenter.id!,
          tenant_id: newCenter.tenant_id,
          plan_id: selectedPlan?.id,
          plan_name: formData.plan_type,
          start_date: formData.subscription_start,
          end_date: formData.subscription_end,
          amount: selectedPlan?.price_yearly || 0,
          status: 'Active',
        });

        onSuccess();
      }
    } catch (error) {
      console.error('Error creating center:', error);
      toast.error('Failed to create sports center');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <div>
            <h2 className="mb-1" style={{ color: '#1E293B' }}>Add New Sports Center</h2>
            <p className="text-sm" style={{ color: '#64748B' }}>Create a new center with admin login credentials</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
          >
            <X className="h-5 w-5" style={{ color: '#64748B' }} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Center Information */}
          <div>
            <h3 className="mb-4" style={{ color: '#1E293B' }}>Center Information</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="center_name">Center Name *</Label>
                <Input
                  id="center_name"
                  value={formData.center_name}
                  onChange={(e) => setFormData({ ...formData, center_name: e.target.value })}
                  placeholder="e.g., Elite Sports Center"
                />
              </div>

              <div>
                <Label htmlFor="logo_upload">Center Logo (Optional)</Label>
                <div className="space-y-3">
                  {/* File Input Button */}
                  <div>
                    <input
                      ref={fileInputRef}
                      id="logo_upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {logoPreview ? 'Change Logo' : 'Upload Logo'}
                    </Button>
                    <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                      Maximum file size: 2MB. Supported formats: JPG, PNG, GIF
                    </p>
                  </div>

                  {/* Logo Preview */}
                  {logoPreview && (
                    <div className="relative rounded-lg border-2 border-dashed p-4" style={{ borderColor: '#E2E8F0' }}>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden flex items-center justify-center" style={{ backgroundColor: '#F1F5F9' }}>
                          <img
                            src={logoPreview}
                            alt="Logo preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm mb-1" style={{ color: '#1E293B' }}>Logo uploaded successfully</p>
                          <p className="text-xs" style={{ color: '#64748B' }}>Preview of center logo</p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveLogo}
                          className="h-8 w-8 p-0"
                        >
                          <X className="h-4 w-4" style={{ color: '#DC2626' }} />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Empty State */}
                  {!logoPreview && (
                    <div className="rounded-lg border-2 border-dashed p-8 text-center" style={{ borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' }}>
                      <ImageIcon className="h-12 w-12 mx-auto mb-2" style={{ color: '#CBD5E1' }} />
                      <p className="text-sm" style={{ color: '#64748B' }}>No logo uploaded</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Admin Information */}
          <div>
            <h3 className="mb-4" style={{ color: '#1E293B' }}>Admin Information</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="admin_name">Admin Name *</Label>
                <Input
                  id="admin_name"
                  value={formData.admin_name}
                  onChange={(e) => setFormData({ ...formData, admin_name: e.target.value })}
                  placeholder="e.g., John Doe"
                />
              </div>

              <div>
                <Label htmlFor="admin_email">Admin Email *</Label>
                <Input
                  id="admin_email"
                  type="email"
                  value={formData.admin_email}
                  onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                  placeholder="admin@example.com"
                />
              </div>

              <div>
                <Label htmlFor="admin_phone">Admin Phone (Optional)</Label>
                <Input
                  id="admin_phone"
                  type="tel"
                  value={formData.admin_phone}
                  onChange={(e) => setFormData({ ...formData, admin_phone: e.target.value })}
                  placeholder="+91 9876543210"
                />
              </div>

              <div>
                <Label htmlFor="admin_username">Admin Username *</Label>
                <Input
                  id="admin_username"
                  type="text"
                  value={formData.admin_username}
                  onChange={(e) => {
                    const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                    setFormData({ ...formData, admin_username: value });
                    if (value.length >= 3) {
                      checkUsernameAvailability(value);
                    } else {
                      setUsernameAvailable(null);
                    }
                  }}
                  placeholder="e.g., johndoe"
                  className={
                    usernameAvailable === false ? 'border-red-500' : 
                    usernameAvailable === true ? 'border-green-500' : ''
                  }
                />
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
                <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                  Minimum 3 characters, lowercase letters, numbers, and underscores only
                </p>
              </div>

              <div>
                <Label htmlFor="admin_password">Admin Password *</Label>
                <Input
                  id="admin_password"
                  type="password"
                  value={formData.admin_password}
                  onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />
                <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                  Must be at least 6 characters
                </p>
              </div>

              <div>
                <Label htmlFor="confirm_password">Confirm Password *</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className={
                    formData.confirm_password && formData.admin_password !== formData.confirm_password
                      ? 'border-red-500'
                      : formData.confirm_password && formData.admin_password === formData.confirm_password
                      ? 'border-green-500'
                      : ''
                  }
                />
                {formData.confirm_password && formData.admin_password !== formData.confirm_password && (
                  <p className="text-xs mt-1" style={{ color: '#DC2626' }}>
                    Passwords do not match
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Subscription Details */}
          <div>
            <h3 className="mb-4" style={{ color: '#1E293B' }}>Subscription Details</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="plan_type">Plan Type *</Label>
                <Select value={formData.plan_type} onValueChange={(value) => setFormData({ ...formData, plan_type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.plan_name}>
                        {plan.plan_name} - ₹{plan.price_yearly}/year
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subscription_start">Start Date *</Label>
                  <Input
                    id="subscription_start"
                    type="date"
                    value={formData.subscription_start}
                    onChange={(e) => setFormData({ ...formData, subscription_start: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="subscription_end">End Date *</Label>
                  <Input
                    id="subscription_end"
                    type="date"
                    value={formData.subscription_end}
                    onChange={(e) => setFormData({ ...formData, subscription_end: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              style={{ backgroundColor: '#21A6C3' }}
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Center'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
