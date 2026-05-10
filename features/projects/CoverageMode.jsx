import { useState, useEffect, useRef, useCallback } from 'react'
import { useMap, Polyline, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import { Pencil, Trash2, Download, RotateCcw, Map, Loader2, X, MousePointer } from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const toRad = d => d * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function polylineLength(coords) {
  let total = 0
  for (let i = 1; i < coords.length; i++) {
    total += haversineDistance(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1])
  }
  return total
}

function formatDistance(meters) {
  if (meters >= 1000) return (meters / 1000).toFixed(2) + ' km'
  return Math.round(meters) + ' m'
}

// Check if a point is within threshold distance of any segment in a polyline
function pointNearPolyline(point, polyline, threshold = 30) {
  for (let i = 1; i < polyline.length; i++) {
    const dist = pointToSegmentDist(point, polyline[i - 1], polyline[i])
    if (dist <= threshold) return true
  }
  return false
}

function pointToSegmentDist(p, a, b) {
  const latM = 111320
  const lngM = 111320 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180)
  const px = (p[1] - a[1]) * lngM, py = (p[0] - a[0]) * latM
  const bx = (b[1] - a[1]) * lngM, by = (b[0] - a[0]) * latM
  const lenSq = bx * bx + by * by
  if (lenSq === 0) return Math.sqrt(px * px + py * py)
  let t = Math.max(0, Math.min(1, (px * bx + py * by) / lenSq))
  const projX = t * bx, projY = t * by
  return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2)
}

// ── Map Click Handler ─────────────────────────────────────────
function DrawingHandler({ isDrawing, onMapClick }) {
  const map = useMap()
  
  useEffect(() => {
    if (!isDrawing) return
    
    const handleClick = (e) => {
      onMapClick([e.latlng.lat, e.latlng.lng])
    }
    
    map.on('click', handleClick)
    map.getContainer().style.cursor = 'crosshair'
    
    return () => {
      map.off('click', handleClick)
      map.getContainer().style.cursor = ''
    }
  }, [isDrawing, map, onMapClick])
  
  return null
}

