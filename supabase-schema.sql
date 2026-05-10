-- ====================================
-- NALABI V2 - SUPABASE DATABASE SCHEMA
-- Market Intelligence & Territory Mapping
-- ====================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================================
-- 1. TERRITORIES (Pembagian Area)
-- ====================================
CREATE TABLE territories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3b82f6', -- HEX color untuk map
    boundary_polygon JSONB, -- GeoJSON polygon coordinates
    assigned_to VARCHAR(255), -- Sales person/team
    target_monthly DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 2. COMPETITORS (Master Data Kompetitor)
-- ====================================
CREATE TABLE competitors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    brand_type VARCHAR(100), -- "AC Brand", "Installation Service", "Retailer"
    logo_url TEXT,
    color VARCHAR(7) DEFAULT '#ef4444', -- Brand color untuk marker
    market_position VARCHAR(50), -- "Premium", "Mid-range", "Budget"
    strength_rating INT CHECK (strength_rating >= 1 AND strength_rating <= 5),
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 3. COMPETITOR LOCATIONS (Lokasi di Peta)
-- ====================================
CREATE TABLE competitor_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competitor_id INT REFERENCES competitors(id) ON DELETE CASCADE,
    location_type VARCHAR(100), -- "Showroom", "Service Center", "Dealer", "Project Site"
    name VARCHAR(255) NOT NULL, -- Nama lokasi spesifik
    address TEXT,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    territory_id UUID REFERENCES territories(id),
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Active', -- "Active", "Closed", "Temporary"
    verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMPTZ,
    verified_by VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 4. MARKET SHARE DATA
-- ====================================
CREATE TABLE market_share (
    id SERIAL PRIMARY KEY,
    territory_id UUID REFERENCES territories(id),
    competitor_id INT REFERENCES competitors(id),
    period_month INT CHECK (period_month >= 1 AND period_month <= 12),
    period_year INT,
    estimated_projects INT DEFAULT 0,
    estimated_revenue DECIMAL(15,2) DEFAULT 0,
    market_percentage DECIMAL(5,2) DEFAULT 0,
    data_source VARCHAR(255), -- "Survey", "Intel", "Public Data"
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(territory_id, competitor_id, period_month, period_year)
);

-- ====================================
-- 5. PROJECTS (Enhanced)
-- ====================================
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255),
    client_phone VARCHAR(20),
    client_email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'survey', -- prospek, survey, pengerjaan, selesai, ditolak
    description TEXT,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    territory_id UUID REFERENCES territories(id),
    
    -- Financial Data
    quotation_total DECIMAL(15,2) DEFAULT 0,
    actual_total DECIMAL(15,2) DEFAULT 0,
    profit_margin DECIMAL(15,2) DEFAULT 0,
    
    -- Competitor Intelligence
    competitor_notes TEXT,
    competitors_involved JSONB, -- Array of competitor IDs
    
    -- Dates
    survey_date TIMESTAMPTZ,
    start_date TIMESTAMPTZ,
    completion_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by VARCHAR(255)
);

