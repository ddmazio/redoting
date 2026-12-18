import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { BLOCKS, BUILDINGS, CARLOS, CORNER, FROM, STREETS, type LatLng } from './streets'

const meters = (a: LatLng, b: LatLng) => L.latLng(a).distanceTo(L.latLng(b))

/** The walk: along Rua do Teixeira and around the corner. It starts exactly as far away as the match card says. */
function walk(distance: number): LatLng[] {
  const along = (t: number): LatLng => [CORNER[0] + (FROM[0] - CORNER[0]) * t, CORNER[1] + (FROM[1] - CORNER[1]) * t]
  let t = 0
  while (t < 1 && meters(along(t), CARLOS) < distance) t += 0.0005
  return [along(t), CORNER, CARLOS]
}
/** Point at a fraction of the walk, by length. */
function pointAt(pts: LatLng[], f: number): LatLng {
  const legs = pts.slice(1).map((p, i) => meters(pts[i], p))
  let left = legs.reduce((a, b) => a + b, 0) * f
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i]) { const k = left / legs[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k] }
    left -= legs[i]
  }
  return pts[pts.length - 1]
}

const avatarIcon = (src: string | undefined, label: string) => L.divIcon({
  className: 'map-pin',
  iconSize: [52, 52],
  iconAnchor: [26, 26],
  html: `<span class="map-avatar">${src ? `<img src="${src}" alt="" />` : ''}</span><span class="map-label">${label}</span>`,
})
const meIcon = L.divIcon({
  className: 'map-pin',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  html: '<span class="map-me"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M3 11L22 2L13 21L11 13L3 11Z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span>',
})

const streetIcon = (name: string, angle: number) => L.divIcon({ className: 'map-street', iconSize: [0, 0], html: `<span style="transform:translate(-50%,-50%) rotate(${angle}deg)">${name}</span>` })

/** Real streets (OpenStreetMap data, drawn in the app's colors so they stay sharp this close) with the short walk to the match. */
export function RealMap({ avatar, name, distance, arrived, onMinutes }: { avatar?: string; name: string; distance: number; arrived?: boolean; onMinutes?: (m: number) => void }) {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, zoomSnap: 0, maxZoom: 22 })
    map.attributionControl.setPrefix(false)
    map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>')
    const pts = walk(distance)
    map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [110, 150], paddingBottomRight: [110, 190], maxZoom: 20.65 })
    const still = { interactive: false }
    BLOCKS.forEach(b => L.polygon(b, { ...still, stroke: false, fillColor: '#1a1625', fillOpacity: 1 }).addTo(map))
    BUILDINGS.forEach(b => L.polygon(b, { ...still, color: '#4a4262', weight: 1.2, fillColor: '#231e32', fillOpacity: 1 }).addTo(map))
    STREETS.forEach(s => L.marker(s.at, { icon: streetIcon(s.name, s.angle), keyboard: false, ...still }).addTo(map))
    L.polyline(pts, { ...still, color: '#c4b5fd', weight: 18, opacity: 0.25, lineCap: 'round', lineJoin: 'round' }).addTo(map)
    L.polyline(pts, { ...still, color: '#c4b5fd', weight: 6, opacity: 1, lineCap: 'round', lineJoin: 'round' }).addTo(map)
    L.marker(CARLOS, { icon: avatarIcon(avatar, name), keyboard: false, ...still }).addTo(map)
    L.marker(arrived ? pointAt(pts, 0.62) : pts[0], { icon: meIcon, keyboard: false, ...still }).addTo(map)
    onMinutes?.(Math.max(1, Math.round((meters(pts[0], pts[1]) + meters(pts[1], pts[2])) / 80)))
    return () => { map.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrived, avatar, name, distance])
  return <div className="map real" ref={el} role="img" aria-label={`Map with the walking route to ${name}`} />
}
