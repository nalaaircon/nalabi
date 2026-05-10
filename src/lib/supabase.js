import { createClient } from '@supabase/supabase-js'

// Supabase Configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://rbtjoxmtuqsatpnskzpu.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJidGpveG10dXFzYXRwbnNrenB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzMTAxODUsImV4cCI6MjA4NDg4NjE4NX0.MThKLD5SVRsVcLPyYrkQSrX6mtb0O6W71J2syPvaQYE'

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// No demo mode - always use real database
export const IS_MOCK_MODE = false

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