-- ====================================
-- 6. AC UNITS
-- ====================================
CREATE TABLE ac_units (
    id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    ac_type VARCHAR(100),
    condition VARCHAR(50),
    quotation_qty INT DEFAULT 0,
    quotation_price DECIMAL(15,2) DEFAULT 0,
    real_qty INT DEFAULT 0,
    real_price DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 7. MATERIALS
-- ====================================
CREATE TABLE materials (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50), -- "Pipa", "Kabel", "Accessories"
    unit VARCHAR(20) DEFAULT 'pcs',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_materials (
    id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    material_id INT REFERENCES materials(id),
    quotation_qty DECIMAL(10,2) DEFAULT 0,
    quotation_price DECIMAL(15,2) DEFAULT 0,
    real_qty DECIMAL(10,2) DEFAULT 0,
    real_price DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 8. SERVICES
-- ====================================
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    unit VARCHAR(20) DEFAULT 'unit',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_services (
    id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    service_id INT REFERENCES services(id),
    quotation_qty INT DEFAULT 0,
    quotation_price DECIMAL(15,2) DEFAULT 0,
    real_qty INT DEFAULT 0,
    real_price DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 9. DOCUMENTS & PHOTOS
-- ====================================
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    document_type VARCHAR(50), -- "penawaran", "bast", "invoice", "other"
    filename VARCHAR(255),
    file_url TEXT,
    file_size INT,
    uploaded_by VARCHAR(255),
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    photo_url TEXT,
    cloudinary_public_id VARCHAR(255),
    caption TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- 10. MARKET INTELLIGENCE REPORTS
-- ====================================
CREATE TABLE market_intel (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- "Competitor Activity", "Price Change", "New Product"
    competitor_id INT REFERENCES competitors(id),
    territory_id UUID REFERENCES territories(id),
    description TEXT,
    impact_level VARCHAR(50) DEFAULT 'Medium', -- "High", "Medium", "Low"
    attachments JSONB,
    reported_by VARCHAR(255),
    reported_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================
-- INDEXES FOR PERFORMANCE
-- ====================================
CREATE INDEX idx_competitor_locations_coords ON competitor_locations(latitude, longitude);
CREATE INDEX idx_competitor_locations_territory ON competitor_locations(territory_id);
CREATE INDEX idx_competitor_locations_competitor ON competitor_locations(competitor_id);
CREATE INDEX idx_projects_territory ON projects(territory_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_market_share_period ON market_share(period_year, period_month);

-- ====================================
-- UPDATED_AT TRIGGERS
-- ====================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_territories_updated_at BEFORE UPDATE ON territories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_competitors_updated_at BEFORE UPDATE ON competitors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_competitor_locations_updated_at BEFORE UPDATE ON competitor_locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ====================================
-- SEED DATA
-- ====================================

-- Insert Default Materials
INSERT INTO materials (name, category, unit) VALUES
    ('Pipa 1/4" - 3/8"', 'Pipa', 'm'),
    ('Pipa 1/4" - 1/2"', 'Pipa', 'm'),
    ('Pipa 3/8" - 5/8"', 'Pipa', 'm'),
    ('Kabel 2x1.5', 'Kabel', 'm'),
    ('Kabel 2x2.5', 'Kabel', 'm'),
    ('Kabel 3x2.5', 'Kabel', 'm'),
    ('Kabel 4x2.5', 'Kabel', 'm'),
    ('Bracket', 'Accessories', 'pcs'),
    ('Ducktip', 'Accessories', 'pcs'),
    ('Isolasi Listrik', 'Accessories', 'roll'),
    ('Sadel', 'Accessories', 'pcs'),
    ('Duckting', 'Accessories', 'm'),
    ('Armaflex', 'Accessories', 'm');

-- Insert Default Services
INSERT INTO services (name, unit) VALUES
    ('Jasa Pasang', 'unit'),
    ('Jasa Tarik Pipa', 'unit'),
    ('Jasa Bobok', 'unit');

-- Insert Sample Territories (Makassar)
INSERT INTO territories (name, description, color, assigned_to, target_monthly) VALUES
    ('Makassar Utara', 'Kecamatan: Tamalate, Rappocini, Manggala', '#10b981', 'Tim A', 50000000),
    ('Makassar Tengah', 'Kecamatan: Panakkukang, Makassar, Mariso', '#3b82f6', 'Tim B', 60000000),
    ('Makassar Selatan', 'Kecamatan: Ujung Tanah, Wajo, Bontoala', '#f59e0b', 'Tim C', 45000000);

-- Insert Sample Competitors
INSERT INTO competitors (name, brand_type, color, market_position, strength_rating) VALUES
    ('Daikin Official', 'AC Brand', '#0066CC', 'Premium', 5),
    ('LG Service Center', 'AC Brand', '#A50034', 'Mid-range', 4),
    ('Panasonic', 'AC Brand', '#0062AC', 'Mid-range', 4),
    ('Sharp Electronics', 'AC Brand', '#E60012', 'Budget', 3),
    ('Gree Indonesia', 'AC Brand', '#00A650', 'Budget', 3),
    ('AC Cool Service', 'Installation Service', '#6b7280', 'Mid-range', 3);

-- Insert Sample Competitor Locations (Makassar)
INSERT INTO competitor_locations (competitor_id, location_type, name, address, latitude, longitude, status, verified) VALUES
    (1, 'Showroom', 'Daikin Proshop MTC', 'Jl. Racing Center No.8, Makassar', -5.1364, 119.4223, 'Active', true),
    (2, 'Service Center', 'LG Service Center Panakkukang', 'Mall Panakkukang Lt.2, Makassar', -5.1489, 119.4322, 'Active', true),
    (3, 'Showroom', 'Panasonic Electronics', 'Jl. AP Pettarani, Makassar', -5.1629, 119.4369, 'Active', false),
    (4, 'Service Center', 'Sharp Service MTC', 'MTC Karebosi Lt.1, Makassar', -5.1386, 119.4215, 'Active', true),
    (6, 'Service Center', 'AC Cool - Tamalanrea', 'Jl. Perintis Kemerdekaan, Makassar', -5.1200, 119.4900, 'Active', false);

-- Enable Row Level Security (RLS)
ALTER TABLE territories ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitor_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_share ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_intel ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Allow all for authenticated users - customize as needed)
CREATE POLICY "Allow all for authenticated users" ON territories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON competitors FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON competitor_locations FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON market_share FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users" ON market_intel FOR ALL USING (auth.role() = 'authenticated');

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ NalaBI V2 Database Schema Created Successfully!';
    RAISE NOTICE '📊 Tables: territories, competitors, competitor_locations, market_share, projects, etc.';
    RAISE NOTICE '🌱 Seed data inserted for materials, services, territories, and competitors';
END $$;
