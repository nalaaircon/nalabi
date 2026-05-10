# 🚀 SETUP GUIDE - NalaBI V2

Panduan lengkap setup dari NOL sampai running!

## 📋 Step-by-Step Setup

### STEP 1: Setup Supabase (15 menit)

#### 1.1 Create Supabase Account
1. Buka https://supabase.com
2. Klik **Start your project**
3. Sign up dengan GitHub atau email
4. Verifikasi email

#### 1.2 Create New Project
1. Di dashboard, klik **New Project**
2. Isi form:
   - **Name:** nalabi-v2
   - **Database Password:** (buat password kuat, save di tempat aman!)
   - **Region:** Singapore (Southeast Asia - paling dekat)
   - **Pricing Plan:** Free (cukup untuk development)
3. Klik **Create new project**
4. Tunggu ~2 menit (project sedang di-provision)

#### 1.3 Run Database Schema
1. Setelah project ready, buka **SQL Editor** (di sidebar kiri)
2. Klik **New query**
3. Copy paste **seluruh isi** file `supabase-schema.sql` ke editor
4. Klik **Run** (atau Ctrl/Cmd + Enter)
5. Tunggu sampai muncul "Success. No rows returned"
6. ✅ Database schema selesai!

#### 1.4 Verify Schema
1. Klik **Table Editor** (di sidebar)
2. Pastikan ada tables:
   - territories (ada 3 rows sample data)
   - competitors (ada 6 rows)
   - competitor_locations (ada 5 rows)
   - materials (ada 13 rows)
   - services (ada 3 rows)
   - dll.

#### 1.5 Get API Keys
1. Klik **Settings** (icon gear di sidebar)
2. Klik **API**
3. Di section **Project API keys**, copy:
   - **Project URL** (contoh: https://xxxxx.supabase.co)
   - **anon public** key (string panjang mulai dengan eyJ...)
4. Save kedua nilai ini, akan dipakai di step berikutnya

---

### STEP 2: Setup Local Development (10 menit)

#### 2.1 Install Node.js (jika belum)
1. Download dari https://nodejs.org (pilih LTS version)
2. Install dengan default settings
3. Verify: buka terminal/cmd, ketik:
   ```bash
   node --version  # should show v18.x.x or higher
   npm --version   # should show 9.x.x or higher
   ```

#### 2.2 Extract Project
```bash
# Extract nalabi-v2.zip ke folder pilihan Anda
cd nalabi-v2
```

#### 2.3 Install Dependencies
```bash
npm install
```
Tunggu ~2-3 menit sampai selesai

#### 2.4 Configure Environment Variables
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit file `.env` dengan text editor favorit:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
Paste URL dan anon key yang Anda copy dari Supabase!

---

### STEP 3: Run Development Server

```bash
npm run dev
```

Output akan seperti ini:
```
  VITE v5.0.11  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

Buka browser ke `http://localhost:5173`

---

## ✅ Verification Checklist

### Supabase Check
- [ ] Project created successfully
- [ ] Database schema executed (no errors)
- [ ] Sample data visible in Table Editor
- [ ] API keys copied

### Local Development Check
- [ ] `npm install` completed without errors
- [ ] `.env` file configured with Supabase credentials
- [ ] `npm run dev` starts without errors
- [ ] Browser opens to localhost:5173
- [ ] No console errors (press F12 to check)

### App Functionality Check
- [ ] Sidebar navigation works
- [ ] Dashboard page loads
- [ ] Market Share page shows data
- [ ] Competitor Locations page loads locations
- [ ] Map displays with markers
- [ ] No "Supabase connection error" messages

---

## 🐛 Common Issues & Solutions

### Issue 1: `npm install` fails
**Solution:**
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Issue 2: Map tidak muncul
**Solution:**
- Check browser console (F12) untuk errors
- Verify Leaflet CSS loaded (check Network tab)
- Clear browser cache (Ctrl+Shift+Delete)

### Issue 3: Data tidak load / "Failed to fetch"
**Possible causes:**
1. **Wrong Supabase credentials**
   - Re-check `.env` file
   - Verify URL dan anon key correct
   - No extra spaces or quotes

2. **RLS Policies not applied**
   - Go to Supabase → SQL Editor
   - Run: `SELECT * FROM territories;`
   - If error, re-run entire schema

3. **Network issues**
   - Check internet connection
   - Try different network
   - Disable VPN if active

### Issue 4: "Cannot find module" errors
**Solution:**
```bash
# Make sure you're in the right directory
cd nalabi-v2

# Reinstall dependencies
npm install

# Check if all imports are correct
npm run dev
```

### Issue 5: Port 5173 already in use
**Solution:**
```bash
# Kill process on port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID_NUMBER> /F

# Mac/Linux:
lsof -ti:5173 | xargs kill -9

# Or just use different port
npm run dev -- --port 3000
```

---

## 🎯 Next Steps After Setup

### 1. Explore the App
- [ ] Navigate semua menu di sidebar
- [ ] Coba filter di Competitor Locations
- [ ] Toggle map layers
- [ ] Check responsive design (resize browser)

### 2. Customize Sample Data
- Di Supabase Table Editor, edit:
  - Territories: sesuaikan dengan wilayah Anda
  - Competitors: tambah/edit kompetitor real
  - Competitor Locations: update koordinat real

### 3. Add Your Projects
- Navigate to Projects (coming soon feature)
- Atau manual insert via Supabase Table Editor

### 4. Learn the Code
- Baca README.md untuk architecture overview
- Explore `src/features/marketShare/` untuk market share logic
- Check `src/components/maps/TerritoryMap.jsx` untuk Leaflet implementation

---

## 📚 Additional Resources

### Documentation
- [Supabase Docs](https://supabase.com/docs)
- [React Router Docs](https://reactrouter.com)
- [Leaflet Docs](https://leafletjs.com)
- [Tailwind CSS Docs](https://tailwindcss.com)

### Video Tutorials (jika butuh)
- Supabase Setup: https://www.youtube.com/watch?v=dU7GwCOgvNY
- React + Vite: https://www.youtube.com/watch?v=Tn6-PIqc4UM
- Leaflet Maps: https://www.youtube.com/watch?v=nZaZ65u8gRY

---

## 💡 Pro Tips

1. **Development Best Practices**
   - Selalu commit changes sebelum major updates
   - Test di browser lain (Chrome, Firefox, Safari)
   - Use React DevTools extension untuk debugging

2. **Supabase Best Practices**
   - Backup database regularly (Supabase dashboard)
   - Monitor usage di Supabase dashboard (free tier limits)
   - Set up proper RLS policies before production

3. **Performance Tips**
   - Lazy load components jika app makin besar
   - Optimize images sebelum upload
   - Use production build untuk deploy: `npm run build`

---

## 🤝 Need Help?

Jika masih stuck setelah follow semua steps:

1. Check browser console (F12) untuk error messages
2. Check terminal untuk error logs
3. Google specific error messages
4. Check GitHub Issues di React/Vite/Supabase repos

---

**Selamat Coding! 🚀**

Remember: Ini adalah starting point. Feel free untuk customize sesuai kebutuhan bisnis Nala Aircon!
