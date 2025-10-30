import React, { useState, useMemo } from 'react';
import { Download, Filter, Calendar as CalendarIcon, IndianRupee, Receipt, X, Settings2, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { useApp } from '../../context/AppContext';
import { AdminHeader } from '../layout/AdminHeader';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

interface ReportsProps {
  onLogout?: () => void;
  onNavigate?: (screen: string) => void;
}

export function Reports({ onLogout, onNavigate }: ReportsProps) {
  const { bookings, expenses, games, users, currentUser } = useApp();
  
  // Filter states
  const [activeTab, setActiveTab] = useState<'bookings' | 'expenses'>('bookings');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedGame, setSelectedGame] = useState<string>('all');
  const [selectedStaff, setSelectedStaff] = useState<string>('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [bookingStatus, setBookingStatus] = useState<string>('all');
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);

  // Temporary filter states for the dialog
  const [tempDateFrom, setTempDateFrom] = useState('');
  const [tempDateTo, setTempDateTo] = useState('');
  const [tempSelectedGame, setTempSelectedGame] = useState<string>('all');
  const [tempSelectedStaff, setTempSelectedStaff] = useState<string>('all');
  const [tempMinAmount, setTempMinAmount] = useState('');
  const [tempMaxAmount, setTempMaxAmount] = useState('');
  const [tempBookingStatus, setTempBookingStatus] = useState<string>('all');

  // Get all staff members from users list
  const staffMembers = useMemo(() => {
    return users
      .filter(u => u.role === 'staff')
      .map(u => u.name)
      .sort();
  }, [users]);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      // Date filter
      if (dateFrom && booking.date < dateFrom) return false;
      if (dateTo && booking.date > dateTo) return false;
      
      // Game filter
      if (selectedGame !== 'all' && booking.gameId !== selectedGame) return false;
      
      // Staff filter
      if (selectedStaff !== 'all' && booking.createdBy !== selectedStaff) return false;
      
      // Amount filter
      if (minAmount && booking.amount < parseFloat(minAmount)) return false;
      if (maxAmount && booking.amount > parseFloat(maxAmount)) return false;
      
      // Status filter
      if (bookingStatus !== 'all' && booking.status !== bookingStatus) return false;
      
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [bookings, dateFrom, dateTo, selectedGame, selectedStaff, minAmount, maxAmount, bookingStatus]);

  // Filter expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Date filter
      if (dateFrom && expense.date < dateFrom) return false;
      if (dateTo && expense.date > dateTo) return false;
      
      // Game filter (if expense is linked to a game)
      if (selectedGame !== 'all' && expense.gameId !== selectedGame) return false;
      
      // Staff filter
      if (selectedStaff !== 'all' && expense.createdBy !== selectedStaff) return false;
      
      // Amount filter
      if (minAmount && expense.amount < parseFloat(minAmount)) return false;
      if (maxAmount && expense.amount > parseFloat(maxAmount)) return false;
      
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, dateFrom, dateTo, selectedGame, selectedStaff, minAmount, maxAmount]);

  // Open filter dialog and sync temp values
  const openFilterDialog = () => {
    setTempDateFrom(dateFrom);
    setTempDateTo(dateTo);
    setTempSelectedGame(selectedGame);
    setTempSelectedStaff(selectedStaff);
    setTempMinAmount(minAmount);
    setTempMaxAmount(maxAmount);
    setTempBookingStatus(bookingStatus);
    setFilterDialogOpen(true);
  };

  // Apply filters
  const applyFilters = () => {
    setDateFrom(tempDateFrom);
    setDateTo(tempDateTo);
    setSelectedGame(tempSelectedGame);
    setSelectedStaff(tempSelectedStaff);
    setMinAmount(tempMinAmount);
    setMaxAmount(tempMaxAmount);
    setBookingStatus(tempBookingStatus);
    setFilterDialogOpen(false);
  };

  // Clear filters in dialog
  const clearFiltersInDialog = () => {
    setTempDateFrom('');
    setTempDateTo('');
    setTempSelectedGame('all');
    setTempSelectedStaff('all');
    setTempMinAmount('');
    setTempMaxAmount('');
    setTempBookingStatus('all');
  };

  // Reset filters completely
  const resetFilters = () => {
    setDateFrom('');
    setDateTo('');
    setSelectedGame('all');
    setSelectedStaff('all');
    setMinAmount('');
    setMaxAmount('');
    setBookingStatus('all');
  };

  // Export to Excel - Consolidated report with all sections
  const exportToExcel = () => {
    // Debug logging
    console.log('📊 Export Excel - Debug Info:');
    console.log('Total bookings in context:', bookings.length);
    console.log('Total expenses in context:', expenses.length);
    console.log('Filtered bookings:', filteredBookings.length);
    console.log('Filtered expenses:', filteredExpenses.length);
    console.log('Current user:', currentUser);
    
    if (filteredBookings.length === 0 && filteredExpenses.length === 0) {
      if (bookings.length === 0 && expenses.length === 0) {
        alert('No data loaded. This may indicate a tenant_id issue.\n\nPlease ensure your user account has a valid tenant_id in the database.\n\nCheck browser console for details.');
        console.error('⚠️ EXPORT ERROR: No data in context. Possible causes:');
        console.error('1. User tenant_id is not set in database');
        console.error('2. Data not loaded properly');
        console.error('3. Database connection issue');
      } else {
        alert('No data matches the current filters.\n\nTry clearing filters or selecting different options.');
      }
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Calculate totals for summary
    const totalIncomeCash = filteredBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const totalIncomeUPI = filteredBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const totalIncome = filteredBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const totalExpensesCash = filteredExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const totalExpensesUPI = filteredExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Create comprehensive summary sheet
    const filterSummary = [
      ['Complete Report - All Sections'],
      ['Generated On', format(new Date(), 'MMM dd, yyyy HH:mm')],
      [''],
      ['Applied Filters'],
      ['Date From', dateFrom ? format(new Date(dateFrom), 'MMM dd, yyyy') : 'All'],
      ['Date To', dateTo ? format(new Date(dateTo), 'MMM dd, yyyy') : 'All'],
      ['Game', selectedGame !== 'all' ? games.find(g => g.id === selectedGame)?.name || 'All' : 'All'],
      ['Staff', selectedStaff !== 'all' ? selectedStaff : 'All'],
      ['Min Amount', minAmount || 'N/A'],
      ['Max Amount', maxAmount || 'N/A'],
      ['Status', bookingStatus !== 'all' ? bookingStatus : 'All'],
      [''],
      ['INCOME SUMMARY'],
      ['Total Bookings', filteredBookings.length.toString()],
      ['Income - Cash', `₹${totalIncomeCash}`],
      ['Income - UPI', `₹${totalIncomeUPI}`],
      ['Total Income', `₹${totalIncome}`],
      [''],
      ['EXPENSES SUMMARY'],
      ['Total Expenses', filteredExpenses.length.toString()],
      ['Expenses - Cash', `₹${totalExpensesCash}`],
      ['Expenses - UPI', `₹${totalExpensesUPI}`],
      ['Total Expenses', `₹${totalExpenses}`],
      [''],
      ['OVERALL SUMMARY'],
      ['Net Cash Flow', `₹${totalIncomeCash - totalExpensesCash}`],
      ['Net UPI Flow', `₹${totalIncomeUPI - totalExpensesUPI}`],
      ['Net Total', `₹${totalIncome - totalExpenses}`],
    ];

    const summaryWs = XLSX.utils.aoa_to_sheet(filterSummary);
    XLSX.utils.book_append_sheet(workbook, summaryWs, 'Summary');

    // Create Income/Bookings sheet
    if (filteredBookings.length > 0) {
      const bookingsData = filteredBookings.map(booking => ({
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
        'Created By': booking.createdBy,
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

    // Create Expenses sheet
    if (filteredExpenses.length > 0) {
      const expensesData = filteredExpenses.map(expense => ({
        'Date': format(new Date(expense.date), 'MMM dd, yyyy'),
        'Item': expense.item,
        'Sport/Game': expense.sport || expense.gameName || 'General',
        'Cash (₹)': expense.cash_amount || 0,
        'UPI (₹)': expense.upi_amount || 0,
        'Total Amount (₹)': expense.amount,
        'Notes': expense.notes || '',
        'Created By': expense.createdBy,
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

    // Generate filename with date range if applied
    let fileName = 'complete_report';
    if (dateFrom && dateTo) {
      fileName += `_${format(new Date(dateFrom), 'yyyy-MM-dd')}_to_${format(new Date(dateTo), 'yyyy-MM-dd')}`;
    } else if (dateFrom) {
      fileName += `_from_${format(new Date(dateFrom), 'yyyy-MM-dd')}`;
    } else if (dateTo) {
      fileName += `_until_${format(new Date(dateTo), 'yyyy-MM-dd')}`;
    } else {
      fileName += `_${format(new Date(), 'yyyy-MM-dd')}`;
    }
    fileName += '.xlsx';
    
    XLSX.writeFile(workbook, fileName);
  };

  // Export to PDF - Consolidated report with all sections (HTML-based for printing)
  const exportToPDF = () => {
    // Debug logging
    console.log('📄 Export PDF - Debug Info:');
    console.log('Total bookings in context:', bookings.length);
    console.log('Total expenses in context:', expenses.length);
    console.log('Filtered bookings:', filteredBookings.length);
    console.log('Filtered expenses:', filteredExpenses.length);
    console.log('Current user:', currentUser);
    
    if (filteredBookings.length === 0 && filteredExpenses.length === 0) {
      if (bookings.length === 0 && expenses.length === 0) {
        alert('No data loaded. This may indicate a tenant_id issue.\n\nPlease ensure your user account has a valid tenant_id in the database.\n\nCheck browser console for details.');
        console.error('⚠️ EXPORT ERROR: No data in context. Possible causes:');
        console.error('1. User tenant_id is not set in database');
        console.error('2. Data not loaded properly');
        console.error('3. Database connection issue');
      } else {
        alert('No data matches the current filters.\n\nTry clearing filters or selecting different options.');
      }
      return;
    }

    // Calculate totals
    const totalIncomeCash = filteredBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const totalIncomeUPI = filteredBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const totalIncome = filteredBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const totalExpensesCash = filteredExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const totalExpensesUPI = filteredExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Create HTML content for PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Complete Report - All Sections</title>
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
          <h1>Complete Report - All Sections</h1>
          <p>Generated on ${format(new Date(), 'MMM dd, yyyy HH:mm')}</p>
        </div>

        <div class="filters">
          <h3>Applied Filters</h3>
          <p><strong>Date Range:</strong> ${dateFrom ? format(new Date(dateFrom), 'MMM dd, yyyy') : 'All'} - ${dateTo ? format(new Date(dateTo), 'MMM dd, yyyy') : 'All'}</p>
          <p><strong>Game:</strong> ${selectedGame !== 'all' ? games.find(g => g.id === selectedGame)?.name || 'All' : 'All'}</p>
          <p><strong>Staff:</strong> ${selectedStaff !== 'all' ? selectedStaff : 'All'}</p>
          ${minAmount ? `<p><strong>Min Amount:</strong> ₹${minAmount}</p>` : ''}
          ${maxAmount ? `<p><strong>Max Amount:</strong> ₹${maxAmount}</p>` : ''}
          ${bookingStatus !== 'all' ? `<p><strong>Status:</strong> ${bookingStatus}</p>` : ''}
          <p><strong>Total Bookings:</strong> ${filteredBookings.length}</p>
          <p><strong>Total Expenses:</strong> ${filteredExpenses.length}</p>
        </div>
    `;

    // Add Income/Bookings Section
    if (filteredBookings.length > 0) {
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
                <th>Created By</th>
              </tr>
            </thead>
            <tbody>
      `;

      filteredBookings.forEach(booking => {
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
                <td>${booking.createdBy}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-income">
            <h3>Income Summary</h3>
            <p><strong>Total Bookings:</strong> ${filteredBookings.length}</p>
            <p><strong>Total Cash:</strong> ₹${totalIncomeCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalIncomeUPI}</p>
            <p><strong>Total Revenue:</strong> ₹${totalIncome}</p>
          </div>
        </div>
      `;
    }

    // Add Expenses Section
    if (filteredExpenses.length > 0) {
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
                <th>Created By</th>
              </tr>
            </thead>
            <tbody>
      `;

      filteredExpenses.forEach(expense => {
        htmlContent += `
              <tr>
                <td>${format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                <td>${expense.item}</td>
                <td>${expense.sport || expense.gameName || 'General'}</td>
                <td>₹${expense.cash_amount || 0}</td>
                <td>₹${expense.upi_amount || 0}</td>
                <td>₹${expense.amount}</td>
                <td>${expense.notes || '-'}</td>
                <td>${expense.createdBy}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-expenses">
            <h3>Expenses Summary</h3>
            <p><strong>Total Expenses:</strong> ${filteredExpenses.length}</p>
            <p><strong>Total Cash:</strong> ₹${totalExpensesCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalExpensesUPI}</p>
            <p><strong>Total Expenses:</strong> ₹${totalExpenses}</p>
          </div>
        </div>
      `;
    }

    // Add Overall Summary Section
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
    let fileName = 'complete_report';
    if (dateFrom && dateTo) {
      fileName += `_${format(new Date(dateFrom), 'yyyy-MM-dd')}_to_${format(new Date(dateTo), 'yyyy-MM-dd')}`;
    } else if (dateFrom) {
      fileName += `_from_${format(new Date(dateFrom), 'yyyy-MM-dd')}`;
    } else if (dateTo) {
      fileName += `_until_${format(new Date(dateTo), 'yyyy-MM-dd')}`;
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
      alert('PDF HTML file downloaded. Open it in your browser and use Print to PDF option to save as PDF.');
    }, 100);
  };

  // ADMIN UNRESTRICTED EXPORT - Export ALL data (bypasses all filters)
  const exportAllDataToExcel = () => {
    console.log('👑 ADMIN EXPORT - Exporting ALL data (unrestricted)');
    console.log('Total bookings available:', bookings.length);
    console.log('Total expenses available:', expenses.length);
    console.log('Current user role:', currentUser?.role);

    if (!currentUser || currentUser.role !== 'super_admin') {
      alert('This feature is only available for Admin users.');
      return;
    }

    if (bookings.length === 0 && expenses.length === 0) {
      alert('No data available to export.\\n\\nPlease ensure data is loaded properly.');
      console.error('⚠️ ADMIN EXPORT ERROR: No data in context');
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Use ALL bookings and expenses (no filters)
    const allBookings = bookings.filter(b => b.status === 'completed');
    const allExpenses = expenses;

    // Calculate totals for ALL data
    const totalIncomeCash = allBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const totalIncomeUPI = allBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const totalIncome = allBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const totalExpensesCash = allExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const totalExpensesUPI = allExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const totalExpenses = allExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Get unique staff members from the data
    const staffInBookings = new Set(allBookings.map(b => b.createdBy));
    const staffInExpenses = new Set(allExpenses.map(e => e.createdBy));
    const allStaff = new Set([...staffInBookings, ...staffInExpenses]);

    // Create comprehensive summary sheet
    const filterSummary = [
      ['ADMIN EXPORT - Complete Data (All Users/Staff/Employees)'],
      ['Exported By', currentUser.name],
      ['Generated On', format(new Date(), 'MMM dd, yyyy HH:mm')],
      ['Export Type', 'UNRESTRICTED - All Records'],
      [''],
      ['DATA COVERAGE'],
      ['All Staff/Users Included', Array.from(allStaff).join(', ')],
      ['Total Bookings', allBookings.length.toString()],
      ['Total Expenses', allExpenses.length.toString()],
      [''],
      ['INCOME SUMMARY (ALL USERS)'],
      ['Total Completed Bookings', allBookings.length.toString()],
      ['Income - Cash', `₹${totalIncomeCash}`],
      ['Income - UPI', `₹${totalIncomeUPI}`],
      ['Total Income', `₹${totalIncome}`],
      [''],
      ['EXPENSES SUMMARY (ALL USERS)'],
      ['Total Expenses', allExpenses.length.toString()],
      ['Expenses - Cash', `₹${totalExpensesCash}`],
      ['Expenses - UPI', `₹${totalExpensesUPI}`],
      ['Total Expenses', `₹${totalExpenses}`],
      [''],
      ['OVERALL SUMMARY'],
      ['Net Cash Flow', `₹${totalIncomeCash - totalExpensesCash}`],
      ['Net UPI Flow', `₹${totalIncomeUPI - totalExpensesUPI}`],
      ['Net Total', `₹${totalIncome - totalExpenses}`],
    ];

    const summaryWs = XLSX.utils.aoa_to_sheet(filterSummary);
    XLSX.utils.book_append_sheet(workbook, summaryWs, 'Summary');

    // Create Income/Bookings sheet with ALL data
    if (allBookings.length > 0) {
      const bookingsData = allBookings
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map(booking => ({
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
          'Created By': booking.createdBy,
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

      XLSX.utils.book_append_sheet(workbook, bookingsWs, 'Income (All Users)');
    }

    // Create Expenses sheet with ALL data
    if (allExpenses.length > 0) {
      const expensesData = allExpenses
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map(expense => ({
          'Date': format(new Date(expense.date), 'MMM dd, yyyy'),
          'Item': expense.item,
          'Sport/Game': expense.gameName || 'General',
          'Cash (₹)': expense.cash_amount || 0,
          'UPI (₹)': expense.upi_amount || 0,
          'Total Amount (₹)': expense.amount,
          'Notes': expense.notes || '',
          'Created By': expense.createdBy,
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

      XLSX.utils.book_append_sheet(workbook, expensesWs, 'Expenses (All Users)');
    }

    // Generate filename
    const fileName = `admin_complete_export_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.xlsx`;
    
    XLSX.writeFile(workbook, fileName);
    console.log('✅ Admin export completed:', fileName);
  };

  // ADMIN UNRESTRICTED PDF EXPORT
  const exportAllDataToPDF = () => {
    console.log('👑 ADMIN PDF EXPORT - Exporting ALL data (unrestricted)');
    console.log('Total bookings available:', bookings.length);
    console.log('Total expenses available:', expenses.length);
    console.log('Current user role:', currentUser?.role);

    if (!currentUser || currentUser.role !== 'super_admin') {
      alert('This feature is only available for Admin users.');
      return;
    }

    if (bookings.length === 0 && expenses.length === 0) {
      alert('No data available to export.\\n\\nPlease ensure data is loaded properly.');
      console.error('⚠️ ADMIN EXPORT ERROR: No data in context');
      return;
    }

    // Use ALL bookings and expenses (no filters)
    const allBookings = bookings.filter(b => b.status === 'completed').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const allExpenses = expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Calculate totals
    const totalIncomeCash = allBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
    const totalIncomeUPI = allBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);
    const totalIncome = allBookings.reduce((sum, b) => sum + b.amount, 0);
    
    const totalExpensesCash = allExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
    const totalExpensesUPI = allExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
    const totalExpenses = allExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Get unique staff members
    const staffInBookings = new Set(allBookings.map(b => b.createdBy));
    const staffInExpenses = new Set(allExpenses.map(e => e.createdBy));
    const allStaff = new Set([...staffInBookings, ...staffInExpenses]);

    // Create HTML content for PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>ADMIN EXPORT - Complete Data</title>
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
          .admin-badge {
            display: inline-block;
            background: #F9B233;
            color: #1E293B;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: bold;
            margin-top: 10px;
          }
          .info-box {
            background: #F8FAFC;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            border-left: 4px solid #21A6C3;
          }
          .info-box h3 {
            margin: 0 0 10px 0;
            color: #64748B;
          }
          .info-box p {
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
          <h1>ADMIN EXPORT - Complete Data</h1>
          <div class="admin-badge">ALL USERS/STAFF/EMPLOYEES</div>
          <p><strong>Exported By:</strong> ${currentUser.name}</p>
          <p>Generated on ${format(new Date(), 'MMM dd, yyyy HH:mm')}</p>
        </div>

        <div class="info-box">
          <h3>Export Information</h3>
          <p><strong>Export Type:</strong> UNRESTRICTED - All Records</p>
          <p><strong>Staff/Users Included:</strong> ${Array.from(allStaff).join(', ')}</p>
          <p><strong>Total Bookings:</strong> ${allBookings.length}</p>
          <p><strong>Total Expenses:</strong> ${allExpenses.length}</p>
        </div>
    `;

    // Add Income/Bookings Section
    if (allBookings.length > 0) {
      htmlContent += `
        <div class="section">
          <h2>1. Income / Bookings (All Users)</h2>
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
                <th>Created By</th>
              </tr>
            </thead>
            <tbody>
      `;

      allBookings.forEach(booking => {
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
                <td>${booking.createdBy}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-income">
            <h3>Income Summary (All Users)</h3>
            <p><strong>Total Bookings:</strong> ${allBookings.length}</p>
            <p><strong>Total Cash:</strong> ₹${totalIncomeCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalIncomeUPI}</p>
            <p><strong>Total Revenue:</strong> ₹${totalIncome}</p>
          </div>
        </div>
      `;
    }

    // Add Expenses Section
    if (allExpenses.length > 0) {
      htmlContent += `
        <div class="section">
          <h2>2. Expenses (All Users)</h2>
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
                <th>Created By</th>
              </tr>
            </thead>
            <tbody>
      `;

      allExpenses.forEach(expense => {
        htmlContent += `
              <tr>
                <td>${format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                <td>${expense.item}</td>
                <td>${expense.gameName || 'General'}</td>
                <td>₹${expense.cash_amount || 0}</td>
                <td>₹${expense.upi_amount || 0}</td>
                <td>₹${expense.amount}</td>
                <td>${expense.notes || '-'}</td>
                <td>${expense.createdBy}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>

          <div class="summary summary-expenses">
            <h3>Expenses Summary (All Users)</h3>
            <p><strong>Total Expenses:</strong> ${allExpenses.length}</p>
            <p><strong>Total Cash:</strong> ₹${totalExpensesCash}</p>
            <p><strong>Total UPI:</strong> ₹${totalExpensesUPI}</p>
            <p><strong>Total Expenses:</strong> ₹${totalExpenses}</p>
          </div>
        </div>
      `;
    }

    // Add Overall Summary Section
    htmlContent += `
        <div class="section">
          <h2>3. Overall Summary (All Users)</h2>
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
          <p>Admin Export - Game Village Staff App</p>
          <p>All users, staff, and employees included</p>
        </div>
      </body>
      </html>
    `;

    // Create a Blob and download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    const fileName = `admin_complete_export_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.html`;
    
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Show message to user
    setTimeout(() => {
      alert('Admin PDF HTML file downloaded. Open it in your browser and use Print to PDF option (Ctrl+P or Cmd+P) to save as PDF.');
    }, 100);
    console.log('✅ Admin PDF export completed:', fileName);
  };

  const activeFiltersCount = [
    dateFrom,
    dateTo,
    selectedGame !== 'all',
    selectedStaff !== 'all',
    minAmount,
    maxAmount,
    bookingStatus !== 'all'
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <AdminHeader
        title="Reports & Analytics"
        subtitle="View, filter, and export data"
        onLogout={onLogout}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* View Selector - Bookings or Expenses */}
        <Card className="shadow-md border-0">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={activeTab === 'bookings' ? 'default' : 'outline'}
                onClick={() => setActiveTab('bookings')}
                className="w-full"
                style={activeTab === 'bookings' ? { backgroundColor: '#21A6C3' } : {}}
              >
                <CalendarIcon className="h-4 w-4 mr-2" />
                Bookings
              </Button>
              <Button
                variant={activeTab === 'expenses' ? 'default' : 'outline'}
                onClick={() => setActiveTab('expenses')}
                className="w-full"
                style={activeTab === 'expenses' ? { backgroundColor: '#F9B233' } : {}}
              >
                <Receipt className="h-4 w-4 mr-2" />
                Expenses
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* View Edit History Button */}
        <Button 
          className="w-full shadow-md" 
          variant="outline"
          onClick={() => onNavigate?.('edit-history')}
          style={{ borderColor: '#21A6C3', color: '#21A6C3' }}
        >
          <History className="mr-2 h-4 w-4" />
          View Edit History
        </Button>

        {/* ADMIN UNRESTRICTED EXPORT - Export ALL Data */}
        {currentUser?.role === 'super_admin' && (
          <Card className="shadow-md border-2" style={{ borderColor: '#F9B233' }}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Badge style={{ backgroundColor: '#F9B233', color: '#1E293B' }}>
                  ADMIN
                </Badge>
                <span>Export All Data (Unrestricted)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm" style={{ color: '#64748B' }}>
                Export <strong>ALL</strong> bookings and expenses from <strong>all users, staff, and employees</strong> — no filters applied.
              </p>
              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  style={{ backgroundColor: '#22C55E' }}
                  onClick={exportAllDataToExcel}
                  disabled={bookings.length === 0 && expenses.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Excel (All Data)
                  <span className="ml-2 opacity-75">
                    ({bookings.length + expenses.length})
                  </span>
                </Button>
                <Button
                  className="flex-1"
                  style={{ backgroundColor: '#F9B233' }}
                  onClick={exportAllDataToPDF}
                  disabled={bookings.length === 0 && expenses.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  PDF (All Data)
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter and Export Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Filter Button with Dialog */}
          <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 sm:flex-initial"
                onClick={openFilterDialog}
                style={{ borderColor: '#21A6C3', color: '#21A6C3' }}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="ml-2" style={{ backgroundColor: '#21A6C3' }}>
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Settings2 className="h-5 w-5" style={{ color: '#21A6C3' }} />
                  Filter Options
                </DialogTitle>
                <DialogDescription>
                  Set your filter criteria to refine the {activeTab} data
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Date Range Filter Group */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderBottomColor: '#E2E8F0' }}>
                    <CalendarIcon className="h-4 w-4" style={{ color: '#64748B' }} />
                    <Label className="text-sm" style={{ color: '#1E293B' }}>Date Range</Label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateFrom" className="text-sm" style={{ color: '#64748B' }}>
                        From Date
                      </Label>
                      <Input
                        id="dateFrom"
                        type="date"
                        value={tempDateFrom}
                        onChange={(e) => setTempDateFrom(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateTo" className="text-sm" style={{ color: '#64748B' }}>
                        To Date
                      </Label>
                      <Input
                        id="dateTo"
                        type="date"
                        value={tempDateTo}
                        onChange={(e) => setTempDateTo(e.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Category Filters Group */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderBottomColor: '#E2E8F0' }}>
                    <Filter className="h-4 w-4" style={{ color: '#64748B' }} />
                    <Label className="text-sm" style={{ color: '#1E293B' }}>Category Filters</Label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="game" className="text-sm" style={{ color: '#64748B' }}>
                        Game
                      </Label>
                      <Select value={tempSelectedGame} onValueChange={setTempSelectedGame}>
                        <SelectTrigger id="game" className="w-full">
                          <SelectValue placeholder="All Games" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Games</SelectItem>
                          {games.map(game => (
                            <SelectItem key={game.id} value={game.id}>
                              {game.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="staff" className="text-sm" style={{ color: '#64748B' }}>
                        Staff Member
                      </Label>
                      <Select value={tempSelectedStaff} onValueChange={setTempSelectedStaff}>
                        <SelectTrigger id="staff" className="w-full">
                          <SelectValue placeholder="All Staff" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Staff</SelectItem>
                          {staffMembers.map(staff => (
                            <SelectItem key={staff} value={staff}>
                              {staff}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {activeTab === 'bookings' && (
                      <div className="space-y-2">
                        <Label htmlFor="status" className="text-sm" style={{ color: '#64748B' }}>
                          Status
                        </Label>
                        <Select value={tempBookingStatus} onValueChange={setTempBookingStatus}>
                          <SelectTrigger id="status" className="w-full">
                            <SelectValue placeholder="All Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Amount Range Filter Group */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderBottomColor: '#E2E8F0' }}>
                    <IndianRupee className="h-4 w-4" style={{ color: '#64748B' }} />
                    <Label className="text-sm" style={{ color: '#1E293B' }}>Amount Range</Label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="minAmount" className="text-sm" style={{ color: '#64748B' }}>
                        Minimum Amount (₹)
                      </Label>
                      <Input
                        id="minAmount"
                        type="number"
                        inputMode="decimal"
                        placeholder="0"
                        value={tempMinAmount}
                        onChange={(e) => setTempMinAmount(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxAmount" className="text-sm" style={{ color: '#64748B' }}>
                        Maximum Amount (₹)
                      </Label>
                      <Input
                        id="maxAmount"
                        type="number"
                        inputMode="decimal"
                        placeholder="No limit"
                        value={tempMaxAmount}
                        onChange={(e) => setTempMaxAmount(e.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  onClick={clearFiltersInDialog}
                  className="w-full sm:w-auto"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
                <Button
                  onClick={applyFilters}
                  className="w-full sm:w-auto"
                  style={{ backgroundColor: '#21A6C3' }}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Apply Filters
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm" style={{ color: '#64748B' }}>
                {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8"
              >
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>
          )}

          {/* Export Buttons (Filtered Data) */}
          <div className="flex gap-2 flex-1 sm:flex-initial sm:ml-auto">
            <Button
              className="flex-1"
              style={{ backgroundColor: '#22C55E' }}
              onClick={exportToExcel}
              disabled={(activeTab === 'bookings' ? filteredBookings : filteredExpenses).length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Excel (Filtered)</span>
              <span className="sm:hidden">Excel</span>
              <span className="ml-2 opacity-75 hidden sm:inline">
                ({activeTab === 'bookings' ? filteredBookings.length : filteredExpenses.length})
              </span>
            </Button>
            <Button
              className="flex-1"
              style={{ backgroundColor: '#F9B233' }}
              onClick={exportToPDF}
              disabled={(activeTab === 'bookings' ? filteredBookings : filteredExpenses).length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">PDF (Filtered)</span>
              <span className="sm:hidden">PDF</span>
            </Button>
          </div>
        </div>

        {/* Results Header */}
        <Card className="shadow-md border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg" style={{ color: '#1E293B' }}>
                {activeTab === 'bookings' ? 'Bookings List' : 'Expenses List'}
              </h2>
              <span className="text-sm" style={{ color: '#64748B' }}>
                {activeTab === 'bookings' ? filteredBookings.length : filteredExpenses.length} results
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Data List */}
        <div className="space-y-3">
          {activeTab === 'bookings' ? (
            filteredBookings.length === 0 ? (
              <Card className="shadow-md border-0">
                <CardContent className="py-12 text-center">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                  <p className="text-sm sm:text-base mb-2" style={{ color: '#94A3B8' }}>
                    No bookings found matching your filters
                  </p>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFilters}
                      className="mt-3"
                    >
                      Clear Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredBookings.map((booking) => {
                const game = games.find(g => g.id === booking.gameId);
                return (
                  <CompletedBookingCard
                    key={booking.id}
                    booking={booking}
                    gameIcon={game?.icon}
                  />
                );
              })
            )
          ) : (
            filteredExpenses.length === 0 ? (
              <Card className="shadow-md border-0">
                <CardContent className="py-12 text-center">
                  <Receipt className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                  <p className="text-sm sm:text-base mb-2" style={{ color: '#94A3B8' }}>
                    No expenses found matching your filters
                  </p>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFilters}
                      className="mt-3"
                    >
                      Clear Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredExpenses.map((expense) => {
                const game = expense.gameId ? games.find(g => g.id === expense.gameId) : null;
                return (
                  <Card key={expense.id} className="shadow-md border-0 hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <p style={{ color: '#1E293B' }}>{expense.item}</p>
                            <p className="text-lg sm:text-xl flex-shrink-0 ml-3" style={{ color: '#F9B233' }}>₹{expense.amount}</p>
                          </div>
                          {expense.gameName && (
                            <div className="flex items-center gap-2 mb-2">
                              {game && (
                                <div className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#E0F2F7' }}>
                                  <GameIcon icon={game.icon} size="sm" />
                                </div>
                              )}
                              <p className="text-sm" style={{ color: '#64748B' }}>{expense.gameName}</p>
                            </div>
                          )}
                          {expense.notes && (
                            <p className="text-sm" style={{ color: '#64748B' }}>{expense.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 border-t text-xs sm:text-sm" style={{ borderTopColor: '#E2E8F0', color: '#64748B' }}>
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>{format(new Date(expense.date), 'MMM dd, yyyy')}</span>
                        </div>
                        <div>
                          by {expense.createdBy}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )
          )}
        </div>
      </div>
    </div>
  );
}
