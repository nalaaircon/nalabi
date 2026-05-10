import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Building2, Users, MapPin, Bell, Shield, Database, Palette, Globe } from 'lucide-react'

export default function Settings() {
  const navigate = useNavigate()

  const settingsMenu = [
    {
      title: 'Competitor Management',
      description: 'Manage competitor master data, brands, and market positions',
      icon: Building2,
      color: 'bg-red-100 text-red-600',
      path: '/settings/competitors'
    },
    {
      title: 'Team Management',
      description: 'Manage team members, roles, and territory assignments',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      path: '/settings/team'
    },
    {
      title: 'Territory Settings',
      description: 'Configure sales territories and coverage areas',
      icon: MapPin,
      color: 'bg-green-100 text-green-600',
      path: '/market-share/territories'
    }
  ]

  const comingSoonMenu = [
    {
      title: 'Notifications',
      description: 'Configure email and push notification preferences',
      icon: Bell,
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      title: 'Security',
      description: 'Manage passwords, 2FA, and access controls',
      icon: Shield,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      title: 'Data Management',
      description: 'Backup, export, and import data',
      icon: Database,
      color: 'bg-cyan-100 text-cyan-600'
    },
    {
      title: 'Appearance',
      description: 'Customize themes and display preferences',
      icon: Palette,
      color: 'bg-pink-100 text-pink-600'
    },
    {
      title: 'Integrations',
      description: 'Connect with external services and APIs',
      icon: Globe,
      color: 'bg-indigo-100 text-indigo-600'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-1">Manage your application preferences and configurations</p>
      </div>

      {/* Active Settings */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {settingsMenu.map((item, index) => (
            <Card 
              key={index}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate(item.path)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Coming Soon</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comingSoonMenu.map((item, index) => (
            <Card key={index} className="opacity-60">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                    <span className="inline-block mt-2 text-xs px-2 py-1 bg-slate-100 text-slate-500 rounded">
                      Coming Soon
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* App Info */}
      <Card>
        <CardHeader>
          <CardTitle>About NalaBI</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-slate-600">Version</p>
              <p className="font-medium">2.0.0</p>
            </div>
            <div>
              <p className="text-slate-600">Environment</p>
              <p className="font-medium">Production</p>
            </div>
            <div>
              <p className="text-slate-600">Database</p>
              <p className="font-medium">Supabase</p>
            </div>
            <div>
              <p className="text-slate-600">Last Updated</p>
              <p className="font-medium">{new Date().toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
