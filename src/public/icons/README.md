# PWA Icons Directory

This folder should contain your Progressive Web App icons.

## Required Icon Sizes

Place the following PNG files in this directory:

- `icon-72x72.png` - 72×72 pixels
- `icon-96x96.png` - 96×96 pixels
- `icon-128x128.png` - 128×128 pixels
- `icon-144x144.png` - 144×144 pixels
- `icon-152x152.png` - 152×152 pixels
- `icon-192x192.png` - 192×192 pixels (Android)
- `icon-384x384.png` - 384×384 pixels
- `icon-512x512.png` - 512×512 pixels (iOS)

## Quick Generation Methods

### Option 1: Use Built-in Generator (Easiest!)

1. Open `/icon-generator.html` in your browser
2. Customize your icon (emoji, colors)
3. Click "Download All Icons"
4. Move downloaded files to this folder

### Option 2: Online Tool

Visit: https://www.pwabuilder.com/imageGenerator
- Upload a 512×512 master image
- Download all generated sizes
- Move to this folder

### Option 3: Manual Design

1. Design your icon at 512×512
2. Use brand colors: #21A6C3, #F9B233, #1E293B
3. Ensure 80px safe area padding
4. Export as PNG
5. Use image editing tool to resize to all required sizes

## Icon Guidelines

✅ **Do:**
- Use PNG format with transparency
- Center your design with padding
- Use brand colors
- Make it recognizable at small sizes
- Test on dark and light backgrounds

❌ **Don't:**
- Use text (hard to read at small sizes)
- Place important elements at edges
- Use low contrast colors
- Forget transparency for rounded corners

## Testing Your Icons

After adding icons:

1. Deploy your app
2. Check DevTools → Application → Manifest
3. Verify all icon sizes are listed
4. Install the app on mobile
5. Check home screen icon appearance

## Placeholder Icons

If you need temporary icons:
- Visit https://via.placeholder.com/512x512/21A6C3/FFFFFF?text=GV
- Download for each size (change dimensions in URL)
- Replace with custom icons later

---

**Need Help?**
See `/PWA_QUICK_START.md` for detailed instructions.
