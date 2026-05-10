import { useState } from 'react'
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
  LogOut,
  ChevronRight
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
      { name: 'Territory Mapping', href: '/market-share/territories', icon: MapPin },
      { name: 'Competitor Locations', href: '/market-share/competitors', icon: Target },
      { name: 'Market Analysis', href: '/market-share/analysis', icon: BarChart3 },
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
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <aside 
      className={cn(
        "bg-slate-900 text-white flex flex-col h-screen transition-all duration-300 ease-in-out relative z-50",
        isExpanded ? "w-64" : "w-[72px]",
        className
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Logo */}
      <div className="p-4 border-b border-slate-800">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <div className={cn(
            "transition-all duration-300 overflow-hidden whitespace-nowrap",
            isExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
          )}>
            <h1 className="text-lg font-bold">NalaBI</h1>
            <p className="text-[10px] text-slate-400">Business Intelligence</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        {navigation.map((section) => (
          <div key={section.title} className="mb-4">
            {/* Section Title - only show when expanded */}
            <h3 className={cn(
              "px-4 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 transition-all duration-300 whitespace-nowrap",
              isExpanded ? "opacity-100" : "opacity-0"
            )}>
              {section.title}
            </h3>
            <div className="space-y-1 px-2">
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                      isActive
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    )}
                    title={!isExpanded ? item.name : undefined}
                  >
                    <Icon className={cn(
                      "w-5 h-5 flex-shrink-0 transition-transform duration-200",
                      !isActive && "group-hover:scale-110"
                    )} />
                    <span className={cn(
                      "transition-all duration-300 whitespace-nowrap overflow-hidden",
                      isExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
                    )}>
                      {item.name}
                    </span>
                    {/* Tooltip when collapsed */}
                    {!isExpanded && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-lg">
                        {item.name}
                      </div>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-3 border-t border-slate-800">
        <button className={cn(
          "flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200 group"
        )}>
          <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
          <span className={cn(
            "transition-all duration-300 whitespace-nowrap overflow-hidden",
            isExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
          )}>
            Logout
          </span>
        </button>
      </div>

      {/* Expand indicator */}
      <div className={cn(
        "absolute right-0 top-1/2 -translate-y-1/2 w-1 h-16 bg-blue-500 rounded-l-full transition-opacity duration-300",
        isExpanded ? "opacity-0" : "opacity-50"
      )} />
    </aside>
  )
}