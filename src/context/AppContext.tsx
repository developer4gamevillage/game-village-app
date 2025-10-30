import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../lib/services/auth.service';
import { gamesService } from '../lib/services/games.service';
import { bookingsService } from '../lib/services/bookings.service';
import { expensesService } from '../lib/services/expenses.service';

export interface Game {
  id: string;
  name: string;
  durations: number[];
  pricePerSlot: { [key: number]: number };
  icon: string;
  isActive: boolean;
}

export interface Booking {
  id: string;
  gameId: string;
  gameName: string;
  startTime: string;
  endTime: string;
  duration: number;
  amount: number;
  date: string;
  createdBy: string;
  status: 'active' | 'completed';
  actualStartTime?: string;
  gameIcon?: string;
  customerName?: string;
  customerPhone?: string;
  payment_status?: 'paid' | 'not_paid';
  cash_amount?: number;
  upi_amount?: number;
}

export interface Expense {
  id: string;
  gameId?: string;
  gameName?: string;
  gameIcon?: string;
  item: string;
  amount: number;
  notes?: string;
  date: string;
  createdBy: string;
  cash_amount?: number;
  upi_amount?: number;
}

export interface User {
  id: string;
  name: string;
  role: 'super_admin' | 'staff';
  pin: string;
  mobile?: string;
  isActive: boolean;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  tenantId: string | null;
  setTenantId: (tenantId: string | null) => void;
  games: Game[];
  setGames: (games: Game[]) => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdBy'>) => Promise<void>;
  updateBooking: (id: string, booking: Partial<Omit<Booking, 'id' | 'createdBy'>>) => Promise<void>;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdBy'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Omit<Expense, 'id' | 'createdBy'>>) => Promise<void>;
  users: User[];
  setUsers: (users: User[]) => void;
  addGame: (game: Omit<Game, 'id'>) => Promise<void>;
  updateGame: (id: string, game: Partial<Game>) => Promise<void>;
  deleteGame: (id: string) => Promise<void>;
  loading: boolean;
  refreshData: () => Promise<void>;
  dbError: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Convert Supabase format to App format
  const convertSupabaseGame = (game: any): Game => ({
    id: game.id,
    name: game.name,
    durations: game.durations,
    pricePerSlot: game.pricing,
    icon: game.icon,
    isActive: game.isActive,
  });

  const convertSupabaseBooking = (booking: any): Booking => {
    // Use actual_start_time from database if available
    let actualStartTime: string | undefined;
    if (booking.actual_start_time) {
      // Use the stored actual start time from database
      actualStartTime = booking.actual_start_time;
    } else if (booking.status === 'ongoing') {
      // TEMPORARY FALLBACK: If actual_start_time column doesn't exist yet (pre-migration),
      // calculate from date + startTime for active bookings
      // This allows the app to work before SQL migration is run
      if (booking.date && booking.startTime) {
        const dateTimeStr = `${booking.date}T${booking.startTime}:00`;
        actualStartTime = new Date(dateTimeStr).toISOString();
        console.warn('⚠️ Using fallback for actualStartTime. Please run SQL migration to add actual_start_time column.');
      }
    }
    
    return {
      id: booking.id,
      gameId: booking.gameId,
      gameName: booking.gameName,
      gameIcon: booking.gameIcon,
      startTime: booking.startTime,
      endTime: booking.endTime || '',
      duration: booking.duration,
      amount: booking.amount,
      date: booking.date,
      createdBy: booking.staffName,
      status: booking.status === 'ongoing' ? 'active' : 'completed',
      actualStartTime,
      customerName: booking.customer_name,
      customerPhone: booking.customer_phone,
      payment_status: booking.payment_status,
      cash_amount: booking.cash_amount,
      upi_amount: booking.upi_amount,
    };
  };

  const convertSupabaseExpense = (expense: any): Expense => ({
    id: expense.id,
    gameId: expense.gameId,
    gameName: expense.gameName,
    gameIcon: expense.gameIcon,
    item: expense.item,
    amount: expense.amount,
    notes: expense.description,
    date: expense.date,
    createdBy: expense.staffName,
    cash_amount: expense.cash_amount,
    upi_amount: expense.upi_amount,
  });

  const convertSupabaseUser = (user: any): User => ({
    id: user.id,
    name: user.name,
    role: user.role === 'admin' ? 'super_admin' : 'staff',
    pin: user.pin,
    isActive: user.isActive,
  });

