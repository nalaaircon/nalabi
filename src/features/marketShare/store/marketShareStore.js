import { create } from 'zustand'

export const useMarketShareStore = create((set, get) => ({
  // Territories
  territories: [],
  setTerritories: (territories) => set({ territories }),
  
  // Competitors
  competitors: [],
  setCompetitors: (competitors) => set({ competitors }),
  
  // Competitor Locations
  competitorLocations: [],
  setCompetitorLocations: (locations) => set({ competitorLocations: locations }),
  
  // Market Share Data
  marketShareData: [],
  setMarketShareData: (data) => set({ marketShareData: data }),
  
  // Filters
  filters: {
    competitorId: 'all',
    territoryId: 'all',
    locationType: 'all',
    status: 'Active',
    verified: 'all'
  },
  updateFilter: (key, value) => set((state) => ({
    filters: { ...state.filters, [key]: value }
  })),
  resetFilters: () => set({
    filters: {
      competitorId: 'all',
      territoryId: 'all',
      locationType: 'all',
      status: 'Active',
      verified: 'all'
    }
  }),
  
  // Selected items
  selectedCompetitorLocation: null,
  setSelectedCompetitorLocation: (location) => set({ selectedCompetitorLocation: location }),
  
  selectedTerritory: null,
  setSelectedTerritory: (territory) => set({ selectedTerritory: territory }),
  
  // Loading states
  loading: {
    territories: false,
    competitors: false,
    locations: false,
    marketShare: false
  },
  setLoading: (key, value) => set((state) => ({
    loading: { ...state.loading, [key]: value }
  })),
  
  // Get filtered competitor locations
  getFilteredLocations: () => {
    const { competitorLocations, filters } = get()
    
    return competitorLocations.filter(loc => {
      if (filters.competitorId !== 'all' && loc.competitor_id !== parseInt(filters.competitorId)) {
        return false
      }
      if (filters.territoryId !== 'all' && loc.territory_id !== filters.territoryId) {
        return false
      }
      if (filters.locationType !== 'all' && loc.location_type !== filters.locationType) {
        return false
      }
      if (filters.status !== 'all' && loc.status !== filters.status) {
        return false
      }
      if (filters.verified !== 'all') {
        const isVerified = filters.verified === 'verified'
        if (loc.verified !== isVerified) return false
      }
      return true
    })
  },
  
  // Get market share by territory
  getMarketShareByTerritory: (territoryId) => {
    const { marketShareData } = get()
    return marketShareData.filter(ms => ms.territory_id === territoryId)
  }
}))
