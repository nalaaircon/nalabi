-- ====================================
-- FIX RLS POLICIES - ALLOW ANON ACCESS
-- Jalankan di Supabase SQL Editor
-- ====================================

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Allow all for authenticated users" ON territories;
DROP POLICY IF EXISTS "Allow all for authenticated users" ON competitors;
DROP POLICY IF EXISTS "Allow all for authenticated users" ON competitor_locations;
DROP POLICY IF EXISTS "Allow all for authenticated users" ON market_share;
DROP POLICY IF EXISTS "Allow all for authenticated users" ON projects;
DROP POLICY IF EXISTS "Allow all for authenticated users" ON market_intel;

-- Create permissive policies for all users (including anon)
CREATE POLICY "Allow read for all" ON territories FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON territories FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON territories FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON territories FOR DELETE USING (true);

CREATE POLICY "Allow read for all" ON competitors FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON competitors FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON competitors FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON competitors FOR DELETE USING (true);

CREATE POLICY "Allow read for all" ON competitor_locations FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON competitor_locations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON competitor_locations FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON competitor_locations FOR DELETE USING (true);

CREATE POLICY "Allow read for all" ON market_share FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON market_share FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON market_share FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON market_share FOR DELETE USING (true);

CREATE POLICY "Allow read for all" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON projects FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON projects FOR DELETE USING (true);

CREATE POLICY "Allow read for all" ON market_intel FOR SELECT USING (true);
CREATE POLICY "Allow insert for all" ON market_intel FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for all" ON market_intel FOR UPDATE USING (true);
CREATE POLICY "Allow delete for all" ON market_intel FOR DELETE USING (true);

-- Also for related tables
CREATE POLICY "Allow all for ac_units" ON ac_units FOR ALL USING (true);
CREATE POLICY "Allow all for materials" ON materials FOR ALL USING (true);
CREATE POLICY "Allow all for project_materials" ON project_materials FOR ALL USING (true);
CREATE POLICY "Allow all for services" ON services FOR ALL USING (true);
CREATE POLICY "Allow all for project_services" ON project_services FOR ALL USING (true);
CREATE POLICY "Allow all for documents" ON documents FOR ALL USING (true);
CREATE POLICY "Allow all for photos" ON photos FOR ALL USING (true);

-- Verify
DO $$
BEGIN
    RAISE NOTICE '✅ RLS Policies Updated - Anon access allowed!';
END $$;
