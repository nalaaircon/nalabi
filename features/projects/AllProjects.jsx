import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'
import { Search, MapPin, Phone, Calendar, Eye, Plus, Trash2, Edit } from 'lucide-react'

export default function AllProjects() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    filterProjects()
  }, [searchTerm, statusFilter, projects])

  const fetchProjects = async () => {
    setLoading(true)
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

  const filterProjects = () => {
    let filtered = [...projects]

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.address?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter)
    }

    setFilteredProjects(filtered)
  }

  const deleteProject = async (projectId, projectName) => {
    if (!confirm(`Hapus project "${projectName}"?\n\nSemua data terkait (AC units, foto, dokumen) juga akan dihapus. Aksi ini tidak bisa dibatalkan.`)) return

    try {
      // 1. Hapus foto dari Storage bucket
      const { data: photos } = await supabase
        .from(TABLES.PHOTOS)
        .select('photo_url')
        .eq('project_id', projectId)

      if (photos?.length > 0) {
        const storagePaths = photos
          .filter(p => p.photo_url?.includes('/project-photos/'))
          .map(p => p.photo_url.split('/project-photos/')[1])
          .filter(Boolean)

        if (storagePaths.length > 0) {
          await supabase.storage.from('project-photos').remove(storagePaths)
        }
      }

      // 2. Hapus project (CASCADE otomatis hapus ac_units, photos, materials, dll)
      const { error } = await supabase
        .from(TABLES.PROJECTS)
        .delete()
        .eq('id', projectId)

      if (error) throw error

      // 3. Update state lokal
      setProjects(prev => prev.filter(p => p.id !== projectId))
      alert('✅ Project berhasil dihapus!')
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('❌ Gagal menghapus: ' + error.message)
    }
  }

  const statusCounts = {
    all: projects.length,
    prospek: projects.filter(p => p.status === 'prospek').length,
    survey: projects.filter(p => p.status === 'survey').length,
    pengerjaan: projects.filter(p => p.status === 'pengerjaan').length,
    selesai: projects.filter(p => p.status === 'selesai').length,
    ditolak: projects.filter(p => p.status === 'ditolak').length
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">All Projects</h1>
          <p className="text-slate-600 mt-1">Manage and track all your HVAC projects</p>
        </div>
        <Button onClick={() => navigate('/projects/new')}>
          <Plus className="w-4 h-4 mr-2" /> New Project
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('all')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total</p>
            <p className="text-2xl font-bold mt-1">{statusCounts.all}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('prospek')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Prospek</p>
            <p className="text-2xl font-bold mt-1 text-purple-600">{statusCounts.prospek}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('survey')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Survey</p>
            <p className="text-2xl font-bold mt-1 text-blue-600">{statusCounts.survey}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('pengerjaan')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">On Progress</p>
            <p className="text-2xl font-bold mt-1 text-yellow-600">{statusCounts.pengerjaan}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('selesai')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Completed</p>
            <p className="text-2xl font-bold mt-1 text-green-600">{statusCounts.selesai}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('ditolak')}>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Rejected</p>
            <p className="text-2xl font-bold mt-1 text-red-600">{statusCounts.ditolak}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search projects, clients, or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="prospek">Prospek</option>
              <option value="survey">Survey</option>
              <option value="pengerjaan">On Progress</option>
              <option value="selesai">Completed</option>
              <option value="ditolak">Rejected</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Projects ({filteredProjects.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading projects...</div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-12 text-slate-400">No projects found</div>
          ) : (
            <div className="space-y-4">
              {filteredProjects.map(project => (
                <div
                  key={project.id}
                  className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900">
                          {project.project_name || 'Unnamed Project'}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                          {getStatusLabel(project.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">👤</span>
                          <span>{project.client_name || '-'}</span>
                        </div>
                        {project.client_phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{project.client_phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(project.created_at)}</span>
                        </div>
                      </div>

                      {project.address && (
                        <div className="flex items-start gap-2 mt-2 text-sm text-slate-600">
                          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{project.address}</span>
                        </div>
                      )}

                      {project.description && (
                        <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                          {project.description}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/projects/edit/${project.id}`)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteProject(project.id, project.project_name)
                        }}
                        className="text-red-600 hover:bg-red-50 border-red-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}