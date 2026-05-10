import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getStatusColor, getStatusLabel, formatDate, formatCurrency } from '@/lib/utils'
import CoverageMode from './CoverageMode'
import {
  Eye, Edit, MapPin, Phone, ChevronLeft, ChevronRight, ArrowLeft,
  X, PanelLeftClose, PanelLeftOpen, User, Search, Filter,
  FileText, Image, Package, Calendar, DollarSign, ZoomIn, ExternalLink, Map as MapIcon
} from 'lucide-react'

// Fix Leaflet default marker
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const STATUS_OPTIONS = [
  { value: 'all', label: 'All', emoji: '📊', color: 'bg-slate-500' },
  { value: 'prospek', label: 'Prospek', emoji: '🎯', color: 'bg-purple-500', hex: '#9333ea' },
  { value: 'survey', label: 'Survey', emoji: '📋', color: 'bg-blue-500', hex: '#3b82f6' },
  { value: 'pengerjaan', label: 'Progress', emoji: '🔨', color: 'bg-yellow-500', hex: '#eab308' },
  { value: 'selesai', label: 'Done', emoji: '✅', color: 'bg-green-500', hex: '#22c55e' },
  { value: 'ditolak', label: 'Rejected', emoji: '❌', color: 'bg-red-500', hex: '#ef4444' },
]

const STATUS_COLORS = {
  prospek: '#9333ea', survey: '#3b82f6', pengerjaan: '#eab308', selesai: '#22c55e', ditolak: '#ef4444'
}

// Create custom marker icon
const createCustomIcon = (status, isHighlighted = false) => {
  const color = STATUS_COLORS[status] || '#6b7280'
  const size = isHighlighted ? 40 : 32
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="marker-container ${isHighlighted ? 'marker-pulse' : ''}" style="position:relative;">
        <div style="
          background-color: ${color};
          width: ${size}px;
          height: ${size}px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          transition: all 0.3s ease;
        "></div>
        ${isHighlighted ? `
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: ${size * 2}px;
            height: ${size * 2}px;
            border-radius: 50%;
            background: ${color};
            opacity: 0.3;
            animation: pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
          "></div>
        ` : ''}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
  })
}

// Map controller for flying to location
function MapController({ flyTo, onFlown }) {
  const map = useMap()
  useEffect(() => {
    if (flyTo) {
      map.flyTo([flyTo.lat, flyTo.lng], 16, { duration: 1 })
      onFlown?.()
    }
  }, [flyTo, map, onFlown])
  return null
}

