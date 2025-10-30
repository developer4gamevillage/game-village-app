# ⚡ Quick Database Setup (2 Minutes)

## 🎯 You Should See This Screen Now

If you refresh your app, you'll see a **yellow/blue setup screen** with:
- 🔶 Database icon at the top
- "Database Setup Required" heading
- 3 numbered steps with buttons
- "I've Run the Script - Refresh App" button at bottom

---

## ✅ Complete Setup in 3 Steps

### Step 1: Copy SQL Script
Click the **"Copy SQL Script"** button on the setup screen
- ✅ Button says "Copied to Clipboard!" when done

### Step 2: Open Supabase SQL Editor
Click the **"Open Supabase SQL Editor"** button
- ✅ Opens new tab to your Supabase project

### Step 3: Paste & Run in Supabase
In the Supabase SQL Editor tab:
1. **Paste** the script (Ctrl+V or Cmd+V)
2. Click **"Run"** button (green play button, top right)
3. Wait 5-10 seconds
4. See: ✅ **"Success. No rows returned"**

### Step 4: Return to App
1. Go back to your app tab
2. Click **"I've Run the Script - Refresh App"** button
3. You should now see the **Login Screen**! 🎉

---

## 🔍 What the Errors Mean

The errors you're seeing:
```
PGRST205: Could not find the table 'public.games' in the schema cache
```

This is **EXPECTED** and **NORMAL**! It means:
- ✅ Supabase connection is working
- ✅ API credentials are correct
- ❌ Database tables haven't been created yet

**Solution:** Follow the 3 steps above to create the tables!

---

## 🎉 After Setup

Once you run the SQL script, you'll get:
- ✅ Login screen appears
- ✅ Can login with PIN: **1234** (Admin) or **5678** (Staff)
- ✅ App fully functional
- ✅ Data saved to cloud forever

---

## 🚨 Still Seeing Errors After Running SQL?

### Check These:

**1. Verify SQL ran successfully:**
- Go to Supabase Dashboard
- Click "Table Editor" in sidebar
- Should see 4 tables: users, games, bookings, expenses
- Click "users" - should show 2 users

**2. Make sure you ran the ENTIRE script:**
- The script is long (100+ lines)
- Make sure you copied everything from the setup screen
- Or use the SQL_SETUP.sql file

**3. Check for errors in Supabase:**
- Look for red error messages in SQL Editor
- If you see errors, read them carefully
- Common issue: RLS policies already exist (safe to ignore)

**4. Clear cache and refresh:**
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Or close and reopen browser tab

---

## 📋 Manual Setup (If Needed)

If the setup screen isn't showing, you can run the SQL manually:

1. **Open the SQL_SETUP.sql file** in your project
2. **Copy all the content** (scroll to see all ~100 lines)
3. **Go to Supabase:** https://supabase.com/dashboard
4. **Open your project:** egqxzteykcrjitklgict
5. **Click "SQL Editor"** in left sidebar
6. **Click "+ New query"**
7. **Paste the entire script**
8. **Click "Run"** button
9. **Wait for success message**
10. **Return to app and refresh** (F5 or Cmd+R)

---

## ✨ What Gets Created

The SQL script creates:

### Tables:
- **users** - Admin and Staff accounts
- **games** - Your sports/games configuration
- **bookings** - All booking records
- **expenses** - All expense records

### Sample Data:
- **2 users:**
  - Admin (PIN: 1234)
  - Staff User (PIN: 5678)
- **3 games:**
  - Football (⚽)
  - Cricket (🏏)
  - Basketball (🏀)

### Security:
- Row Level Security (RLS) enabled
- Public read/write policies for demo
- Indexes for fast queries

---

## 🎯 Success Checklist

You'll know setup worked when:
- ✅ No more PGRST205 errors
- ✅ Login screen appears
- ✅ Can enter PIN 1234 or 5678
- ✅ Dashboard loads with data
- ✅ Can see 3 games (Football, Cricket, Basketball)
- ✅ Can create bookings and expenses

---

## 💡 Pro Tips

### After Setup:
1. **Change default PINs** - Go to Settings → Edit users
2. **Add your games** - Go to Manage Games → Edit or add games
3. **Add staff members** - Go to Settings → Add New User
4. **Customize pricing** - Edit each game's durations and prices

### Verify Real-time Sync:
1. Open app on 2 devices/browsers
2. Login as Staff on one, Admin on other
3. Create a booking on one device
4. Watch it appear instantly on the other! ✨

---

## 🆘 Need Help?

**Common Issues:**

❌ **"Copy button not working"**
- Open SQL_SETUP.sql file manually
- Copy all content
- Paste in Supabase SQL Editor

❌ **"Supabase SQL Editor button not working"**
- Manually go to: https://supabase.com/dashboard
- Find your project: egqxzteykcrjitklgict
- Click "SQL Editor" in sidebar

❌ **"Still seeing errors after running SQL"**
- Check Supabase Table Editor - tables should exist
- Hard refresh app (Ctrl+Shift+R)
- Clear browser cache

❌ **"Can't login after setup"**
- Verify users table has data
- Check PIN is exactly: 1234 or 5678
- No extra spaces

---

## 📞 Quick Reference

**Supabase Dashboard:**
https://supabase.com/dashboard

**Your Project:**
https://supabase.com/dashboard/project/egqxzteykcrjitklgict

**SQL Editor:**
https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new

**Default PINs:**
- Admin: `1234`
- Staff: `5678`

---

**The setup screen is designed to make this easy - just follow the 3 steps!** 🚀
