import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { IndianRupee, CreditCard, Banknote, User, Phone } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import type { Booking } from '../../context/AppContext';
import { parseWholeAmount } from '../../lib/utils';

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking;
  onSave: (data: {
    customerName: string;
    customerPhone: string;
    cashAmount: number;
    upiAmount: number;
  }) => Promise<void>;
  isProcessing?: boolean;
}

export function PaymentModal({
  open,
  onOpenChange,
  booking,
  onSave,
  isProcessing = false,
}: PaymentModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
  const [lastEdited, setLastEdited] = useState<'cash' | 'upi' | null>(null);

  const totalAmount = booking.amount;
  const isPaid = booking.payment_status === 'paid';

  // Initialize form with existing data when modal opens
  useEffect(() => {
    if (open) {
      setCustomerName(booking.customer_name || '');
      setCustomerPhone(booking.customer_phone || '');
      
      if (isPaid) {
        // Edit mode - load existing payment data
        setCashAmount(booking.cash_amount?.toString() || '0');
        setUpiAmount(booking.upi_amount?.toString() || '0');
      } else {
        // New payment - default to full amount in cash
        setCashAmount(totalAmount.toString());
        setUpiAmount('0');
        setLastEdited('cash');
      }
    }
  }, [open, booking, isPaid, totalAmount]);

  // Auto-calculate the other field when one is edited
  const handleCashChange = (value: string) => {
    const wholeValue = parseWholeAmount(value);
    setCashAmount(wholeValue.toString());
    setLastEdited('cash');
    
    const remaining = totalAmount - wholeValue;
    
    if (remaining >= 0) {
      setUpiAmount(Math.floor(remaining).toString());
    }
  };

  const handleUpiChange = (value: string) => {
    const wholeValue = parseWholeAmount(value);
    setUpiAmount(wholeValue.toString());
    setLastEdited('upi');
    
    const remaining = totalAmount - wholeValue;
    
    if (remaining >= 0) {
      setCashAmount(Math.floor(remaining).toString());
    }
  };

  const calculateTotal = () => {
    const cash = parseWholeAmount(cashAmount);
    const upi = parseWholeAmount(upiAmount);
    return cash + upi;
  };

  const handleSave = async () => {
    const cash = parseWholeAmount(cashAmount);
    const upi = parseWholeAmount(upiAmount);
    const total = cash + upi;

    // Validation
    if (total === 0) {
      toast.error('Please enter payment amount');
      return;
    }

    if (total !== totalAmount) {
      toast.error(`Total payment (₹${total}) must match booking amount (₹${totalAmount})`);
      return;
    }

    if (cash < 0 || upi < 0) {
      toast.error('Amounts cannot be negative');
      return;
    }

    await onSave({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      cashAmount: cash,
      upiAmount: upi,
    });
  };

  const total = calculateTotal();
  const isValidTotal = total === totalAmount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-md"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" style={{ color: '#1E293B' }}>
            <IndianRupee className="h-5 w-5" style={{ color: '#21A6C3' }} />
            {isPaid ? 'Update Payment' : 'Record Payment'}
          </DialogTitle>
          <DialogDescription style={{ color: '#64748B' }}>
            {booking.gameName} - {booking.date} ({booking.startTime})
          </DialogDescription>
        </DialogHeader>

        <div 
          className="space-y-4 py-4"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Customer Name */}
          <div className="space-y-2">
            <Label htmlFor="customer-name" className="flex items-center gap-2">
              <User className="h-4 w-4" style={{ color: '#64748B' }} />
              Customer Name <span className="text-xs" style={{ color: '#94A3B8' }}>(Optional)</span>
            </Label>
            <Input
              id="customer-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onFocus={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              placeholder="Enter customer name"
              className="h-10"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="customer-phone" className="flex items-center gap-2">
              <Phone className="h-4 w-4" style={{ color: '#64748B' }} />
              Phone Number <span className="text-xs" style={{ color: '#94A3B8' }}>(Optional)</span>
            </Label>
            <Input
              id="customer-phone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onFocus={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              placeholder="Enter phone number"
              className="h-10"
            />
          </div>

          {/* Divider */}
          <div className="border-t pt-4" style={{ borderColor: '#E2E8F0' }}>
            <p className="text-sm mb-3" style={{ color: '#64748B' }}>
              Booking Amount: <span style={{ color: '#1E293B' }}>₹{totalAmount}</span>
            </p>
          </div>

          {/* Cash Amount */}
          <div className="space-y-2">
            <Label htmlFor="cash-amount" className="flex items-center gap-2">
              <Banknote className="h-4 w-4" style={{ color: '#22C55E' }} />
              Cash Amount <span style={{ color: '#EF4444' }}>*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }}>
                ₹
              </span>
              <Input
                id="cash-amount"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={cashAmount}
                onChange={(e) => handleCashChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                placeholder="0"
                className="h-10 pl-7"
              />
            </div>
          </div>

          {/* UPI Amount */}
          <div className="space-y-2">
            <Label htmlFor="upi-amount" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" style={{ color: '#21A6C3' }} />
              UPI / GPay Amount <span style={{ color: '#EF4444' }}>*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }}>
                ₹
              </span>
              <Input
                id="upi-amount"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={upiAmount}
                onChange={(e) => handleUpiChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                placeholder="0"
                className="h-10 pl-7"
              />
            </div>
          </div>

          {/* Total Payment (Read-only Display) */}
          <div className="p-3 rounded-lg" style={{ backgroundColor: isValidTotal ? '#F0FDF4' : '#FEF2F2' }}>
            <div className="flex items-center justify-between">
              <span style={{ color: '#64748B' }}>Total Payment:</span>
              <span className="text-lg" style={{ color: isValidTotal ? '#22C55E' : '#EF4444' }}>
                ₹{total}
              </span>
            </div>
            {!isValidTotal && (
              <p className="text-xs mt-1" style={{ color: '#EF4444' }}>
                Must equal ₹{totalAmount}
              </p>
            )}
          </div>

          {isPaid && (
            <div className="text-xs p-2 rounded" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
              You are updating existing payment details
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              onOpenChange(false);
            }}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              handleSave();
            }}
            disabled={isProcessing || !isValidTotal}
            style={{ backgroundColor: '#21A6C3' }}
          >
            {isProcessing ? 'Saving...' : (isPaid ? 'Update Payment' : 'Save Payment')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
