# 🎯 Next Steps - Getting Started

## ⚠️ IMPORTANT: One More Step Required!

Your app is almost ready! You need to run the SQL setup script in Supabase to create the database tables.

---

## 📋 Complete These Steps Now

### Step 1: Open Supabase SQL Editor (2 minutes)

1. Go to https://supabase.com/dashboard
2. Open your project: **egqxzteykcrjitklgict**
3. Click **"SQL Editor"** in the left sidebar
4. Click **"+ New query"** button

### Step 2: Run the Setup Script

1. Open the file **`SQL_SETUP.sql`** in this project
2. **Copy ALL the SQL code** (select all and copy)
3. **Paste** it into the Supabase SQL Editor
4. Click the **"Run"** button (or press Ctrl+Enter)
5. Wait 5-10 seconds
6. You should see: ✅ **"Success. No rows returned"**

### Step 3: Verify Tables Were Created

1. Click **"Table Editor"** in the left sidebar
2. You should see 4 tables:
   - ✅ **users** (should have 2 rows: Admin and Staff User)
   - ✅ **games** (should have 3 rows: Football, Cricket, Basketball)
   - ✅ **bookings** (empty)
   - ✅ **expenses** (empty)

3. Click on the **users** table to verify:
   - Admin user (PIN: 1234)
   - Staff User (PIN: 5678)

---

## ✅ After Setup is Complete

Once you've run the SQL script and verified the tables exist:

### Try Logging In:

**Admin Login:**
- Open your app
- Enter PIN: `1234`
- Click "Sign In"
- You should see the Admin Dashboard

**Staff Login:**
- Open your app (or use incognito/another device)
- Enter PIN: `5678`
- Click "Sign In"
- You should see the Staff Dashboard

---

## 🎉 What You Can Do Now

### As Admin (PIN: 1234):
1. **View Dashboard** - See summary of bookings and expenses
2. **Manage Games** - Edit games, add new games, upload icons
3. **View Reports** - Filter by date, game, export to Excel
4. **Manage Users** - Add staff, change PINs, activate/deactivate
5. **View Revenue** - Track all bookings and income
6. **View Expenses** - Monitor all spending

### As Staff (PIN: 5678):
1. **View Dashboard** - See today's schedule
2. **Create Bookings** - Add completed games
3. **Add Expenses** - Track spending
4. **View All Bookings** - Filter and search
5. **View All Expenses** - Monitor spending
6. **Quick Start** - Start live game tracking

---

## 🔧 Customization Guide

### 1. Change Default PINs (Recommended!)

**Admin:**
1. Login as Admin (PIN: 1234)
2. Tap "Settings" in bottom nav
3. Find "Admin" user
4. Tap "Edit" (pencil icon)
5. Change PIN to your secure 4-digit code
6. Save

**Staff:**
1. Same process for "Staff User"
2. Or create new users with custom PINs

### 2. Add Your Games

**Option A: Edit Existing Games**
1. Login as Admin
2. Tap "Games" in bottom nav
3. Tap on any game card
4. Update name, icon, durations, pricing
5. Save changes

**Option B: Add New Games**
1. Tap "Games" in bottom nav
2. Tap "+ Add New Game" button
3. Fill in details:
   - Name (e.g., "Badminton")
   - Icon (emoji or upload image)
   - Durations (e.g., 30, 60 minutes)
   - Pricing for each duration
4. Save

### 3. Add Your Staff Members

1. Login as Admin (PIN: 1234)
2. Tap "Settings" in bottom nav
3. Scroll to "Staff Management"
4. Tap "+ Add New User"
5. Fill in:
   - Full Name
   - Role (Staff or Super Admin)
   - 4-digit PIN
6. Tap "Add User"

### 4. Delete Sample Games (Optional)

If you don't need Football, Cricket, Basketball:
1. Go to Supabase Dashboard
2. Click "Table Editor"
3. Click "games" table
4. Click "..." on each row
5. Select "Delete row"

Or keep them and just mark as inactive:
1. Login as Admin
2. Tap "Games"
3. Tap the game
4. Toggle "Active" switch to OFF

---

## 📊 Testing Real-time Features

### Test Multi-device Sync:

**Device 1 (Computer):**
1. Open app
2. Login as Admin (1234)

**Device 2 (Phone/Tablet):**
1. Open app
2. Login as Staff (5678)

**Create a Booking on Device 2:**
1. Tap "Quick Start" or "Post-Game Entry"
2. Add a booking
3. Save

**Watch Device 1:**
- Booking appears instantly! ✨
- No refresh needed
- Real-time sync working!

