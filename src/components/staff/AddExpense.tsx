import React, { useState } from 'react';
import { ArrowLeft, Receipt, IndianRupee, Save, FileText, CalendarIcon, Banknote, CreditCard } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { format } from 'date-fns';
import { GameIcon } from '../shared/GameIcon';
import { parseWholeAmount } from '../../lib/utils';

interface AddExpenseProps {
  onBack: () => void;
}

export function AddExpense({ onBack }: AddExpenseProps) {
  const { games, addExpense, refreshData } = useApp();
  const activeGames = games.filter(g => g.isActive);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedGameId, setSelectedGameId] = useState('');
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('');
  const [cashAmount, setCashAmount] = useState<string>('');
  const [upiAmount, setUpiAmount] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleAmountChange = (value: string) => {
    const wholeValue = parseWholeAmount(value);
    setAmount(wholeValue.toString());
    // Default to cash
    setCashAmount(wholeValue.toString());
    setUpiAmount('0');
  };

  const handleCashChange = (value: string) => {
    const cashValue = parseWholeAmount(value);
    setCashAmount(cashValue.toString());
    
    if (!amount) return;
    
    // Auto-calculate UPI amount
    const totalAmount = parseWholeAmount(amount);
    const remainingAmount = totalAmount - cashValue;
    setUpiAmount(remainingAmount >= 0 ? remainingAmount.toString() : '0');
  };

  const handleUpiChange = (value: string) => {
    const upiValue = parseWholeAmount(value);
    setUpiAmount(upiValue.toString());
    
    if (!amount) return;
    
    // Auto-calculate Cash amount
    const totalAmount = parseWholeAmount(amount);
    const remainingAmount = totalAmount - upiValue;
    setCashAmount(remainingAmount >= 0 ? remainingAmount.toString() : '0');
  };

  const handleSave = async () => {
    // Prevent double-click
    if (isSaving) {
      return;
    }

    if (!item || !amount) {
      toast.error('Please fill in required fields');
      return;
    }

    const totalAmount = parseWholeAmount(amount);
    const cash = parseWholeAmount(cashAmount);
    const upi = parseWholeAmount(upiAmount);
    const paymentTotal = cash + upi;

    if (totalAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    // Validate that payment breakdown matches total
    if (paymentTotal !== totalAmount) {
      toast.error(`Payment total (₹${paymentTotal}) must match expense amount (₹${totalAmount})`);
      return;
    }

    if (cash < 0 || upi < 0) {
      toast.error('Payment amounts cannot be negative');
      return;
    }

    const game = activeGames.find(g => g.id === selectedGameId);

    setIsSaving(true);
    try {
      console.log('═══════════════════════════════════════');
      console.log('💾 ADDING EXPENSE - START');
      console.log('═══════════════════════════════════════');
      console.log('   Item:', item);
      console.log('   Amount:', totalAmount);
      console.log('   Cash:', cash);
      console.log('   UPI:', upi);
      console.log('   Date:', format(selectedDate, 'yyyy-MM-dd'));
      console.log('   Game ID:', selectedGameId || 'None');
      console.log('   Game Name:', game?.name || 'None');
      
      await addExpense({
        gameId: selectedGameId || undefined,
        gameName: game?.name,
        gameIcon: game?.icon,
        item,
        amount: totalAmount,
        notes: notes || undefined,
        date: format(selectedDate, 'yyyy-MM-dd'),
        cash_amount: cash,
        upi_amount: upi,
      });

      console.log('✅ Expense added to database - NO ERRORS THROWN');
      console.log('⏳ Waiting for real-time subscription to fire...');
      
      // Wait longer for the real-time subscription to update (increased to 1 second)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('🔄 Forcing data refresh...');
      // Force refresh data to ensure UI is up to date
      await refreshData();
      console.log('✅ Data refresh complete');
      
      // Wait a bit more to ensure React state has updated
      await new Promise(resolve => setTimeout(resolve, 300));

      toast.success('Expense added successfully!', {
        description: `Cash: ₹${cash} | UPI: ₹${upi}`,
      });
      
      console.log('🔙 Navigating back to dashboard');
      console.log('═══════════════════════════════════════');
      
      setSelectedDate(new Date());
      setSelectedGameId('');
      setItem('');
      setAmount('');
      setCashAmount('');
      setUpiAmount('');
      setNotes('');
      onBack();
    } catch (error: any) {
      console.error('═══════════════════════════════════════');
      console.error('❌ ERROR SAVING EXPENSE');
      console.error('═══════════════════════════════════════');
      console.error('Error object:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      console.error('Error code:', error?.code);
      console.error('Full error details:', JSON.stringify(error, null, 2));
      console.error('═══════════════════════════════════════');
      
      const errorMessage = error?.message || 'Unknown error occurred';
      toast.error('Failed to save expense', {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4 bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl truncate" style={{ color: '#1E293B' }}>Add Expense</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 sm:space-y-6">
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" style={{ color: '#F9B233' }} />
              Expense Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Picker */}
            <div className="space-y-2">
              <Label>Expense Date</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'dd MMM yyyy') : 'Select date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date);
                        setDatePickerOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Select Game (Optional) */}
            <div className="space-y-2">
              <Label htmlFor="game">Related Game (Optional)</Label>
              <Select value={selectedGameId} onValueChange={setSelectedGameId}>
                <SelectTrigger>
                  <SelectValue placeholder="General Expense" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Expense</SelectItem>
                  {activeGames.map((game) => (
                    <SelectItem key={game.id} value={game.id}>
                      <span className="flex items-center gap-2">
                        <GameIcon icon={game.icon} size="sm" />
                        <span>{game.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Item */}
            <div className="space-y-2">
              <Label htmlFor="item">Expense Item *</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="item"
                  value={item}
                  onChange={(e) => setItem(e.target.value)}
                  className="pl-10"
                  placeholder="e.g., Equipment, Utilities, Maintenance"
                />
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Total Amount (₹) *</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="amount"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  className="pl-10"
                  placeholder="Enter total expense amount"
                />
              </div>
            </div>

            {/* Payment Breakdown */}
            <div className="space-y-3 p-3 rounded-lg" style={{ backgroundColor: '#F1F5F9' }}>
              <Label className="text-sm" style={{ color: '#1E293B' }}>Payment Breakdown</Label>
              
              {/* Cash Amount */}
              <div className="space-y-2">
                <Label htmlFor="cash" className="text-xs flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5" style={{ color: '#22C55E' }} />
                  Cash Amount
                </Label>
                <Input
                  id="cash"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={cashAmount}
                  onChange={(e) => handleCashChange(e.target.value)}
                  placeholder="0"
                  className="h-9"
                />
              </div>

              {/* UPI Amount */}
              <div className="space-y-2">
                <Label htmlFor="upi" className="text-xs flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" style={{ color: '#21A6C3' }} />
                  UPI/GPay Amount
                </Label>
                <Input
                  id="upi"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={upiAmount}
                  onChange={(e) => handleUpiChange(e.target.value)}
                  placeholder="0"
                  className="h-9"
                />
              </div>

              {/* Total Display */}
              {amount && (
                <div className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#E0F2F7' }}>
                  <span className="text-xs" style={{ color: '#64748B' }}>Total</span>
                  <span style={{ color: '#1E293B' }}>
                    ₹{(parseWholeAmount(cashAmount) + parseWholeAmount(upiAmount))}
                  </span>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any additional details..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          className="w-full shadow-md"
          style={{ backgroundColor: '#F9B233' }}
          disabled={isSaving}
        >
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Expense'}
        </Button>
      </div>
    </div>
  );
}
