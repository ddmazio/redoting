import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Meeting spot: you start at Largo de Camões (Chiado) and walk to the
// Miradouro de São Pedro de Alcântara, where Carlos is waiting.
const START: [number, number] = [38.71065, -9.14335]
const END: [number, number] = [38.71535, -9.1446]
// Fallback if the routing service can't be reached: Rua da Misericórdia → Rua de São Pedro de Alcântara.
const FALLBACK: [number, number][] = [START, [38.71105, -9.143], [38.712, -9.14335], [38.713, -9.14375], [38.7139, -9.1441], [38.7147, -9.1444], END]
const KEY = 'ting-route-v1'

async function loadRoute(): Promise<{ pts: [number, number][]; meters: number }> {
  try {
    const cached = sessionStorage.getItem(KEY)
    if (cached) return JSON.parse(cached)
  } catch { /* ignore */ }
  const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${START[1]},${START[0]};${END[1]},${END[0]}?overview=full&geometries=geojson`
  try {
    const r = await fetch(url)
    const j = await r.json()
    const route = j.routes?.[0]
    if (!route) throw new Error('no route')
    const out = { pts: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]) as [number, number][], meters: route.distance as number }
    try { sessionStorage.setItem(KEY, JSON.stringify(out)) } catch { /* ignore */ }
    return out
  } catch {
    return { pts: FALLBACK, meters: 650 }
  }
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

/** Real street map (OpenStreetMap, darkened with CSS) with the walking route to the match. */
export function RealMap({ avatar, name, arrived, onMinutes }: { avatar?: string; name: string; arrived?: boolean; onMinutes?: (m: number) => void }) {
  const el = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false })
    map.attributionControl.setPrefix(false)
    // OpenStreetMap tiles need no key; CSS turns them into a dark map that matches the app.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    map.fitBounds(L.latLngBounds([START, END]), { paddingTopLeft: [70, 120], paddingBottomRight: [70, 170] })
    let alive = true
    loadRoute().then(({ pts, meters }) => {
      if (!alive) return
      L.polyline(pts, { color: '#c4b5fd', weight: 18, opacity: 0.25, lineCap: 'round', lineJoin: 'round' }).addTo(map)
      L.polyline(pts, { color: '#c4b5fd', weight: 6, opacity: 1, lineCap: 'round', lineJoin: 'round' }).addTo(map)
      L.marker(END, { icon: avatarIcon(avatar, name), keyboard: false, interactive: false }).addTo(map)
      const mePos = arrived ? pts[Math.floor(pts.length * 0.72)] : START
      L.marker(mePos, { icon: meIcon, keyboard: false, interactive: false }).addTo(map)
      map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [60, 120], paddingBottomRight: [60, 100], maxZoom: 18 })
      onMinutes?.(Math.max(1, Math.round(meters / 80)))
      setReady(true)
    })
    return () => { alive = false; map.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrived, avatar, name])
  return <div className={`map real ${ready ? 'ready' : ''}`} ref={el} role="img" aria-label={`Map with the walking route to ${name}`} />
}
