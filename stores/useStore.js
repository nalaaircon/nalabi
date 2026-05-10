import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Auth state
  user: null,
  setUser: (user) => set({ user }),
  
  // UI state
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  // Loading states
  loading: false,
  setLoading: (loading) => set({ loading }),
  
  // Toast notifications
  toast: null,
  showToast: (message, type = 'info') => {
    set({ toast: { message, type, id: Date.now() } })
    setTimeout(() => set({ toast: null }), 3000)
  },
  hideToast: () => set({ toast: null }),
  
  // Projects
  projects: [],
  setProjects: (projects) => set({ projects }),
  selectedProject: null,
  setSelectedProject: (project) => set({ selectedProject: project }),
  
  // Market Share filters
  selectedTerritory: 'all',
  setSelectedTerritory: (territory) => set({ selectedTerritory: territory }),
  selectedCompetitor: 'all',
  setSelectedCompetitor: (competitor) => set({ selectedCompetitor: competitor }),
  
  // Map layers visibility
  mapLayers: {
    territories: true,
    competitors: true,
    ourProjects: true,
    heatMap: false
  },
  toggleMapLayer: (layer) => set((state) => ({
    mapLayers: {
      ...state.mapLayers,
      [layer]: !state.mapLayers[layer]
    }
  })),
  
  // Reset store
  reset: () => set({
    user: null,
    projects: [],
    selectedProject: null,
    selectedTerritory: 'all',
    selectedCompetitor: 'all'
  })
}))
