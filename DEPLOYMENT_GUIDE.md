# Deployment Guide — Cloudflare Pages

## 📋 Prerequisites

- Git installed
- GitHub account
- Cloudflare account
- Project built locally

---

## 🚀 Step 1: Prepare Your Project

### Build the project locally
```bash
npm run build
```

Verify the `dist/` folder is created with all files.

---

## 📤 Step 2: Git Setup & Push to GitHub

### Initialize Git (if not already done)
```bash
git init
```

### Add all files
```bash
git add .
```

### Commit your changes
```bash
git commit -m "Initial commit: Ganesh Art website with optimized hero and logo"
```

### Add remote repository
Replace `YOUR_USERNAME` and `YOUR_REPO_NAME`:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

### Create and push to main branch
```bash
git branch -M main
git push -u origin main
```

**After first push**, future pushes are simpler:
```bash
git push
```

---

## 🌐 Step 3: Connect to Cloudflare Pages

### 1. Log in to Cloudflare Dashboard
- Go to https://dash.cloudflare.com
- Sign in with your account

### 2. Navigate to Pages
- Click **"Pages"** in left sidebar
- Click **"Create a project"**

### 3. Connect GitHub
- Select **"Connect to Git"**
- Choose **"GitHub"**
- Authorize Cloudflare to access your GitHub account
- Select your repository (`YOUR_REPO_NAME`)

### 4. Configure Build Settings
- **Framework preset:** Select "Vite"
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Root directory (advanced):** `/` (or leave blank)
- **Environment variables:** Add any if needed

### 5. Deploy
- Click **"Save and Deploy"**
- Cloudflare automatically builds and deploys
- Your site is live in ~2-3 minutes! 🎉

---

## 🔄 Step 4: Automatic Deployments (CI/CD)

**Once connected, deployments are automatic:**

1. Make code changes locally
2. Commit: `git commit -m "Your message"`
3. Push: `git push`
4. Cloudflare automatically:
   - Detects the push
   - Runs `npm run build`
   - Deploys to live URL

**No manual deployment steps needed!**

---

## 📋 Cloudflare Pages URL

After deployment, you'll get:
- **Default URL:** `https://YOUR_REPO_NAME.pages.dev`
- **Custom domain:** Configure in Cloudflare settings

---

## ✅ Post-Deployment Checklist

- [ ] Site loads correctly
- [ ] Hero section displays properly
- [ ] Buttons work
- [ ] Navigation functions
- [ ] Mobile responsive
- [ ] Logo shows in navbar
- [ ] Images load
- [ ] No console errors

---

## 🐛 Troubleshooting

### Build fails
```bash
# Clear and rebuild locally
rm -rf dist node_modules package-lock.json
npm install
npm run build
```

### Images not showing
- Ensure images are in `public/` folder
- Use correct paths: `/image-name.jpg`

### Logo not loading
- Check `/public/logo.svg` exists
- Verify Navbar imports correct path

### Site shows old version
- Clear browser cache (Ctrl+Shift+Delete)
- Cloudflare has ~30s cache

---

## 📝 Git Workflow (For Future Updates)

### Make changes locally
```bash
# Edit files, test with npm run dev
```

### Commit and push
```bash
git add .
git commit -m "Describe your changes"
git push
```

### Monitor deployment
- Go to Cloudflare Pages
- Click your project
- Watch build progress in real-time
- Get live URL when complete

---

## 🔐 Security Tips

- Never commit `.env` files with secrets
- Use Cloudflare environment variables for API keys
- Keep dependencies updated: `npm update`
- Review git commits before pushing: `git log --oneline -5`

---

## 🎯 Final Commands Quick Reference

```bash
# Initial setup
npm run build
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USER/REPO.git
git branch -M main
git push -u origin main

# Future updates
git add .
git commit -m "Your message"
git push

# Local development
npm run dev      # Test before pushing
npm run build    # Verify build works
```

---

## ✨ You're All Set!

Your Ganesh Art website is now deployed on Cloudflare Pages with automatic CI/CD. Every git push triggers a new build and deployment.

**Live URL:** `https://YOUR_REPO_NAME.pages.dev`

Enjoy! 🚀