// Photo Lightbox Component
function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  const [loading, setLoading] = useState(true)

  const goPrev = useCallback(() => {
    setLoading(true)
    onNavigate(currentIndex === 0 ? photos.length - 1 : currentIndex - 1)
  }, [currentIndex, photos.length, onNavigate])

  const goNext = useCallback(() => {
    setLoading(true)
    onNavigate(currentIndex === photos.length - 1 ? 0 : currentIndex + 1)
  }, [currentIndex, photos.length, onNavigate])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, goPrev, goNext])

  const photo = photos[currentIndex]

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center animate-fadeIn" onClick={onClose}>
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md"></div>

      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="text-white/80 text-sm font-medium bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5">
          {currentIndex + 1} / {photos.length}
        </div>
        <button onClick={onClose} className="p-2 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      {photos.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); goPrev() }} className="absolute left-4 z-10 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/25 transition-all">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); goNext() }} className="absolute right-4 z-10 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/25 transition-all">
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div className="relative max-w-[90vw] max-h-[80vh] z-[1]" onClick={(e) => e.stopPropagation()}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          </div>
        )}
        <img
          src={photo.photo_url}
          alt={`Photo ${currentIndex + 1}`}
          className={`max-w-[90vw] max-h-[80vh] object-contain rounded-xl shadow-2xl transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
          onLoad={() => setLoading(false)}
          onError={(e) => { e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available'; setLoading(false) }}
        />
      </div>

      {photos.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 z-10">
          <div className="flex justify-center gap-2 px-4 overflow-x-auto">
            {photos.map((p, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setLoading(true); onNavigate(idx) }}
                className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentIndex ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={p.photo_url} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://via.placeholder.com/100?text=?' }} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Glass Card Component
function GlassCard({ children, className = '', icon: Icon, title }) {
  return (
    <div className={`bg-white/70 backdrop-blur-xl rounded-2xl border border-white/60 shadow-lg overflow-hidden ${className}`}>
      {title && (
        <div className="px-4 py-3 border-b border-slate-200/50 flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-slate-500" />}
          <span className="text-sm font-semibold text-slate-700">{title}</span>
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  )
}

// Detail Panel Component
function DetailPanel({ project, photos, documents, acUnits, onClose, onOpenLightbox, navigate }) {
  if (!project) return null

  const statusOpt = STATUS_OPTIONS.find(s => s.value === project.status)
  const totalCost = (project.quotation_total || 0)

  return (
    <div className="h-full overflow-y-auto space-y-4 p-4 animate-slideIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex gap-2">
          <button onClick={() => navigate(`/projects/edit/${project.id}`)} className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg transition flex items-center gap-1">
            <Edit className="w-3.5 h-3.5" /> Edit
          </button>
          <button onClick={() => navigate(`/projects/${project.id}`)} className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition flex items-center gap-1">
            <ExternalLink className="w-3.5 h-3.5" /> Full View
          </button>
        </div>
      </div>

      {/* Project Name & Status */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">{project.project_name}</h2>
        <div className="flex items-center gap-2 mt-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(project.status)}`}>
            {statusOpt?.emoji} {getStatusLabel(project.status)}
          </span>
        </div>
      </div>

      {/* Client Info */}
      <GlassCard icon={User} title="Client Info">
        <div className="space-y-2 text-sm">
          <p className="font-medium text-slate-900">{project.client_name || '-'}</p>
          {project.client_phone && (
            <a href={`tel:${project.client_phone}`} className="flex items-center gap-2 text-blue-600 hover:underline">
              <Phone className="w-4 h-4" /> {project.client_phone}
            </a>
          )}
          {project.address && (
            <p className="flex items-start gap-2 text-slate-600">
              <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" /> {project.address}
            </p>
          )}
        </div>
      </GlassCard>

      {/* Project Info */}
      <GlassCard icon={Calendar} title="Project Info">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-slate-500 text-xs">Created</p>
            <p className="font-medium">{formatDate(project.created_at)}</p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Survey Date</p>
            <p className="font-medium">{formatDate(project.survey_date) || '-'}</p>
          </div>
          {project.quotation_total > 0 && (
            <div className="col-span-2">
              <p className="text-slate-500 text-xs">Quotation</p>
              <p className="font-bold text-lg text-emerald-600">{formatCurrency(project.quotation_total)}</p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { icon: Package, label: 'AC', value: acUnits.length, color: 'bg-blue-50 text-blue-600' },
          { icon: Image, label: 'Photos', value: photos.length, color: 'bg-purple-50 text-purple-600' },
          { icon: FileText, label: 'Docs', value: documents.length, color: 'bg-amber-50 text-amber-600' },
          { icon: DollarSign, label: 'Value', value: totalCost > 0 ? '✓' : '-', color: 'bg-emerald-50 text-emerald-600' },
        ].map((stat, i) => (
          <div key={i} className={`${stat.color} rounded-xl p-3 text-center`}>
            <stat.icon className="w-5 h-5 mx-auto mb-1" />
            <p className="text-lg font-bold">{stat.value}</p>
            <p className="text-[10px] opacity-70">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Photos */}
      {photos.length > 0 && (
        <GlassCard icon={Image} title={`Photos (${photos.length})`}>
          <div className="grid grid-cols-3 gap-2">
            {photos.slice(0, 6).map((photo, i) => (
              <button
                key={i}
                onClick={() => onOpenLightbox(i)}
                className="aspect-square rounded-xl overflow-hidden relative group"
              >
                <img src={photo.photo_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=?' }} />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center">
                  <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition" />
                </div>
                {i === 5 && photos.length > 6 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold">+{photos.length - 6}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Description */}
      {project.description && (
        <GlassCard icon={FileText} title="Description">
          <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>
        </GlassCard>
      )}
    </div>
  )
}

// Main Component
export default function ProjectsMap() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [dateMode, setDateMode] = useState('range') // 'range' | 'day' | 'month' | 'year'
  const [showDateFilter, setShowDateFilter] = useState(false)
  const [panelOpen, setPanelOpen] = useState(true)
  const [panelView, setPanelView] = useState('list') // 'list' | 'detail'
  const [selectedProject, setSelectedProject] = useState(null)
  const [projectPhotos, setProjectPhotos] = useState([])
  const [projectDocs, setProjectDocs] = useState([])
  const [projectAcUnits, setProjectAcUnits] = useState([])
  const [flyToProject, setFlyToProject] = useState(null)
  const [highlightedId, setHighlightedId] = useState(null)
  
  // Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  // Coverage mode
  const [coverageMode, setCoverageMode] = useState(false)

  useEffect(() => { fetchProjects() }, [])

  useEffect(() => {
    let result = projects
    if (statusFilter !== 'all') result = result.filter(p => p.status === statusFilter)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(p =>
        p.project_name?.toLowerCase().includes(q) ||
        p.client_name?.toLowerCase().includes(q) ||
        p.address?.toLowerCase().includes(q)
      )
    }
    // Date filtering
    if (dateFrom) {
      const from = new Date(dateFrom)
      from.setHours(0, 0, 0, 0)
      result = result.filter(p => p.created_at && new Date(p.created_at) >= from)
    }
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59, 999)
      result = result.filter(p => p.created_at && new Date(p.created_at) <= to)
    }
    setFilteredProjects(result)
  }, [statusFilter, projects, searchQuery, dateFrom, dateTo])

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase.from(TABLES.PROJECTS).select('*').not('latitude', 'is', null).not('longitude', 'is', null)
      if (error) throw error
      setProjects(data || [])
    } catch (error) { console.error(error) } finally { setLoading(false) }
  }

  const handleViewDetail = async (project) => {
    setSelectedProject(project)
    setPanelView('detail')
    setHighlightedId(project.id)
    setFlyToProject({ lat: project.latitude, lng: project.longitude })

    // Fetch related data
    const [photosRes, docsRes, acRes] = await Promise.all([
      supabase.from(TABLES.PHOTOS).select('*').eq('project_id', project.id),
      supabase.from(TABLES.DOCUMENTS).select('*').eq('project_id', project.id),
      supabase.from(TABLES.AC_UNITS).select('*').eq('project_id', project.id),
    ])
    setProjectPhotos(photosRes.data || [])
    setProjectDocs(docsRes.data || [])
    setProjectAcUnits(acRes.data || [])
  }

  const handleBackToList = () => {
    setPanelView('list')
    setSelectedProject(null)
    setHighlightedId(null)
  }

  const handleOpenLightbox = (index) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const getStatusCount = (status) => {
    if (status === 'all') return projects.length
    return projects.filter(p => p.status === status).length
  }

  return (
    <div className="relative h-[calc(100vh-64px)] bg-slate-100">
      {/* Map */}
      <div className="absolute inset-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <MapContainer center={[-5.1477, 119.4327]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap' />
            <MapController flyTo={flyToProject} onFlown={() => setFlyToProject(null)} />
            
            {filteredProjects.map(project => (
              <Marker
                key={project.id}
                position={[project.latitude, project.longitude]}
                icon={createCustomIcon(project.status, highlightedId === project.id)}
                eventHandlers={{ click: () => handleViewDetail(project) }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <h3 className="font-bold text-sm">{project.project_name}</h3>
                    <p className="text-xs text-slate-500">{project.client_name || '-'}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Coverage Mode */}
            <CoverageMode isActive={coverageMode} onClose={() => setCoverageMode(false)} />
          </MapContainer>
        )}
      </div>

      {/* Sliding Panel */}
      <div className={`absolute top-0 left-0 h-full bg-white/95 backdrop-blur-xl shadow-2xl transition-all duration-300 z-[1000] ${
        panelOpen ? 'w-[360px] translate-x-0' : 'w-0 -translate-x-full'
      }`}>
        {panelOpen && (
          <>
            {/* Panel Header */}
            <div className="sticky top-0 bg-white/90 backdrop-blur-sm border-b p-4 z-10">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-slate-900">
                  {panelView === 'list' ? 'Projects Map' : 'Project Detail'}
                </h2>
                <button onClick={() => setPanelOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition">
                  <PanelLeftClose className="w-5 h-5 text-slate-600" />
                </button>
              </div>
              
              {panelView === 'list' && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Panel Content */}
            {panelView === 'list' ? (
              <div className="overflow-y-auto" style={{ height: 'calc(100% - 100px)' }}>

                {/* Date Filter Section */}
                <div className="px-4 pt-3">
                  <button
                    onClick={() => setShowDateFilter(!showDateFilter)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all ${
                      (dateFrom || dateTo) ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {dateFrom || dateTo
                        ? `📅 ${dateFrom || '...'} → ${dateTo || '...'}`
                        : '📅 Filter Tanggal'
                      }
                    </span>
                    <span>{showDateFilter ? '▲' : '▼'}</span>
                  </button>

                  {showDateFilter && (
                    <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3 animate-slideIn">
                      {/* Mode selector */}
                      <div className="flex gap-1">
                        {[
                          { value: 'range', label: 'Range' },
                          { value: 'day', label: 'Hari' },
                          { value: 'month', label: 'Bulan' },
                          { value: 'year', label: 'Tahun' },
                        ].map(m => (
                          <button
                            key={m.value}
                            onClick={() => {
                              setDateMode(m.value)
                              setDateFrom('')
                              setDateTo('')
                            }}
                            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              dateMode === m.value ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {/* Date inputs based on mode */}
                      {dateMode === 'range' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-semibold text-slate-500 uppercase">Dari</label>
                            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                              className="w-full mt-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold text-slate-500 uppercase">Sampai</label>
                            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                              className="w-full mt-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500" />
                          </div>
                        </div>
                      )}

                      {dateMode === 'day' && (
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 uppercase">Pilih Tanggal</label>
                          <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setDateTo(e.target.value); }}
                            className="w-full mt-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500" />
                        </div>
                      )}

                      {dateMode === 'month' && (
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 uppercase">Pilih Bulan</label>
                          <input type="month" value={dateFrom ? dateFrom.slice(0, 7) : ''} onChange={(e) => {
                            const v = e.target.value
                            if (v) {
                              setDateFrom(`${v}-01`)
                              const d = new Date(v + '-01')
                              d.setMonth(d.getMonth() + 1)
                              d.setDate(0)
                              setDateTo(d.toISOString().split('T')[0])
                            }
                          }}
                            className="w-full mt-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500" />
                        </div>
                      )}

                      {dateMode === 'year' && (
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 uppercase">Pilih Tahun</label>
                          <select value={dateFrom ? dateFrom.slice(0, 4) : ''} onChange={(e) => {
                            const y = e.target.value
                            if (y) { setDateFrom(`${y}-01-01`); setDateTo(`${y}-12-31`); }
                          }}
                            className="w-full mt-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500">
                            <option value="">— Pilih —</option>
                            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Quick presets */}
                      <div className="flex gap-1 flex-wrap">
                        {[
                          { label: 'Hari ini', fn: () => { const d = new Date().toISOString().split('T')[0]; setDateFrom(d); setDateTo(d); setDateMode('day'); }},
                          { label: '7 hari', fn: () => { const t = new Date(); const f = new Date(t); f.setDate(f.getDate() - 7); setDateFrom(f.toISOString().split('T')[0]); setDateTo(t.toISOString().split('T')[0]); setDateMode('range'); }},
                          { label: '30 hari', fn: () => { const t = new Date(); const f = new Date(t); f.setDate(f.getDate() - 30); setDateFrom(f.toISOString().split('T')[0]); setDateTo(t.toISOString().split('T')[0]); setDateMode('range'); }},
                          { label: 'Bulan ini', fn: () => { const t = new Date(); setDateFrom(`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-01`); setDateTo(t.toISOString().split('T')[0]); setDateMode('month'); }},
                        ].map((p, i) => (
                          <button key={i} onClick={p.fn}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-medium text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-all">
                            {p.label}
                          </button>
                        ))}
                      </div>

                      {/* Clear + result count */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 font-medium">{filteredProjects.length} project ditemukan</span>
                        {(dateFrom || dateTo) && (
                          <button onClick={() => { setDateFrom(''); setDateTo(''); }}
                            className="text-[11px] text-red-500 font-medium hover:underline">
                            ✕ Reset tanggal
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Filter Pills */}
                <div className="flex gap-2 p-4 overflow-x-auto border-b">
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setStatusFilter(opt.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        statusFilter === opt.value
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <span>{opt.emoji}</span>
                      {opt.label}
                      <span className="ml-1 text-[10px] opacity-70">({getStatusCount(opt.value)})</span>
                    </button>
                  ))}
                </div>

                {/* Project List */}
                <div className="p-4 space-y-3">
                  {filteredProjects.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No projects found</p>
                    </div>
                  ) : (
                    filteredProjects.map(project => (
                      <div
                        key={project.id}
                        onClick={() => handleViewDetail(project)}
                        className={`p-4 rounded-2xl cursor-pointer transition-all hover:shadow-lg border ${
                          highlightedId === project.id
                            ? 'bg-blue-50 border-blue-200 shadow-lg ring-2 ring-blue-500/30'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 truncate">{project.project_name}</h3>
                            <p className="text-sm text-slate-500 truncate">{project.client_name || '-'}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${getStatusColor(project.status)}`}>
                            {getStatusLabel(project.status)}
                          </span>
                        </div>
                        {project.address && (
                          <p className="text-xs text-slate-400 mt-2 flex items-start gap-1">
                            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span className="truncate">{project.address}</span>
                          </p>
                        )}
                        {project.quotation_total > 0 && (
                          <p className="text-sm font-medium text-emerald-600 mt-2">
                            {formatCurrency(project.quotation_total)}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <DetailPanel
                project={selectedProject}
                photos={projectPhotos}
                documents={projectDocs}
                acUnits={projectAcUnits}
                onClose={handleBackToList}
                onOpenLightbox={handleOpenLightbox}
                navigate={navigate}
              />
            )}
          </>
        )}
      </div>

      {/* Toggle Panel Button (when closed) */}
      {!panelOpen && (
        <button
          onClick={() => setPanelOpen(true)}
          className="absolute top-4 left-4 z-[1000] bg-white rounded-xl shadow-lg p-3 hover:bg-slate-50 transition-all hover:shadow-xl"
        >
          <PanelLeftOpen className="w-5 h-5 text-slate-700" />
        </button>
      )}

      {/* Coverage Mode Toggle */}
      {!coverageMode && (
        <div className="absolute bottom-36 right-4 z-[1001]">
          <button
            onClick={() => setCoverageMode(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-xl px-4 py-3 hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2 border-2 border-white/30"
            title="Coverage Tracker"
          >
            <MapIcon className="w-5 h-5" />
            <span className="text-sm font-bold">Coverage</span>
          </button>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-3">
        <p className="text-xs font-semibold text-slate-700 mb-2">Legend</p>
        <div className="space-y-1.5">
          {STATUS_OPTIONS.filter(s => s.value !== 'all').map(opt => (
            <div key={opt.value} className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: opt.hex }}></div>
              <span className="text-slate-600">{opt.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Photo Lightbox */}
      {lightboxOpen && projectPhotos.length > 0 && (
        <PhotoLightbox
          photos={projectPhotos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onNavigate={(index) => setLightboxIndex(index)}
        />
      )}

      {/* Custom Styles */}
      <style>{`
        @keyframes pulse-ring {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.5; }
          100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease; }
        .animate-slideIn { animation: slideIn 0.3s ease; }
        .marker-pulse { animation: none; }
      `}</style>
    </div>
  )
}
