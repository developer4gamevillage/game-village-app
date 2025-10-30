# 🚀 Vercel Deployment Guide - Game Village Staff App

## Prerequisites

Before deploying to Vercel, ensure you have:

1. ✅ A **GitHub/GitLab/Bitbucket account** with your code pushed to a repository
2. ✅ A **Vercel account** (free tier works perfectly) - Sign up at [vercel.com](https://vercel.com)
3. ✅ Your **Supabase project** already set up and running
4. ✅ Supabase credentials ready:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

---

## 📋 Step-by-Step Deployment

### Step 1: Push Your Code to Git

If you haven't already, push your project to a Git repository:

```bash
# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Ready for Vercel deployment"

# Add remote repository (replace with your repo URL)
git remote add origin https://github.com/yourusername/game-village-app.git

# Push to main branch
git push -u origin main
```

---

### Step 2: Connect to Vercel

1. **Go to** [vercel.com](https://vercel.com) and sign in
2. **Click** "Add New" → "Project"
3. **Import** your Git repository
4. **Select** the repository containing your Game Village app

---

### Step 3: Configure Build Settings

Vercel should auto-detect your framework. Verify these settings:

```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

**Root Directory:** Leave as `.` (root)

---

### Step 4: Add Environment Variables

In the Vercel project settings, add these environment variables:

#### Required Variables:

| Variable Name | Value | Where to Find |
|--------------|-------|---------------|
| `VITE_SUPABASE_URL` | Your Supabase URL | Supabase Dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase Anon Key | Supabase Dashboard → Settings → API |
| `SUPABASE_URL` | Same as VITE_SUPABASE_URL | (for backend/edge functions) |
| `SUPABASE_ANON_KEY` | Same as VITE_SUPABASE_ANON_KEY | (for backend) |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Service Role Key | Supabase Dashboard → Settings → API (⚠️ Keep Secret!) |
| `SUPABASE_DB_URL` | Your Database URL | Supabase Dashboard → Settings → Database |

**How to add in Vercel:**
1. Go to your project → Settings → Environment Variables
2. Add each variable with its value
3. Make sure to select all environments (Production, Preview, Development)

---

### Step 5: Deploy

1. **Click** "Deploy"
2. Wait for the build to complete (typically 1-3 minutes)
3. Once complete, you'll get a live URL like: `https://your-app.vercel.app`

---

## 🎯 Post-Deployment Steps

### 1. Update Supabase Allowed URLs

Add your Vercel URL to Supabase allowed origins:

1. Go to **Supabase Dashboard** → **Authentication** → **URL Configuration**
2. Add your Vercel URL to **Site URL** and **Redirect URLs**:
   ```
   https://your-app.vercel.app
   ```

---

### 2. Test PWA Installation

Your app is now a full PWA! Test it:

1. **Open** your Vercel URL on mobile (Chrome/Safari)
2. **Look for** "Install App" prompt
3. **Test** offline functionality by turning off WiFi

---

### 3. Custom Domain (Optional)

To use a custom domain like `gamevillage.com`:

1. **Go to** Vercel project → Settings → Domains
2. **Add** your domain
3. **Update** DNS records as instructed by Vercel
4. **Wait** for DNS propagation (can take up to 48 hours)

---

## ⚙️ Important Configuration Files

Ensure these files exist in your project root:

### `vercel.json` (Create if missing)

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Service-Worker-Allowed",
          "value": "/"
        },
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        }
      ]
    },
    {
      "source": "/manifest.json",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/manifest+json"
        }
      ]
    }
  ]
}
```

---

## 🔄 Automatic Deployments

After initial deployment, Vercel automatically deploys when you push to your repository:

```bash
# Make changes to your code
git add .
git commit -m "Update feature"
git push

# Vercel automatically builds and deploys!
```

---

## 🐛 Troubleshooting

### Issue: Build fails

**Solution:**
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

### Issue: Environment variables not working

**Solution:**
- Make sure variable names start with `VITE_` for frontend access
- Redeploy after adding new environment variables
- Check for typos in variable names

### Issue: PWA not installing

**Solution:**
- Verify `manifest.json` is in `/public` folder
- Check `sw.js` is in `/public` folder
- Ensure HTTPS (Vercel provides this automatically)
- Clear browser cache and try again

### Issue: API calls failing

**Solution:**
- Verify Supabase URL is added to allowed origins
- Check that all environment variables are set correctly
- Review Supabase RLS policies

### Issue: 404 on refresh

**Solution:**
- Ensure `vercel.json` has the rewrite rule (see above)
- This ensures all routes go through React Router

---

## 📊 Monitoring Your App

### Vercel Analytics (Free)

1. Go to your project → Analytics
2. View real-time visitors, page views, and performance

### Check Deployment Status

1. Go to Deployments tab
2. View all deployment history
3. Click any deployment to see logs

---

## 🎉 Success Checklist

After deployment, verify:

- ✅ App loads at your Vercel URL
- ✅ Login works (admin and staff)
- ✅ Bookings can be created
- ✅ Expenses can be added
- ✅ Reports display correctly
- ✅ PWA install prompt appears
- ✅ Offline indicator works
- ✅ All database operations work

---

## 🚀 Next Steps

1. **Share your app URL** with your team
2. **Install on mobile devices** for native app experience
3. **Set up custom domain** (optional)
4. **Enable Vercel Analytics** for insights
5. **Configure production database** settings if needed

---

## 📱 Mobile Installation Instructions (for users)

### iOS (Safari):
1. Open app URL in Safari
2. Tap Share button (box with arrow)
3. Scroll and tap "Add to Home Screen"
4. Tap "Add"

### Android (Chrome):
1. Open app URL in Chrome
2. Tap the install prompt, OR
3. Tap menu (3 dots) → "Install app"

---

## 🔗 Useful Links

- **Vercel Dashboard:** [vercel.com/dashboard](https://vercel.com/dashboard)
- **Vercel Docs:** [vercel.com/docs](https://vercel.com/docs)
- **Your Deployments:** Check Vercel dashboard after deploying

---

## ⚡ Quick Deploy Command

If you prefer CLI deployment:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

---

## 🎯 Summary

Your Game Village Staff App will be live on Vercel with:
- ✅ Automatic HTTPS
- ✅ Global CDN (fast worldwide)
- ✅ Automatic deployments on git push
- ✅ PWA installation capability
- ✅ Offline support
- ✅ Free hosting on Vercel's generous free tier

**Deployment time:** 5-10 minutes from start to finish! 🚀
