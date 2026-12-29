import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Calendar, User } from 'lucide-react'
import { AI_DISCLOSURE, getIssue, issues } from '../lib/newsletter.js'
import NewsletterBlocks from '../components/NewsletterBlocks.jsx'
import NewsletterSignup from '../components/NewsletterSignup.jsx'
import NotFound from './NotFound.jsx'

export default function NewsletterIssue() {
  const { slug } = useParams()
  const issue = getIssue(slug)
  if (!issue) return <NotFound />

  const others = issues.filter((item) => item.slug !== slug).slice(0, 3)

  return (
    <article className="pb-8">
      <div className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-80"
          style={{ backgroundImage: 'radial-gradient(50% 60% at 15% 0%, rgba(139,255,60,0.10), transparent 70%), radial-gradient(45% 55% at 90% 10%, rgba(168,85,247,0.16), transparent 70%)' }}
        />
        <div className="container-em max-w-3xl py-14">
          <Link to="/newsletter" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-green">
            <ArrowLeft size={15} /> Back to newsletter
          </Link>
          <span className="chip mt-6 flex w-fit">{issue.issue}</span>
          <h1 className="mt-4 text-3xl font-700 leading-tight text-fg sm:text-4xl">{issue.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{issue.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-muted">
            <span className="flex items-center gap-1.5"><User size={13} className="text-green" /> {issue.author}</span>
            <span className="flex items-center gap-1.5"><Calendar size={13} className="text-green" /> {issue.date}</span>
          </div>
          <p className="mt-4 text-sm italic text-muted">{AI_DISCLOSURE}</p>
        </div>
      </div>

      <div className="container-em max-w-3xl py-10">
        <NewsletterBlocks blocks={issue.body} />

        <div className="mt-12 rounded-2xl border border-purple/25 bg-surface/50 p-6">
          <NewsletterSignup
            source="newsletter"
            idPrefix="newsletter-issue"
            heading="Want next month's issue?"
            description="Subscribe and we'll send the monthly newsletter when it lands."
          />
        </div>

        <div className="mt-8 text-center">
          <Link to="/forum" className="btn-accent">Ask the forum <ArrowRight size={16} /></Link>
        </div>
      </div>

      {others.length > 0 && (
        <div className="container-em max-w-5xl">
          <h2 className="text-xl font-700 text-fg">More issues</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {others.map((item) => (
              <Link key={item.slug} to={`/newsletter/${item.slug}`} className="card-hover flex flex-col p-5">
                <span className="chip w-fit">{item.issue}</span>
                <h3 className="mt-3 text-base font-600 leading-snug text-fg">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
