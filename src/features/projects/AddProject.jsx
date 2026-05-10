import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ArrowLeft, MapPin, Plus, Trash2, Save } from 'lucide-react'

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

export default function AddProject() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    project_name: '',
    client_name: '',
    client_phone: '',
    address: '',
    description: '',
    status: 'survey'
  })
  
  const [location, setLocation] = useState([-5.1477, 119.4327])
  const [acUnits, setAcUnits] = useState([{ ac_type: '', condition: 'good', quotation_qty: 1 }])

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const projectData = {
        ...formData,
        latitude: location[0],
        longitude: location[1],
        created_at: new Date().toISOString(),
        created_by: 'admin'
      }

      const { data: project, error: projectError } = await supabase
        .from(TABLES.PROJECTS)
        .insert([projectData])
        .select()
        .single()

      if (projectError) throw projectError

      if (acUnits.length > 0 && acUnits[0].ac_type) {
        const acUnitsData = acUnits.map(ac => ({
          project_id: project.id,
          ...ac,
          quotation_price: 0
        }))

        await supabase.from(TABLES.AC_UNITS).insert(acUnitsData)
      }

      alert('Project created successfully!')
      navigate(`/projects/${project.id}`)

    } catch (error) {
      console.error('Error creating project:', error)
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/projects')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">New Project</h1>
          <p className="text-slate-600 mt-1">Create a new HVAC project</p>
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
                      placeholder="e.g., Hotel Empress Makassar"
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
                          placeholder="AC Type (e.g., Split 1 PK)"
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
                    Click on the map to set project location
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
            onClick={() => navigate('/projects')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Create Project
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}