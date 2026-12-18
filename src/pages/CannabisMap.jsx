import { useEffect, useState } from 'react'
import { loadMapPolygons } from '../lib/mapData.js'
import { LAST_UPDATED } from '../lib/cannabisLaws.js'
import LawPopup from '../components/LawPopup.jsx'
import LegalGlobe from '../components/LegalGlobe.jsx'
import { PageHeader } from '../components/ui.jsx'
import { Loader2, Info } from 'lucide-react'

// Orthographic canvas globe. The previous react-globe.gl version rebuilt its
// polygon layer whenever hover changed, and a zero-area ring in the Virginia
// geometry made d3-geo's clipper cover the whole disc — so a long hover
// corrupted the mesh or resolved every hit to Virginia. Hover highlighting
// here is drawn imperatively and never stored in React state, and auto-rotate
// stops while the pointer is on the globe. See mapData.js for the ring filter.
export default function CannabisMap() {
  const [polygons, setPolygons] = useState([])
  const [loadState, setLoadState] = useState('loading') // loading | ready | error
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true
    loadMapPolygons()
      .then((polys) => {
        if (active) {
          setPolygons(polys)
          setLoadState('ready')
        }
      })
      .catch(() => active && setLoadState('error'))
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        eyebrow="Legal Map"
        title="Where can you legally grow?"
        description="Drag to rotate the globe, scroll or pinch to zoom. Neon green regions allow home cannabis cultivation; red regions don't. Click any region for details."
      />

      <div className="container-em py-12">
        <div className="flex items-start gap-3 rounded-xl border border-purple/30 bg-purple/5 px-4 py-3 text-sm text-purple-soft">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-600 text-fg">Not legal advice.</span> Cannabis law changes often, and
            local city/county rules can be stricter than what's shown here. Always verify current law
            before cultivating or carrying cannabis anywhere.{' '}
            <span className="text-muted">Data last reviewed {LAST_UPDATED}.</span>
          </p>
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-5 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green shadow-glow-green" /> Legal to grow at home
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500" /> Not legal
          </span>
        </div>

        {loadState === 'loading' && (
          <div className="mt-6 flex h-[420px] items-center justify-center gap-2 rounded-3xl border border-white/10 bg-[#07060d] text-muted">
            <Loader2 className="animate-spin" size={20} /> Loading map data…
          </div>
        )}
        {loadState === 'error' && (
          <div className="mt-6 flex h-[420px] items-center justify-center rounded-3xl border border-white/10 bg-[#07060d] text-muted">
            Couldn't load map data — refresh to try again.
          </div>
        )}
        {loadState === 'ready' && <LegalGlobe polygons={polygons} onSelect={setSelected} />}

        <p className="mt-4 text-xs text-muted/70">
          Covers all 50 US states + DC, all Canadian provinces/territories, and a curated set of other
          countries with well-documented status. Everywhere else defaults to "not legal" pending review —
          see a country's popup for details.
        </p>
      </div>

      <LawPopup feature={selected} onClose={() => setSelected(null)} />
    </>
  )
}
