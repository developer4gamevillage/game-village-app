import React, { useState, useEffect } from 'react';
import { Building2, Plus, Eye, Ban, Trash2, Search } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { AdminHeader } from '../layout/AdminHeader';
import { sportsCentersService, SportsCenter } from '../../lib/services/sports-centers.service';
import { AddCenterModal } from './AddCenterModal';
import { ViewCenterModal } from './ViewCenterModal';
import { toast } from 'sonner@2.0.3';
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

interface SportsCenterManagementProps {
  onLogout?: () => void;
}

export function SportsCenterManagement({ onLogout }: SportsCenterManagementProps) {
  const [centers, setCenters] = useState<SportsCenter[]>([]);
  const [filteredCenters, setFilteredCenters] = useState<SportsCenter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewCenter, setViewCenter] = useState<SportsCenter | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; center: SportsCenter | null }>({
    open: false,
    center: null,
  });

  useEffect(() => {
    loadCenters();
  }, []);

  useEffect(() => {
    filterCenters();
  }, [searchQuery, centers]);

  const loadCenters = async () => {
    setLoading(true);
    const data = await sportsCentersService.getAllCenters();
    setCenters(data);
    setLoading(false);
  };

  const filterCenters = () => {
    if (!searchQuery.trim()) {
      setFilteredCenters(centers);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = centers.filter(
      (center) =>
        center.center_name.toLowerCase().includes(query) ||
        center.admin_name.toLowerCase().includes(query) ||
        center.admin_email.toLowerCase().includes(query) ||
        center.tenant_id.toLowerCase().includes(query)
    );
    setFilteredCenters(filtered);
  };

  const handleAddCenter = async () => {
    setShowAddModal(false);
    await loadCenters();
    toast.success('Sports center created successfully!');
  };

  const handleSuspend = async (center: SportsCenter) => {
    const newStatus = center.status === 'Active' ? 'Suspended' : 'Active';
    await sportsCentersService.updateStatus(center.id!, newStatus);
    toast.success(`Center ${newStatus === 'Suspended' ? 'suspended' : 'activated'} successfully`);
    await loadCenters();
  };

  const handleDelete = async () => {
    if (!deleteDialog.center) return;

    try {
      await sportsCentersService.deleteCenter(deleteDialog.center.id!);
      toast.success('Sports center deleted successfully');
      setDeleteDialog({ open: false, center: null });
      await loadCenters();
    } catch (error) {
      toast.error('Failed to delete sports center');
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
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      <AdminHeader
        title="Sports Center Management"
        subtitle="Manage all registered sports centers"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Search and Add */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#64748B' }} />
                <Input
                  placeholder="Search by name, email, or tenant ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                onClick={() => setShowAddModal(true)}
                className="gap-2"
                style={{ backgroundColor: '#21A6C3' }}
              >
                <Plus className="h-4 w-4" />
                Add New Center
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Centers List */}
        {loading ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <p className="text-center" style={{ color: '#64748B' }}>Loading sports centers...</p>
            </CardContent>
          </Card>
        ) : filteredCenters.length === 0 ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Building2 className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p className="mb-2" style={{ color: '#1E293B' }}>
                  {searchQuery ? 'No centers found' : 'No sports centers yet'}
                </p>
                <p className="text-sm" style={{ color: '#64748B' }}>
                  {searchQuery ? 'Try a different search term' : 'Click "Add New Center" to get started'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredCenters.map((center) => (
              <Card key={center.id} className="shadow-md border-0">
                <CardContent className="pt-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Center Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#E0F2F7' }}>
                          <Building2 className="h-6 w-6" style={{ color: '#21A6C3' }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 style={{ color: '#1E293B' }}>{center.center_name}</h3>
                            {getStatusBadge(center.status)}
                          </div>
                          <p className="text-sm mb-2" style={{ color: '#64748B' }}>
                            Admin: {center.admin_name} • {center.admin_email}
                          </p>
                          <div className="flex flex-wrap gap-3 text-xs" style={{ color: '#64748B' }}>
                            <span>Tenant ID: {center.tenant_id}</span>
                            <span>•</span>
                            <span>Plan: {center.plan_type}</span>
                            <span>•</span>
                            <span>Expires: {formatDate(center.subscription_end)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 lg:flex-col">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 lg:flex-none gap-2"
                        onClick={() => setViewCenter(center)}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 lg:flex-none gap-2"
                        onClick={() => handleSuspend(center)}
                        style={center.status === 'Suspended' ? { color: '#22C55E' } : { color: '#F9B233' }}
                      >
                        <Ban className="h-4 w-4" />
                        {center.status === 'Suspended' ? 'Activate' : 'Suspend'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 lg:flex-none gap-2"
                        onClick={() => setDeleteDialog({ open: true, center })}
                        style={{ color: '#DC2626' }}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Center Modal */}
      {showAddModal && (
        <AddCenterModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleAddCenter}
        />
      )}

      {/* View Center Modal */}
      {viewCenter && (
        <ViewCenterModal
          center={viewCenter}
          onClose={() => setViewCenter(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, center: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Sports Center?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteDialog.center?.center_name}"? This will permanently delete 
              all data including bookings, expenses, games, and staff. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              style={{ backgroundColor: '#DC2626' }}
            >
              Delete Center
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
