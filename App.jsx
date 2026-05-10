import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Dashboard from './features/dashboard/Dashboard'
import MarketShareOverview from './features/marketShare/components/MarketShareOverview'
import CompetitorLocations from './features/marketShare/components/CompetitorLocations'
import AllProjects from './features/projects/AllProjects'
import ProjectDetail from './features/projects/ProjectDetail'
import ProjectsMap from './features/projects/ProjectsMap'
import AddProject from './features/projects/AddProject'
import EditProject from './features/projects/EditProject'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          <Route path="market-share" element={<MarketShareOverview />} />
          <Route path="market-share/territories" element={<div className="p-6"><h1 className="text-3xl font-bold">Territory Management</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          <Route path="market-share/competitors" element={<CompetitorLocations />} />
          <Route path="market-share/analysis" element={<div className="p-6"><h1 className="text-3xl font-bold">Market Analysis</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          
          <Route path="projects" element={<AllProjects />} />
          <Route path="projects/new" element={<AddProject />} />
          <Route path="projects/map" element={<ProjectsMap />} />
          <Route path="projects/edit/:id" element={<EditProject />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          
          <Route path="reports" element={<div className="p-6"><h1 className="text-3xl font-bold">Reports</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          
          <Route path="settings" element={<div className="p-6"><h1 className="text-3xl font-bold">Settings</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          <Route path="settings/competitors" element={<div className="p-6"><h1 className="text-3xl font-bold">Competitor Settings</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          <Route path="settings/team" element={<div className="p-6"><h1 className="text-3xl font-bold">Team Management</h1><p className="text-slate-600 mt-2">Coming soon...</p></div>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App