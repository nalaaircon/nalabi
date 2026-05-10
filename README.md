# NalaBI V2 - Business Intelligence System

Modern business intelligence platform untuk **Nala Aircon** dengan fitur **Market Share Analysis**, **Territory Mapping**, dan **Competitor Tracking**.

## 🚀 Tech Stack

### Frontend
- **React 18** - UI Library
- **Vite** - Build tool & dev server
- **React Router** - Client-side routing
- **Zustand** - State management
- **Tailwind CSS** - Utility-first styling
- **Leaflet** - Interactive maps
- **Recharts** - Data visualization

### Backend
- **Supabase** - PostgreSQL database & authentication
- **Row Level Security** - Database security

## 📋 Prerequisites

- Node.js 18+ dan npm
- Supabase account (gratis di [supabase.com](https://supabase.com))

## 🛠️ Setup Instructions

### 1. Clone/Copy Project

```bash
cd nalabi-v2
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Supabase

#### a. Buat Supabase Project
1. Buka [supabase.com](https://supabase.com) dan sign up
2. Create new project
3. Tunggu ~2 menit sampai project selesai dibuat

#### b. Run Database Schema
1. Di Supabase Dashboard, buka **SQL Editor**
2. Copy paste isi file `supabase-schema.sql`
3. Klik **Run** untuk execute schema

#### c. Get API Credentials
1. Di Supabase Dashboard, buka **Settings** → **API**
2. Copy:
   - **Project URL** 
   - **anon/public key**

### 4. Configure Environment Variables

```bash
# Copy .env.example ke .env
cp .env.example .env

# Edit .env dan masukkan credentials Supabase
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Run Development Server

```bash
npm run dev
```

Buka browser ke `http://localhost:5173`

## 📁 Project Structure

```
nalabi-v2/
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   ├── layout/          # Layout components (Sidebar, Header)
│   │   └── maps/            # Map components
│   ├── features/
│   │   ├── dashboard/       # Dashboard module
│   │   ├── projects/        # Project management
│   │   └── marketShare/     # Market intelligence
│   │       ├── components/  # Market share UI
│   │       ├── hooks/       # Data fetching hooks
│   │       └── store/       # Market share state
│   ├── lib/
│   │   ├── supabase.js      # Supabase client
│   │   └── utils.js         # Utility functions
│   ├── stores/
│   │   └── useStore.js      # Global state (Zustand)
│   ├── App.jsx              # Main app with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── supabase-schema.sql      # Database schema
├── package.json
└── README.md
```

## 🗺️ Key Features

### 1. Market Share Dashboard
- **URL:** `/market-share`
- Pie chart market share by competitor
- Bar chart locations by territory
- Interactive map dengan territories & competitor markers
- Top competitors ranking

### 2. Territory Mapping
- **URL:** `/market-share/territories`
- Pembagian wilayah dengan polygon boundaries
- Assign sales teams per territory
- Target setting & tracking

### 3. Competitor Locations
- **URL:** `/market-share/competitors`
- Database semua lokasi kompetitor
- Filter by competitor, type, status, verification
- Verify locations
- CRUD operations

### 4. Interactive Map (Leaflet)
- Toggle layers: Territories, Competitors, Our Projects
- Custom markers dengan brand colors
- Popups dengan detail informasi
- Auto-fit bounds based on data

## 🎨 UI Components

### Pre-built Components
- `Button` - Multiple variants (default, outline, ghost, danger)
- `Card` - Content containers
- `Toast` - Notifications
- `TerritoryMap` - Interactive map with Leaflet

### Styling
Menggunakan **Tailwind CSS** dengan custom design system:
- Primary: Blue (#3b82f6)
- Success: Green (#10b981)
- Danger: Red (#ef4444)
- Warning: Orange (#f59e0b)

## 📊 Database Schema

### Main Tables
- `territories` - Pembagian area/wilayah
- `competitors` - Master data kompetitor
- `competitor_locations` - Lokasi kompetitor di peta
- `market_share` - Data market share per periode
- `projects` - Project Nala Aircon
- `ac_units`, `materials`, `services` - Project details

### Sample Data
Schema sudah include seed data:
- 3 territories (Makassar Utara, Tengah, Selatan)
- 6 competitors (Daikin, LG, Panasonic, Sharp, Gree, AC Cool)
- 5 competitor locations di Makassar
- 13 default materials
- 3 default services

## 🔐 Authentication

Currently using Supabase Row Level Security (RLS):
- All tables require authentication
- Configure RLS policies in Supabase dashboard as needed

## 🚧 To Do / Coming Soon

- [ ] Add Project CRUD operations
- [ ] Territory polygon drawing tool
- [ ] Market share historical trends
- [ ] Export reports (PDF/Excel)
- [ ] Mobile responsive optimization
- [ ] User role management
- [ ] Real-time updates (Supabase Realtime)

## 🐛 Troubleshooting

### Map tidak muncul
- Check console untuk errors
- Pastikan Leaflet CSS di-import
- Verify latitude/longitude data format

### Data tidak load
- Check Supabase connection di browser console
- Verify .env credentials
- Check RLS policies di Supabase

### Build errors
- Delete `node_modules` dan `package-lock.json`
- Run `npm install` lagi
- Clear cache: `npm cache clean --force`

## 📝 Development Notes

### Adding New Routes
Edit `src/App.jsx`:
```jsx
<Route path="new-route" element={<YourComponent />} />
```

### Adding Sidebar Menu
Edit `src/components/layout/Sidebar.jsx`:
```jsx
{ name: 'New Menu', href: '/new-route', icon: IconComponent }
```

### Custom Hooks
Lihat `src/features/marketShare/hooks/` untuk contoh:
- `useTerritories.js`
- `useCompetitors.js`

## 🤝 Contributing

Untuk menambahkan fitur baru:
1. Create branch baru
2. Implementasi fitur
3. Test thoroughly
4. Create pull request

## 📞 Support

Untuk pertanyaan atau issues:
- Yuzar - CV Nala Karya / PT Bank Sulselbar

---

**Built with ❤️ for Nala Aircon - Makassar, Indonesia**
