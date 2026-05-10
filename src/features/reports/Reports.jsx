import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { supabase, TABLES } from '@/lib/supabase'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'
import { FileText, Download, Calendar, TrendingUp, DollarSign, Briefcase, Filter } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function Reports() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('all')
  const [reportType, setReportType] = useState('summary')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterByDate = (data) => {
    if (dateRange === 'all') return data
    const now = new Date()
    const ranges = {
      '7d': 7, '30d': 30, '90d': 90, '1y': 365
    }
    const days = ranges[dateRange] || 365
    const cutoff = new Date(now.setDate(now.getDate() - days))
    return data.filter(p => new Date(p.created_at) >= cutoff)
  }

  const filteredProjects = filterByDate(projects)

  // Calculate metrics
  const totalProjects = filteredProjects.length
  const completedProjects = filteredProjects.filter(p => p.status === 'selesai').length
  const totalRevenue = filteredProjects.reduce((sum, p) => sum + (p.actual_total || 0), 0)
  const totalQuotation = filteredProjects.reduce((sum, p) => sum + (p.quotation_total || 0), 0)
  const conversionRate = totalProjects > 0 ? ((completedProjects / totalProjects) * 100).toFixed(1) : 0

  // Status breakdown
  const statusBreakdown = [
    { status: 'Prospek', count: filteredProjects.filter(p => p.status === 'prospek').length },
    { status: 'Survey', count: filteredProjects.filter(p => p.status === 'survey').length },
    { status: 'Pengerjaan', count: filteredProjects.filter(p => p.status === 'pengerjaan').length },
    { status: 'Selesai', count: filteredProjects.filter(p => p.status === 'selesai').length },
    { status: 'Ditolak', count: filteredProjects.filter(p => p.status === 'ditolak').length },
  ]

  // Monthly data
  const getMonthlyData = () => {
    const monthlyMap = {}
    filteredProjects.forEach(p => {
      const date = new Date(p.created_at)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (!monthlyMap[key]) {
        monthlyMap[key] = { month: key, projects: 0, revenue: 0, quotation: 0 }
      }
      monthlyMap[key].projects++
      monthlyMap[key].revenue += (p.actual_total || 0)
      monthlyMap[key].quotation += (p.quotation_total || 0)
    })
    return Object.values(monthlyMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12)
      .map(m => ({
        ...m,
        month: new Date(m.month + '-01').toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
        revenue: m.revenue / 1000000,
        quotation: m.quotation / 1000000
      }))
  }

  const monthlyData = getMonthlyData()

  // Recent projects for detail report
  const recentProjects = filteredProjects.slice(0, 20)

  const exportToCSV = () => {
    const headers = ['Project Name', 'Client', 'Status', 'Quotation', 'Actual', 'Created Date']
    const rows = filteredProjects.map(p => [
      p.project_name,
      p.client_name,
      p.status,
      p.quotation_total || 0,
      p.actual_total || 0,
      new Date(p.created_at).toLocaleDateString('id-ID')
    ])
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nala-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (loading) {
    return <div className="p-6"><div className="text-center py-12 text-slate-400">Loading reports...</div></div>
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports</h1>
          <p className="text-slate-600 mt-1">Business performance and analytics reports</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-medium">Period:</span>
            </div>
            {[
              { value: 'all', label: 'All Time' },
              { value: '7d', label: '7 Days' },
              { value: '30d', label: '30 Days' },
              { value: '90d', label: '90 Days' },
              { value: '1y', label: '1 Year' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setDateRange(option.value)}
                className={`px-3 py-1.5 rounded-lg text-sm ${
                  dateRange === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Projects</p>
                <p className="text-xl font-bold">{totalProjects}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Conversion</p>
                <p className="text-xl font-bold text-green-600">{conversionRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Revenue</p>
                <p className="text-lg font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Quotation</p>
                <p className="text-lg font-bold">{formatCurrency(totalQuotation)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Completed</p>
                <p className="text-xl font-bold">{completedProjects}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Monthly Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `Rp ${value.toFixed(1)} Juta`} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue (Juta)" strokeWidth={2} />
                  <Line type="monotone" dataKey="quotation" stroke="#3b82f6" name="Quotation (Juta)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">No data</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Status Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusBreakdown}>
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Projects ({recentProjects.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Project</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Client</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Quotation</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Actual</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project, index) => (
                  <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{project.project_name}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{project.client_name || '-'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        project.status === 'selesai' ? 'bg-green-100 text-green-700'
                          : project.status === 'pengerjaan' ? 'bg-yellow-100 text-yellow-700'
                          : project.status === 'survey' ? 'bg-blue-100 text-blue-700'
                          : project.status === 'ditolak' ? 'bg-red-100 text-red-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>{project.status}</span>
                    </td>
                    <td className="py-3 px-4 text-sm">{formatCurrency(project.quotation_total || 0)}</td>
                    <td className="py-3 px-4 text-sm">{formatCurrency(project.actual_total || 0)}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{formatDate(project.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
