import { supabase } from '../supabase';
import { editHistoryService } from './edit-history.service';

export interface Booking {
  id: string;
  gameId: string;
  gameName: string;
  gameIcon: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration: number;
  amount: number;
  status: 'scheduled' | 'ongoing' | 'completed';
  staffName: string;
  actual_start_time?: string;
  customer_name?: string;
  customer_phone?: string;
  payment_status?: 'paid' | 'not_paid';
  cash_amount?: number;
  upi_amount?: number;
}

export const bookingsService = {
  // Get all bookings (filtered by tenant_id)
  async getAllBookings(tenantId?: string): Promise<Booking[]> {
    let query = supabase
      .from('bookings')
      .select('*')
      .order('updated_at', { ascending: false })
      .order('date', { ascending: false })
      .order('start_time', { ascending: false });

    // Filter by tenant_id if provided
    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching bookings:', error);
      throw error;
    }

    if (!data) {
      return [];
    }

    return data.map(booking => ({
      id: booking.id,
      gameId: booking.game_id,
      gameName: booking.game_name,
      gameIcon: booking.game_icon,
      date: booking.date,
      startTime: booking.start_time,
      endTime: booking.end_time || undefined,
      duration: booking.duration,
      amount: booking.amount,
      status: booking.status,
      staffName: booking.staff_name,
      actual_start_time: booking.actual_start_time,
      customer_name: booking.customer_name,
      customer_phone: booking.customer_phone,
      payment_status: booking.payment_status || 'not_paid',
      cash_amount: booking.cash_amount || 0,
      upi_amount: booking.upi_amount || 0,
    }));
  },

  // Get bookings by date range (filtered by tenant_id)
  async getBookingsByDateRange(startDate: string, endDate: string, tenantId?: string): Promise<Booking[]> {
    let query = supabase
      .from('bookings')
      .select('*')
      .order('updated_at', { ascending: false })
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })
      .order('start_time', { ascending: false });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error || !data) {
      console.error('Error fetching bookings by date range:', error);
      return [];
    }

    return data.map(booking => ({
      id: booking.id,
      gameId: booking.game_id,
      gameName: booking.game_name,
      gameIcon: booking.game_icon,
      date: booking.date,
      startTime: booking.start_time,
      endTime: booking.end_time || undefined,
      duration: booking.duration,
      amount: booking.amount,
      status: booking.status,
      staffName: booking.staff_name,
      actual_start_time: booking.actual_start_time,
      customer_name: booking.customer_name,
      customer_phone: booking.customer_phone,
      payment_status: booking.payment_status || 'not_paid',
      cash_amount: booking.cash_amount || 0,
      upi_amount: booking.upi_amount || 0,
    }));
  },

  // Get bookings by game (filtered by tenant_id)
  async getBookingsByGame(gameId: string, tenantId?: string): Promise<Booking[]> {
    let query = supabase
      .from('bookings')
      .select('*')
      .eq('game_id', gameId)
      .order('updated_at', { ascending: false })
      .order('date', { ascending: false })
      .order('start_time', { ascending: false });

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query;

    if (error || !data) {
      console.error('Error fetching bookings by game:', error);
      return [];
    }

    return data.map(booking => ({
      id: booking.id,
      gameId: booking.game_id,
      gameName: booking.game_name,
      gameIcon: booking.game_icon,
      date: booking.date,
      startTime: booking.start_time,
      endTime: booking.end_time || undefined,
      duration: booking.duration,
      amount: booking.amount,
      status: booking.status,
      staffName: booking.staff_name,
      actual_start_time: booking.actual_start_time,
      customer_name: booking.customer_name,
      customer_phone: booking.customer_phone,
      payment_status: booking.payment_status || 'not_paid',
      cash_amount: booking.cash_amount || 0,
      upi_amount: booking.upi_amount || 0,
    }));
  },

  // Add new booking (requires tenant_id)
  async addBooking(booking: Omit<Booking, 'id'>, userName: string, userRole: string, tenantId: string): Promise<Booking | null> {
    // Prepare insert data - only include actual_start_time if it exists
    const insertData: any = {
      tenant_id: tenantId,
      game_id: booking.gameId,
      game_name: booking.gameName,
      game_icon: booking.gameIcon,
      date: booking.date,
      start_time: booking.startTime,
      end_time: booking.endTime || null,
      duration: booking.duration,
      amount: booking.amount,
      status: booking.status,
      staff_name: booking.staffName,
      customer_name: booking.customer_name || null,
      customer_phone: booking.customer_phone || null,
    };

    // Only add actual_start_time if the column exists (after SQL migration)
    if (booking.actual_start_time) {
      insertData.actual_start_time = booking.actual_start_time;
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert(insertData)
      .select()
      .single();

    if (error || !data) {
      console.error('Error adding booking:', error);
      return null;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'create',
      module: 'Bookings',
      entity_type: 'booking',
      entity_id: data.id,
      entity_name: `${booking.gameName} - ${booking.date}`,
      changes: {
        action: 'Created new booking',
        details: booking,
      },
    });

    return {
      id: data.id,
      gameId: data.game_id,
      gameName: data.game_name,
      gameIcon: data.game_icon,
      date: data.date,
      startTime: data.start_time,
      endTime: data.end_time || undefined,
      duration: data.duration,
      amount: data.amount,
      status: data.status,
      staffName: data.staff_name,
      actual_start_time: data.actual_start_time,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      payment_status: data.payment_status || 'not_paid',
      cash_amount: data.cash_amount || 0,
      upi_amount: data.upi_amount || 0,
    };
  },

  // Update booking
  async updateBooking(id: string, updates: Partial<Omit<Booking, 'id'>>, userName: string, userRole: string): Promise<Booking | null> {
    // Fetch current booking data to track changes
    const { data: currentBooking, error: fetchError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !currentBooking) {
      console.error('Error fetching current booking:', fetchError);
      return null;
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.gameId !== undefined) updateData.game_id = updates.gameId;
    if (updates.gameName !== undefined) updateData.game_name = updates.gameName;
    if (updates.gameIcon !== undefined) updateData.game_icon = updates.gameIcon;
    if (updates.date !== undefined) updateData.date = updates.date;
    if (updates.startTime !== undefined) updateData.start_time = updates.startTime;
    if (updates.endTime !== undefined) updateData.end_time = updates.endTime || null;
    if (updates.duration !== undefined) updateData.duration = updates.duration;
    if (updates.amount !== undefined) updateData.amount = updates.amount;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.staffName !== undefined) updateData.staff_name = updates.staffName;
    if (updates.actual_start_time !== undefined) updateData.actual_start_time = updates.actual_start_time || null;
    if (updates.customer_name !== undefined) updateData.customer_name = updates.customer_name || null;
    if (updates.customer_phone !== undefined) updateData.customer_phone = updates.customer_phone || null;

    const { data, error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('Error updating booking:', error);
      return null;
    }

    // Prepare changes with old and new values for edit history
    const changes: any = {};
    
    if (updates.amount !== undefined && currentBooking.amount !== updates.amount) {
      changes.amount = {
        old: currentBooking.amount,
        new: updates.amount,
      };
    }
    
    if (updates.startTime !== undefined && currentBooking.start_time !== updates.startTime) {
      changes.start_time = {
        old: currentBooking.start_time,
        new: updates.startTime,
      };
    }
    
    if (updates.endTime !== undefined && currentBooking.end_time !== updates.endTime) {
      changes.end_time = {
        old: currentBooking.end_time,
        new: updates.endTime,
      };
    }
    
    if (updates.date !== undefined && currentBooking.date !== updates.date) {
      changes.date = {
        old: currentBooking.date,
        new: updates.date,
      };
    }
    
    if (updates.status !== undefined && currentBooking.status !== updates.status) {
      changes.status = {
        old: currentBooking.status,
        new: updates.status,
      };
    }

    if (updates.customer_name !== undefined && currentBooking.customer_name !== updates.customer_name) {
      changes.customer_name = {
        old: currentBooking.customer_name || 'None',
        new: updates.customer_name || 'None',
      };
    }

    if (updates.customer_phone !== undefined && currentBooking.customer_phone !== updates.customer_phone) {
      changes.customer_phone = {
        old: currentBooking.customer_phone || 'None',
        new: updates.customer_phone || 'None',
      };
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'update',
      module: 'Bookings',
      entity_type: 'booking',
      entity_id: data.id,
      entity_name: `${data.game_name} - ${data.date}`,
      changes: changes,
    });

    return {
      id: data.id,
      gameId: data.game_id,
      gameName: data.game_name,
      gameIcon: data.game_icon,
      date: data.date,
      startTime: data.start_time,
      endTime: data.end_time || undefined,
      duration: data.duration,
      amount: data.amount,
      status: data.status,
      staffName: data.staff_name,
      actual_start_time: data.actual_start_time,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      payment_status: data.payment_status || 'not_paid',
      cash_amount: data.cash_amount || 0,
      upi_amount: data.upi_amount || 0,
    };
  },

  // Delete booking
  async deleteBooking(id: string, bookingName: string, userName: string, userRole: string): Promise<boolean> {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting booking:', error);
      return false;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'delete',
      module: 'Bookings',
      entity_type: 'booking',
      entity_id: id,
      entity_name: bookingName,
      changes: {
        action: 'Deleted booking',
      },
    });

    return true;
  },

  // Update payment information for a booking
  async updatePayment(
    id: string, 
    cashAmount: number, 
    upiAmount: number, 
    userName: string, 
    userRole: string
  ): Promise<Booking | null> {
    // Fetch current booking data to track changes
    const { data: currentBooking, error: fetchError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !currentBooking) {
      console.error('Error fetching current booking:', fetchError);
      return null;
    }

    const { data, error } = await supabase
      .from('bookings')
      .update({
        payment_status: 'paid',
        cash_amount: cashAmount,
        upi_amount: upiAmount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('Error updating payment:', error);
      return null;
    }

    // Log edit history
    await editHistoryService.logEdit({
      user_name: userName,
      user_role: userRole,
      action_type: 'update',
      module: 'Bookings',
      entity_type: 'booking',
      entity_id: data.id,
      entity_name: `${data.game_name} - ${data.date} - Payment`,
      changes: {
        payment_status: {
          old: currentBooking.payment_status || 'not_paid',
          new: 'paid',
        },
        cash_amount: {
          old: currentBooking.cash_amount || 0,
          new: cashAmount,
        },
        upi_amount: {
          old: currentBooking.upi_amount || 0,
          new: upiAmount,
        },
        total_amount: cashAmount + upiAmount,
      },
    });

    return {
      id: data.id,
      gameId: data.game_id,
      gameName: data.game_name,
      gameIcon: data.game_icon,
      date: data.date,
      startTime: data.start_time,
      endTime: data.end_time || undefined,
      duration: data.duration,
      amount: data.amount,
      status: data.status,
      staffName: data.staff_name,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      payment_status: data.payment_status || 'not_paid',
      cash_amount: data.cash_amount || 0,
      upi_amount: data.upi_amount || 0,
    };
  },

  // Subscribe to bookings changes (real-time)
  subscribeToBookings(callback: (payload: any) => void) {
    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        callback
      )
      .subscribe();

    return channel;
  },
};
