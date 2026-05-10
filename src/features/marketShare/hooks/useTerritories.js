import { useState, useEffect } from 'react'
import { supabase, TABLES } from '@/lib/supabase'
import { useMarketShareStore } from '../store/marketShareStore'

export const useTerritories = () => {
  const { territories, setTerritories, setLoading } = useMarketShareStore()
  const [error, setError] = useState(null)

  const fetchTerritories = async () => {
    setLoading('territories', true)
    setError(null)

    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.TERRITORIES)
        .select('*')
        .order('name')

      if (supabaseError) throw supabaseError

      setTerritories(data || [])
    } catch (err) {
      console.error('Error fetching territories:', err)
      setError(err.message)
    } finally {
      setLoading('territories', false)
    }
  }

  const createTerritory = async (territoryData) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.TERRITORIES)
        .insert([territoryData])
        .select()
        .single()

      if (supabaseError) throw supabaseError

      setTerritories([...territories, data])
      return { success: true, data }
    } catch (err) {
      console.error('Error creating territory:', err)
      return { success: false, error: err.message }
    }
  }

  const updateTerritory = async (id, updates) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.TERRITORIES)
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (supabaseError) throw supabaseError

      setTerritories(territories.map(t => t.id === id ? data : t))
      return { success: true, data }
    } catch (err) {
      console.error('Error updating territory:', err)
      return { success: false, error: err.message }
    }
  }

  const deleteTerritory = async (id) => {
    try {
      const { error: supabaseError } = await supabase
        .from(TABLES.TERRITORIES)
        .delete()
        .eq('id', id)

      if (supabaseError) throw supabaseError

      setTerritories(territories.filter(t => t.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting territory:', err)
      return { success: false, error: err.message }
    }
  }

  useEffect(() => {
    fetchTerritories()
  }, [])

  return {
    territories,
    error,
    loading: useMarketShareStore(state => state.loading.territories),
    refresh: fetchTerritories,
    createTerritory,
    create: createTerritory,
    update: updateTerritory,
    delete: deleteTerritory
  }
}
