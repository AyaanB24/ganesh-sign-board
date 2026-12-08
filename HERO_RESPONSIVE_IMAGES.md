# 📱 Hero Section: Responsive Desktop & Mobile Images

## ✅ What's New

You can now use **completely different images** for mobile and desktop hero sections!

---

## 📁 Folder Structure

```
public/images/hero/
├── desktop/
│   ├── hero-1.jpg  (landscape, optimized for desktop)
│   ├── hero-2.jpg
│   └── hero-3.jpg
├── mobile/
│   ├── hero-1.jpg  (portrait or mobile-optimized)
│   ├── hero-2.jpg
│   └── hero-3.jpg
└── (optional: fallback images if desktop/mobile don't exist)
    ├── hero-1.jpg
    ├── hero-2.jpg
    └── hero-3.jpg
```

---

## 🎯 How It Works

### Priority Order:

1. **On Mobile** (<768px):
   - Shows images from `public/images/hero/mobile/`
   - If not available, falls back to `public/images/hero/`

2. **On Desktop** (≥768px):
   - Shows images from `public/images/hero/desktop/`
   - If not available, falls back to `public/images/hero/`

---

## 📸 Image Recommendations

### Desktop Images:
- **Aspect ratio**: 16:9 or wider (landscape)
- **Size**: 1920×1080px minimum, 2560×1440px ideal
- **Format**: JPG (best compression)
- **Example**: Wide shop photo, full storefront view

### Mobile Images:
- **Aspect ratio**: 9:16 or 1:1 (portrait or square)
- **Size**: 1080×1920px minimum, 1440×1440px ideal
- **Format**: JPG (best compression)
- **Example**: Closeup, product focus, vertical composition

---

## 🚀 Setup Steps

### Step 1: Create Folders
```bash
mkdir -p public/images/hero/desktop
mkdir -p public/images/hero/mobile
```

### Step 2: Add Your Images
- **Desktop images** → `public/images/hero/desktop/`
  - `hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg`, etc.

- **Mobile images** → `public/images/hero/mobile/`
  - `hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg`, etc.

**Important:** Name them the same in both folders!
- `hero-1.jpg` in desktop matches `hero-1.jpg` in mobile
- Numbering determines slide order

### Step 3: Rebuild
```bash
npm run build
```

The manifest will automatically detect and use the new images.

### Step 4: Push to GitHub
```bash
git add public/images/hero/desktop/
git add public/images/hero/mobile/
git commit -m "Add responsive hero images for desktop and mobile"
git push
```

---

## 🔄 How to Switch Back

### Option A: Use Desktop Images for Everything
- Delete `public/images/hero/mobile/` folder
- Keep `public/images/hero/desktop/` images
- Run `npm run build`

### Option B: Use Single Image Set
- Delete both `public/images/hero/desktop/` and `public/images/hero/mobile/`
- Keep images in `public/images/hero/` (root)
- Run `npm run build`

---

## 💡 Pro Tips

### Image Naming
- Files are sorted **numerically**: `hero-1.jpg`, `hero-2.jpg`, `hero-10.jpg`
- Slideshow order depends on alphabetical/numeric sort
- Always name consistently: `hero-N.jpg` where N is the order

### File Size Optimization
- **Desktop**: Can be larger (1-2 MB is OK)
- **Mobile**: Keep smaller (300-500 KB)
- Use TinyJPG or ImageOptim for compression
- Consider WebP format for even smaller files

### Fallback Strategy
If you have:
- `desktop/` images: They show on desktop
- `mobile/` images: They show on mobile
- Root `hero/` images: Used as fallback if either folder is empty

---

## 🎨 Example Setup

### Desktop Images (Landscape):
```
hero-1.jpg  - Full storefront view (1920×1080)
hero-2.jpg  - Shop interior (1920×1080)
hero-3.jpg  - Product showcase (1920×1080)
```

### Mobile Images (Portrait):
```
hero-1.jpg  - Closeup of storefront (1080×1920)
hero-2.jpg  - Interior detail (1080×1920)
hero-3.jpg  - Product focus (1080×1920)
```

---

## ✨ What Happens Automatically

1. **Build Time** (`npm run build`):
   - Script scans `public/images/hero/desktop/`
   - Script scans `public/images/hero/mobile/`
   - Generates `src/data/media-manifest.json` with both sets

2. **Runtime** (when page loads):
   - Hero component detects screen size
   - Shows desktop images on large screens
   - Shows mobile images on small screens
   - Slideshow cycles through images in that set

---

## 🐛 Troubleshooting

### I added images but they're not showing

1. Run `npm run build` again
2. Check the manifest: `src/data/media-manifest.json`
3. Should see `"heroDesktop": [...]` and `"heroMobile": [...]`
4. Verify image files are in correct folders

### Images are still cutting off on mobile

1. Use **portrait-oriented images** (taller than wide)
2. Try 1:1 (square) aspect ratio
3. Ensure hero images are optimized for the layout

### How do I go back to single images?

Just delete the `desktop/` and `mobile/` folders and rebuild:
```bash
rm -r public/images/hero/desktop/
rm -r public/images/hero/mobile/
npm run build
git push
```

---

## 📊 Performance Impact

- **No impact**: All images are loaded once at first visit
- **Benefit**: Mobile gets smaller images, desktop gets larger
- **Result**: Faster loading for mobile users

---

## ✅ You're Set!

Your hero section now intelligently serves optimized images based on screen size. Upload your images and deploy! 🚀

