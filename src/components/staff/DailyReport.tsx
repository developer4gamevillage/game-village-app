import React, { useState } from 'react';
import { ArrowLeft, Download, FileSpreadsheet, FileText, ChevronDown, ChevronUp, Calendar as CalendarIcon, CalendarRange, X, Clock, IndianRupee, User, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import type { DateRange } from 'react-day-picker@8.10.1';
import type { Game } from '../../context/AppContext';
import * as XLSX from 'xlsx';
import { formatHoursToHrMm } from '../../lib/utils';

interface DailyReportProps {
  onBack?: () => void;
}

export function DailyReport({ onBack }: DailyReportProps) {
  const { bookings, expenses, games, currentUser } = useApp();
  const [dateMode, setDateMode] = useState<'single' | 'range'>('single');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [singleDateOpen, setSingleDateOpen] = useState(false);
  const [rangeDateOpen, setRangeDateOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    income: true,
    expenses: true,
    summary: true,
  });
  const [selectedActivity, setSelectedActivity] = useState<{ game: Game; bookings: any[] } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpenseItem, setSelectedExpenseItem] = useState<{ itemName: string; expenses: any[] } | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Filter data by selected date/date range
  const getFilteredDataByDate = () => {
    if (dateMode === 'single') {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      return {
        bookings: bookings.filter(b => b.date === dateStr && b.status === 'completed'),
        expenses: expenses.filter(e => e.date === dateStr)
      };
    } else if (dateMode === 'range' && dateRange?.from) {
      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      if (!dateRange.to) {
        return {
          bookings: bookings.filter(b => b.date === fromStr && b.status === 'completed'),
          expenses: expenses.filter(e => e.date === fromStr)
        };
      }
      const toStr = format(dateRange.to, 'yyyy-MM-dd');
      return {
        bookings: bookings.filter(b => b.date >= fromStr && b.date <= toStr && b.status === 'completed'),
        expenses: expenses.filter(e => e.date >= fromStr && e.date <= toStr)
      };
    }
    return { bookings: [], expenses: [] };
  };

  const filteredData = getFilteredDataByDate();
  const dayBookings = filteredData.bookings;
  const dayExpenses = filteredData.expenses;

  // Calculate Income by Game (Activity)
  const incomeByGame = games.map(game => {
    const gameBookings = dayBookings.filter(b => b.gameId === game.id);
    const totalMinutes = gameBookings.reduce((sum, b) => sum + b.duration, 0);
    const totalHours = formatHoursToHrMm(totalMinutes / 60);
    const cashAmount = gameBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const upiAmount = gameBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    
    return {
      game,
      activity: game.name,
      totalHours,
      totalMinutes, // Keep minutes for summing
      cash: cashAmount,
      upi: upiAmount,
      total: cashAmount + upiAmount,
      bookings: gameBookings,
    };
  });

  const totalIncome = {
    totalHours: formatHoursToHrMm(incomeByGame.reduce((sum, g) => sum + g.totalMinutes, 0) / 60),
    cash: incomeByGame.reduce((sum, g) => sum + g.cash, 0),
    upi: incomeByGame.reduce((sum, g) => sum + g.upi, 0),
    total: incomeByGame.reduce((sum, g) => sum + g.total, 0),
  };

  // Calculate Expenses by Item
  const expensesByItemGrouped = dayExpenses.reduce((acc, exp) => {
    const existing = acc.find(item => item.itemName === exp.item);
    if (existing) {
      existing.expenses.push(exp);
      existing.cash += exp.cash_amount || 0;
      existing.upi += exp.upi_amount || 0;
      existing.total += exp.amount;
    } else {
      acc.push({
        itemName: exp.item,
        sport: exp.sport || '-',
        cash: exp.cash_amount || 0,
        upi: exp.upi_amount || 0,
        total: exp.amount,
        expenses: [exp],
      });
    }
    return acc;
  }, [] as Array<{ itemName: string; sport: string; cash: number; upi: number; total: number; expenses: any[] }>);

  const expensesByItem = expensesByItemGrouped.map(item => ({
    item: item.itemName,
    sport: item.sport,
    cash: item.cash,
    upi: item.upi,
    total: item.total,
  }));

  const totalExpenses = {
    cash: expensesByItem.reduce((sum, e) => sum + e.cash, 0),
    upi: expensesByItem.reduce((sum, e) => sum + e.upi, 0),
    total: expensesByItem.reduce((sum, e) => sum + e.total, 0),
  };

  // Summary Calculations
  // Note: Opening balance would need to be stored in the database
  // For now, we'll use 0 as placeholder
  const openingBalance = {
    cash: 0,
    upi: 0,
  };

  const closingBalance = {
    cash: openingBalance.cash + totalIncome.cash - totalExpenses.cash,
    upi: openingBalance.upi + totalIncome.upi - totalExpenses.upi,
  };

  const difference = {
    cash: openingBalance.cash + totalIncome.cash - totalExpenses.cash - closingBalance.cash,
    upi: openingBalance.upi + totalIncome.upi - totalExpenses.upi - closingBalance.upi,
  };

  const toggleSection = (section: 'income' | 'expenses' | 'summary') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleActivityClick = (activityData: { game: Game; bookings: any[] }) => {
    setSelectedActivity(activityData);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedActivity(null), 300);
  };

  const handleExpenseClick = (itemData: { itemName: string; expenses: any[] }) => {
    setSelectedExpenseItem(itemData);
    setIsExpenseModalOpen(true);
  };

  const handleCloseExpenseModal = () => {
    setIsExpenseModalOpen(false);
    setTimeout(() => setSelectedExpenseItem(null), 300);
  };

  const handleDownloadExcel = () => {
    if (!currentUser) {
      alert('User not logged in. Please refresh and log in again.');
      console.error('⚠️ EXPORT ERROR: No current user');
      return;
    }

    // ADMIN users see ALL data, Staff users see only their own data
    const isAdmin = currentUser.role === 'super_admin';
    const staffBookings = isAdmin ? dayBookings : dayBookings.filter(b => b.createdBy === currentUser.name);
    const staffExpenses = isAdmin ? dayExpenses : dayExpenses.filter(e => e.createdBy === currentUser.name);

    // Debug logging
    console.log('📊 Export Excel - Debug Info:');
    console.log('Current user:', currentUser.name, '| Role:', currentUser.role);
    console.log('Is Admin:', isAdmin);
    console.log('Total bookings for date:', dayBookings.length);
    console.log('Total expenses for date:', dayExpenses.length);
    console.log('Export bookings:', staffBookings.length);
    console.log('Export expenses:', staffExpenses.length);

    if (staffBookings.length === 0 && staffExpenses.length === 0) {
      if (dayBookings.length === 0 && dayExpenses.length === 0) {
        alert('No data for the selected date(s).\n\nNo bookings or expenses found for this date range.');
      } else {
        // Only show "created by you" message for staff members, not admins
        if (isAdmin) {
          alert('No data available to export for the selected date(s).');
        } else {
          alert(`No data to export for user "${currentUser.name}".\n\nThere are ${dayBookings.length} bookings and ${dayExpenses.length} expenses for the selected date(s), but none were created by you.`);
        }
      }
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Create filter summary data
    const dateRangeText = dateMode === 'single'
      ? format(selectedDate, 'MMM dd, yyyy')
      : dateRange?.from && dateRange?.to
      ? `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`
      : dateRange?.from
      ? `From ${format(dateRange.from, 'MMM dd, yyyy')}`
      : 'All Dates';

    // Calculate totals for staff member's data only
    const staffIncomeCash = staffBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const staffIncomeUPI = staffBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const staffIncomeTotal = staffBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const staffExpensesCash = staffExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const staffExpensesUPI = staffExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const staffExpensesTotal = staffExpenses.reduce((sum, e) => sum + e.amount, 0);

    const filterSummary = [
      ['Daily Report - All Sections'],
      [isAdmin ? 'Admin User' : 'Staff Member', currentUser.name],
      ...(isAdmin ? [['Export Type', 'ALL DATA (Admin Unrestricted)']] : []),
      ['Generated On', format(new Date(), 'MMM dd, yyyy HH:mm')],
      [''],
      ['Report Period'],
      ['Date Range', dateRangeText],
      [''],
      ['INCOME SUMMARY'],
      ['Total Bookings', staffBookings.length.toString()],
      ['Income - Cash', `₹${staffIncomeCash}`],
      ['Income - UPI', `₹${staffIncomeUPI}`],
      ['Total Income', `₹${staffIncomeTotal}`],
      [''],
      ['EXPENSES SUMMARY'],
      ['Total Expenses', staffExpenses.length.toString()],
      ['Expenses - Cash', `₹${staffExpensesCash}`],
      ['Expenses - UPI', `₹${staffExpensesUPI}`],
      ['Total Expenses', `₹${staffExpensesTotal}`],
      [''],
      ['OVERALL SUMMARY'],
      ['Net Cash Flow', `₹${staffIncomeCash - staffExpensesCash}`],
      ['Net UPI Flow', `₹${staffIncomeUPI - staffExpensesUPI}`],
      ['Net Total', `₹${staffIncomeTotal - staffExpensesTotal}`],
    ];

    const summaryWs = XLSX.utils.aoa_to_sheet(filterSummary);
    XLSX.utils.book_append_sheet(workbook, summaryWs, 'Summary');

    // Create bookings sheet if there are bookings
    if (staffBookings.length > 0) {
      const bookingsData = staffBookings.map(booking => ({
        'Date': format(new Date(booking.date), 'MMM dd, yyyy'),
        'Game': booking.gameName,
        'Customer Name': booking.customerName || '-',
        'Customer Phone': booking.customerPhone || '-',
        'Start Time': booking.startTime,
        'End Time': booking.endTime,
        'Duration (min)': booking.duration,
        'Cash (₹)': booking.cash_amount || 0,
        'UPI (₹)': booking.upi_amount || 0,
        'Total Amount (₹)': booking.amount,
        'Status': booking.status,
        'Booking ID': booking.id
      }));

      const bookingsWs = XLSX.utils.json_to_sheet(bookingsData);
      
      // Auto-size columns
      const maxWidth = 50;
      const columnWidths = Object.keys(bookingsData[0] || {}).map(key => ({
        wch: Math.min(
          Math.max(
            key.length,
            ...bookingsData.map(row => String(row[key] || '').length)
          ),
          maxWidth
        )
      }));
      bookingsWs['!cols'] = columnWidths;

      XLSX.utils.book_append_sheet(workbook, bookingsWs, 'Income');
    }

    // Create expenses sheet if there are expenses
    if (staffExpenses.length > 0) {
      const expensesData = staffExpenses.map(expense => ({
        'Date': format(new Date(expense.date), 'MMM dd, yyyy'),
        'Item': expense.item,
        'Sport/Game': expense.sport || expense.gameName || 'General',
        'Cash (₹)': expense.cash_amount || 0,
        'UPI (₹)': expense.upi_amount || 0,
        'Total Amount (₹)': expense.amount,
        'Notes': expense.notes || '',
        'Expense ID': expense.id
      }));

      const expensesWs = XLSX.utils.json_to_sheet(expensesData);
      
      // Auto-size columns
      const maxWidth = 50;
      const columnWidths = Object.keys(expensesData[0] || {}).map(key => ({
        wch: Math.min(
          Math.max(
            key.length,
            ...expensesData.map(row => String(row[key] || '').length)
          ),
          maxWidth
        )
      }));
      expensesWs['!cols'] = columnWidths;

      XLSX.utils.book_append_sheet(workbook, expensesWs, 'Expenses');
    }

    // Generate filename with date range
    let fileName = `daily_report_${currentUser.name.replace(/\s+/g, '_')}`;
    if (dateMode === 'single') {
      fileName += `_${format(selectedDate, 'yyyy-MM-dd')}`;
    } else if (dateRange?.from && dateRange?.to) {
      fileName += `_${format(dateRange.from, 'yyyy-MM-dd')}_to_${format(dateRange.to, 'yyyy-MM-dd')}`;
    } else if (dateRange?.from) {
      fileName += `_from_${format(dateRange.from, 'yyyy-MM-dd')}`;
    } else {
      fileName += `_${format(new Date(), 'yyyy-MM-dd')}`;
    }
    fileName += '.xlsx';
    
    XLSX.writeFile(workbook, fileName);
  };

  const handleDownloadPDF = () => {
    if (!currentUser) {
      alert('User not logged in. Please refresh and log in again.');
      console.error('⚠️ EXPORT ERROR: No current user');
      return;
    }

    // ADMIN users see ALL data, Staff users see only their own data
    const isAdmin = currentUser.role === 'super_admin';
    const staffBookings = isAdmin ? dayBookings : dayBookings.filter(b => b.createdBy === currentUser.name);
    const staffExpenses = isAdmin ? dayExpenses : dayExpenses.filter(e => e.createdBy === currentUser.name);

    // Debug logging
    console.log('📄 Export PDF - Debug Info:');
    console.log('Current user:', currentUser.name, '| Role:', currentUser.role);
    console.log('Is Admin:', isAdmin);
    console.log('Total bookings for date:', dayBookings.length);
    console.log('Total expenses for date:', dayExpenses.length);
    console.log('Export bookings:', staffBookings.length);
    console.log('Export expenses:', staffExpenses.length);

    if (staffBookings.length === 0 && staffExpenses.length === 0) {
      if (dayBookings.length === 0 && dayExpenses.length === 0) {
        alert('No data for the selected date(s).\n\nNo bookings or expenses found for this date range.');
      } else {
        // Only show "created by you" message for staff members, not admins
        if (isAdmin) {
          alert('No data available to export for the selected date(s).');
        } else {
          alert(`No data to export for user "${currentUser.name}".\n\nThere are ${dayBookings.length} bookings and ${dayExpenses.length} expenses for the selected date(s), but none were created by you.`);
        }
      }
      return;
    }

    const dateRangeText = dateMode === 'single'
      ? format(selectedDate, 'MMM dd, yyyy')
      : dateRange?.from && dateRange?.to
      ? `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`
      : dateRange?.from
      ? `From ${format(dateRange.from, 'MMM dd, yyyy')}`
      : 'All Dates';

    // Create HTML content for PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Daily Report - ${currentUser.name}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #1E293B;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #21A6C3;
            padding-bottom: 15px;
          }
          .header h1 {
            color: #21A6C3;
            margin: 0 0 10px 0;
          }
          .filters {
            background: #F8FAFC;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .filters h3 {
            margin: 0 0 10px 0;
            color: #64748B;
          }
          .filters p {
            margin: 5px 0;
            font-size: 14px;
          }
          .section {
            margin-top: 30px;
          }
          .section h2 {
            color: #21A6C3;
            border-bottom: 2px solid #21A6C3;
            padding-bottom: 10px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th {
            background: #21A6C3;
            color: white;
            padding: 10px;
            text-align: left;
            font-size: 12px;
          }
          td {
            padding: 8px;
            border-bottom: 1px solid #E2E8F0;
            font-size: 11px;
          }
          tr:nth-child(even) {
            background: #F8FAFC;
          }
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #64748B;
          }
          .summary {
            background: #ECFDF5;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
          }
          .summary-income {
            background: #ECFDF5;
            border-left: 4px solid #22C55E;
          }
          .summary-expenses {
            background: #FEF3C7;
            border-left: 4px solid #F9B233;
          }
          .summary-overall {
            background: #E0F2F7;
            border-left: 4px solid #21A6C3;
          }
          @media print {
            body { padding: 10px; }
            .header { page-break-after: avoid; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Daily Report - All Sections</h1>
          <p><strong>${isAdmin ? 'Admin User' : 'Staff Member'}:</strong> ${currentUser.name}</p>
          ${isAdmin ? '<p style="color: #F9B233; font-weight: bold;">📊 ALL DATA (Admin Unrestricted)</p>' : ''}
          <p>Generated on ${format(new Date(), 'MMM dd, yyyy HH:mm')}</p>
        </div>

        <div class="filters">
          <h3>Report Period</h3>
          <p><strong>Date Range:</strong> ${dateRangeText}</p>
          <p><strong>Total Bookings:</strong> ${staffBookings.length}</p>
          <p><strong>Total Expenses:</strong> ${staffExpenses.length}</p>
        </div>
    `;

    // Add Income/Bookings Section
    if (staffBookings.length > 0) {
      const totalCash = staffBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
      const totalUPI = staffBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
      const totalAmount = staffBookings.reduce((sum, b) => sum + b.amount, 0);

      htmlContent += `
        <div class="section">
          <h2>1. Income / Bookings</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Game</th>
                <th>Customer</th>
                <th>Time</th>
                <th>Duration</th>
                <th>Cash</th>
                <th>UPI</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
      `;

      staffBookings.forEach(booking => {
        htmlContent += `
              <tr>
                <td>${format(new Date(booking.date), 'MMM dd, yyyy')}</td>
                <td>${booking.gameName}</td>
                <td>${booking.customerName || booking.customerPhone || '-'}</td>
                <td>${booking.startTime} - ${booking.endTime}</td>
                <td>${booking.duration}m</td>
                <td>₹${booking.cash_amount || 0}</td>
                <td>₹${booking.upi_amount || 0}</td>
                <td>₹${booking.amount}</td>
                <td>${booking.status}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-income">
            <h3>Income Summary</h3>
            <p><strong>Total Cash:</strong> ₹${totalCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalUPI}</p>
            <p><strong>Total Revenue:</strong> ₹${totalAmount}</p>
          </div>
        </div>
      `;
    }

    // Add Expenses Section
    if (staffExpenses.length > 0) {
      const totalCash = staffExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
      const totalUPI = staffExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
      const totalAmount = staffExpenses.reduce((sum, e) => sum + e.amount, 0);

      htmlContent += `
        <div class="section">
          <h2>2. Expenses</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Item</th>
                <th>Sport/Game</th>
                <th>Cash</th>
                <th>UPI</th>
                <th>Total</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
      `;

      staffExpenses.forEach(expense => {
        htmlContent += `
              <tr>
                <td>${format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                <td>${expense.item}</td>
                <td>${expense.sport || expense.gameName || 'General'}</td>
                <td>₹${expense.cash_amount || 0}</td>
                <td>₹${expense.upi_amount || 0}</td>
                <td>₹${expense.amount}</td>
                <td>${expense.notes || '-'}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-expenses">
            <h3>Expenses Summary</h3>
            <p><strong>Total Cash:</strong> ₹${totalCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalUPI}</p>
            <p><strong>Total Expenses:</strong> ₹${totalAmount}</p>
          </div>
        </div>
      `;
    }

    // Add Overall Summary Section
    const totalIncomeCash = staffBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const totalIncomeUPI = staffBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const totalIncome = staffBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const totalExpensesCash = staffExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const totalExpensesUPI = staffExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const totalExpenses = staffExpenses.reduce((sum, e) => sum + e.amount, 0);

    htmlContent += `
        <div class="section">
          <h2>3. Overall Summary</h2>
          <div class="summary summary-overall">
            <h3>Financial Summary</h3>
            <p><strong>Total Income (Cash):</strong> ₹${totalIncomeCash}</p>
            <p><strong>Total Income (UPI):</strong> ₹${totalIncomeUPI}</p>
            <p><strong>Total Income:</strong> ₹${totalIncome}</p>
            <hr style="border: 1px solid #E2E8F0; margin: 15px 0;">
            <p><strong>Total Expenses (Cash):</strong> ₹${totalExpensesCash}</p>
            <p><strong>Total Expenses (UPI):</strong> ₹${totalExpensesUPI}</p>
            <p><strong>Total Expenses:</strong> ₹${totalExpenses}</p>
            <hr style="border: 1px solid #E2E8F0; margin: 15px 0;">
            <p><strong>Net Cash Flow:</strong> ₹${totalIncomeCash - totalExpensesCash}</p>
            <p><strong>Net UPI Flow:</strong> ₹${totalIncomeUPI - totalExpensesUPI}</p>
            <p style="font-size: 16px;"><strong>Net Total:</strong> ₹${totalIncome - totalExpenses}</p>
          </div>
        </div>

        <div class="footer">
          <p>Report generated from Game Village Staff App</p>
        </div>
      </body>
      </html>
    `;

    // Create a Blob and download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    // Generate filename with date range
    let fileName = `daily_report_${currentUser.name.replace(/\s+/g, '_')}`;
    if (dateMode === 'single') {
      fileName += `_${format(selectedDate, 'yyyy-MM-dd')}`;
    } else if (dateRange?.from && dateRange?.to) {
      fileName += `_${format(dateRange.from, 'yyyy-MM-dd')}_to_${format(dateRange.to, 'yyyy-MM-dd')}`;
    } else if (dateRange?.from) {
      fileName += `_from_${format(dateRange.from, 'yyyy-MM-dd')}`;
    } else {
      fileName += `_${format(new Date(), 'yyyy-MM-dd')}`;
    }
    fileName += '.html';
    
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Show message to user
    setTimeout(() => {
      alert('PDF HTML file downloaded. Open it in your browser and use Print to PDF option (Ctrl+P or Cmd+P) to save as PDF.');
    }, 100);
  };

  // Get date display text for header
  const getDateDisplayText = () => {
    if (dateMode === 'single') {
      const todayDate = new Date();
      if (format(selectedDate, 'yyyy-MM-dd') === format(todayDate, 'yyyy-MM-dd')) {
        return 'Today';
      }
      return format(selectedDate, 'MMM dd, yyyy');
    } else if (dateRange?.from) {
      if (!dateRange.to) {
        return format(dateRange.from, 'MMM dd, yyyy');
      }
      return `${format(dateRange.from, 'MMM dd')} - ${format(dateRange.to, 'MMM dd, yyyy')}`;
    }
    return 'Select dates';
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#21A6C3' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-white" />
              </button>
            )}
            <div className="flex-1">
              <h1 className="text-lg sm:text-xl text-white">Daily Report</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* Date Selection & Download Buttons */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-4 space-y-4">
            {/* Date Mode Toggle */}
            <div className="flex gap-2">
              <Button
                variant={dateMode === 'single' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDateMode('single')}
                className="flex-1"
                style={dateMode === 'single' ? { backgroundColor: '#21A6C3' } : {}}
              >
                <CalendarIcon className="h-4 w-4 mr-2" />
                Single Date
              </Button>
              <Button
                variant={dateMode === 'range' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDateMode('range')}
                className="flex-1"
                style={dateMode === 'range' ? { backgroundColor: '#21A6C3' } : {}}
              >
                <CalendarRange className="h-4 w-4 mr-2" />
                Date Range
              </Button>
            </div>

            {/* Date Picker */}
            {dateMode === 'single' ? (
              <Popover open={singleDateOpen} onOpenChange={setSingleDateOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {format(selectedDate, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center" side="bottom">
                  <div className="bg-white rounded-md border">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) {
                          setSelectedDate(date);
                          setSingleDateOpen(false);
                        }
                      }}
                      initialFocus
                    />
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <Popover open={rangeDateOpen} onOpenChange={setRangeDateOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarRange className="h-4 w-4 mr-2" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        `${format(dateRange.from, 'PP')} - ${format(dateRange.to, 'PP')}`
                      ) : (
                        format(dateRange.from, 'PP')
                      )
                    ) : (
                      'Select date range'
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center" side="bottom">
                  <div className="bg-white rounded-md border">
                    <Calendar
                      mode="range"
                      selected={dateRange}
                      onSelect={(range) => {
                        setDateRange(range);
                        // Auto-close when both dates are selected
                        if (range?.from && range?.to) {
                          setRangeDateOpen(false);
                        }
                      }}
                      initialFocus
                      numberOfMonths={1}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {/* Divider - Only show if admin (export buttons will be below) */}
            {currentUser?.role === 'super_admin' && (
              <div className="border-t" style={{ borderColor: '#E2E8F0' }} />
            )}

            {/* Download Buttons - ADMIN ONLY */}
            {currentUser?.role === 'super_admin' && (
              <div className="flex gap-2">
                <Button
                  onClick={handleDownloadExcel}
                  size="sm"
                  className="flex-1"
                  style={{ backgroundColor: '#22C55E' }}
                >
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Excel
                </Button>
                <Button
                  onClick={handleDownloadPDF}
                  size="sm"
                  className="flex-1"
                  style={{ backgroundColor: '#EF4444' }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  PDF
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 1. Income Section */}
        <Card className="shadow-md border-0">
          <CardHeader 
            className="cursor-pointer"
            onClick={() => toggleSection('income')}
          >
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#22C55E' }} />
                Income
              </span>
              {expandedSections.income ? (
                <ChevronUp className="h-5 w-5" style={{ color: '#64748B' }} />
              ) : (
                <ChevronDown className="h-5 w-5" style={{ color: '#64748B' }} />
              )}
            </CardTitle>
          </CardHeader>
          {expandedSections.income && (
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                      <th className="text-left p-3 text-sm" style={{ color: '#64748B' }}>Activity</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Total Hours</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Cash</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>UPI/GPay</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incomeByGame.map((row, idx) => (
                      <tr 
                        key={idx} 
                        onClick={() => row.bookings.length > 0 && handleActivityClick({ game: row.game, bookings: row.bookings })}
                        className={row.bookings.length > 0 ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''}
                        style={{ borderBottom: '1px solid #E2E8F0' }}
                      >
                        <td className="p-3 text-sm" style={{ color: '#1E293B' }}>{row.activity}</td>
                        <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>{row.totalHours}h</td>
                        <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{row.cash}</td>
                        <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{row.upi}</td>
                        <td className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{row.total}</td>
                      </tr>
                    ))}
                    <tr style={{ backgroundColor: '#F0FDF4', borderTop: '2px solid #22C55E' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Total</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>{totalIncome.totalHours}h</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{totalIncome.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{totalIncome.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{totalIncome.total}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#ECFDF5' }}>
                      <td colSpan={2} className="p-3 text-sm" style={{ color: '#1E293B' }}>Total Cash + UPI</td>
                      <td colSpan={3} className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{totalIncome.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          )}
        </Card>

        {/* 2. Expenses Section */}
        <Card className="shadow-md border-0">
          <CardHeader 
            className="cursor-pointer"
            onClick={() => toggleSection('expenses')}
          >
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#F9B233' }} />
                Expenses
              </span>
              {expandedSections.expenses ? (
                <ChevronUp className="h-5 w-5" style={{ color: '#64748B' }} />
              ) : (
                <ChevronDown className="h-5 w-5" style={{ color: '#64748B' }} />
              )}
            </CardTitle>
          </CardHeader>
          {expandedSections.expenses && (
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                      <th className="text-left p-3 text-sm" style={{ color: '#64748B' }}>Items</th>
                      <th className="text-left p-3 text-sm" style={{ color: '#64748B' }}>Sport</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Cash</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>UPI/GPay</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expensesByItem.length > 0 ? (
                      <>
                        {expensesByItemGrouped.map((row, idx) => (
                          <tr 
                            key={idx} 
                            onClick={() => handleExpenseClick({ itemName: row.itemName, expenses: row.expenses })}
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            style={{ borderBottom: '1px solid #E2E8F0' }}
                          >
                            <td className="p-3 text-sm" style={{ color: '#1E293B' }}>{row.itemName}</td>
                            <td className="p-3 text-sm" style={{ color: '#1E293B' }}>{row.sport}</td>
                            <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{row.cash}</td>
                            <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{row.upi}</td>
                            <td className="p-3 text-sm text-right" style={{ color: '#F9B233' }}>₹{row.total}</td>
                          </tr>
                        ))}
                        <tr style={{ backgroundColor: '#FEF3C7', borderTop: '2px solid #F9B233' }}>
                          <td colSpan={2} className="p-3 text-sm" style={{ color: '#1E293B' }}>Total</td>
                          <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{totalExpenses.cash}</td>
                          <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{totalExpenses.upi}</td>
                          <td className="p-3 text-sm text-right" style={{ color: '#F9B233' }}>₹{totalExpenses.total}</td>
                        </tr>
                      </>
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-sm" style={{ color: '#94A3B8' }}>
                          No expenses recorded for this date
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          )}
        </Card>

        {/* 3. Summary Section */}
        <Card className="shadow-md border-0">
          <CardHeader 
            className="cursor-pointer"
            onClick={() => toggleSection('summary')}
          >
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#21A6C3' }} />
                Summary
              </span>
              {expandedSections.summary ? (
                <ChevronUp className="h-5 w-5" style={{ color: '#64748B' }} />
              ) : (
                <ChevronDown className="h-5 w-5" style={{ color: '#64748B' }} />
              )}
            </CardTitle>
          </CardHeader>
          {expandedSections.summary && (
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                      <th className="text-left p-3 text-sm" style={{ color: '#64748B' }}>Description</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Cash</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>UPI/GPay</th>
                      <th className="text-right p-3 text-sm" style={{ color: '#64748B' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Opening Balance (A)</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{openingBalance.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{openingBalance.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{openingBalance.cash + openingBalance.upi}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Total Income (B)</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{totalIncome.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{totalIncome.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#22C55E' }}>₹{totalIncome.total}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FEF3C7' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Total Expenses (C)</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#F9B233' }}>₹{totalExpenses.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#F9B233' }}>₹{totalExpenses.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#F9B233' }}>₹{totalExpenses.total}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Closing Balance (D)</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{closingBalance.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{closingBalance.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#1E293B' }}>₹{closingBalance.cash + closingBalance.upi}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#E0F2F7', borderTop: '2px solid #21A6C3' }}>
                      <td className="p-3 text-sm" style={{ color: '#1E293B' }}>Difference (A + B – C – D)</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#21A6C3' }}>₹{difference.cash}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#21A6C3' }}>₹{difference.upi}</td>
                      <td className="p-3 text-sm text-right" style={{ color: '#21A6C3' }}>₹{difference.cash + difference.upi}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Info Note */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#FEF3C7', borderLeft: '4px solid #F9B233' }}>
          <CardContent className="pt-4">
            <p className="text-sm" style={{ color: '#92400E' }}>
              <strong>Note:</strong> Reports are automatically generated at 2:00 AM daily and emailed to configured recipients. 
              Opening balance tracking will be implemented in a future update.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Detail Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span style={{ color: '#21A6C3' }}>{selectedActivity?.game.name}</span>
              <span className="text-sm" style={{ color: '#64748B' }}>- Detailed Bookings</span>
            </DialogTitle>
            <DialogDescription className="sr-only">
              View detailed booking information for {selectedActivity?.game.name || 'this activity'}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[calc(90vh-120px)] pr-4">
            {selectedActivity && selectedActivity.bookings.length > 0 ? (
              <div className="space-y-3">
                {selectedActivity.bookings
                  .sort((a, b) => {
                    // Sort by date descending, then by start time descending
                    if (a.date !== b.date) return b.date.localeCompare(a.date);
                    return b.startTime.localeCompare(a.startTime);
                  })
                  .map((booking, idx) => (
                    <Card key={booking.id || idx} className="shadow-sm border">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          {/* Booking Number and Date */}
                          <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: '#E2E8F0' }}>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#E0F2F7', color: '#21A6C3' }}>
                                Booking #{idx + 1}
                              </span>
                              <span className="text-sm" style={{ color: '#64748B' }}>
                                {format(new Date(booking.date), 'MMM dd, yyyy')}
                              </span>
                            </div>
                            <span 
                              className="px-2 py-1 rounded-full text-xs"
                              style={{ 
                                backgroundColor: booking.status === 'completed' ? '#ECFDF5' : '#FEF3C7',
                                color: booking.status === 'completed' ? '#22C55E' : '#F9B233'
                              }}
                            >
                              {booking.status === 'completed' ? 'Completed' : 'Active'}
                            </span>
                          </div>

                          {/* Time Details */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" style={{ color: '#64748B' }} />
                              <div>
                                <p className="text-xs" style={{ color: '#64748B' }}>Time</p>
                                <p className="text-sm" style={{ color: '#1E293B' }}>
                                  {booking.startTime} - {booking.endTime}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" style={{ color: '#64748B' }} />
                              <div>
                                <p className="text-xs" style={{ color: '#64748B' }}>Duration</p>
                                <p className="text-sm" style={{ color: '#1E293B' }}>
                                  {Math.floor(booking.duration / 60)}h {booking.duration % 60}m
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Customer Details */}
                          {(booking.customerName || booking.customerPhone) && (
                            <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: '#F8FAFC' }}>
                              {booking.customerName && (
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4" style={{ color: '#64748B' }} />
                                  <div>
                                    <p className="text-xs" style={{ color: '#64748B' }}>Customer Name</p>
                                    <p className="text-sm" style={{ color: '#1E293B' }}>{booking.customerName}</p>
                                  </div>
                                </div>
                              )}
                              {booking.customerPhone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="h-4 w-4" style={{ color: '#64748B' }} />
                                  <div>
                                    <p className="text-xs" style={{ color: '#64748B' }}>Phone</p>
                                    <p className="text-sm" style={{ color: '#1E293B' }}>{booking.customerPhone}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Payment Details */}
                          <div className="grid grid-cols-3 gap-2 p-3 rounded-lg" style={{ backgroundColor: '#ECFDF5' }}>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>Cash</p>
                              <p className="text-sm" style={{ color: '#22C55E' }}>₹{booking.cash_amount || 0}</p>
                            </div>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>UPI</p>
                              <p className="text-sm" style={{ color: '#22C55E' }}>₹{booking.upi_amount || 0}</p>
                            </div>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>Total</p>
                              <p style={{ color: '#22C55E' }}>₹{booking.amount}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                {/* Summary Card */}
                <Card className="shadow-md border-2" style={{ borderColor: '#21A6C3', backgroundColor: '#E0F2F7' }}>
                  <CardContent className="pt-4">
                    <h4 className="mb-3" style={{ color: '#21A6C3' }}>Summary for {selectedActivity.game.name}</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Total Bookings</p>
                        <p className="text-xl" style={{ color: '#1E293B' }}>{selectedActivity.bookings.length}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Total Hours</p>
                        <p className="text-xl" style={{ color: '#1E293B' }}>
                          {(selectedActivity.bookings.reduce((sum, b) => sum + b.duration, 0) / 60).toFixed(1)}h
                        </p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Cash Collected</p>
                        <p className="text-xl" style={{ color: '#22C55E' }}>
                          ₹{selectedActivity.bookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>UPI Collected</p>
                        <p className="text-xl" style={{ color: '#22C55E' }}>
                          ₹{selectedActivity.bookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0)}
                        </p>
                      </div>
                      <div className="col-span-2 pt-2 border-t" style={{ borderColor: '#21A6C3' }}>
                        <p className="text-xs" style={{ color: '#64748B' }}>Total Revenue</p>
                        <p className="text-2xl" style={{ color: '#22C55E' }}>
                          ₹{selectedActivity.bookings.reduce((sum, b) => sum + b.amount, 0)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                <p>No bookings found for this activity</p>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Expense Detail Modal */}
      <Dialog open={isExpenseModalOpen} onOpenChange={setIsExpenseModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span style={{ color: '#F9B233' }}>{selectedExpenseItem?.itemName}</span>
              <span className="text-sm" style={{ color: '#64748B' }}>- Detailed Expenses</span>
            </DialogTitle>
            <DialogDescription className="sr-only">
              View detailed expense information for {selectedExpenseItem?.itemName || 'this item'}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[calc(90vh-120px)] pr-4">
            {selectedExpenseItem && selectedExpenseItem.expenses.length > 0 ? (
              <div className="space-y-3">
                {selectedExpenseItem.expenses
                  .sort((a, b) => {
                    // Sort by date descending, then by created_at descending
                    if (a.date !== b.date) return b.date.localeCompare(a.date);
                    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
                  })
                  .map((expense, idx) => (
                    <Card key={expense.id || idx} className="shadow-sm border">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          {/* Expense Number and Date */}
                          <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: '#E2E8F0' }}>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#FEF3C7', color: '#F9B233' }}>
                                Expense #{idx + 1}
                              </span>
                              <span className="text-sm" style={{ color: '#64748B' }}>
                                {format(new Date(expense.date), 'MMM dd, yyyy')}
                              </span>
                            </div>
                          </div>

                          {/* Item and Sport Details */}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>Item</p>
                              <p className="text-sm" style={{ color: '#1E293B' }}>{expense.item}</p>
                            </div>
                            {expense.sport && (
                              <div>
                                <p className="text-xs" style={{ color: '#64748B' }}>Sport/Game</p>
                                <p className="text-sm" style={{ color: '#1E293B' }}>{expense.sport}</p>
                              </div>
                            )}
                          </div>

                          {/* Notes */}
                          {expense.notes && (
                            <div className="p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                              <p className="text-xs mb-1" style={{ color: '#64748B' }}>Notes</p>
                              <p className="text-sm" style={{ color: '#1E293B' }}>{expense.notes}</p>
                            </div>
                          )}

                          {/* Payment Details */}
                          <div className="grid grid-cols-3 gap-2 p-3 rounded-lg" style={{ backgroundColor: '#FEF3C7' }}>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>Cash</p>
                              <p className="text-sm" style={{ color: '#F9B233' }}>₹{expense.cash_amount || 0}</p>
                            </div>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>UPI</p>
                              <p className="text-sm" style={{ color: '#F9B233' }}>₹{expense.upi_amount || 0}</p>
                            </div>
                            <div>
                              <p className="text-xs" style={{ color: '#64748B' }}>Total</p>
                              <p style={{ color: '#F9B233' }}>₹{expense.amount}</p>
                            </div>
                          </div>

                          {/* Created By */}
                          {expense.created_by && (
                            <div className="text-xs" style={{ color: '#94A3B8' }}>
                              Added by: {expense.created_by}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                {/* Summary Card */}
                <Card className="shadow-md border-2" style={{ borderColor: '#F9B233', backgroundColor: '#FEF3C7' }}>
                  <CardContent className="pt-4">
                    <h4 className="mb-3" style={{ color: '#F9B233' }}>Summary for {selectedExpenseItem.itemName}</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Total Entries</p>
                        <p className="text-xl" style={{ color: '#1E293B' }}>{selectedExpenseItem.expenses.length}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>Cash Paid</p>
                        <p className="text-xl" style={{ color: '#F9B233' }}>
                          ₹{selectedExpenseItem.expenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: '#64748B' }}>UPI Paid</p>
                        <p className="text-xl" style={{ color: '#F9B233' }}>
                          ₹{selectedExpenseItem.expenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0)}
                        </p>
                      </div>
                      <div className="col-span-2 pt-2 border-t" style={{ borderColor: '#F9B233' }}>
                        <p className="text-xs" style={{ color: '#64748B' }}>Total Expense</p>
                        <p className="text-2xl" style={{ color: '#F9B233' }}>
                          ₹{selectedExpenseItem.expenses.reduce((sum, e) => sum + e.amount, 0)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                <p>No expense entries found for this item</p>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
