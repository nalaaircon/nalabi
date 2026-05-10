import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useCompetitors } from '../hooks/useCompetitors'
import { useTerritories } from '../hooks/useTerritories'
import { useMarketShareStore } from '../store/marketShareStore'
import { Plus, MapPin, Phone, CheckCircle, XCircle, Edit, Trash2, Filter, X, Save } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Location picker component for map
function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng])
    },
  })
  return position ? <Marker position={position} /> : null
}

// Modal Component
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div 
          className="fixed inset-0 bg-black/50 transition-opacity"
          onClick={onClose}
        />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

// Add/Edit Location Form
function LocationForm({ location, competitors, territories, onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    competitor_id: location?.competitor_id || '',
    location_type: location?.location_type || 'Showroom',
    name: location?.name || '',
    address: location?.address || '',
    contact_person: location?.contact_person || '',
    phone: location?.phone || '',
    email: location?.email || '',
    territory_id: location?.territory_id || '',
    status: location?.status || 'Active',
    notes: location?.notes || ''
  })
  
  const [mapPosition, setMapPosition] = useState(
    location?.latitude && location?.longitude 
      ? [location.latitude, location.longitude]
      : [-5.1477, 119.4327]
  )

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...formData,
      competitor_id: parseInt(formData.competitor_id),
      territory_id: formData.territory_id || null,
      latitude: mapPosition[0],
      longitude: mapPosition[1]
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Competitor *</label>
          <select name="competitor_id" value={formData.competitor_id} onChange={handleChange} required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">Select Competitor</option>
            {competitors.map(comp => (
              <option key={comp.id} value={comp.id}>{comp.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Location Type *</label>
          <select name="location_type" value={formData.location_type} onChange={handleChange} required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="Showroom">Showroom</option>
            <option value="Service Center">Service Center</option>
            <option value="Dealer">Dealer</option>
            <option value="Project Site">Project Site</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Location Name *</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required
            placeholder="e.g., Daikin Proshop MTC"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Address *</label>
          <textarea name="address" value={formData.address} onChange={handleChange} required rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contact Person</label>
          <input type="text" name="contact_person" value={formData.contact_person} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Territory</label>
          <select name="territory_id" value={formData.territory_id} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">No Territory</option>
            {territories.map(territory => (
              <option key={territory.id} value={territory.id}>{territory.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select name="status" value={formData.status} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="Active">Active</option>
            <option value="Closed">Closed</option>
            <option value="Temporary">Temporary</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Location on Map (click to set)</label>
          <div className="h-[250px] rounded-lg overflow-hidden border">
            <MapContainer center={mapPosition} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationPicker position={mapPosition} setPosition={setMapPosition} />
            </MapContainer>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Lat: {mapPosition[0].toFixed(6)}, Lng: {mapPosition[1].toFixed(6)}
          </div>
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />{location ? 'Update' : 'Add'} Location</>)}
        </Button>
      </div>
    </form>
  )
}

export default function CompetitorLocations() {
  const { competitors, competitorLocations, loading, createLocation, updateLocation, deleteLocation, verifyLocation } = useCompetitors()
  const { territories } = useTerritories()
  const { filters, updateFilter, getFilteredLocations } = useMarketShareStore()
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingLocation, setEditingLocation] = useState(null)
  const [saving, setSaving] = useState(false)

  const filteredLocations = getFilteredLocations()

  const handleAdd = async (data) => {
    setSaving(true)
    const result = await createLocation(data)
    setSaving(false)
    if (result.success) {
      setShowAddModal(false)
      alert('Location added successfully!')
    } else {
      alert('Failed to add location: ' + result.error)
    }
  }

  const handleEdit = (location) => {
    setEditingLocation(location)
    setShowEditModal(true)
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    const result = await updateLocation(editingLocation.id, data)
    setSaving(false)
    if (result.success) {
      setShowEditModal(false)
      setEditingLocation(null)
      alert('Location updated successfully!')
    } else {
      alert('Failed to update location: ' + result.error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this location?')) return
    const result = await deleteLocation(id)
    if (result.success) {
      alert('Location deleted successfully')
    } else {
      alert('Failed to delete location: ' + result.error)
    }
  }

  const handleVerify = async (id) => {
    const result = await verifyLocation(id)
    if (result.success) {
      alert('Location verified successfully')
    } else {
      alert('Failed to verify location: ' + result.error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Competitor Locations</h1>
          <p className="text-slate-600 mt-1">Track and manage competitor showrooms, service centers, and locations</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4 mr-2" />Add Location
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2"><Filter className="w-4 h-4 inline mr-1" />Competitor</label>
              <select value={filters.competitorId} onChange={(e) => updateFilter('competitorId', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="all">All Competitors</option>
                {competitors.map(comp => (<option key={comp.id} value={comp.id}>{comp.name}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Location Type</label>
              <select value={filters.locationType} onChange={(e) => updateFilter('locationType', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="all">All Types</option>
                <option value="Showroom">Showroom</option>
                <option value="Service Center">Service Center</option>
                <option value="Dealer">Dealer</option>
                <option value="Project Site">Project Site</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
              <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Closed">Closed</option>
                <option value="Temporary">Temporary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Verification</label>
              <select value={filters.verified} onChange={(e) => updateFilter('verified', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="all">All</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => { updateFilter('competitorId', 'all'); updateFilter('locationType', 'all'); updateFilter('status', 'all'); updateFilter('verified', 'all') }} className="w-full">
                Reset Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-600">Total Locations</p><p className="text-2xl font-bold mt-1">{competitorLocations.length}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-600">Active</p><p className="text-2xl font-bold mt-1 text-green-600">{competitorLocations.filter(l => l.status === 'Active').length}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-600">Verified</p><p className="text-2xl font-bold mt-1 text-blue-600">{competitorLocations.filter(l => l.verified).length}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-600">Filtered Results</p><p className="text-2xl font-bold mt-1">{filteredLocations.length}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Locations Database</CardTitle></CardHeader>
        <CardContent>
          {loading.locations ? (
            <div className="text-center py-8 text-slate-400">Loading locations...</div>
          ) : filteredLocations.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No locations found</p>
              <Button className="mt-4" onClick={() => setShowAddModal(true)}><Plus className="w-4 h-4 mr-2" />Add First Location</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLocations.map(location => (
                <div key={location.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: location.competitor?.color || '#ef4444' }}></div>
                        <h3 className="font-bold text-lg">{location.competitor?.name}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${location.status === 'Active' ? 'bg-green-100 text-green-700' : location.status === 'Closed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {location.status}
                        </span>
                        {location.verified ? (
                          <span className="flex items-center gap-1 text-green-600 text-xs"><CheckCircle className="w-4 h-4" />Verified</span>
                        ) : (
                          <span className="flex items-center gap-1 text-slate-400 text-xs"><XCircle className="w-4 h-4" />Unverified</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-slate-700 mb-1">{location.name}</p>
                      <p className="text-sm text-slate-600 mb-2"><MapPin className="w-4 h-4 inline mr-1" />{location.address}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                        <span className="font-medium text-blue-600">{location.location_type}</span>
                        {location.phone && <span><Phone className="w-4 h-4 inline mr-1" />{location.phone}</span>}
                        {location.contact_person && <span>👤 {location.contact_person}</span>}
                        {location.territory?.name && <span>📍 {location.territory.name}</span>}
                      </div>
                      {location.notes && <p className="text-sm text-slate-500 mt-2 italic">{location.notes}</p>}
                      <p className="text-xs text-slate-400 mt-2">Added {formatDate(location.created_at)}</p>
                    </div>
                    <div className="flex gap-2">
                      {!location.verified && (
                        <Button size="sm" variant="outline" onClick={() => handleVerify(location.id)}>
                          <CheckCircle className="w-4 h-4 mr-1" />Verify
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => handleEdit(location)}><Edit className="w-4 h-4" /></Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(location.id)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Competitor Location">
        <LocationForm competitors={competitors} territories={territories} onSave={handleAdd} onCancel={() => setShowAddModal(false)} saving={saving} />
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setEditingLocation(null) }} title="Edit Competitor Location">
        <LocationForm location={editingLocation} competitors={competitors} territories={territories} onSave={handleUpdate} onCancel={() => { setShowEditModal(false); setEditingLocation(null) }} saving={saving} />
      </Modal>
    </div>
  )
}
