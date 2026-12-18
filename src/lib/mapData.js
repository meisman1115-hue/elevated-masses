// Loads and merges the three boundary layers (world countries minus USA/CAN,
// US states, Canada provinces) into one polygon array for the globe, joining
// each feature with its cannabis home-cultivation legal status.
import {
  STATUS, usStateLaws, canadaProvinceLaws, countryLaws, DEFAULT_COUNTRY_STATUS,
} from './cannabisLaws.js'

async function loadGeoJSON(path) {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`)
  return res.json()
}

// A ring d3-geo cannot clip safely. Virginia and Maryland each ship one
// barrier-island sliver that was simplified down to a perfectly horizontal
// line (zero area, constant latitude). d3-geo's polygon clipper — the same
// one geoOrthographic and the old Mercator map both use — turns that line
// into a polygon covering the entire clip region. On the globe that is the
// whole visible disc, and geoContains() reports the ring as containing every
// other country. Whichever feature owns the ring (Virginia, drawn above
// Maryland) then wins every hover and click, which is the "it snapped to
// Virginia" bug. A collapsed speck such as North Korea's 4-point dot is
// dropped too: it has no visible area and is one bad clip away from the
// same failure.
function ringIsDegenerate(ring) {
  if (!ring || ring.length < 4) return true
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  let area = 0
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i]
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return true
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
    const [lon2, lat2] = ring[(i + 1) % ring.length]
    area += lon * lat2 - lon2 * lat
  }
  if (minLon === maxLon || minLat === maxLat) return true
  return Math.abs(area) / 2 < 1e-8
}

function sanitizeGeometry(geometry) {
  if (!geometry) return geometry
  if (geometry.type === 'Polygon') {
    return { ...geometry, coordinates: geometry.coordinates.filter((ring) => !ringIsDegenerate(ring)) }
  }
  if (geometry.type === 'MultiPolygon') {
    return {
      ...geometry,
      coordinates: geometry.coordinates
        .map((rings) => rings.filter((ring) => !ringIsDegenerate(ring)))
        .filter((rings) => rings.length > 0 && rings[0].length >= 4),
    }
  }
  return geometry
}

function geometryIsDrawable(geometry) {
  if (!geometry) return false
  if (geometry.type === 'Polygon') {
    return geometry.coordinates.length > 0 && geometry.coordinates[0].length >= 4
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some((rings) => rings.length > 0 && rings[0].length >= 4)
  }
  return false
}

// Note: this used to also merge in a `lakes.min.geojson` layer (built by
// scripts/prepare-lakes-data.mjs) so major landlocked lakes/seas picked up
// their surrounding jurisdiction's color instead of showing plain water.
// Reverted — the extra polygons aggravated the old react-globe.gl mesh
// corruption, and on this orthographic globe the holes already read as
// water. The data and script are still in the repo.
export async function loadMapPolygons() {
  const [world, us, ca] = await Promise.all([
    loadGeoJSON('/data/world-countries.min.geojson'),
    loadGeoJSON('/data/us-states.min.geojson'),
    loadGeoJSON('/data/canada-provinces.min.geojson'),
  ])

  const worldFeatures = world.features.map((f) => {
    const law = countryLaws[f.properties.iso3] ?? DEFAULT_COUNTRY_STATUS(f.properties.name)
    return {
      ...f,
      geometry: sanitizeGeometry(f.geometry),
      properties: { ...f.properties, kind: 'country', ...law },
    }
  })

  const usFeatures = us.features.map((f) => {
    const law = usStateLaws[f.properties.name] ?? DEFAULT_COUNTRY_STATUS(f.properties.name)
    return {
      ...f,
      geometry: sanitizeGeometry(f.geometry),
      properties: { ...f.properties, kind: 'us-state', ...law },
    }
  })

  const caFeatures = ca.features.map((f) => {
    const law = canadaProvinceLaws[f.properties.name] ?? DEFAULT_COUNTRY_STATUS(f.properties.name)
    return {
      ...f,
      geometry: sanitizeGeometry(f.geometry),
      properties: { ...f.properties, kind: 'ca-province', ...law },
    }
  })

  return [...worldFeatures, ...usFeatures, ...caFeatures].filter((f) => geometryIsDrawable(f.geometry))
}

export function colorForStatus(status) {
  // Neon green for legal, warm red for illegal — matches the site theme.
  return status === STATUS.LEGAL ? 'rgba(139, 255, 60, 0.75)' : 'rgba(239, 68, 68, 0.7)'
}

export function strokeForStatus(status) {
  return status === STATUS.LEGAL ? '#8BFF3C' : '#ef4444'
}
