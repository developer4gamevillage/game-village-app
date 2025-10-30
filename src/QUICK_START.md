# ⚡ Supabase Quick Start - 10 Minutes

Follow these steps to connect your app to Supabase database.

---

## 🎯 Step-by-Step Guide

### 1️⃣ Create Supabase Project (3 min)

1. Open https://supabase.com in a new tab
2. Click **"Start your project"** or **"New Project"**
3. Sign in with GitHub or email
4. Fill in:
   ```
   Name: Sports Center App
   Database Password: [Create a strong password]
   Region: [Choose closest to you]
   ```
5. Click **"Create new project"**
6. ⏳ Wait 2-3 minutes while it sets up

---

### 2️⃣ Get Your Credentials (1 min)

1. Once ready, click **⚙️ Settings** in the left sidebar
2. Click **"API"** in the Settings menu
3. Find these two values:

   ```
   📍 Project URL
   Copy: https://xxxxxxxxxxxxx.supabase.co
   
   🔑 anon public
   Copy: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc...
   ```

4. Keep this tab open - you'll need these!

---

### 3️⃣ Add Credentials to App (1 min)

1. Open the file: `/lib/supabase.ts`
2. Find these lines:
   ```typescript
   const supabaseUrl = 'YOUR_SUPABASE_URL';
   const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
   ```

3. Replace with your actual values:
   ```typescript
   const supabaseUrl = 'https://xxxxxxxxxxxxx.supabase.co';
   const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
   ```

4. Save the file ✅

---

### 4️⃣ Create Database Tables (2 min)

1. Go back to Supabase dashboard
2. Click **🔨 SQL Editor** in the left sidebar
3. Click **"+ New query"** button
4. Open the file `/SQL_SETUP.sql` in your project
5. **Copy ALL the SQL code** from that file
6. **Paste** it into the Supabase SQL Editor
7. Click **"Run"** button (or press Ctrl+Enter)
8. Wait a few seconds
9. You should see: ✅ "Success. No rows returned"

---

### 5️⃣ Verify Setup (1 min)

1. Click **📊 Table Editor** in the left sidebar
2. You should see 4 tables:
   - ✅ users
   - ✅ games
   - ✅ bookings
   - ✅ expenses

3. Click on **"users"** table
   - You should see 2 users:
     - Admin (PIN: 1234)
     - Staff User (PIN: 5678)

4. Click on **"games"** table
   - You should see 3 games:
     - ⚽ Football
     - 🏏 Cricket
     - 🏀 Basketball

If you see all this data → Perfect! ✅

---

### 6️⃣ Update App Context (2 min)

**🎉 You're almost done!**

Now tell me: **"Credentials added, update AppContext"**

I'll then:
- Update your `AppContext.tsx` to use Supabase
- Add real-time synchronization
- Enable data persistence
- Keep all existing functionality

---

## 🎊 After Setup

You'll be able to:
- ✅ Login with PIN: **1234** (Admin) or **5678** (Staff)
- ✅ Create bookings that persist forever
- ✅ Add expenses that sync across devices
- ✅ Manage games with database backup
- ✅ Use the app on multiple devices simultaneously
- ✅ See real-time updates when other users make changes

---

## 🆘 Troubleshooting

### Problem: Can't find Project URL or anon key
**Solution:** 
- Go to Supabase dashboard
- Click ⚙️ Settings → API
- They're under "Project URL" and "Project API keys" → "anon public"

### Problem: SQL error when running script
**Solution:**
- Make sure you copied ALL the SQL code
- Try running it in smaller sections (one CREATE TABLE at a time)
- Check if tables already exist (delete them first if needed)

### Problem: No tables appear
**Solution:**
- Refresh the Table Editor page
- Check the SQL Editor output for errors
- Make sure the SQL ran successfully

### Problem: Error after updating supabase.ts
**Solution:**
- Double-check you pasted the FULL URL (including https://)
- Double-check you pasted the FULL anon key (it's very long)
- Make sure there are no extra spaces or quotes

---

## 📞 Need Help?

Reply with:
- 📸 Screenshot of any error
- 🤔 Which step you're stuck on
- ✅ "Done" when you've completed all steps

---

## 🎁 Bonus Tips

**View Your Data:**
- Use Table Editor to see all your data
- Click on any row to edit it manually
- Use filters to search for specific records

**Monitor Activity:**
- Check Logs section to see all database queries
- See real-time performance metrics
- Monitor storage usage

**Security:**
- Your database password is for Supabase dashboard only
- The anon key is safe to use in frontend code
- Row Level Security protects your data

---

## ✅ Completion Checklist

Before moving to the next step, make sure:

- [ ] Supabase project created
- [ ] Got Project URL and anon key
- [ ] Updated `/lib/supabase.ts` with credentials
- [ ] Ran SQL script successfully
- [ ] Verified tables exist in Table Editor
- [ ] Saw default users and games in database

If all checked ✅ → **Tell me to update AppContext!**

---

## 🚀 What's Next?

After I update the AppContext:
1. Your app will automatically connect to Supabase
2. All data will be saved to the cloud
3. You can start using it across multiple devices
4. Real-time updates will work automatically

Ready? Let's do this! 🎉
