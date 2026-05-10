import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ArrowLeft, MapPin, Plus, Trash2, Save, Upload, X } from 'lucide-react'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng])
    },
  })
  return position ? <Marker position={position} /> : null
}

export default function EditProject() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    project_name: '',
    client_name: '',
    client_phone: '',
    address: '',
    description: '',
    status: 'survey'
  })
  
  const [location, setLocation] = useState([-5.1477, 119.4327])
  const [acUnits, setAcUnits] = useState([])
  const [existingPhotos, setExistingPhotos] = useState([])
  const [newPhotoFiles, setNewPhotoFiles] = useState([])
  const [newPhotoPreviews, setNewPhotoPreviews] = useState([])

  useEffect(() => {
    fetchProjectData()
  }, [id])

  const fetchProjectData = async () => {
    try {
      const { data: project, error: projectError } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .eq('id', id)
        .single()

      if (projectError) throw projectError

      setFormData({
        project_name: project.project_name || '',
        client_name: project.client_name || '',
        client_phone: project.client_phone || '',
        address: project.address || '',
        description: project.description || '',
        status: project.status || 'survey'
      })

      if (project.latitude && project.longitude) {
        setLocation([project.latitude, project.longitude])
      }

      const { data: acData } = await supabase
        .from(TABLES.AC_UNITS)
        .select('*')
        .eq('project_id', id)
      setAcUnits(acData || [{ ac_type: '', condition: 'good', quotation_qty: 1 }])

      const { data: photoData } = await supabase
        .from(TABLES.PHOTOS)
        .select('*')
        .eq('project_id', id)
      setExistingPhotos(photoData || [])

    } catch (error) {
      console.error('Error fetching project:', error)
      alert('Error loading project')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAcUnitChange = (index, field, value) => {
    const updated = [...acUnits]
    updated[index][field] = value
    setAcUnits(updated)
  }

  const addAcUnit = () => {
    setAcUnits([...acUnits, { ac_type: '', condition: 'good', quotation_qty: 1 }])
  }

  const removeAcUnit = (index) => {
    setAcUnits(acUnits.filter((_, i) => i !== index))
  }

  const deleteExistingPhoto = async (photoId) => {
    if (!confirm('Delete this photo?')) return

    try {
      // Find photo to get URL for storage deletion
      const photo = existingPhotos.find(p => p.id === photoId)

      // Delete from photos table
      const { error } = await supabase
        .from(TABLES.PHOTOS)
        .delete()
        .eq('id', photoId)

      if (error) throw error

      // Also delete from Supabase Storage if URL matches our bucket
      if (photo?.photo_url?.includes('/project-photos/')) {
        const storagePath = photo.photo_url.split('/project-photos/')[1]
        if (storagePath) {
          await supabase.storage.from('project-photos').remove([storagePath])
        }
      }

      setExistingPhotos(existingPhotos.filter(p => p.id !== photoId))
      alert('Photo deleted!')
    } catch (error) {
      console.error('Error deleting photo:', error)
      alert('Error deleting photo')
    }
  }

  const handleNewPhotoChange = (e) => {
    const files = Array.from(e.target.files)
    setNewPhotoFiles(files)
    
    const previews = files.map(file => URL.createObjectURL(file))
    setNewPhotoPreviews(previews)
  }

  const uploadToSupabaseStorage = async (file, projectId) => {
    const ext = file.name.split('.').pop().toLowerCase()
    const safeName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`
    const path = `projects/${projectId}/${safeName}`

    const { error: uploadError } = await supabase.storage
      .from('project-photos')
      .upload(path, file, { cacheControl: '3600', upsert: false })

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('project-photos')
      .getPublicUrl(path)

    return { url: urlData.publicUrl, path }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const projectData = {
        ...formData,
        latitude: location[0],
        longitude: location[1],
        updated_at: new Date().toISOString()
      }

      const { error: projectError } = await supabase
        .from(TABLES.PROJECTS)
        .update(projectData)
        .eq('id', id)

      if (projectError) throw projectError

      await supabase.from(TABLES.AC_UNITS).delete().eq('project_id', id)

      if (acUnits.length > 0 && acUnits[0].ac_type) {
        const acUnitsData = acUnits.map(ac => ({
          project_id: id,
          ac_type: ac.ac_type,
          condition: ac.condition,
          quotation_qty: ac.quotation_qty,
          quotation_price: 0
        }))

        await supabase.from(TABLES.AC_UNITS).insert(acUnitsData)
      }

      if (newPhotoFiles.length > 0) {
        for (const file of newPhotoFiles) {
          try {
            const uploaded = await uploadToSupabaseStorage(file, id)
            await supabase.from(TABLES.PHOTOS).insert([{
              project_id: id,
              photo_url: uploaded.url,
              caption: file.name,
              uploaded_at: new Date().toISOString()
            }])
          } catch (photoErr) {
            console.error('Photo upload error:', photoErr)
          }
        }
      }

      alert('Project updated successfully!')
      navigate(`/projects/${id}`)

    } catch (error) {
      console.error('Error updating project:', error)
      alert('Error: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-slate-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate(`/projects/${id}`)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Edit Project</h1>
          <p className="text-slate-600 mt-1">Update project information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Project Name *
                    </label>
                    <input
                      type="text"
                      name="project_name"
                      value={formData.project_name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Client Name *
                      </label>
                      <input
                        type="text"
                        name="client_name"
                        value={formData.client_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="client_phone"
                        value={formData.client_phone}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Address *
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="prospek">Prospek</option>
                      <option value="survey">Survey</option>
                      <option value="pengerjaan">On Progress</option>
                      <option value="selesai">Completed</option>
                      <option value="ditolak">Rejected</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>AC Units</CardTitle>
                  <Button type="button" size="sm" onClick={addAcUnit}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Unit
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {acUnits.map((ac, index) => (
                    <div key={index} className="flex gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={ac.ac_type}
                          onChange={(e) => handleAcUnitChange(index, 'ac_type', e.target.value)}
                          placeholder="AC Type"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="w-32">
                        <select
                          value={ac.condition}
                          onChange={(e) => handleAcUnitChange(index, 'condition', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                        >
                          <option value="good">Good</option>
                          <option value="fair">Fair</option>
                          <option value="poor">Poor</option>
                        </select>
                      </div>
                      <div className="w-20">
                        <input
                          type="number"
                          value={ac.quotation_qty}
                          onChange={(e) => handleAcUnitChange(index, 'quotation_qty', parseInt(e.target.value))}
                          min="1"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                        />
                      </div>
                      {acUnits.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeAcUnit(index)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Photos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {existingPhotos.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Existing Photos</p>
                      <div className="grid grid-cols-3 gap-4">
                        {existingPhotos.map(photo => (
                          <div key={photo.id} className="relative group">
                            <img
                              src={photo.photo_url}
                              alt="Project"
                              className="w-full h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => deleteExistingPhoto(photo.id)}
                              className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">Upload New Photos</p>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleNewPhotoChange}
                      className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-lg file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100"
                    />
                    {newPhotoPreviews.length > 0 && (
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        {newPhotoPreviews.map((photo, index) => (
                          <img
                            key={index}
                            src={photo}
                            alt={`New ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>
                  <MapPin className="w-5 h-5 inline mr-2" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Click on map to update location
                  </p>
                  <div className="h-[300px] rounded-lg overflow-hidden border">
                    <MapContainer
                      center={location}
                      zoom={13}
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <LocationPicker position={location} setPosition={setLocation} />
                    </MapContainer>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>Latitude: {location[0].toFixed(6)}</p>
                    <p>Longitude: {location[1].toFixed(6)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/projects/${id}`)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}