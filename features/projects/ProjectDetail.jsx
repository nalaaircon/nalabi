import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ArrowLeft, MapPin, Phone, Calendar, User, FileText, Image, Package, Edit, X, ChevronLeft, ChevronRight, ZoomIn, Trash2 } from 'lucide-react'
import ProjectMaterials from './ProjectMaterials'
import ProjectDocuments from './ProjectDocuments'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Photo Lightbox Component
function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  const [loading, setLoading] = useState(true)
  const [zoomed, setZoomed] = useState(false)

  const goPrev = useCallback(() => {
    setZoomed(false)
    setLoading(true)
    onNavigate(currentIndex === 0 ? photos.length - 1 : currentIndex - 1)
  }, [currentIndex, photos.length, onNavigate])

  const goNext = useCallback(() => {
    setZoomed(false)
    setLoading(true)
    onNavigate(currentIndex === photos.length - 1 ? 0 : currentIndex + 1)
  }, [currentIndex, photos.length, onNavigate])

  // Keyboard navigation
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
    <div className="fixed inset-0 z-[99999] flex items-center justify-center" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md"></div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <div className="text-white/80 text-sm font-medium bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5">
          {currentIndex + 1} / {photos.length}
        </div>
        <button 
          onClick={onClose} 
          className="p-2 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Prev Button */}
      {photos.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); goPrev() }}
          className="absolute left-4 z-10 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/25 transition-all hover:scale-110"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Next Button */}
      {photos.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); goNext() }}
          className="absolute right-4 z-10 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/25 transition-all hover:scale-110"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Main Image */}
      <div className="relative max-w-[90vw] max-h-[80vh] z-[1]" onClick={(e) => e.stopPropagation()}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          </div>
        )}
        <img
          src={photo.photo_url}
          alt={`Photo ${currentIndex + 1}`}
          className={`max-w-[90vw] max-h-[80vh] object-contain rounded-xl shadow-2xl transition-all duration-300 ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
          } ${loading ? 'opacity-0' : 'opacity-100'}`}
          onLoad={() => setLoading(false)}
          onClick={() => setZoomed(!zoomed)}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available'
            setLoading(false)
          }}
        />
      </div>

      {/* Thumbnails */}
      {photos.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 z-10">
          <div className="flex justify-center gap-2 px-4 overflow-x-auto">
            {photos.map((p, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setLoading(true); onNavigate(idx) }}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentIndex 
                    ? 'border-white scale-110' 
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={p.photo_url}
                  alt={`Thumb ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/100x100?text=?' }}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [acUnits, setAcUnits] = useState([])
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  
  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const openLightbox = (index) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  useEffect(() => {
    fetchProjectDetail()
  }, [id])

  const fetchProjectDetail = async () => {
    setLoading(true)
    try {
      const { data: projectData, error: projectError } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .eq('id', id)
        .single()

      if (projectError) throw projectError
      setProject(projectData)

      const { data: acData } = await supabase
        .from(TABLES.AC_UNITS)
        .select('*')
        .eq('project_id', id)
      setAcUnits(acData || [])

      const { data: photoData } = await supabase
        .from(TABLES.PHOTOS)
        .select('*')
        .eq('project_id', id)
      setPhotos(photoData || [])

    } catch (error) {
      console.error('Error fetching project:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteProject = async () => {
    if (!confirm(`Hapus project "${project?.project_name}"?\n\nSemua data terkait (AC units, foto, dokumen) juga akan dihapus. Aksi ini tidak bisa dibatalkan.`)) return

    try {
      // 1. Hapus foto dari Storage bucket
      if (photos.length > 0) {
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
        .eq('id', id)

      if (error) throw error

      alert('✅ Project berhasil dihapus!')
      navigate('/projects')
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('❌ Gagal menghapus: ' + error.message)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-slate-400">Loading project...</div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-slate-400">
          Project not found
          <div className="mt-4">
            <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
          </div>
        </div>
      </div>
    )
  }

  const hasLocation = project.latitude && project.longitude

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/projects')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.project_name}</h1>
            <p className="text-slate-600 mt-1">Project Details & Information</p>
          </div>
        </div>
        <div className="flex gap-3">
          <span className={`px-4 py-2 rounded-lg text-sm font-medium ${getStatusColor(project.status)}`}>
            {getStatusLabel(project.status)}
          </span>
          <Button variant="outline" onClick={() => navigate(`/projects/edit/${project.id}`)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            onClick={deleteProject}
            className="text-red-600 hover:bg-red-50 border-red-200"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Hapus
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('materials')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'materials'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Materials & Services
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'documents'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Documents
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Info */}
            <Card>
              <CardHeader>
                <CardTitle>
                  <User className="w-5 h-5 inline mr-2" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Client Name</p>
                    <p className="font-medium">{project.client_name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Phone</p>
                    <p className="font-medium">{project.client_phone || '-'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-slate-600 mb-1">Address</p>
                    <p className="font-medium">{project.address || '-'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Project Info */}
            <Card>
              <CardHeader>
                <CardTitle>
                  <FileText className="w-5 h-5 inline mr-2" />
                  Project Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Created Date</p>
                    <p className="font-medium">{formatDate(project.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Survey Date</p>
                    <p className="font-medium">{formatDate(project.survey_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Created By</p>
                    <p className="font-medium">{project.created_by || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Status</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                  {project.description && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-slate-600 mb-1">Description</p>
                      <p className="text-slate-700">{project.description}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* AC Units */}
            {acUnits.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Package className="w-5 h-5 inline mr-2" />
                    AC Units ({acUnits.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {acUnits.map((ac, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium">{ac.ac_type}</p>
                          <p className="text-sm text-slate-600">Condition: {ac.condition}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-600">Quantity</p>
                          <p className="font-bold text-lg">{ac.quotation_qty || ac.real_qty || 0}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Photos */}
            {photos.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Image className="w-5 h-5 inline mr-2" />
                    Photos ({photos.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {photos.map((photo, index) => (
                      <button 
                        key={index}
                        onClick={() => openLightbox(index)}
                        className="aspect-square rounded-lg overflow-hidden relative group focus:outline-none focus:ring-2 focus:ring-blue-400"
                      >
                        <img
                          src={photo.photo_url}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/300x300?text=Image+Not+Available'
                          }}
                        />
                        {/* Hover overlay with zoom icon */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                          <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-all duration-300 scale-50 group-hover:scale-100" />
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Map & Stats */}
          <div className="space-y-6">
            {/* Location Map */}
            {hasLocation ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <MapPin className="w-5 h-5 inline mr-2" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] rounded-lg overflow-hidden">
                    <MapContainer
                      center={[project.latitude, project.longitude]}
                      zoom={15}
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap contributors'
                      />
                      <Marker position={[project.latitude, project.longitude]}>
                        <Popup>
                          <div className="p-2">
                            <p className="font-bold">{project.project_name}</p>
                            <p className="text-sm">{project.address}</p>
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                  <div className="mt-3 text-sm text-slate-600">
                    <p>📍 Lat: {project.latitude?.toFixed(6)}</p>
                    <p>📍 Lng: {project.longitude?.toFixed(6)}</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <MapPin className="w-5 h-5 inline mr-2" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-slate-400">
                    <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No location data available</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600">AC Units</span>
                    <span className="font-bold">{acUnits.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Photos</span>
                    <span className="font-bold">{photos.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Documents</span>
                    <span className="font-bold">0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'materials' && (
        <ProjectMaterials projectId={project.id} />
      )}

      {activeTab === 'documents' && (
        <ProjectDocuments projectId={project.id} />
      )}

      {/* Photo Lightbox */}
      {lightboxOpen && photos.length > 0 && (
        <PhotoLightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onNavigate={(index) => setLightboxIndex(index)}
        />
      )}
    </div>
  )
}