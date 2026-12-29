import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Mail, User } from 'lucide-react'
import { PageHeader } from '../components/ui.jsx'
import NewsletterSignup from '../components/NewsletterSignup.jsx'
import { AI_DISCLOSURE, getLatestIssue, issues } from '../lib/newsletter.js'

export default function Newsletter() {
  const latest = getLatestIssue()
  const past = issues.slice(1)

  return (
    <>
      <PageHeader
        eyebrow="Monthly newsletter"
        title="The MrGrowUrOwn grow-room check-in"
        description="Each month's newsletter lives here. Catch the latest issue, then browse past months whenever you want a recap."
      />

      <div className="container-em py-12">
        {latest ? (
          <Link
            to={`/newsletter/${latest.slug}`}
            className="grid overflow-hidden rounded-3xl border border-white/10 bg-surface/50 transition-all hover:border-green/40 hover:shadow-glow-green lg:grid-cols-[1.1fr_0.9fr]"
          >
            <div className="flex flex-col justify-center p-8 sm:p-10">
              <span className="chip w-fit">Latest issue · {latest.issue}</span>
              <h2 className="mt-4 text-2xl font-700 text-fg sm:text-3xl">{latest.title}</h2>
              <p className="mt-4 text-muted">{latest.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><User size={13} /> {latest.author}</span>
                <span className="flex items-center gap-1.5"><Calendar size={13} /> {latest.date}</span>
              </div>
              <p className="mt-4 text-xs italic text-muted">{AI_DISCLOSURE}</p>
              <span className="btn-primary mt-6 w-fit">Read this issue <ArrowRight size={16} /></span>
            </div>
            <div
              className="relative hidden min-h-[240px] items-end p-8 lg:flex"
              style={{
                backgroundImage:
                  'radial-gradient(70% 70% at 20% 20%, rgba(139,255,60,0.16), transparent 60%), radial-gradient(60% 60% at 90% 80%, rgba(168,85,247,0.22), transparent 65%)',
              }}
            >
              <div className="rounded-2xl border border-white/10 bg-bg/50 p-5 backdrop-blur-sm">
                <Mail size={22} className="text-green" />
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Science-backed grow notes, post-harvest tips, and what's new on ElevatedMasses.com.
                </p>
              </div>
            </div>
          </Link>
        ) : (
          <p className="text-muted">The first issue is on the way. Check back soon.</p>
        )}

        <section className="mt-14">
          <h2 className="text-xl font-700 text-fg">Past issues</h2>
          {past.length > 0 ? (
            <ul className="mt-6 grid gap-4">
              {past.map((issue) => (
                <li key={issue.slug}>
                  <Link
                    to={`/newsletter/${issue.slug}`}
                    className="card-hover flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="chip w-fit">{issue.issue}</span>
                      <h3 className="mt-3 text-lg font-600 leading-snug text-fg">{issue.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{issue.excerpt}</p>
                      <p className="mt-3 text-xs italic text-muted">{AI_DISCLOSURE}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 text-sm text-green">
                      Read issue <ArrowRight size={15} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">
              Past months will show up here after the next issue is posted. Newest issues stay at the top.
            </p>
          )}
        </section>

        <section className="mt-14 rounded-3xl border border-white/10 bg-surface/50 p-6 sm:p-8">
          <NewsletterSignup
            source="newsletter"
            idPrefix="newsletter-page"
            heading="Get the next issue in your inbox"
            description="Subscribe for the monthly MrGrowUrOwn newsletter, plus new blueprints, drops and events."
          />
        </section>
      </div>
    </>
  )
}
