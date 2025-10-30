import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Power, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { AdminHeader } from '../layout/AdminHeader';
import { GameIcon } from '../shared/GameIcon';
import { parseWholeAmount } from '../../lib/utils';

// Predefined icon options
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

interface ManageGamesProps {
  onLogout?: () => void;
}

export function ManageGames({ onLogout }: ManageGamesProps) {
  const { games, addGame, updateGame, deleteGame } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    duration30: '',
    duration60: '',
    price30: '',
    price60: '',
  });
  const [selectedIcon, setSelectedIcon] = useState<string>('');

  const resetForm = () => {
    setFormData({
      name: '',
      duration30: '',
      duration60: '',
      price30: '',
      price60: '',
    });
    setEditingGame(null);
    setSelectedIcon('');
  };

  const handleEdit = (gameId: string) => {
    const game = games.find(g => g.id === gameId);
    if (!game) return;
    
    setFormData({
      name: game.name,
      duration30: game.durations.includes(30) ? '30' : '',
      duration60: game.durations.includes(60) ? '60' : '',
      price30: game.pricePerSlot[30]?.toString() || '',
      price60: game.pricePerSlot[60]?.toString() || '',
    });
    
    // Set selected icon
    setSelectedIcon(game.icon);
    
    setEditingGame(gameId);
    setIsDialogOpen(true);
  };



  const handleSave = () => {
    if (!formData.name) {
      toast.error('Please enter game name');
      return;
    }

    // Validate icon
    if (!selectedIcon) {
      toast.error('Please select an icon');
      return;
    }

    const durations: number[] = [];
    const pricePerSlot: { [key: number]: number } = {};

    if (formData.duration30 && formData.price30) {
      durations.push(30);
      pricePerSlot[30] = parseWholeAmount(formData.price30);
    }
    if (formData.duration60 && formData.price60) {
      durations.push(60);
      pricePerSlot[60] = parseWholeAmount(formData.price60);
    }

    if (durations.length === 0) {
      toast.error('Please add at least one duration and price');
      return;
    }

    if (editingGame) {
      updateGame(editingGame, {
        name: formData.name,
        icon: selectedIcon,
        durations,
        pricePerSlot,
      });
      toast.success('Game updated successfully!');
    } else {
      addGame({
        name: formData.name,
        icon: selectedIcon,
        durations,
        pricePerSlot,
        isActive: true,
      });
      toast.success('Game added successfully!');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (gameId: string) => {
    if (confirm('Are you sure you want to delete this game?')) {
      deleteGame(gameId);
      toast.success('Game deleted successfully!');
    }
  };

  const handleToggle = (gameId: string, currentStatus: boolean) => {
    updateGame(gameId, { isActive: !currentStatus });
    toast.success(currentStatus ? 'Game deactivated' : 'Game activated');
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <AdminHeader
        title="Manage Games"
        subtitle="Add, edit, or remove games"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Add New Game Button */}
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="w-full shadow-md" style={{ backgroundColor: '#21A6C3' }}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Game
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingGame ? 'Edit Game' : 'Add New Game'}</DialogTitle>
              <DialogDescription>
                {editingGame ? 'Update game details, durations, and pricing.' : 'Add a new game with durations and pricing options.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Game Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Carrom, Table Tennis"
                />
              </div>

              <div className="space-y-2">
                <Label>Select Icon</Label>
                <RadioGroup value={selectedIcon} onValueChange={setSelectedIcon}>
                  <div className="grid grid-cols-4 gap-2">
                    {ICON_OPTIONS.map((option) => (
                      <div key={option.value} className="relative">
                        <RadioGroupItem
                          value={option.value}
                          id={option.value}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={option.value}
                          className="flex flex-col items-center gap-1 p-2 rounded-lg border-2 cursor-pointer transition-all hover:bg-gray-50 peer-data-[state=checked]:border-[#21A6C3] peer-data-[state=checked]:bg-blue-50"
                          style={{ borderColor: selectedIcon === option.value ? '#21A6C3' : '#E2E8F0' }}
                        >
                          <span className="text-2xl">{option.value}</span>
                          <span className="text-[10px] text-center leading-tight" style={{ color: '#64748B' }}>
                            {option.label}
                          </span>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              <div className="border-t pt-4">
                <p className="mb-3" style={{ color: '#64748B' }}>Duration & Pricing</p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={!!formData.duration30}
                      onChange={(e) => setFormData({ ...formData, duration30: e.target.checked ? '30' : '' })}
                    />
                    <Label className="flex-1">30 minutes</Label>
                    <Input
                      type="number"
                      inputMode="numeric"
                      step="1"
                      placeholder="Price"
                      value={formData.price30}
                      onChange={(e) => setFormData({ ...formData, price30: e.target.value })}
                      disabled={!formData.duration30}
                      className="w-24"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={!!formData.duration60}
                      onChange={(e) => setFormData({ ...formData, duration60: e.target.checked ? '60' : '' })}
                    />
                    <Label className="flex-1">60 minutes</Label>
                    <Input
                      type="number"
                      inputMode="numeric"
                      step="1"
                      placeholder="Price"
                      value={formData.price60}
                      onChange={(e) => setFormData({ ...formData, price60: e.target.value })}
                      disabled={!formData.duration60}
                      className="w-24"
                    />
                  </div>

                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} style={{ backgroundColor: '#21A6C3' }}>
                {editingGame ? 'Update' : 'Add'} Game
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Games List */}
        <div className="space-y-3">
          {games.map((game) => (
            <Card key={game.id} className="shadow-md border-0">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#E0F2F7' }}>
                    <GameIcon icon={game.icon} size="lg" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p style={{ color: '#1E293B' }}>{game.name}</p>
                      <Badge variant={game.isActive ? 'default' : 'secondary'}>
                        {game.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {game.durations.map((dur) => (
                        <span
                          key={dur}
                          className="text-xs px-2 py-1 rounded"
                          style={{ backgroundColor: '#F1F5F9', color: '#64748B' }}
                        >
                          {dur}min - ₹{game.pricePerSlot[dur]}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(game.id)}
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(game.id)}
                        style={{ borderColor: '#DC2626', color: '#DC2626' }}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                      <div className="flex items-center gap-2 ml-auto">
                        <Switch
                          checked={game.isActive}
                          onCheckedChange={() => handleToggle(game.id, game.isActive)}
                        />
                        <Power className="h-4 w-4" style={{ color: game.isActive ? '#22C55E' : '#94A3B8' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
