import { createClient } from '@supabase/supabase-js'

// ⚠️ IMPORTANT: Replace with your actual Supabase credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Collections/Tables
export const TABLES = {
  TERRITORIES: 'territories',
  COMPETITORS: 'competitors',
  COMPETITOR_LOCATIONS: 'competitor_locations',
  MARKET_SHARE: 'market_share',
  PROJECTS: 'projects',
  AC_UNITS: 'ac_units',
  MATERIALS: 'materials',
  PROJECT_MATERIALS: 'project_materials',
  SERVICES: 'services',
  PROJECT_SERVICES: 'project_services',
  DOCUMENTS: 'documents',
  PHOTOS: 'photos',
  MARKET_INTEL: 'market_intel'
}

// Project Status
export const PROJECT_STATUS = {
  PROSPEK: 'prospek',
  SURVEY: 'survey',
  PENGERJAAN: 'pengerjaan',
  SELESAI: 'selesai',
  DITOLAK: 'ditolak'
}

// Default Map Center (Makassar)
export const DEFAULT_MAP_CENTER = {
  lat: -5.1477,
  lng: 119.4327
}

export const DEFAULT_MAP_ZOOM = 12
