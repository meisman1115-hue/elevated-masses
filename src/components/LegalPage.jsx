// Shared layout for the Privacy Policy and Terms of Service pages.
// Matches the dark cards and typography used on interior pages.

export const LEGAL_UPDATED = 'December 18, 2026'

export function LegalDocument({ intro, toc, children }) {
  return (
    <div className="container-em py-12">
      <div className="flex flex-wrap items-center gap-3">
        <span className="chip">Effective {LEGAL_UPDATED}</span>
        <span className="chip">Last updated {LEGAL_UPDATED}</span>
      </div>

      <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-muted">{intro}</div>

      <nav aria-label="On this page" className="card mt-10 p-5 sm:p-6">
        <p className="eyebrow">On this page</p>
        <ol className="mt-4 sm:columns-2 sm:gap-x-8">
          {toc.map((item, index) => (
            <li key={item.id} className="break-inside-avoid pb-2.5">
              <a
                href={`#${item.id}`}
                className="group flex gap-3 text-sm leading-snug text-muted transition-colors hover:text-green"
              >
                <span className="mt-px font-600 tabular-nums text-green/80 group-hover:text-green">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-5 space-y-5">{children}</div>
    </div>
  )
}

export function LegalSection({ id, title, children }) {
  return (
    <section id={id} className="card scroll-mt-24 p-6 sm:p-8">
      <h2 className="text-xl font-700 tracking-tight text-fg sm:text-2xl">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted sm:text-base">{children}</div>
    </section>
  )
}

export function LegalList({ children }) {
  return <ul className="space-y-3">{children}</ul>
}

export function LegalItem({ children }) {
  return (
    <li className="flex gap-3">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green" aria-hidden="true" />
      <span>{children}</span>
    </li>
  )
}

export function LegalSubhead({ children }) {
  return <h3 className="text-base font-600 text-fg sm:text-lg">{children}</h3>
}
