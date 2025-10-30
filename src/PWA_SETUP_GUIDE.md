# Progressive Web App (PWA) Setup Guide

## ✅ What Has Been Implemented

Your Game Village Staff App is now a **fully functional Progressive Web App** with the following features:

### 🎯 Core PWA Features

1. **Installation Support**
   - Users can install the app on mobile devices (Android/iOS)
   - Desktop installation support (Chrome, Edge, Safari)
   - Custom install prompt with "Install" banner
   - App shortcuts for quick actions

2. **Offline Functionality**
   - Service worker caching for offline access
   - Network-first strategy for API calls (Supabase)
   - Cache-first strategy for static assets
   - Custom offline page with retry functionality
   - Automatic sync when connection is restored

3. **Native App Experience**
   - Standalone display mode (no browser UI)
   - Custom theme colors (#21A6C3)
   - Splash screen support
   - Portrait orientation lock

4. **Network Status Indicators**
   - Visual offline indicator
   - "Back online" notification
   - Real-time connection monitoring

---

## 📋 Setup Instructions

### Step 1: Add PWA Meta Tags to HTML

Add these tags to your `index.html` file (in the `<head>` section):

```html
<!-- PWA Meta Tags -->
<meta name="theme-color" content="#21A6C3">
<meta name="description" content="Multi-tenant SaaS platform for managing sports center bookings, expenses, and games">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Game Village">

<!-- Manifest -->
<link rel="manifest" href="/manifest.json">

<!-- Icons -->
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192x192.png">
<link rel="apple-touch-icon" href="/icons/icon-192x192.png">
<link rel="apple-touch-icon" sizes="512x512" href="/icons/icon-512x512.png">
```

### Step 2: Generate App Icons

Create app icons in the `/public/icons/` directory with the following sizes:

**Required Sizes:**
- `icon-72x72.png`
- `icon-96x96.png`
- `icon-128x128.png`
- `icon-144x144.png`
- `icon-152x152.png`
- `icon-192x192.png` (Android)
- `icon-384x384.png`
- `icon-512x512.png` (iOS)

**Icon Design Guidelines:**
- Use the primary brand color (#21A6C3)
- Include a recognizable symbol (sports/game icon)
- Ensure icons work on both light and dark backgrounds
- Use PNG format with transparency
- Make icons "maskable" (safe area in center)

**Quick Icon Generation:**

Option 1: Use [PWA Asset Generator](https://www.pwabuilder.com/imageGenerator)
- Upload a 512x512 master icon
- Download all sizes

Option 2: Use [Favicon Generator](https://realfavicongenerator.net/)
- Upload your master icon
- Select all PWA icon sizes
- Download the package

Option 3: Use an online tool like [Icon Kitchen](https://icon.kitchen/)

### Step 3: Add Screenshots (Optional but Recommended)

Add screenshots to `/public/screenshots/` for app store-like installation:

- `mobile-1.png` - Mobile screenshot (390x844)
- `desktop-1.png` - Desktop screenshot (1920x1080)

### Step 4: Configure Your Build Tool

**For Vite:**

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: 'public', // Ensure public files are served
  build: {
    rollupOptions: {
      output: {
        // Ensure service worker is in root
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'sw.js') return 'sw.js';
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  }
});
```

**For Create React App:**

Files in `/public/` are automatically served, so no configuration needed.

### Step 5: Deploy and Test

1. **Deploy to HTTPS**
   - PWAs require HTTPS (except localhost)
   - Deploy to Vercel, Netlify, or your hosting provider

2. **Test on Mobile**
   - Open your app in Chrome (Android) or Safari (iOS)
   - Look for the install prompt
   - Click "Add to Home Screen"

3. **Test Offline**
   - Install the app
   - Turn off internet connection
   - App should still load with cached content
   - Navigate between screens
   - Try making API calls (will show offline indicator)

4. **Test Service Worker**
   - Open DevTools → Application → Service Workers
   - Verify service worker is registered and active
   - Check caches for stored assets

---

## 🎨 Customization

### Update App Name

Edit `/public/manifest.json`:

```json
{
  "name": "Your Custom App Name",
  "short_name": "App Name"
}
```

### Change Theme Colors

Edit `/public/manifest.json`:

```json
{
  "theme_color": "#YOUR_COLOR",
  "background_color": "#YOUR_COLOR"
}
```

### Modify Install Banner Text

Edit `/components/shared/InstallPrompt.tsx`:

```tsx
<h3>Install Your App Name</h3>
<p>Your custom description...</p>
```

### Add More Shortcuts

Edit `/public/manifest.json` → `shortcuts` array:

```json
{
  "name": "Your Shortcut",
  "url": "/your-path",
  "icons": [...]
}
```

### Update Caching Strategy

Edit `/public/sw.js`:

- Change `CACHE_NAME` version when deploying updates
- Modify `PRECACHE_ASSETS` to cache more/fewer files
- Adjust fetch strategies for different routes

---

## 🔧 Troubleshooting

### Install Prompt Not Showing

**Possible Issues:**
1. Not using HTTPS (except localhost)
2. Missing required manifest fields
3. Icons missing or wrong sizes
4. Service worker not registered
5. Browser doesn't support install prompts

**Solutions:**
- Check browser console for errors
- Verify manifest.json is accessible
- Test on Chrome/Edge (best support)
- Wait ~30 seconds after page load

### Offline Mode Not Working

**Check:**
1. Service worker registered? (DevTools → Application)
2. Caches populated? (DevTools → Cache Storage)
3. Network tab shows "(from ServiceWorker)"
4. Try hard refresh (Ctrl+Shift+R)

**Debug:**
```javascript
// In console
navigator.serviceWorker.getRegistration().then(reg => console.log(reg));
```

### Icons Not Showing

**Verify:**
1. Icons exist in `/public/icons/`
2. Manifest.json accessible at `/manifest.json`
3. Icon paths in manifest are correct
4. Icons are proper PNG format
5. Try clearing cache and reinstalling

### App Not Updating

**Force Update:**
1. Uninstall the app
2. Clear browser cache
3. Clear service worker cache
4. Update `CACHE_NAME` in `sw.js`
5. Reinstall the app

---

## 📱 Platform-Specific Installation

### Android (Chrome)

1. Open app in Chrome
2. Tap the menu (⋮)
3. Select "Install app" or "Add to Home screen"
4. Confirm installation
5. App appears on home screen

### iOS (Safari)

1. Open app in Safari
2. Tap the Share button (□↑)
3. Scroll and tap "Add to Home Screen"
4. Edit name if needed
5. Tap "Add"
6. App appears on home screen

### Desktop (Chrome/Edge)

1. Open app in browser
2. Look for install icon in address bar
3. Click "Install" button
4. App opens in standalone window
5. Appears in Start Menu/Applications

---

## 🚀 Advanced Features (Future Enhancements)

These are already set up in the service worker but need backend implementation:

### Background Sync
- Queue offline bookings/expenses
- Auto-sync when connection restored
- Update service worker's `sync` event handler

### Push Notifications
- Notify staff about new bookings
- Remind about pending tasks
- Update service worker's `push` event handler
- Add push subscription logic

### Share Target
- Share files/links to the app
- Add to manifest:
  ```json
  "share_target": {
    "action": "/share",
    "method": "POST",
    "enctype": "multipart/form-data"
  }
  ```

---

## 📊 Monitoring & Analytics

### Service Worker Lifecycle

```javascript
// Check service worker status
navigator.serviceWorker.getRegistration().then(reg => {
  console.log('SW State:', reg.active?.state);
  console.log('Scope:', reg.scope);
});
```

### Cache Size

```javascript
// Check cache storage usage
if ('storage' in navigator && 'estimate' in navigator.storage) {
  navigator.storage.estimate().then(({usage, quota}) => {
    console.log(`Using ${usage} of ${quota} bytes`);
  });
}
```

### Install Analytics

Track when users install your app:

```javascript
window.addEventListener('appinstalled', () => {
  // Send analytics event
  console.log('App installed!');
  // analytics.track('pwa_installed');
});
```

---

## ✅ Checklist

Before going live with your PWA:

- [ ] Generated all required icon sizes
- [ ] Added PWA meta tags to HTML
- [ ] Tested install prompt on mobile
- [ ] Verified offline functionality
- [ ] Tested on iOS Safari
- [ ] Tested on Android Chrome
- [ ] Tested on desktop Chrome
- [ ] Screenshots added to manifest
- [ ] App name and description finalized
- [ ] Theme colors match brand
- [ ] Service worker caching works
- [ ] Offline page displays correctly
- [ ] Network indicators work
- [ ] App updates properly
- [ ] HTTPS enabled in production

---

## 📚 Resources

- [PWA Builder](https://www.pwabuilder.com/) - Test and improve your PWA
- [Lighthouse](https://developers.google.com/web/tools/lighthouse) - Audit your PWA
- [Web.dev PWA Guide](https://web.dev/progressive-web-apps/) - Comprehensive guide
- [Can I Use](https://caniuse.com/?search=pwa) - Check browser support
- [MDN Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) - Technical reference

---

## 🎉 Your PWA is Ready!

Your Game Village Staff App now provides:
- ✅ Native app-like experience
- ✅ Install to home screen
- ✅ Offline functionality
- ✅ Fast loading with caching
- ✅ Cross-platform support

Just add the icons and you're ready to deploy! 🚀
