# PWA Screenshots

This folder contains screenshots for your Progressive Web App installation experience.

## Recommended Screenshots

Add the following screenshots to enhance the install experience:

### Mobile Screenshots
- `mobile-1.png` - 390×844 pixels (iPhone 14 size)
- `mobile-2.png` - 390×844 pixels (optional)
- `mobile-3.png` - 390×844 pixels (optional)

### Desktop Screenshots
- `desktop-1.png` - 1920×1080 pixels
- `desktop-2.png` - 1920×1080 pixels (optional)

## Why Add Screenshots?

Screenshots are shown in the install prompt on some platforms (like Google Play Store style prompts), giving users a preview of your app before installation.

## How to Create Screenshots

### Method 1: Browser DevTools (Recommended)

1. Open your app in Chrome
2. Press F12 (DevTools)
3. Click device toggle (Ctrl+Shift+M)
4. Set dimensions to 390×844 (mobile) or 1920×1080 (desktop)
5. Navigate to key screens:
   - Dashboard/Home
   - Active Games
   - Bookings List
   - Daily Report
   - Settings
6. Right-click → "Capture screenshot"
7. Save to this folder

### Method 2: Physical Device

1. Install app on mobile device
2. Take screenshots of key screens
3. Transfer to computer
4. Resize to exactly 390×844 pixels
5. Save to this folder

### Method 3: Design Tool

1. Create 390×844 (mobile) canvas in Figma/Photoshop
2. Add screenshots of your app screens
3. Export as PNG
4. Save to this folder

## Screenshot Guidelines

✅ **Best Practices:**
- Show real data (not Lorem Ipsum)
- Use light mode for consistency
- Show key features of each screen
- Include realistic bookings/expenses
- Remove sensitive information
- Use high quality (PNG format)
- Optimize file size (< 2MB each)

📱 **Recommended Screens to Capture:**
1. Dashboard with active games
2. Booking detail/creation
3. Daily report with data
4. Expense tracking
5. Settings page

## File Naming Convention

- `mobile-1.png` - Dashboard screen
- `mobile-2.png` - Bookings screen
- `mobile-3.png` - Report screen
- `desktop-1.png` - Full dashboard view
- `desktop-2.png` - Analytics/reports view

## Optional: Remove Screenshots

If you prefer not to use screenshots, you can remove the `screenshots` section from `/public/manifest.json`:

```json
// Delete this entire section:
"screenshots": [
  {
    "src": "/screenshots/mobile-1.png",
    ...
  }
]
```

Screenshots are optional but recommended for a better install experience!

---

**Need Help?**
See `/PWA_QUICK_START.md` for more details.
