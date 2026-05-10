import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useCompetitors } from '@/features/marketShare/hooks/useCompetitors'
import { Plus, Edit, Trash2, Building2, X, Save, Star } from 'lucide-react'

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

// Competitor Form
function CompetitorForm({ competitor, onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    name: competitor?.name || '',
    brand_type: competitor?.brand_type || 'AC Brand',
    color: competitor?.color || '#ef4444',
    market_position: competitor?.market_position || 'Mid-range',
    strength_rating: competitor?.strength_rating || 3,
    notes: competitor?.notes || '',
    is_active: competitor?.is_active !== false
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...formData, strength_rating: parseInt(formData.strength_rating) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Competitor Name *</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
          <select name="brand_type" value={formData.brand_type} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="AC Brand">AC Brand</option>
            <option value="Installation Service">Installation Service</option>
            <option value="Retailer">Retailer</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Market Position</label>
          <select name="market_position" value={formData.market_position} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="Premium">Premium</option>
            <option value="Mid-range">Mid-range</option>
            <option value="Budget">Budget</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Brand Color</label>
          <input type="color" name="color" value={formData.color} onChange={handleChange}
            className="w-full h-10 border border-slate-300 rounded-lg cursor-pointer" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Strength (1-5)</label>
          <select name="strength_rating" value={formData.strength_rating} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            {[1,2,3,4,5].map(i => (
              <option key={i} value={i}>{i} - {['Weak', 'Below Avg', 'Average', 'Strong', 'Very Strong'][i-1]}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
        <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange}
            className="rounded border-slate-300" />
          <span className="text-sm text-slate-700">Active competitor</span>
        </label>
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />{competitor ? 'Update' : 'Add'}</>)}
        </Button>
      </div>
    </form>
  )
}

export default function CompetitorSettings() {
  const { competitors, competitorLocations, createCompetitor, updateCompetitor } = useCompetitors()
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingCompetitor, setEditingCompetitor] = useState(null)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')

  const handleAdd = async (data) => {
    setSaving(true)
    const result = await createCompetitor(data)
    setSaving(false)
    if (result.success) {
      setShowAddModal(false)
      alert('Competitor added!')
    } else {
      alert('Failed: ' + result.error)
    }
  }

  const handleEdit = (competitor) => {
    setEditingCompetitor(competitor)
    setShowEditModal(true)
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    const result = await updateCompetitor(editingCompetitor.id, data)
    setSaving(false)
    if (result.success) {
      setShowEditModal(false)
      setEditingCompetitor(null)
      alert('Competitor updated!')
    } else {
      alert('Failed: ' + result.error)
    }
  }

  const handleToggleActive = async (competitor) => {
    await updateCompetitor(competitor.id, { is_active: !competitor.is_active })
  }

  const getLocationCount = (competitorId) => {
    return competitorLocations.filter(l => l.competitor_id === competitorId).length
  }

  const filteredCompetitors = filter === 'all' 
    ? competitors 
    : filter === 'active' 
    ? competitors.filter(c => c.is_active)
    : competitors.filter(c => !c.is_active)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Competitor Settings</h1>
          <p className="text-slate-600 mt-1">Manage competitor master data</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4 mr-2" />Add Competitor
        </Button>
      </div>

      <div className="flex gap-2">
        {['all', 'active', 'inactive'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}>
            {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'Inactive'} ({
              f === 'all' ? competitors.length 
              : f === 'active' ? competitors.filter(c => c.is_active).length 
              : competitors.filter(c => !c.is_active).length
            })
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          {filteredCompetitors.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Building2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No competitors found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Competitor</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Position</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Strength</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Locations</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompetitors.map(competitor => (
                    <tr key={competitor.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: competitor.color }}></div>
                          <span className="font-medium">{competitor.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">{competitor.brand_type}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          competitor.market_position === 'Premium' ? 'bg-purple-100 text-purple-700'
                          : competitor.market_position === 'Mid-range' ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-700'
                        }`}>{competitor.market_position}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map(i => (
                            <Star key={i} className={`w-4 h-4 ${i <= competitor.strength_rating ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'}`} />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{getLocationCount(competitor.id)}</td>
                      <td className="py-3 px-4">
                        <button onClick={() => handleToggleActive(competitor)}
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            competitor.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                          {competitor.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <button onClick={() => handleEdit(competitor)} className="p-1 hover:bg-slate-100 rounded">
                            <Edit className="w-4 h-4 text-slate-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Competitor">
        <CompetitorForm onSave={handleAdd} onCancel={() => setShowAddModal(false)} saving={saving} />
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setEditingCompetitor(null) }} title="Edit Competitor">
        <CompetitorForm competitor={editingCompetitor} onSave={handleUpdate} onCancel={() => { setShowEditModal(false); setEditingCompetitor(null) }} saving={saving} />
      </Modal>
    </div>
  )
}
