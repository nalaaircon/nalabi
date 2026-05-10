import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useTerritories } from '../hooks/useTerritories'
import { useCompetitors } from '../hooks/useCompetitors'
import { supabase, TABLES } from '@/lib/supabase'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts'
import { TrendingUp, TrendingDown, Building2, MapPin, Target, Calendar } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

export default function MarketAnalysis() {
  const { territories } = useTerritories()
  const { competitors, competitorLocations } = useCompetitors()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('all')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate stats
  const totalProjects = projects.length
  const completedProjects = projects.filter(p => p.status === 'selesai').length
  const totalRevenue = projects.reduce((sum, p) => sum + (p.actual_total || 0), 0)
  const avgProjectValue = completedProjects > 0 ? totalRevenue / completedProjects : 0
  const winRate = totalProjects > 0 ? ((completedProjects / totalProjects) * 100).toFixed(1) : 0

  // Projects by status
  const projectsByStatus = [
    { name: 'Prospek', value: projects.filter(p => p.status === 'prospek').length, color: '#9333ea' },
    { name: 'Survey', value: projects.filter(p => p.status === 'survey').length, color: '#3b82f6' },
    { name: 'Pengerjaan', value: projects.filter(p => p.status === 'pengerjaan').length, color: '#eab308' },
    { name: 'Selesai', value: projects.filter(p => p.status === 'selesai').length, color: '#22c55e' },
    { name: 'Ditolak', value: projects.filter(p => p.status === 'ditolak').length, color: '#ef4444' },
  ].filter(item => item.value > 0)

  // Competitor strength analysis
  const competitorStrength = competitors.map(comp => ({
    name: comp.name,
    locations: competitorLocations.filter(l => l.competitor_id === comp.id && l.status === 'Active').length,
    strength: comp.strength_rating || 0,
    position: comp.market_position
  })).sort((a, b) => b.locations - a.locations)

  // Projects by month (last 6 months)
  const getMonthlyData = () => {
    const months = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
      
      const monthProjects = projects.filter(p => {
        const pDate = new Date(p.created_at)
        return pDate.getFullYear() === date.getFullYear() && pDate.getMonth() === date.getMonth()
      })
      
      months.push({
        name: monthName,
        projects: monthProjects.length,
        revenue: monthProjects.reduce((sum, p) => sum + (p.actual_total || 0), 0) / 1000000
      })
    }
    return months
  }

  const monthlyData = getMonthlyData()

  // Territory performance
  const territoryPerformance = territories.map(territory => {
    const territoryProjects = projects.filter(p => p.territory_id === territory.id)
    const revenue = territoryProjects.reduce((sum, p) => sum + (p.actual_total || 0), 0)
    const target = territory.target_monthly || 0
    const achievement = target > 0 ? ((revenue / target) * 100).toFixed(1) : 0
    
    return {
      name: territory.name,
      revenue: revenue / 1000000,
      target: target / 1000000,
      achievement: parseFloat(achievement),
      projects: territoryProjects.length
    }
  })

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-slate-400">Loading analysis...</div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Market Analysis</h1>
          <p className="text-slate-600 mt-1">Comprehensive market and performance insights</p>
        </div>
        <div className="flex gap-2">
          {['all', '3m', '6m', '1y'].map(period => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                selectedPeriod === period
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {period === 'all' ? 'All Time' : period.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Projects</p>
                <p className="text-2xl font-bold mt-1">{totalProjects}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Win Rate</p>
                <p className="text-2xl font-bold mt-1 text-green-600">{winRate}%</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Revenue</p>
                <p className="text-xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Avg Value</p>
                <p className="text-xl font-bold mt-1">{formatCurrency(avgProjectValue)}</p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Competitors</p>
                <p className="text-2xl font-bold mt-1 text-red-600">{competitors.length}</p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Monthly Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="projects" stroke="#3b82f6" name="Projects" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue (Juta)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Projects by Status</CardTitle></CardHeader>
          <CardContent>
            {projectsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={projectsByStatus} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}>
                    {projectsByStatus.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">No data</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Competitor Presence</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={competitorStrength.slice(0, 8)} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} />
                <Tooltip />
                <Bar dataKey="locations" fill="#ef4444" name="Locations" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Territory Performance</CardTitle></CardHeader>
          <CardContent>
            {territoryPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={territoryPerformance}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue (Juta)" />
                  <Bar dataKey="target" fill="#94a3b8" name="Target (Juta)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">No territories</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Competitor Table */}
      <Card>
        <CardHeader><CardTitle>Competitor Intelligence Summary</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Competitor</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Position</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Locations</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Strength</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Threat Level</th>
                </tr>
              </thead>
              <tbody>
                {competitorStrength.map((comp, index) => {
                  const competitor = competitors.find(c => c.name === comp.name)
                  const threatLevel = comp.locations >= 3 ? 'High' : comp.locations >= 1 ? 'Medium' : 'Low'
                  return (
                    <tr key={index} className="border-b border-slate-100">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: competitor?.color || '#ef4444' }}></div>
                          <span className="font-medium">{comp.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">{competitor?.brand_type || '-'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          comp.position === 'Premium' ? 'bg-purple-100 text-purple-700'
                            : comp.position === 'Mid-range' ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}>{comp.position || '-'}</span>
                      </td>
                      <td className="py-3 px-4 text-sm">{comp.locations}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(i => (
                            <div key={i} className={`w-2 h-4 rounded ${i <= comp.strength ? 'bg-blue-500' : 'bg-slate-200'}`}></div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          threatLevel === 'High' ? 'bg-red-100 text-red-700'
                            : threatLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        }`}>{threatLevel}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
