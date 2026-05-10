import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  MapPin,
  TrendingUp,
  Target,
  Map,
  BarChart3,
  Building2,
  Users,
  Settings,
  LogOut
} from 'lucide-react'

const navigation = [
  {
    title: 'Main Menu',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'All Projects', href: '/projects', icon: FolderOpen },
      { name: 'Projects Map', href: '/projects/map', icon: Map },
      { name: 'New Project', href: '/projects/new', icon: PlusCircle },
    ]
  },
  {
    title: 'Market Intelligence',
    items: [
      { name: 'Market Share', href: '/market-share', icon: TrendingUp },
      { name: 'Territory Mapping', href: '/market-share/territories', icon: Map },
      { name: 'Competitor Locations', href: '/market-share/competitors', icon: MapPin },
      { name: 'Market Analysis', href: '/market-share/analysis', icon: Target },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { name: 'Reports', href: '/reports', icon: BarChart3 },
    ]
  },
  {
    title: 'Settings',
    items: [
      { name: 'Competitors', href: '/settings/competitors', icon: Building2 },
      { name: 'Team', href: '/settings/team', icon: Users },
      { name: 'System', href: '/settings', icon: Settings },
    ]
  }
]

export default function Sidebar({ className }) {
  const location = useLocation()

  return (
    <aside className={cn("w-64 bg-slate-900 text-white flex flex-col h-screen", className)}>
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <div>
            <h1 className="text-xl font-bold">NalaBI</h1>
            <p className="text-xs text-slate-400">Business Intelligence</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navigation.map((section) => (
          <div key={section.title} className="mb-6">
            <h3 className="px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              {section.title}
            </h3>
            <div className="space-y-1 px-3">
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}