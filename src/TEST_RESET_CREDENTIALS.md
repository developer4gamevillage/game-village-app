# 🧪 Test: Reset Admin Credentials

## Quick Test Guide

### Prerequisites

1. **Database setup complete** - Run `/MINIMAL_FIX.sql` if not done
2. **Browser cache cleared** - Press `Ctrl + Shift + R`

---

## Test Steps

### Step 1: Open the Modal

1. Login as **Super Admin** (PIN: 000000)
2. Click **Sports Center Management** in bottom nav
3. Click on **any sports center card**
4. In the modal, find **"Reset Credentials"** button (top-right corner)
5. Click **"Reset Credentials"**

**Expected Result:** ✅ Modal opens on top with dark backdrop

---

### Step 2: Test Username Field

1. Click in the **"Username"** field
2. Type: `testadmin`
3. Wait 1 second

**Expected Results:**
- ✅ Can type in the field
- ✅ Only lowercase letters, numbers, and underscores allowed
- ✅ Green checkmark appears (username available)
- ✅ Text says "Username is available"

**Test with existing username:**
1. Clear the field
2. Type an existing username (if you have one)
3. Wait 1 second

**Expected Results:**
- ✅ Red X appears
- ✅ Text says "Username is already taken"
- ✅ Red border on input

---

### Step 3: Test Password Fields

1. Click in **"New Password"** field
2. Type: `test123`

**Expected Results:**
- ✅ Can type in the field
- ✅ Password is hidden (shows dots)

**Test password confirmation:**
1. Click in **"Confirm Password"** field
2. Type: `test456` (different password)

**Expected Results:**
- ✅ Red border appears
- ✅ Text says "Passwords do not match"

**Fix the password:**
1. Clear **"Confirm Password"** field
2. Type: `test123` (matching password)

**Expected Results:**
- ✅ Green border appears
- ✅ Error message disappears

---

### Step 4: Test Validation

**Test 1: Short username**
1. Enter username: `ab` (only 2 characters)
2. Enter password: `test123`
3. Confirm password: `test123`
4. Click **"Update Credentials"**

**Expected Result:** ✅ Error toast: "Username must be at least 3 characters"

**Test 2: Short password**
1. Enter username: `testadmin`
2. Enter password: `test` (only 4 characters)
3. Confirm password: `test`
4. Click **"Update Credentials"**

**Expected Result:** ✅ Error toast: "Password must be at least 6 characters"

**Test 3: Mismatched passwords**
1. Enter username: `testadmin`
2. Enter password: `test123`
3. Confirm password: `test456`
4. Click **"Update Credentials"**

**Expected Result:** ✅ Error toast: "Passwords do not match"

---

### Step 5: Test Successful Update

1. Enter username: `johnadmin` (or any unique username)
2. Enter password: `password123`
3. Confirm password: `password123`
4. Click **"Update Credentials"**

**Expected Results:**
- ✅ Button shows "Updating..." while processing
- ✅ Success toast appears: "Admin credentials updated successfully"
- ✅ Modal closes automatically
- ✅ Center details refresh
- ✅ New username appears in "Username" field of center details

---

### Step 6: Test Close Handlers

**Test backdrop click:**
1. Open "Reset Credentials" modal
2. Click on the **dark backdrop** (outside the white modal)

**Expected Result:** ✅ Modal closes

**Test X button:**
1. Open "Reset Credentials" modal
2. Click the **X button** (top-right of modal)

**Expected Result:** ✅ Modal closes

**Test Cancel button:**
1. Open "Reset Credentials" modal
2. Click **"Cancel"** button

**Expected Result:** ✅ Modal closes

---

### Step 7: Verify Database Update

1. After successfully updating credentials
2. Close the center details modal
3. **Re-open the same sports center**

**Expected Results:**
- ✅ Username field shows the new username
- ✅ Password field shows "••••••••"

