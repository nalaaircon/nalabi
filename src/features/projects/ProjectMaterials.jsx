import { useState, useEffect } from 'react'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { Plus, Trash2, Save, Package, Wrench } from 'lucide-react'

export default function ProjectMaterials({ projectId }) {
  const [materials, setMaterials] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchData()
  }, [projectId])

  const fetchData = async () => {
    try {
      const { data: materialsData } = await supabase
        .from(TABLES.PROJECT_MATERIALS)
        .select('*')
        .eq('project_id', projectId)
      setMaterials(materialsData || [])

      const { data: servicesData } = await supabase
        .from(TABLES.PROJECT_SERVICES)
        .select('*')
        .eq('project_id', projectId)
      setServices(servicesData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addMaterial = () => {
    setMaterials([...materials, {
      material_id: null,
      material_name: '',
      quotation_qty: 1,
      quotation_price: 0,
      actual_qty: 0,
      actual_price: 0
    }])
  }

  const addService = () => {
    setServices([...services, {
      service_id: null,
      service_name: '',
      quotation_price: 0,
      actual_price: 0
    }])
  }

  const updateMaterial = (index, field, value) => {
    const updated = [...materials]
    updated[index][field] = value
    setMaterials(updated)
  }

  const updateService = (index, field, value) => {
    const updated = [...services]
    updated[index][field] = value
    setServices(updated)
  }

  const removeMaterial = async (index) => {
    const material = materials[index]
    if (material.id) {
      await supabase.from(TABLES.PROJECT_MATERIALS).delete().eq('id', material.id)
    }
    setMaterials(materials.filter((_, i) => i !== index))
  }

  const removeService = async (index) => {
    const service = services[index]
    if (service.id) {
      await supabase.from(TABLES.PROJECT_SERVICES).delete().eq('id', service.id)
    }
    setServices(services.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Delete existing
      await supabase.from(TABLES.PROJECT_MATERIALS).delete().eq('project_id', projectId)
      await supabase.from(TABLES.PROJECT_SERVICES).delete().eq('project_id', projectId)

      // Insert materials
      if (materials.length > 0) {
        const materialsData = materials
          .filter(m => m.material_name)
          .map(m => ({
            project_id: projectId,
            material_id: m.material_id,
            material_name: m.material_name,
            quotation_qty: parseFloat(m.quotation_qty) || 0,
            quotation_price: parseFloat(m.quotation_price) || 0,
            actual_qty: parseFloat(m.actual_qty) || 0,
            actual_price: parseFloat(m.actual_price) || 0
          }))

        if (materialsData.length > 0) {
          await supabase.from(TABLES.PROJECT_MATERIALS).insert(materialsData)
        }
      }

      // Insert services
      if (services.length > 0) {
        const servicesData = services
          .filter(s => s.service_name)
          .map(s => ({
            project_id: projectId,
            service_id: s.service_id,
            service_name: s.service_name,
            quotation_price: parseFloat(s.quotation_price) || 0,
            actual_price: parseFloat(s.actual_price) || 0
          }))

        if (servicesData.length > 0) {
          await supabase.from(TABLES.PROJECT_SERVICES).insert(servicesData)
        }
      }

      // Update project totals
      const materialTotal = materials.reduce((sum, m) => 
        sum + (parseFloat(m.actual_qty) || 0) * (parseFloat(m.actual_price) || 0), 0
      )
      const serviceTotal = services.reduce((sum, s) => 
        sum + (parseFloat(s.actual_price) || 0), 0
      )
      const total = materialTotal + serviceTotal

      await supabase
        .from(TABLES.PROJECTS)
        .update({ actual_total: total })
        .eq('id', projectId)

      alert('Materials & Services saved!')
      fetchData()
    } catch (error) {
      console.error('Error saving:', error)
      alert('Error saving data')
    } finally {
      setSaving(false)
    }
  }

  const calculateTotals = () => {
    const materialQuotationTotal = materials.reduce((sum, m) => 
      sum + (parseFloat(m.quotation_qty) || 0) * (parseFloat(m.quotation_price) || 0), 0
    )
    const materialActualTotal = materials.reduce((sum, m) => 
      sum + (parseFloat(m.actual_qty) || 0) * (parseFloat(m.actual_price) || 0), 0
    )
    const serviceQuotationTotal = services.reduce((sum, s) => 
      sum + (parseFloat(s.quotation_price) || 0), 0
    )
    const serviceActualTotal = services.reduce((sum, s) => 
      sum + (parseFloat(s.actual_price) || 0), 0
    )

    return {
      quotationTotal: materialQuotationTotal + serviceQuotationTotal,
      actualTotal: materialActualTotal + serviceActualTotal
    }
  }

  const totals = calculateTotals()

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="space-y-6">
      {/* Materials */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              <Package className="w-5 h-5 inline mr-2" />
              Materials
            </CardTitle>
            <Button size="sm" onClick={addMaterial}>
              <Plus className="w-4 h-4 mr-1" />
              Add Material
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left">Material Name</th>
                  <th className="px-3 py-2 text-center">Qty (Quote)</th>
                  <th className="px-3 py-2 text-right">Price (Quote)</th>
                  <th className="px-3 py-2 text-center">Qty (Actual)</th>
                  <th className="px-3 py-2 text-right">Price (Actual)</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {materials.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-3 py-8 text-center text-slate-400">
                      No materials yet
                    </td>
                  </tr>
                ) : (
                  materials.map((material, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={material.material_name}
                          onChange={(e) => updateMaterial(index, 'material_name', e.target.value)}
                          placeholder="Material name"
                          className="w-full px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={material.quotation_qty}
                          onChange={(e) => updateMaterial(index, 'quotation_qty', e.target.value)}
                          className="w-20 px-2 py-1 border rounded text-center"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={material.quotation_price}
                          onChange={(e) => updateMaterial(index, 'quotation_price', e.target.value)}
                          className="w-28 px-2 py-1 border rounded text-right"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={material.actual_qty}
                          onChange={(e) => updateMaterial(index, 'actual_qty', e.target.value)}
                          className="w-20 px-2 py-1 border rounded text-center"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={material.actual_price}
                          onChange={(e) => updateMaterial(index, 'actual_price', e.target.value)}
                          className="w-28 px-2 py-1 border rounded text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right font-medium">
                        {formatCurrency((material.actual_qty || 0) * (material.actual_price || 0))}
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeMaterial(index)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Services */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              <Wrench className="w-5 h-5 inline mr-2" />
              Services
            </CardTitle>
            <Button size="sm" onClick={addService}>
              <Plus className="w-4 h-4 mr-1" />
              Add Service
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left">Service Name</th>
                  <th className="px-3 py-2 text-right">Price (Quotation)</th>
                  <th className="px-3 py-2 text-right">Price (Actual)</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-3 py-8 text-center text-slate-400">
                      No services yet
                    </td>
                  </tr>
                ) : (
                  services.map((service, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={service.service_name}
                          onChange={(e) => updateService(index, 'service_name', e.target.value)}
                          placeholder="Service name"
                          className="w-full px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={service.quotation_price}
                          onChange={(e) => updateService(index, 'quotation_price', e.target.value)}
                          className="w-full px-2 py-1 border rounded text-right"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={service.actual_price}
                          onChange={(e) => updateService(index, 'actual_price', e.target.value)}
                          className="w-full px-2 py-1 border rounded text-right"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeService(index)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Totals */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Quotation Total:</span>
              <span className="font-bold">{formatCurrency(totals.quotationTotal)}</span>
            </div>
            <div className="flex justify-between text-lg border-t pt-2">
              <span className="font-bold">Actual Total:</span>
              <span className="font-bold text-blue-600">{formatCurrency(totals.actualTotal)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Materials & Services
            </>
          )}
        </Button>
      </div>
    </div>
  )
}