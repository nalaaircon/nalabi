import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TrendingUp, DollarSign, Briefcase, Users, Calendar, MapPin } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalRevenue: 0,
    recentProjects: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data: projects, error } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const totalProjects = projects?.length || 0
      const activeProjects = projects?.filter(p => 
        p.status === 'survey' || p.status === 'pengerjaan' || p.status === 'prospek'
      ).length || 0
      const completedProjects = projects?.filter(p => p.status === 'selesai').length || 0
      
      const totalRevenue = projects?.reduce((sum, p) => sum + (p.actual_total || 0), 0) || 0
      
      const recentProjects = projects?.slice(0, 5) || []

      setStats({
        totalProjects,
        activeProjects,
        completedProjects,
        totalRevenue,
        recentProjects
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    const icons = {
      prospek: '🎯',
      survey: '📋',
      pengerjaan: '🔨',
      selesai: '✅',
      ditolak: '❌'
    }
    return icons[status] || '📁'
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-slate-400">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome to NalaBI - Business Intelligence</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Projects</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totalProjects}</p>
                <p className="text-sm text-blue-600 mt-1">All time</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Projects</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats.activeProjects}</p>
                <p className="text-sm text-green-600 mt-1">In progress</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Completed</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats.completedProjects}</p>
                <p className="text-sm text-purple-600 mt-1">Finished</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Revenue</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  {stats.totalRevenue > 0 ? formatCurrency(stats.totalRevenue) : 'Rp 0'}
                </p>
                <p className="text-sm text-orange-600 mt-1">From completed</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recentProjects.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No projects yet</div>
            ) : (
              stats.recentProjects.map(project => (
                <div
                  key={project.id}
                  className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
                    {getStatusIcon(project.status)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{project.project_name}</p>
                    <p className="text-sm text-slate-600">{project.client_name || 'No client'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600">
                      {new Date(project.created_at).toLocaleDateString('id-ID')}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      project.status === 'selesai' ? 'bg-green-100 text-green-700' :
                      project.status === 'pengerjaan' ? 'bg-yellow-100 text-yellow-700' :
                      project.status === 'survey' ? 'bg-blue-100 text-blue-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/projects/new')}>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Briefcase className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-lg">New Project</h3>
              <p className="text-sm text-slate-600 mt-1">Create a new HVAC project</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/projects')}>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-bold text-lg">View All Projects</h3>
              <p className="text-sm text-slate-600 mt-1">Browse all {stats.totalProjects} projects</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/market-share')}>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-lg">Market Intelligence</h3>
              <p className="text-sm text-slate-600 mt-1">Track competitors & market share</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}