// ── Main Component ────────────────────────────────────────────
export default function CoverageMode({ isActive, onClose }) {
  const map = useMap()
  
  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawnLines, setDrawnLines] = useState([])       // Array of polylines (each is array of [lat,lng])
  const [currentLine, setCurrentLine] = useState([])      // Current drawing in progress
  
  // Roads state  
  const [roads, setRoads] = useState([])                  // OSM road segments
  const [roadsLoading, setRoadsLoading] = useState(false)
  const [roadsLoaded, setRoadsLoaded] = useState(false)
  const [totalRoadLength, setTotalRoadLength] = useState(0)
  
  // Coverage state
  const [coverage, setCoverage] = useState(0)
  const [coveredLength, setCoveredLength] = useState(0)
  const [coveredRoadIndices, setCoveredRoadIndices] = useState(new Set())

  // ── Fetch roads from Overpass API ───────────────────────────
  const fetchRoads = async () => {
    setRoadsLoading(true)
    try {
      const bounds = map.getBounds()
      const bbox = `${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()}`
      
      const query = `
        [out:json][timeout:30];
        (
          way["highway"~"^(residential|primary|secondary|tertiary|unclassified|living_street|service|trunk|primary_link|secondary_link|tertiary_link)$"](${bbox});
        );
        out geom;
      `
      
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: 'data=' + encodeURIComponent(query),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      
      if (!response.ok) throw new Error('Overpass API error')
      
      const data = await response.json()
      
      const roadSegments = data.elements
        .filter(el => el.type === 'way' && el.geometry)
        .map(el => ({
          id: el.id,
          name: el.tags?.name || '',
          type: el.tags?.highway || '',
          coords: el.geometry.map(g => [g.lat, g.lon]),
          length: 0
        }))
      
      // Calculate length for each road
      let total = 0
      roadSegments.forEach(road => {
        road.length = polylineLength(road.coords)
        total += road.length
      })
      
      setRoads(roadSegments)
      setTotalRoadLength(total)
      setRoadsLoaded(true)
      
    } catch (error) {
      console.error('Error fetching roads:', error)
      alert('⚠️ Gagal memuat data jalan. Coba zoom ke area yang lebih kecil, lalu klik "Muat Jalan" lagi.')
    } finally {
      setRoadsLoading(false)
    }
  }

  // ── Handle map click for drawing ────────────────────────────
  const handleMapClick = useCallback((latlng) => {
    if (!isDrawing) return
    setCurrentLine(prev => [...prev, latlng])
  }, [isDrawing])

  // ── Finish current line ─────────────────────────────────────
  const finishLine = () => {
    if (currentLine.length >= 2) {
      setDrawnLines(prev => [...prev, currentLine])
    }
    setCurrentLine([])
    setIsDrawing(false)
  }

  // ── Undo last point ─────────────────────────────────────────
  const undoLastPoint = () => {
    setCurrentLine(prev => prev.slice(0, -1))
  }

  // ── Clear all drawings ──────────────────────────────────────
  const clearAll = () => {
    if (drawnLines.length === 0 && currentLine.length === 0) return
    if (!confirm('Hapus semua gambar?')) return
    setDrawnLines([])
    setCurrentLine([])
    setCoverage(0)
    setCoveredLength(0)
    setCoveredRoadIndices(new Set())
  }

  // ── Delete last completed line ──────────────────────────────
  const undoLastLine = () => {
    setDrawnLines(prev => prev.slice(0, -1))
  }

  // ── Calculate coverage ──────────────────────────────────────
  useEffect(() => {
    if (!roadsLoaded || roads.length === 0) return
    
    const allDrawn = [...drawnLines, ...(currentLine.length >= 2 ? [currentLine] : [])]
    if (allDrawn.length === 0) {
      setCoverage(0)
      setCoveredLength(0)
      setCoveredRoadIndices(new Set())
      return
    }

    // For each road segment, check if it's covered by any drawn line
    const covered = new Set()
    let covLen = 0
    
    roads.forEach((road, roadIdx) => {
      // Sample points along the road and check if they're near any drawn line
      const sampleInterval = Math.max(1, Math.floor(road.coords.length / 10))
      let nearCount = 0
      let totalSamples = 0
      
      for (let i = 0; i < road.coords.length; i += sampleInterval) {
        totalSamples++
        for (const drawn of allDrawn) {
          if (pointNearPolyline(road.coords[i], drawn, 35)) {
            nearCount++
            break
          }
        }
      }
      
      if (totalSamples > 0 && nearCount / totalSamples >= 0.3) {
        covered.add(roadIdx)
        covLen += road.length
      }
    })
    
    setCoveredRoadIndices(covered)
    setCoveredLength(covLen)
    setCoverage(totalRoadLength > 0 ? Math.min((covLen / totalRoadLength) * 100, 100) : 0)
    
  }, [drawnLines, currentLine, roads, roadsLoaded, totalRoadLength])

  if (!isActive) return <DrawingHandler isDrawing={false} onMapClick={() => {}} />

  const drawnTotalLength = [...drawnLines, ...(currentLine.length >= 2 ? [currentLine] : [])]
    .reduce((sum, line) => sum + polylineLength(line), 0)

  return (
    <>
      <DrawingHandler isDrawing={isDrawing} onMapClick={handleMapClick} />

      {/* Render OSM Roads */}
      {roadsLoaded && roads.map((road, i) => (
        <Polyline
          key={'road-' + road.id}
          positions={road.coords}
          pathOptions={{
            color: coveredRoadIndices.has(i) ? '#22c55e' : '#94a3b8',
            weight: coveredRoadIndices.has(i) ? 4 : 2,
            opacity: coveredRoadIndices.has(i) ? 0.9 : 0.4,
          }}
        />
      ))}

      {/* Render drawn lines */}
      {drawnLines.map((line, i) => (
        <Polyline
          key={'drawn-' + i}
          positions={line}
          pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.9, dashArray: '10, 6' }}
        />
      ))}

      {/* Current drawing line */}
      {currentLine.length >= 2 && (
        <Polyline
          positions={currentLine}
          pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.9, dashArray: '5, 5' }}
        />
      )}

      {/* Drawing points */}
      {isDrawing && currentLine.map((pos, i) => (
        <CircleMarker
          key={'point-' + i}
          center={pos}
          radius={i === 0 ? 6 : 4}
          pathOptions={{
            fillColor: i === 0 ? '#2563eb' : '#60a5fa',
            color: '#fff',
            weight: 2,
            fillOpacity: 1
          }}
        />
      ))}

      {/* ── Floating Control Panel ─────────────────────────── */}
      <div className="absolute top-4 right-4 z-[1000] w-72">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Map className="w-4 h-4" />
              <span className="font-bold text-sm">Coverage Tracker</span>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {/* Step 1: Load Roads */}
            {!roadsLoaded ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Zoom ke area yang ingin di-track, lalu klik tombol di bawah untuk memuat semua jalan.
                </p>
                <button
                  onClick={fetchRoads}
                  disabled={roadsLoading}
                  className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                >
                  {roadsLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Memuat jalan...</>
                  ) : (
                    <><Map className="w-4 h-4" /> Muat Jalan di Area Ini</>
                  )}
                </button>
              </div>
            ) : (
              <>
                {/* Road Stats */}
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Total jalan dimuat</span>
                    <span className="font-bold text-slate-700">{roads.length} ruas</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Total panjang</span>
                    <span className="font-bold text-slate-700">{formatDistance(totalRoadLength)}</span>
                  </div>
                </div>

                {/* Coverage Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Coverage</span>
                    <span className={`text-lg font-black ${
                      coverage >= 80 ? 'text-green-600' : coverage >= 50 ? 'text-amber-600' : coverage >= 20 ? 'text-blue-600' : 'text-slate-600'
                    }`}>
                      {coverage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        coverage >= 80 ? 'bg-green-500' : coverage >= 50 ? 'bg-amber-500' : coverage >= 20 ? 'bg-blue-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${Math.min(coverage, 100)}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-green-50 rounded-lg p-2 text-center">
                      <p className="font-bold text-green-700">{formatDistance(coveredLength)}</p>
                      <p className="text-green-600 text-[10px]">Ter-cover</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-2 text-center">
                      <p className="font-bold text-blue-700">{formatDistance(drawnTotalLength)}</p>
                      <p className="text-blue-600 text-[10px]">Digambar</p>
                    </div>
                  </div>
                </div>

                {/* Drawing Controls */}
                <div className="space-y-2">
                  {!isDrawing ? (
                    <button
                      onClick={() => { setIsDrawing(true); setCurrentLine([]) }}
                      className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2 transition-all"
                    >
                      <Pencil className="w-4 h-4" /> Mulai Gambar
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-center">
                        <p className="text-xs font-semibold text-blue-700">✏️ Mode Gambar Aktif</p>
                        <p className="text-[10px] text-blue-600 mt-0.5">Klik di peta untuk tambah titik ({currentLine.length} titik)</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={undoLastPoint}
                          disabled={currentLine.length === 0}
                          className="py-2 text-xs font-medium bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> Undo
                        </button>
                        <button
                          onClick={finishLine}
                          disabled={currentLine.length < 2}
                          className="py-2 text-xs font-medium bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-30 flex items-center justify-center gap-1"
                        >
                          ✓ Selesai
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={undoLastLine}
                      disabled={drawnLines.length === 0}
                      className="flex-1 py-2 text-xs font-medium bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Hapus Terakhir
                    </button>
                    <button
                      onClick={clearAll}
                      disabled={drawnLines.length === 0 && currentLine.length === 0}
                      className="flex-1 py-2 text-xs font-medium bg-red-50 text-red-600 rounded-xl hover:bg-red-100 disabled:opacity-30 flex items-center justify-center gap-1 border border-red-200"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus Semua
                    </button>
                  </div>

                  {/* Reload roads for different area */}
                  <button
                    onClick={() => { setRoads([]); setRoadsLoaded(false); setCoveredRoadIndices(new Set()); }}
                    className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition flex items-center justify-center gap-1"
                  >
                    <Map className="w-3 h-3" /> Muat ulang jalan (area baru)
                  </button>
                </div>

                {/* Legend */}
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Legend</p>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <div className="w-6 h-0.5 bg-slate-400 rounded"></div> Jalan belum ter-cover
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <div className="w-6 h-1 bg-green-500 rounded"></div> Jalan sudah ter-cover
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <div className="w-6 h-0.5 bg-blue-500 rounded" style={{ borderTop: '2px dashed #3b82f6' }}></div> Garis yang digambar
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
