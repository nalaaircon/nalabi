import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import TerritoryMap from '@/components/maps/TerritoryMap'
import { useTerritories } from '../hooks/useTerritories'
import { useCompetitors } from '../hooks/useCompetitors'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts'
import { TrendingUp, MapPin, Building2, Target, Plus, X, Save } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']

// Modal Component
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onClose} />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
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

// Add Territory Form
function TerritoryForm({ onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6',
    assigned_to: '',
    target_monthly: ''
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
          placeholder="e.g., Makassar Utara"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows={2}
          placeholder="Area coverage description"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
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
            placeholder="Team name"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Target (Rp)</label>
        <input type="number" name="target_monthly" value={formData.target_monthly} onChange={handleChange}
          placeholder="50000000"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />Add Territory</>)}
        </Button>
      </div>
    </form>
  )
}

// Add Competitor Form
function CompetitorForm({ onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    name: '',
    brand_type: 'AC Brand',
    color: '#ef4444',
    market_position: 'Mid-range',
    strength_rating: 3,
    notes: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...formData,
      strength_rating: parseInt(formData.strength_rating)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Competitor Name *</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required
          placeholder="e.g., Daikin Official"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
          <select name="brand_type" value={formData.brand_type} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="AC Brand">AC Brand</option>
            <option value="Installation Service">Installation Service</option>
            <option value="Retailer">Retailer</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Market Position</label>
          <select name="market_position" value={formData.market_position} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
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
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="1">1 - Weak</option>
            <option value="2">2 - Below Average</option>
            <option value="3">3 - Average</option>
            <option value="4">4 - Strong</option>
            <option value="5">5 - Very Strong</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
        <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2}
          placeholder="Additional information"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />Add Competitor</>)}
        </Button>
      </div>
    </form>
  )
}

export default function MarketShareOverview() {
  const { territories, loading: territoriesLoading, createTerritory } = useTerritories()
  const { competitors, competitorLocations, loading, createCompetitor } = useCompetitors()
  const [marketShareData, setMarketShareData] = useState([])
  
  const [showTerritoryModal, setShowTerritoryModal] = useState(false)
  const [showCompetitorModal, setShowCompetitorModal] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (competitors.length > 0 && competitorLocations.length > 0) {
      const shareData = competitors.map((comp, index) => {
        const locationCount = competitorLocations.filter(
          loc => loc.competitor_id === comp.id && loc.status === 'Active'
        ).length
        
        return {
          name: comp.name,
          value: locationCount,
          percentage: 0,
          color: comp.color || COLORS[index % COLORS.length]
        }
      }).filter(item => item.value > 0)

      const total = shareData.reduce((sum, item) => sum + item.value, 0)
      const withPercentages = shareData.map(item => ({
        ...item,
        percentage: ((item.value / total) * 100).toFixed(1)
      }))

      setMarketShareData(withPercentages)
    }
  }, [competitors, competitorLocations])

  const handleAddTerritory = async (data) => {
    setSaving(true)
    const result = await createTerritory(data)
    setSaving(false)
    if (result.success) {
      setShowTerritoryModal(false)
      alert('Territory added successfully!')
    } else {
      alert('Failed to add territory: ' + result.error)
    }
  }

  const handleAddCompetitor = async (data) => {
    setSaving(true)
    const result = await createCompetitor(data)
    setSaving(false)
    if (result.success) {
      setShowCompetitorModal(false)
      alert('Competitor added successfully!')
    } else {
      alert('Failed to add competitor: ' + result.error)
    }
  }

  const totalLocations = competitorLocations.filter(loc => loc.status === 'Active').length
  const totalTerritories = territories.length
  const totalCompetitors = competitors.filter(c => c.is_active).length

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Market Intelligence</h1>
          <p className="text-slate-600 mt-1">Competitor tracking and market share analysis</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowTerritoryModal(true)}>
            <Plus className="w-4 h-4 mr-2" />Add Territory
          </Button>
          <Button onClick={() => setShowCompetitorModal(true)}>
            <Plus className="w-4 h-4 mr-2" />Add Competitor
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Territories</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalTerritories}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Competitors</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalCompetitors}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Locations Tracked</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalLocations}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Market Coverage</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {totalTerritories > 0 ? Math.round((totalLocations / totalTerritories) * 10) : 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Market Share by Locations</CardTitle></CardHeader>
          <CardContent>
            {marketShareData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={marketShareData} cx="50%" cy="50%" labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={100} fill="#8884d8" dataKey="value">
                    {marketShareData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                No market share data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Locations by Territory</CardTitle></CardHeader>
          <CardContent>
            {territories.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={territories.map(territory => ({
                  name: territory.name,
                  locations: competitorLocations.filter(
                    loc => loc.territory_id === territory.id && loc.status === 'Active'
                  ).length
                }))}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="locations" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                No territories configured
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      <Card>
        <CardHeader><CardTitle>Territory & Competitor Map</CardTitle></CardHeader>
        <CardContent>
          <TerritoryMap className="h-[500px]" />
        </CardContent>
      </Card>

      {/* Top Competitors Table */}
      <Card>
        <CardHeader><CardTitle>Top Competitors</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Rank</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Competitor</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Locations</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Market Share</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Position</th>
                </tr>
              </thead>
              <tbody>
                {marketShareData.slice(0, 5).map((item, index) => {
                  const competitor = competitors.find(c => c.name === item.name)
                  return (
                    <tr key={index} className="border-b border-slate-100">
                      <td className="py-3 px-4 text-sm">#{index + 1}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="font-medium">{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">{competitor?.brand_type || '-'}</td>
                      <td className="py-3 px-4 text-sm">{item.value}</td>
                      <td className="py-3 px-4 text-sm font-medium">{item.percentage}%</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          competitor?.market_position === 'Premium' ? 'bg-purple-100 text-purple-700'
                            : competitor?.market_position === 'Mid-range' ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {competitor?.market_position || 'Unknown'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Territory Modal */}
      <Modal isOpen={showTerritoryModal} onClose={() => setShowTerritoryModal(false)} title="Add New Territory">
        <TerritoryForm onSave={handleAddTerritory} onCancel={() => setShowTerritoryModal(false)} saving={saving} />
      </Modal>

      {/* Add Competitor Modal */}
      <Modal isOpen={showCompetitorModal} onClose={() => setShowCompetitorModal(false)} title="Add New Competitor">
        <CompetitorForm onSave={handleAddCompetitor} onCancel={() => setShowCompetitorModal(false)} saving={saving} />
      </Modal>
    </div>
  )
}
