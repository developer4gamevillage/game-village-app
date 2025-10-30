import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Plus, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { AdminHeader } from '../layout/AdminHeader';
import { subscriptionsService, SubscriptionPlan } from '../../lib/services/subscriptions.service';
import { toast } from 'sonner@2.0.3';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

interface SuperAdminSettingsProps {
  onLogout?: () => void;
}

export function SuperAdminSettings({ onLogout }: SuperAdminSettingsProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [planForm, setPlanForm] = useState({
    plan_name: '',
    description: '',
    price_monthly: '',
    price_yearly: '',
    max_staff: '',
    max_games: '',
    features: '',
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    const data = await subscriptionsService.getAllPlans();
    setPlans(data);
    setLoading(false);
  };

  const handleAddPlan = () => {
    setPlanForm({
      plan_name: '',
      description: '',
      price_monthly: '',
      price_yearly: '',
      max_staff: '',
      max_games: '',
      features: '',
    });
    setEditingPlan(null);
    setShowPlanDialog(true);
  };

  const handleEditPlan = (plan: SubscriptionPlan) => {
    setPlanForm({
      plan_name: plan.plan_name,
      description: plan.description || '',
      price_monthly: plan.price_monthly?.toString() || '',
      price_yearly: plan.price_yearly?.toString() || '',
      max_staff: plan.max_staff?.toString() || '',
      max_games: plan.max_games?.toString() || '',
      features: plan.features?.join('\n') || '',
    });
    setEditingPlan(plan);
    setShowPlanDialog(true);
  };

  const handleSavePlan = async () => {
    if (!planForm.plan_name.trim()) {
      toast.error('Please enter plan name');
      return;
    }

    const planData: SubscriptionPlan = {
      plan_name: planForm.plan_name,
      description: planForm.description,
      price_monthly: parseFloat(planForm.price_monthly) || 0,
      price_yearly: parseFloat(planForm.price_yearly) || 0,
      max_staff: parseInt(planForm.max_staff) || 0,
      max_games: parseInt(planForm.max_games) || 0,
      features: planForm.features.split('\n').filter(f => f.trim()),
    };

    try {
      if (editingPlan) {
        await subscriptionsService.updatePlan(editingPlan.id!, planData);
        toast.success('Plan updated successfully');
      } else {
        await subscriptionsService.createPlan(planData);
        toast.success('Plan created successfully');
      }
      setShowPlanDialog(false);
      loadPlans();
    } catch (error) {
      toast.error('Failed to save plan');
    }
  };

  const handleDeletePlan = async (plan: SubscriptionPlan) => {
    if (!confirm(`Delete "${plan.plan_name}" plan? This cannot be undone.`)) {
      return;
    }

    try {
      await subscriptionsService.deletePlan(plan.id!);
      toast.success('Plan deleted successfully');
      loadPlans();
    } catch (error) {
      toast.error('Failed to delete plan');
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      <AdminHeader
        title="Super Admin Settings"
        subtitle="Manage subscription plans and system settings"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Subscription Plans */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ color: '#1E293B' }}>Subscription Plans</h3>
              <Button
                onClick={handleAddPlan}
                className="gap-2"
                style={{ backgroundColor: '#21A6C3' }}
              >
                <Plus className="h-4 w-4" />
                Add Plan
              </Button>
            </div>

            {loading ? (
              <p className="text-center py-8" style={{ color: '#64748B' }}>Loading plans...</p>
            ) : plans.length === 0 ? (
              <p className="text-center py-8" style={{ color: '#64748B' }}>No plans found</p>
            ) : (
              <div className="space-y-3">
                {plans.map((plan) => (
                  <div key={plan.id} className="p-4 rounded-lg border" style={{ borderColor: '#E2E8F0' }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="mb-1" style={{ color: '#1E293B' }}>{plan.plan_name}</h4>
                        <p className="text-sm mb-2" style={{ color: '#64748B' }}>{plan.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditPlan(plan)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePlan(plan)}
                          style={{ color: '#DC2626' }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p style={{ color: '#64748B' }}>Monthly</p>
                        <p style={{ color: '#1E293B' }}>₹{plan.price_monthly?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p style={{ color: '#64748B' }}>Yearly</p>
                        <p style={{ color: '#1E293B' }}>₹{plan.price_yearly?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p style={{ color: '#64748B' }}>Max Staff</p>
                        <p style={{ color: '#1E293B' }}>{plan.max_staff === -1 ? 'Unlimited' : plan.max_staff}</p>
                      </div>
                      <div>
                        <p style={{ color: '#64748B' }}>Max Games</p>
                        <p style={{ color: '#1E293B' }}>{plan.max_games === -1 ? 'Unlimited' : plan.max_games}</p>
                      </div>
                    </div>
                    {plan.features && plan.features.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm mb-2" style={{ color: '#64748B' }}>Features:</p>
                        <div className="flex flex-wrap gap-2">
                          {plan.features.map((feature, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 rounded text-xs"
                              style={{ backgroundColor: '#E0F2F7', color: '#21A6C3' }}
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Info */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <h3 className="mb-4" style={{ color: '#1E293B' }}>System Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                <span style={{ color: '#64748B' }}>Version</span>
                <span style={{ color: '#1E293B' }}>1.0.0</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                <span style={{ color: '#64748B' }}>Database</span>
                <span style={{ color: '#1E293B' }}>Supabase (Multi-Tenant)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                <span style={{ color: '#64748B' }}>Deployment</span>
                <span style={{ color: '#1E293B' }}>Production</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plan Dialog */}
      <Dialog open={showPlanDialog} onOpenChange={setShowPlanDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPlan ? 'Edit Plan' : 'Add New Plan'}</DialogTitle>
            <DialogDescription>
              {editingPlan ? 'Update subscription plan details and pricing.' : 'Create a new subscription plan for sports centers.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="plan_name">Plan Name *</Label>
              <Input
                id="plan_name"
                value={planForm.plan_name}
                onChange={(e) => setPlanForm({ ...planForm, plan_name: e.target.value })}
                placeholder="e.g., Basic, Pro, Enterprise"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={planForm.description}
                onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                placeholder="Brief description of the plan"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price_monthly">Monthly Price (₹)</Label>
                <Input
                  id="price_monthly"
                  type="number"
                  value={planForm.price_monthly}
                  onChange={(e) => setPlanForm({ ...planForm, price_monthly: e.target.value })}
                  placeholder="999"
                />
              </div>
              <div>
                <Label htmlFor="price_yearly">Yearly Price (₹)</Label>
                <Input
                  id="price_yearly"
                  type="number"
                  value={planForm.price_yearly}
                  onChange={(e) => setPlanForm({ ...planForm, price_yearly: e.target.value })}
                  placeholder="9990"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="max_staff">Max Staff (-1 for unlimited)</Label>
                <Input
                  id="max_staff"
                  type="number"
                  value={planForm.max_staff}
                  onChange={(e) => setPlanForm({ ...planForm, max_staff: e.target.value })}
                  placeholder="5"
                />
              </div>
              <div>
                <Label htmlFor="max_games">Max Games (-1 for unlimited)</Label>
                <Input
                  id="max_games"
                  type="number"
                  value={planForm.max_games}
                  onChange={(e) => setPlanForm({ ...planForm, max_games: e.target.value })}
                  placeholder="5"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="features">Features (one per line)</Label>
              <Textarea
                id="features"
                value={planForm.features}
                onChange={(e) => setPlanForm({ ...planForm, features: e.target.value })}
                placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                rows={5}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowPlanDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSavePlan}
                className="flex-1"
                style={{ backgroundColor: '#21A6C3' }}
              >
                {editingPlan ? 'Update Plan' : 'Create Plan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