**Test new credentials work:**
1. **Logout** from Super Admin
2. Go to **Admin Panel** (not Staff Dashboard)
3. **Login** with the new username and password

**Expected Result:** ✅ Can login successfully with new credentials

---

## ✅ Success Checklist

- [ ] Modal opens properly
- [ ] Can type in username field
- [ ] Username availability check works (green/red indicator)
- [ ] Can type in password fields
- [ ] Password match validation works (green/red border)
- [ ] Short username shows error
- [ ] Short password shows error
- [ ] Mismatched passwords show error
- [ ] Successful update shows success toast
- [ ] Modal closes after update
- [ ] Username updates in center details
- [ ] Can login with new credentials
- [ ] Backdrop click closes modal
- [ ] X button closes modal
- [ ] Cancel button closes modal

---

## 🐛 Troubleshooting

### Modal doesn't open
1. Clear browser cache (`Ctrl + Shift + R`)
2. Check browser console (F12) for errors
3. Make sure you're clicking the right button (top-right in Admin Information section)

### Can't type in fields
1. Clear browser cache (`Ctrl + Shift + R`)
2. If still broken, let me know - this should be fixed now!

### Username check doesn't work
1. Make sure database columns exist (run `/MINIMAL_FIX.sql`)
2. Check browser console for errors

### Update fails with error
1. Check if columns exist in database (run `/MINIMAL_FIX.sql`)
2. Check browser console for error details
3. Check Network tab (F12) for failed requests

### "Permission denied" error
1. Run `/POLICY_FIX_IF_NEEDED.sql` in Supabase
2. Click "Run this query" when warning appears (it's safe)

---

## 📸 What You Should See

### 1. Reset Credentials Button
Location: Top-right of "Administrator Information" card
- Small outlined button
- Blue text and border (#21A6C3)
- Refresh icon + "Reset Credentials" text

### 2. Reset Credentials Modal
- White modal with rounded corners
- Blue gradient header
- Sports center name in header
- 3 input fields (Username, New Password, Confirm Password)
- Icons on the left of each input
- Cancel and Update buttons at bottom

### 3. Username Validation
- Green checkmark + "Username is available" (good)
- Red X + "Username is already taken" (bad)
- Nothing if less than 3 characters

### 4. Password Validation
- Green border when passwords match
- Red border + error text when passwords don't match

### 5. Success State
- Green toast notification at top/bottom
- Modal closes automatically
- New username appears in center details

---

## 📊 Test Results Template

Copy and fill this out:

```
## Test Results

Date: ___________
Browser: ___________

| Test | Result | Notes |
|------|--------|-------|
| Modal opens | ✅ / ❌ | |
| Can type in username | ✅ / ❌ | |
| Username check works | ✅ / ❌ | |
| Can type in password | ✅ / ❌ | |
| Password match works | ✅ / ❌ | |
| Validation works | ✅ / ❌ | |
| Update succeeds | ✅ / ❌ | |
| Modal closes | ✅ / ❌ | |
| Data refreshes | ✅ / ❌ | |
| Can login with new creds | ✅ / ❌ | |

Issues found:
1. 
2. 
3. 

Overall: PASS / FAIL
```

---

## 🎯 Quick Test (1 Minute)

If you just want to quickly verify it works:

1. ✅ Clear cache (`Ctrl + Shift + R`)
2. ✅ Login as Super Admin
3. ✅ Go to Sports Center Management
4. ✅ Click a sports center
5. ✅ Click "Reset Credentials"
6. ✅ **Modal should open** - If yes, it's fixed! 🎉
7. ✅ Type in the fields - Should work
8. ✅ Submit with valid data - Should succeed

**If all above work:** Feature is working perfectly! ✅

---

## Need Help?

If something doesn't work:

1. **Check browser console** (F12 → Console tab)
2. **Copy any error messages**
3. **Check Network tab** (F12 → Network tab)
4. **Screenshot the issue**
5. **Share the details**

---

**Ready to test?** Clear your cache and let's go! 🚀