---

## 🎨 Upload Custom Game Icons

1. Go to Manage Games
2. Tap on a game
3. Under "Game Icon", you'll see:
   - Current icon (emoji or image)
   - "Choose File" button
4. Tap "Choose File"
5. Select image from your device
6. Image uploads and displays
7. Save game

**Supported formats:**
- PNG, JPG, JPEG, GIF
- Recommended: Square images
- Will be auto-resized to fit

---

## 📱 Recommended Workflow

### Daily Staff Workflow:
1. **Morning:** Login with PIN
2. **During Day:** 
   - Use "Quick Start" for live tracking
   - Or add completed games via "Post-Game Entry"
3. **End of Day:**
   - Add any expenses
   - Review bookings list

### Daily Admin Workflow:
1. **Morning:** Check dashboard for today's schedule
2. **During Day:** Monitor revenue and expenses
3. **End of Day:**
   - Review Reports
   - Export data for records
   - Check staff activity

---

## 💾 Data Backup

### Automatic Backups:
- Supabase backs up your database automatically
- No action needed
- Enterprise-grade reliability

### Manual Export (Recommended Weekly):
1. Go to Supabase Dashboard
2. Click "Table Editor"
3. For each table:
   - Click "..." button
   - Select "Download as CSV"
   - Save to your computer

### Export Reports from App:
1. Login as Admin
2. Go to Reports
3. Set date filter
4. Tap "Export to Excel"
5. Download file

---

## 🔒 Security Best Practices

### 1. Unique PINs
- Each user should have a unique 4-digit PIN
- Don't share PINs
- Change PINs if compromised

### 2. Deactivate Old Users
- When staff leaves, deactivate their account
- Don't delete (preserves data history)
- Settings → Find user → Toggle to inactive

### 3. Regular Monitoring
- Check Settings → Staff Management weekly
- Review active users
- Remove/deactivate as needed

### 4. Data Privacy
- Don't collect sensitive personal information
- This app is for business operations only
- Follow local data protection laws

---

## 📈 Scaling Your Usage

### Current Free Tier:
- 500MB database storage
- 50,000 monthly active users
- Perfect for most sports centers

### When to Upgrade:
- If you have 100+ staff members
- If you store 100,000+ bookings
- If you need priority support

### Upgrading:
1. Go to Supabase Dashboard
2. Click "Settings" → "Billing"
3. Choose Pro plan ($25/month)
4. Benefits:
   - 8GB database
   - 100,000 monthly active users
   - Email support
   - Daily backups

---

## ✅ Setup Checklist

Before going live, make sure you've:

- [ ] Run SQL setup script in Supabase
- [ ] Verified tables exist (users, games, bookings, expenses)
- [ ] Logged in as Admin (PIN: 1234)
- [ ] Logged in as Staff (PIN: 5678)
- [ ] Changed default PINs
- [ ] Added your actual games
- [ ] Created staff user accounts
- [ ] Tested creating a booking
- [ ] Tested adding an expense
- [ ] Tested real-time sync (two devices)
- [ ] Exported a report

---

## 🆘 Common Issues

### "Invalid PIN or user is inactive"
**Solution:**
- Check Supabase Table Editor → users table
- Verify user exists with that PIN
- Check is_active = true

### "Tables not found" error
**Solution:**
- You haven't run the SQL setup script yet
- Follow Step 1 and 2 above
- Make sure to copy ALL the SQL code

### Data not showing
**Solution:**
- Check internet connection
- Verify Supabase project is active
- Check browser console for errors

### Changes not syncing
**Solution:**
- Refresh the page
- Check internet connection
- Verify both devices are logged in

---

## 🎓 Learning Resources

### Supabase Documentation:
- https://supabase.com/docs
- Learn about database features
- Explore advanced capabilities

### App Features:
- Read `DATABASE_CONNECTED.md` for details
- Check `BEFORE_AFTER_COMPARISON.md` for feature comparison
- Review `IMAGE_FIX_SUMMARY.md` for icon handling

---

## 🎊 You're Ready!

Once you've run the SQL setup script, your app is fully functional and ready for production use!

**Quick Start:**
1. Run SQL script (see Step 1 & 2 above)
2. Login with PIN: 1234 (Admin) or 5678 (Staff)
3. Start managing your sports center!

---

## 📞 Support

If you encounter issues:
1. Check this guide first
2. Review browser console errors
3. Check Supabase Dashboard → Logs
4. Verify your SQL script ran successfully

---

**Happy Managing! 🚀⚽🏀🏏**