  // Load all data from Supabase
  const loadData = async () => {
    try {
      setLoading(true);
      setDbError(null);

      console.log('🔄 Loading data from Supabase...');
      console.log('🔑 Current tenant_id:', tenantId);

      // Skip data loading for Super Admin (they have their own queries)
      if (tenantId === 'super_admin') {
        console.log('👑 Super Admin - skipping regular data load');
        setLoading(false);
        return;
      }

      // For Admin/Staff, load data filtered by tenant_id
      if (!tenantId) {
        // Only show critical error if user is logged in but missing tenant_id
        // (Don't show during initial load before login)
        if (currentUser) {
          console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
          console.error('⚠️ CRITICAL: No tenant_id set for current user!');
          console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
          console.error('');
          console.error('WHAT THIS MEANS:');
          console.error('Your user account is missing a tenant_id in the database.');
          console.error('Without tenant_id, no data can be loaded or displayed.');
          console.error('');
          console.error('HOW TO FIX:');
          console.error('1. Check database - users table');
          console.error('2. Ensure this user has a valid tenant_id');
          console.error('3. For Admin users: tenant_id should match sports_centers.tenant_id');
          console.error('4. For Staff users: tenant_id should match their center');
          console.error('');
          console.error('SQL Query to check:');
          console.error(`SELECT id, name, username, role, tenant_id FROM users WHERE username = '${currentUser.username || currentUser.name}';`);
          console.error('');
          console.error('Current user info:', currentUser);
          console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        } else {
          console.log('⏳ No tenant_id set - waiting for user login');
        }
        setLoading(false);
        return;
      }

      // Try to load games first to check database connectivity
      const gamesData = await gamesService.getAllGames(tenantId);
      console.log('✅ Games loaded:', gamesData.length);
      setGames(gamesData.map(convertSupabaseGame));

      // Load other data
      const bookingsData = await bookingsService.getAllBookings(tenantId);
      console.log('✅ Bookings loaded:', bookingsData.length);
      setBookings(bookingsData.map(convertSupabaseBooking));

      const expensesData = await expensesService.getAllExpenses(tenantId);
      console.log('✅ Expenses loaded:', expensesData.length);
      setExpenses(expensesData.map(convertSupabaseExpense));

      const usersData = await authService.getAllUsers(tenantId);
      console.log('✅ Users loaded:', usersData.length);
      setUsers(usersData.map(convertSupabaseUser));

      console.log('✅ All data loaded successfully!');
    } catch (error: any) {
      console.error('❌ Error loading data from Supabase:', error);
      
      // Check if it's a table not found error (database not set up)
      if (error?.code === 'PGRST205' || error?.message?.includes('Could not find the table')) {
        console.log('🔧 Database tables not found (PGRST205) - showing setup screen');
        setDbError('DATABASE_NOT_SETUP');
      } else {
        console.log('❌ Unknown database error:', error);
        setDbError('UNKNOWN_ERROR');
      }
    } finally {
      setLoading(false);
    }
  };

  // Refresh data function
  const refreshData = async () => {
    await loadData();
  };

  // Initial load when tenant changes
  useEffect(() => {
    console.log('🚀 AppContext - tenant changed, loading data for tenant:', tenantId);
    loadData();
  }, [tenantId]);

  // Set up real-time subscriptions for bookings
  useEffect(() => {
    if (!tenantId || tenantId === 'super_admin') {
      return;
    }

    const channel = bookingsService.subscribeToBookings(async (payload) => {
      // Reload bookings when changes occur (filtered by tenant)
      const bookingsData = await bookingsService.getAllBookings(tenantId);
      setBookings(bookingsData.map(convertSupabaseBooking));
    });

    return () => {
      channel.unsubscribe();
    };
  }, [tenantId]);

  // Set up real-time subscriptions for expenses
  useEffect(() => {
    if (!tenantId || tenantId === 'super_admin') {
      return;
    }

    console.log('🔔 Setting up real-time expense subscription for tenant:', tenantId);

    const channel = expensesService.subscribeToExpenses(async (payload) => {
      console.log('📡 Expense change detected:', payload);
      // Reload expenses when changes occur (filtered by tenant)
      const expensesData = await expensesService.getAllExpenses(tenantId);
      console.log('🔄 Reloaded expenses from subscription:', expensesData.length);
      setExpenses(expensesData.map(convertSupabaseExpense));
    });

    return () => {
      console.log('🔕 Unsubscribing from expense changes');
      channel.unsubscribe();
    };
  }, [tenantId]);

