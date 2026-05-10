import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useTerritories } from '../hooks/useTerritories'
import { useCompetitors } from '../hooks/useCompetitors'
import { Plus, MapPin, Edit, Trash2, Users, Target, X, Save } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Modal Component
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
          </div>
          <div className="p-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

// Territory Form
function TerritoryForm({ territory, onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    name: territory?.name || '',
    description: territory?.description || '',
    color: territory?.color || '#3b82f6',
    assigned_to: territory?.assigned_to || '',
    target_monthly: territory?.target_monthly || ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...formData,
      target_monthly: formData.target_monthly ? parseFloat(formData.target_monthly) : 0
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Territory Name *</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows={2}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
          <input type="color" name="color" value={formData.color} onChange={handleChange}
            className="w-full h-10 border border-slate-300 rounded-lg cursor-pointer" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Assigned To</label>
          <input type="text" name="assigned_to" value={formData.assigned_to} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Target (Rp)</label>
        <input type="number" name="target_monthly" value={formData.target_monthly} onChange={handleChange}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />{territory ? 'Update' : 'Add'} Territory</>)}
        </Button>
      </div>
    </form>
  )
}

export default function TerritoryManagement() {
  const { territories, loading, createTerritory, update, delete: deleteTerritory } = useTerritories()
  const { competitorLocations } = useCompetitors()
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTerritory, setEditingTerritory] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleAdd = async (data) => {
    setSaving(true)
    const result = await createTerritory(data)
    setSaving(false)
    if (result.success) {
      setShowAddModal(false)
      alert('Territory added successfully!')
    } else {
      alert('Failed: ' + result.error)
    }
  }

  const handleEdit = (territory) => {
    setEditingTerritory(territory)
    setShowEditModal(true)
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    const result = await update(editingTerritory.id, data)
    setSaving(false)
    if (result.success) {
      setShowEditModal(false)
      setEditingTerritory(null)
      alert('Territory updated!')
    } else {
      alert('Failed: ' + result.error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this territory?')) return
    const result = await deleteTerritory(id)
    if (result.success) {
      alert('Territory deleted!')
    } else {
      alert('Failed: ' + result.error)
    }
  }

  const getLocationCount = (territoryId) => {
    return competitorLocations.filter(l => l.territory_id === territoryId).length
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Territory Management</h1>
          <p className="text-slate-600 mt-1">Manage sales territories and team assignments</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4 mr-2" />Add Territory
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Total Territories</p>
          <p className="text-2xl font-bold mt-1">{territories.length}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Total Target</p>
          <p className="text-2xl font-bold mt-1 text-green-600">
            {formatCurrency(territories.reduce((sum, t) => sum + (t.target_monthly || 0), 0))}
          </p>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Teams Assigned</p>
          <p className="text-2xl font-bold mt-1 text-blue-600">
            {territories.filter(t => t.assigned_to).length}
          </p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>All Territories</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-400">Loading...</div>
          ) : territories.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No territories yet</p>
              <Button className="mt-4" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4 mr-2" />Add First Territory
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {territories.map(territory => (
                <div key={territory.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: territory.color }}></div>
                      <h3 className="font-bold text-lg">{territory.name}</h3>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(territory)} className="p-1 hover:bg-slate-100 rounded">
                        <Edit className="w-4 h-4 text-slate-600" />
                      </button>
                      <button onClick={() => handleDelete(territory.id)} className="p-1 hover:bg-slate-100 rounded">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                  {territory.description && (
                    <p className="text-sm text-slate-600 mb-3">{territory.description}</p>
                  )}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-slate-600">
                        <Users className="w-4 h-4" />Assigned
                      </span>
                      <span className="font-medium">{territory.assigned_to || '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-slate-600">
                        <Target className="w-4 h-4" />Target
                      </span>
                      <span className="font-medium">{formatCurrency(territory.target_monthly || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-4 h-4" />Locations
                      </span>
                      <span className="font-medium">{getLocationCount(territory.id)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Territory">
        <TerritoryForm onSave={handleAdd} onCancel={() => setShowAddModal(false)} saving={saving} />
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setEditingTerritory(null) }} title="Edit Territory">
        <TerritoryForm territory={editingTerritory} onSave={handleUpdate} onCancel={() => { setShowEditModal(false); setEditingTerritory(null) }} saving={saving} />
      </Modal>
    </div>
  )
}
