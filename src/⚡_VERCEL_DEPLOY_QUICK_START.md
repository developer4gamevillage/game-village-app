# ⚡ Vercel Deploy - Quick Start (5 Minutes)

## 🎯 Three Simple Steps

### 1️⃣ Push to GitHub
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2️⃣ Connect Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository

### 3️⃣ Add Environment Variables
In Vercel project settings, add:

```
VITE_SUPABASE_URL = https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_URL = https://xxxxx.supabase.co
SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_URL = postgresql://postgres:[password]@db...
```

**Click Deploy!** ✅

---

## 📍 Where to Find Supabase Credentials

Supabase Dashboard → Settings → API:
- **URL**: Project URL
- **Anon Key**: `anon` `public`
- **Service Role**: `service_role` (⚠️ keep secret)

Database → Connection String:
- **DB URL**: Use "URI" tab

---

## ✅ After Deployment

1. **Update Supabase URLs**
   - Supabase → Auth → URL Configuration
   - Add: `https://your-app.vercel.app`

2. **Test Your App**
   - Open the Vercel URL
   - Login works? ✅
   - Create booking? ✅
   - PWA install prompt? ✅

---

## 🔄 Future Updates

Just push to GitHub:
```bash
git add .
git commit -m "New feature"
git push
```

Vercel auto-deploys! 🚀

---

## 🆘 Quick Fixes

**Build Failed?**
- Check Vercel build logs
- Ensure all dependencies in package.json

**Login Not Working?**
- Double-check environment variables
- Add Vercel URL to Supabase allowed URLs

**PWA Not Installing?**
- Clear browser cache
- Try on mobile Chrome/Safari
- Check manifest.json in /public

---

## 📱 Share With Users

**Your live app:** `https://your-app.vercel.app`

**iOS Install:**
Safari → Share → Add to Home Screen

**Android Install:**
Chrome → Menu → Install app

---

**Need more details?** See full guide: `VERCEL_DEPLOYMENT_GUIDE.md`

**Deployment time: 5-10 minutes** ⚡