  // CRUD operations
  const addBooking = async (booking: Omit<Booking, 'id' | 'createdBy'>) => {
    try {
      if (!tenantId || tenantId === 'super_admin') {
        throw new Error('Cannot add booking without valid tenant_id');
      }

      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'staff';
      
      const newBooking = await bookingsService.addBooking({
        gameId: booking.gameId,
        gameName: booking.gameName,
        gameIcon: booking.gameIcon || '',
        startTime: booking.startTime,
        endTime: booking.endTime,
        duration: booking.duration,
        amount: booking.amount,
        date: booking.date,
        status: booking.status === 'active' ? 'ongoing' : 'completed',
        staffName: userName,
        actual_start_time: booking.actualStartTime,
        customer_name: booking.customerName,
        customer_phone: booking.customerPhone,
      }, userName, userRole, tenantId);

      if (newBooking) {
        setBookings([...bookings, convertSupabaseBooking(newBooking)]);
      }
    } catch (error) {
      console.error('Error adding booking:', error);
      throw error;
    }
  };

  const updateBooking = async (id: string, bookingUpdate: Partial<Omit<Booking, 'id' | 'createdBy'>>) => {
    try {
      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'staff';
      
      const updates: any = {};
      
      if (bookingUpdate.gameId !== undefined) updates.gameId = bookingUpdate.gameId;
      if (bookingUpdate.gameName !== undefined) updates.gameName = bookingUpdate.gameName;
      if (bookingUpdate.gameIcon !== undefined) updates.gameIcon = bookingUpdate.gameIcon;
      if (bookingUpdate.startTime !== undefined) updates.startTime = bookingUpdate.startTime;
      if (bookingUpdate.endTime !== undefined) updates.endTime = bookingUpdate.endTime;
      if (bookingUpdate.duration !== undefined) updates.duration = bookingUpdate.duration;
      if (bookingUpdate.amount !== undefined) updates.amount = bookingUpdate.amount;
      if (bookingUpdate.date !== undefined) updates.date = bookingUpdate.date;
      if (bookingUpdate.status !== undefined) {
        updates.status = bookingUpdate.status === 'active' ? 'ongoing' : 'completed';
      }
      if (bookingUpdate.actualStartTime !== undefined) updates.actual_start_time = bookingUpdate.actualStartTime;
      if (bookingUpdate.customerName !== undefined) updates.customer_name = bookingUpdate.customerName;
      if (bookingUpdate.customerPhone !== undefined) updates.customer_phone = bookingUpdate.customerPhone;

      const updated = await bookingsService.updateBooking(id, updates, userName, userRole);

      if (updated) {
        setBookings(bookings.map(b => b.id === id ? convertSupabaseBooking(updated) : b));
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      throw error;
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdBy'>) => {
    try {
      console.log('═══════════════════════════════════════');
      console.log('📍 APP CONTEXT - addExpense called');
      console.log('═══════════════════════════════════════');
      
      if (!tenantId || tenantId === 'super_admin') {
        const error = new Error('Cannot add expense without valid tenant_id');
        console.error('❌ Tenant ID validation failed:', tenantId);
        throw error;
      }

      if (!currentUser) {
        const error = new Error('No current user found');
        console.error('❌ Current user validation failed');
        throw error;
      }

      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'staff';
      
      console.log('💰 Adding expense:', expense);
      console.log('🔑 Tenant ID:', tenantId);
      console.log('👤 User:', userName, '(', userRole, ')');
      
      const newExpense = await expensesService.addExpense({
        gameId: expense.gameId,
        gameName: expense.gameName,
        gameIcon: expense.gameIcon,
        item: expense.item,
        amount: expense.amount,
        description: expense.notes,
        date: expense.date,
        staffName: userName,
        cash_amount: expense.cash_amount,
        upi_amount: expense.upi_amount,
      }, userName, userRole, tenantId);

      if (newExpense) {
        console.log('✅ Expense added successfully to DB:', newExpense);
        const convertedExpense = convertSupabaseExpense(newExpense);
        console.log('🔄 Converted expense:', convertedExpense);
        
        // Use functional update to avoid stale closure issues
        setExpenses(prevExpenses => {
          const updatedExpenses = [...prevExpenses, convertedExpense];
          console.log('📊 Total expenses after add:', updatedExpenses.length);
          console.log('📋 Updated expenses list:', updatedExpenses);
          return updatedExpenses;
        });
        console.log('✅ State update completed');
      } else {
        const error = new Error('Failed to add expense - no data returned from service');
        console.error('❌', error.message);
        throw error;
      }
      console.log('═══════════════════════════════════════');
    } catch (error: any) {
      console.error('═══════════════════════════════════════');
      console.error('❌ APP CONTEXT - Error in addExpense');
      console.error('═══════════════════════════════════════');
      console.error('Error object:', error);
      console.error('Error message:', error?.message);
      console.error('Error code:', error?.code);
      console.error('Error details:', JSON.stringify(error, null, 2));
      console.error('═══════════════════════════════════════');
      throw error;
    }
  };

  const updateExpense = async (id: string, expenseUpdate: Partial<Omit<Expense, 'id' | 'createdBy'>>) => {
    try {
      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'staff';
      
      const updates: any = {};
      
      if (expenseUpdate.gameId !== undefined) updates.gameId = expenseUpdate.gameId;
      if (expenseUpdate.gameName !== undefined) updates.gameName = expenseUpdate.gameName;
      if (expenseUpdate.gameIcon !== undefined) updates.gameIcon = expenseUpdate.gameIcon;
      if (expenseUpdate.item !== undefined) updates.item = expenseUpdate.item;
      if (expenseUpdate.amount !== undefined) updates.amount = expenseUpdate.amount;
      if (expenseUpdate.notes !== undefined) updates.description = expenseUpdate.notes;
      if (expenseUpdate.date !== undefined) updates.date = expenseUpdate.date;
      if (expenseUpdate.cash_amount !== undefined) updates.cash_amount = expenseUpdate.cash_amount;
      if (expenseUpdate.upi_amount !== undefined) updates.upi_amount = expenseUpdate.upi_amount;

      const updated = await expensesService.updateExpense(id, updates, userName, userRole);

      if (updated) {
        console.log('✅ Expense updated successfully:', updated);
        const convertedExpense = convertSupabaseExpense(updated);
        console.log('🔄 Converted updated expense:', convertedExpense);
        
        // Use functional update to avoid stale closure issues
        setExpenses(prevExpenses => {
          const updatedExpenses = prevExpenses.map(e => e.id === id ? convertedExpense : e);
          console.log('📊 Total expenses after update:', updatedExpenses.length);
          return updatedExpenses;
        });
      }
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  };

  const addGame = async (game: Omit<Game, 'id'>) => {
    try {
      if (!tenantId || tenantId === 'super_admin') {
        throw new Error('Cannot add game without valid tenant_id');
      }

      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'super_admin';
      
      const newGame = await gamesService.addGame({
        name: game.name,
        icon: game.icon,
        durations: game.durations,
        pricing: game.pricePerSlot,
      }, userName, userRole, tenantId);

      if (newGame) {
        setGames([...games, convertSupabaseGame(newGame)]);
      }
    } catch (error) {
      console.error('Error adding game:', error);
      throw error;
    }
  };

  const updateGame = async (id: string, updatedGame: Partial<Game>) => {
    try {
      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'super_admin';
      
      const updates: any = {};
      
      if (updatedGame.name !== undefined) updates.name = updatedGame.name;
      if (updatedGame.icon !== undefined) updates.icon = updatedGame.icon;
      if (updatedGame.durations !== undefined) updates.durations = updatedGame.durations;
      if (updatedGame.pricePerSlot !== undefined) updates.pricing = updatedGame.pricePerSlot;
      if (updatedGame.isActive !== undefined) updates.isActive = updatedGame.isActive;

      const updated = await gamesService.updateGame(id, updates, userName, userRole);

      if (updated) {
        setGames(games.map(g => g.id === id ? convertSupabaseGame(updated) : g));
      }
    } catch (error) {
      console.error('Error updating game:', error);
      throw error;
    }
  };

  const deleteGame = async (id: string) => {
    try {
      const userName = currentUser?.name || 'Unknown';
      const userRole = currentUser?.role || 'super_admin';
      const game = games.find(g => g.id === id);
      const gameName = game?.name || 'Unknown Game';
      
      const success = await gamesService.deleteGame(id, gameName, userName, userRole);
      
      if (success) {
        setGames(games.filter(g => g.id !== id));
      }
    } catch (error) {
      console.error('Error deleting game:', error);
      throw error;
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        tenantId,
        setTenantId,
        games,
        setGames,
        bookings,
        addBooking,
        updateBooking,
        expenses,
        addExpense,
        updateExpense,
        users,
        setUsers,
        addGame,
        updateGame,
        deleteGame,
        loading,
        refreshData,
        dbError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
