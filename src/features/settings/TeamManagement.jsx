import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useTerritories } from '@/features/marketShare/hooks/useTerritories'
import { Plus, Edit, Trash2, Users, MapPin, Phone, Mail, X, Save } from 'lucide-react'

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

// Sample team data (in real app, this would come from database)
const initialTeamMembers = [
  { id: 1, name: 'Tim A', role: 'Sales Team', phone: '08123456789', email: 'tima@nalaaircon.com', territory: 'Makassar Utara', status: 'active' },
  { id: 2, name: 'Tim B', role: 'Sales Team', phone: '08123456790', email: 'timb@nalaaircon.com', territory: 'Makassar Tengah', status: 'active' },
  { id: 3, name: 'Tim C', role: 'Sales Team', phone: '08123456791', email: 'timc@nalaaircon.com', territory: 'Makassar Selatan', status: 'active' },
  { id: 4, name: 'Teknisi 1', role: 'Technician', phone: '08123456792', email: 'tek1@nalaaircon.com', territory: '-', status: 'active' },
  { id: 5, name: 'Teknisi 2', role: 'Technician', phone: '08123456793', email: 'tek2@nalaaircon.com', territory: '-', status: 'active' },
]

// Team Form
function TeamForm({ member, territories, onSave, onCancel, saving }) {
  const [formData, setFormData] = useState({
    name: member?.name || '',
    role: member?.role || 'Sales Team',
    phone: member?.phone || '',
    email: member?.email || '',
    territory: member?.territory || '',
    status: member?.status || 'active'
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
          <select name="role" value={formData.role} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="Sales Team">Sales Team</option>
            <option value="Technician">Technician</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select name="status" value={formData.status} onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
        <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input type="email" name="email" value={formData.email} onChange={handleChange}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Territory</label>
        <select name="territory" value={formData.territory} onChange={handleChange}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
          <option value="">No Territory</option>
          {territories.map(t => (
            <option key={t.id} value={t.name}>{t.name}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />{member ? 'Update' : 'Add'} Member</>)}
        </Button>
      </div>
    </form>
  )
}

export default function TeamManagement() {
  const { territories } = useTerritories()
  const [teamMembers, setTeamMembers] = useState(initialTeamMembers)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')

  const handleAdd = (data) => {
    setSaving(true)
    const newMember = { ...data, id: Date.now() }
    setTeamMembers([...teamMembers, newMember])
    setSaving(false)
    setShowAddModal(false)
    alert('Team member added!')
  }

  const handleEdit = (member) => {
    setEditingMember(member)
    setShowEditModal(true)
  }

  const handleUpdate = (data) => {
    setSaving(true)
    setTeamMembers(teamMembers.map(m => m.id === editingMember.id ? { ...m, ...data } : m))
    setSaving(false)
    setShowEditModal(false)
    setEditingMember(null)
    alert('Team member updated!')
  }

  const handleDelete = (id) => {
    if (!confirm('Delete this team member?')) return
    setTeamMembers(teamMembers.filter(m => m.id !== id))
  }

  const filteredMembers = filter === 'all' 
    ? teamMembers 
    : teamMembers.filter(m => m.role === filter || m.status === filter)

  const stats = {
    total: teamMembers.length,
    active: teamMembers.filter(m => m.status === 'active').length,
    sales: teamMembers.filter(m => m.role === 'Sales Team').length,
    technicians: teamMembers.filter(m => m.role === 'Technician').length
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Team Management</h1>
          <p className="text-slate-600 mt-1">Manage team members and assignments</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4 mr-2" />Add Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Total Members</p>
          <p className="text-2xl font-bold mt-1">{stats.total}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Active</p>
          <p className="text-2xl font-bold mt-1 text-green-600">{stats.active}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Sales Team</p>
          <p className="text-2xl font-bold mt-1 text-blue-600">{stats.sales}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <p className="text-sm text-slate-600">Technicians</p>
          <p className="text-2xl font-bold mt-1 text-purple-600">{stats.technicians}</p>
        </CardContent></Card>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'Sales Team', 'Technician', 'active', 'inactive'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}>
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          {filteredMembers.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No team members found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMembers.map(member => (
                <div key={member.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold">{member.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          member.role === 'Sales Team' ? 'bg-blue-100 text-blue-700'
                          : member.role === 'Technician' ? 'bg-purple-100 text-purple-700'
                          : 'bg-slate-100 text-slate-700'
                        }`}>{member.role}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(member)} className="p-1 hover:bg-slate-100 rounded">
                        <Edit className="w-4 h-4 text-slate-600" />
                      </button>
                      <button onClick={() => handleDelete(member.id)} className="p-1 hover:bg-slate-100 rounded">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-slate-600">
                    {member.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />{member.phone}
                      </div>
                    )}
                    {member.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />{member.email}
                      </div>
                    )}
                    {member.territory && member.territory !== '-' && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />{member.territory}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <span className={`text-xs px-2 py-1 rounded ${
                      member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}>{member.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Team Member">
        <TeamForm territories={territories} onSave={handleAdd} onCancel={() => setShowAddModal(false)} saving={saving} />
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setEditingMember(null) }} title="Edit Team Member">
        <TeamForm member={editingMember} territories={territories} onSave={handleUpdate} onCancel={() => { setShowEditModal(false); setEditingMember(null) }} saving={saving} />
      </Modal>
    </div>
  )
}
