# Sports Center Staff App - Changelog

## Recent Updates

### Date Picker Feature (October 2025)

Added date picker functionality to New Booking and Add Expense screens:

**Features:**
- ✅ Date picker field at the top of both forms
- ✅ Today's date automatically selected by default
- ✅ Users can manually change the date to record past or future bookings/expenses
- ✅ Calendar icon with clear date format (e.g., "16 Oct 2025")
- ✅ Data saved with the selected date
- ✅ Reports and summaries display data filtered by date

**Implementation:**
- Uses shadcn Calendar component with Popover
- Integrated with date-fns for formatting
- Date stored in 'yyyy-MM-dd' format
- Visual: Calendar icon button showing formatted date

### New Booking Screen Updates

**Removed:**
- ❌ Per-minute cost calculation display

**Auto-Calculated Section:**
- Duration calculation from start/end times
- Suggested price based on game pricing structure
- Clear visual separation with highlighted border

**Manual Entry:**
- Amount field remains blank by default
- Staff must manually enter final amount
- Suggested price shown as reference

**Validation:**
- Specific error messages for each missing field:
  - "Please select a game"
  - "Please select start time"
  - "Please select end time"
  - "End time must be after start time"
  - "Please enter a valid amount"

### Today's Game Summary

Replaced "Recent Bookings" section with comprehensive game-by-game summary:

**Displays for each game:**
- Total hours played (calculated from booking durations)
- Total revenue collected
- Number of bookings
- Game icon and name

**Available in:**
- Staff Dashboard
- Admin Dashboard

### Logout Functionality

**Staff Users:**
- Logout icon in top-right of Home screen
- Logout button in Profile screen

**Admin Users:**
- Logout icon in top-right of all admin screens (Dashboard, Games, Reports, Settings)
- Additional logout button in Settings screen

## Demo Credentials

- **Super Admin**: PIN `1234`
- **Staff User 1**: PIN `5678`
- **Staff User 2**: PIN `9012`
