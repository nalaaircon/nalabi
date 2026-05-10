import { useState, useEffect } from 'react'
import { supabase, TABLES } from '@/lib/supabase'
import { useMarketShareStore } from '../store/marketShareStore'

export const useCompetitors = () => {
  const { competitors, setCompetitors, competitorLocations, setCompetitorLocations, setLoading } = useMarketShareStore()
  const [error, setError] = useState(null)

  const fetchCompetitors = async () => {
    setLoading('competitors', true)
    setError(null)

    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITORS)
        .select('*')
        .order('name')

      if (supabaseError) throw supabaseError

      setCompetitors(data || [])
    } catch (err) {
      console.error('Error fetching competitors:', err)
      setError(err.message)
    } finally {
      setLoading('competitors', false)
    }
  }

  const fetchCompetitorLocations = async () => {
    setLoading('locations', true)
    setError(null)

    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITOR_LOCATIONS)
        .select(`
          *,
          competitor:competitors(id, name, color, brand_type),
          territory:territories(id, name, color)
        `)
        .order('created_at', { ascending: false })

      if (supabaseError) throw supabaseError

      setCompetitorLocations(data || [])
    } catch (err) {
      console.error('Error fetching competitor locations:', err)
      setError(err.message)
    } finally {
      setLoading('locations', false)
    }
  }

  const createCompetitor = async (competitorData) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITORS)
        .insert([competitorData])
        .select()
        .single()

      if (supabaseError) throw supabaseError

      setCompetitors([...competitors, data])
      return { success: true, data }
    } catch (err) {
      console.error('Error creating competitor:', err)
      return { success: false, error: err.message }
    }
  }

  const updateCompetitor = async (id, updates) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITORS)
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (supabaseError) throw supabaseError

      setCompetitors(competitors.map(c => c.id === id ? data : c))
      return { success: true, data }
    } catch (err) {
      console.error('Error updating competitor:', err)
      return { success: false, error: err.message }
    }
  }

  const createCompetitorLocation = async (locationData) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITOR_LOCATIONS)
        .insert([locationData])
        .select(`
          *,
          competitor:competitors(id, name, color, brand_type),
          territory:territories(id, name, color)
        `)
        .single()

      if (supabaseError) throw supabaseError

      setCompetitorLocations([data, ...competitorLocations])
      return { success: true, data }
    } catch (err) {
      console.error('Error creating competitor location:', err)
      return { success: false, error: err.message }
    }
  }

  const updateCompetitorLocation = async (id, updates) => {
    try {
      const { data, error: supabaseError } = await supabase
        .from(TABLES.COMPETITOR_LOCATIONS)
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          competitor:competitors(id, name, color, brand_type),
          territory:territories(id, name, color)
        `)
        .single()

      if (supabaseError) throw supabaseError

      setCompetitorLocations(competitorLocations.map(loc => loc.id === id ? data : loc))
      return { success: true, data }
    } catch (err) {
      console.error('Error updating competitor location:', err)
      return { success: false, error: err.message }
    }
  }

  const deleteCompetitorLocation = async (id) => {
    try {
      const { error: supabaseError } = await supabase
        .from(TABLES.COMPETITOR_LOCATIONS)
        .delete()
        .eq('id', id)

      if (supabaseError) throw supabaseError

      setCompetitorLocations(competitorLocations.filter(loc => loc.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting competitor location:', err)
      return { success: false, error: err.message }
    }
  }

  const verifyLocation = async (id) => {
    return updateCompetitorLocation(id, {
      verified: true,
      verified_at: new Date().toISOString(),
      verified_by: 'current_user' // Replace with actual user
    })
  }

  useEffect(() => {
    fetchCompetitors()
    fetchCompetitorLocations()
  }, [])

  return {
    competitors,
    competitorLocations,
    error,
    loading: {
      competitors: useMarketShareStore(state => state.loading.competitors),
      locations: useMarketShareStore(state => state.loading.locations)
    },
    refresh: () => {
      fetchCompetitors()
      fetchCompetitorLocations()
    },
    createCompetitor,
    updateCompetitor,
    createLocation: createCompetitorLocation,
    updateLocation: updateCompetitorLocation,
    deleteLocation: deleteCompetitorLocation,
    verifyLocation
  }
}
