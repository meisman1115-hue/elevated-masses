// Central navigation config — used by the Navbar and Footer so links stay in sync.

// Grouped primary navigation (rendered as dropdown menus on desktop).
export const navGroups = [
  {
    label: 'Learn',
    links: [
      { label: 'Blog', to: '/blog', desc: 'Guides & troubleshooting' },
      { label: 'Newsletter', to: '/newsletter', desc: 'Monthly MrGrowUrOwn issues' },
      { label: 'Tutorials', to: '/tutorials', desc: 'Companion planting & more' },
      { label: 'Recipes', to: '/recipes', desc: 'Infused & fresh-grown' },
      { label: 'Legal Map', to: '/legal-map', desc: 'Cannabis laws by region' },
    ],
  },
  {
    label: 'Grow',
    links: [
      { label: 'Gear', to: '/gear', desc: 'Equipment we trust' },
      { label: 'Seeds', to: '/seeds', desc: 'Genetics worth growing' },
      { label: 'Downloads', to: '/downloads', desc: 'Blueprints & guides' },
    ],
  },
]

// Standalone top-level links (no dropdown).
// Events stays off the nav while /events is still placeholder content.
// The route itself is unchanged.
export const navSingles = [
  { label: 'Forum', to: '/forum' },
  { label: 'About', to: '/about' },
]

// Flat list of every primary destination (handy for the mobile menu fallback).
export const allNavLinks = [
  { label: 'Home', to: '/' },
  ...navGroups.flatMap((g) => g.links),
  ...navSingles,
]

export const AMAZON_TAG = 'mrgrowurown-20'

// Amazon Associates is paused until elevatedmasses.com has real traffic.
// Set this to true after the Associates account is active again.
// Stored product URLs stay in gear.js / kits.js either way.
// Empty strings and URLs containing "PLACEHOLDER" stay hidden even after this is true.
export const SHOW_AFFILIATE_LINKS = false

// Helper to append the Amazon Associates tag to any amazon.com product URL.
export function amazonLink(url) {
  try {
    const u = new URL(url)
    u.searchParams.set('tag', AMAZON_TAG)
    return u.toString()
  } catch {
    return url
  }
}

// A real http(s) product or partner URL. Blank values and PLACEHOLDER slots are not.
export function isRealAffiliateUrl(url) {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed || /placeholder/i.test(trimmed)) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

// Href to render, or null when the link should stay off the page.
// Amazon Associates links (amzn.to and amazon.com) also require SHOW_AFFILIATE_LINKS.
// Other real partner URLs, such as a live seed-bank link, pass through unchanged.
export function affiliateHref(url) {
  if (!isRealAffiliateUrl(url)) return null
  const trimmed = url.trim()
  const amazon = /amzn\.to|amazon\./i.test(trimmed)
  if (amazon && !SHOW_AFFILIATE_LINKS) return null
  if (/amzn\.to/i.test(trimmed)) return trimmed
  if (/amazon\./i.test(trimmed)) return amazonLink(trimmed)
  return trimmed
}
