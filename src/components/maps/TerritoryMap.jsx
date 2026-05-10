import { MapContainer, TileLayer, Marker, Popup, Polygon, CircleMarker, useMap } from 'react-leaflet'
import { useEffect, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useMarketShareStore } from '@/features/marketShare/store/marketShareStore'
import { useStore } from '@/stores/useStore'
import { supabase, TABLES, DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '@/lib/supabase'
import { MapPin, Building2, CheckCircle, XCircle } from 'lucide-react'

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Create custom marker icons
const createCompetitorIcon = (color = '#ef4444') => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(45deg);
          color: white;
          font-size: 16px;
          font-weight: bold;
        ">📍</div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  })
}

const createProjectIcon = () => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: #10b981;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 14px;
          font-weight: bold;
        ">✓</div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  })
}

// Map control component to fit bounds
function MapController({ locations, projects, territories }) {
  const map = useMap()

  useEffect(() => {
    const allPoints = []

    locations?.forEach(loc => {
      if (loc.latitude && loc.longitude) {
        allPoints.push([loc.latitude, loc.longitude])
      }
    })

    projects?.forEach(proj => {
      if (proj.latitude && proj.longitude) {
        allPoints.push([proj.latitude, proj.longitude])
      }
    })

    if (allPoints.length > 0) {
      const bounds = L.latLngBounds(allPoints)
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [locations, projects, territories, map])

  return null
}

export default function TerritoryMap({ className }) {
  const { territories, competitorLocations, getFilteredLocations } = useMarketShareStore()
  const { mapLayers, toggleMapLayer } = useStore()
  const [ourProjects, setOurProjects] = useState([])

  const filteredLocations = getFilteredLocations()

  // Fetch our projects from database
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from(TABLES.PROJECTS)
          .select('*')
          .not('latitude', 'is', null)
          .not('longitude', 'is', null)
        
        if (error) throw error
        setOurProjects(data || [])
      } catch (error) {
        console.error('Error fetching projects for map:', error)
      }
    }
    
    fetchProjects()
  }, [])

  return (
    <div className={`relative w-full ${className || 'h-[600px]'}`}>
      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="font-bold text-sm mb-3">Map Layers</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={mapLayers.territories}
              onChange={() => toggleMapLayer('territories')}
              className="rounded border-slate-300"
            />
            <span className="text-sm">Show Territories</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={mapLayers.competitors}
              onChange={() => toggleMapLayer('competitors')}
              className="rounded border-slate-300"
            />
            <span className="text-sm">Competitor Locations</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={mapLayers.ourProjects}
              onChange={() => toggleMapLayer('ourProjects')}
              className="rounded border-slate-300"
            />
            <span className="text-sm">Our Projects</span>
          </label>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-4">
        <h3 className="font-bold text-sm mb-2">Legend</h3>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            <span>Nala Projects</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>
            <span>Competitors</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-500"></div>
            <span>Territories</span>
          </div>
        </div>
      </div>

      {/* Map */}
      <MapContainer
        center={[DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng]}
        zoom={DEFAULT_MAP_ZOOM}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController 
          locations={filteredLocations} 
          projects={ourProjects}
          territories={territories}
        />

        {/* Territory Polygons */}
        {mapLayers.territories && territories.map(territory => {
          if (!territory.boundary_polygon) return null
          
          const coordinates = territory.boundary_polygon.coordinates?.[0] || []
          const positions = coordinates.map(coord => [coord[1], coord[0]])
          
          return (
            <Polygon
              key={territory.id}
              positions={positions}
              pathOptions={{
                color: territory.color || '#3b82f6',
                fillColor: territory.color || '#3b82f6',
                fillOpacity: 0.1,
                weight: 2
              }}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-sm mb-2">{territory.name}</h3>
                  <div className="text-xs space-y-1">
                    <p><strong>Assigned:</strong> {territory.assigned_to || '-'}</p>
                    <p><strong>Target:</strong> Rp {(territory.target_monthly || 0).toLocaleString('id-ID')}</p>
                    {territory.description && (
                      <p className="mt-2 text-slate-600">{territory.description}</p>
                    )}
                  </div>
                </div>
              </Popup>
            </Polygon>
          )
        })}

        {/* Competitor Markers */}
        {mapLayers.competitors && filteredLocations.map(location => {
          if (!location.latitude || !location.longitude) return null
          
          const color = location.competitor?.color || '#ef4444'
          
          return (
            <Marker
              key={location.id}
              position={[location.latitude, location.longitude]}
              icon={createCompetitorIcon(color)}
            >
              <Popup>
                <div className="p-2 min-w-[250px]">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" style={{ color }} />
                      <h3 className="font-bold text-sm">{location.competitor?.name}</h3>
                    </div>
                    {location.verified ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  
                  <div className="text-xs space-y-1">
                    <p><strong>{location.location_type}</strong></p>
                    <p className="text-slate-600">{location.name}</p>
                    <p className="text-slate-600">{location.address}</p>
                    {location.phone && <p>📞 {location.phone}</p>}
                    {location.contact_person && <p>👤 {location.contact_person}</p>}
                    
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t">
                      <span className={`px-2 py-1 rounded text-xs ${
                        location.status === 'Active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {location.status}
                      </span>
                      {location.verified && (
                        <span className="text-xs text-green-600">✓ Verified</span>
                      )}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}

        {/* Our Project Markers */}
        {mapLayers.ourProjects && ourProjects.map(project => {
          if (!project.latitude || !project.longitude) return null
          
          return (
            <Marker
              key={project.id}
              position={[project.latitude, project.longitude]}
              icon={createProjectIcon()}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-sm mb-2">{project.project_name}</h3>
                  <div className="text-xs space-y-1">
                    <p><strong>Client:</strong> {project.client_name}</p>
                    <p><strong>Status:</strong> {project.status}</p>
                    {project.address && <p className="text-slate-600">{project.address}</p>}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
