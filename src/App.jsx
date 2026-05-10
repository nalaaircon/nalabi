import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Dashboard from './features/dashboard/Dashboard'
import MarketShareOverview from './features/marketShare/components/MarketShareOverview'
import CompetitorLocations from './features/marketShare/components/CompetitorLocations'
import TerritoryManagement from './features/marketShare/components/TerritoryManagement'
import MarketAnalysis from './features/marketShare/components/MarketAnalysis'
import AllProjects from './features/projects/AllProjects'
import ProjectDetail from './features/projects/ProjectDetail'
import ProjectsMap from './features/projects/ProjectsMap'
import AddProject from './features/projects/AddProject'
import EditProject from './features/projects/EditProject'
import Reports from './features/reports/Reports'
import CompetitorSettings from './features/settings/CompetitorSettings'
import TeamManagement from './features/settings/TeamManagement'
import Settings from './features/settings/Settings'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          {/* Market Intelligence */}
          <Route path="market-share" element={<MarketShareOverview />} />
          <Route path="market-share/territories" element={<TerritoryManagement />} />
          <Route path="market-share/competitors" element={<CompetitorLocations />} />
          <Route path="market-share/analysis" element={<MarketAnalysis />} />
          
          {/* Projects */}
          <Route path="projects" element={<AllProjects />} />
          <Route path="projects/new" element={<AddProject />} />
          <Route path="projects/map" element={<ProjectsMap />} />
          <Route path="projects/edit/:id" element={<EditProject />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          
          {/* Reports */}
          <Route path="reports" element={<Reports />} />
          
          {/* Settings */}
          <Route path="settings" element={<Settings />} />
          <Route path="settings/competitors" element={<CompetitorSettings />} />
          <Route path="settings/team" element={<TeamManagement />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App