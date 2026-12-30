import { useState } from 'react'
import { Leaf, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

// Mirrors newsletter_subscribers.email: 5–254 chars and an @ that is not first.
function isValidEmail(value) {
  const email = value.trim()
  const at = email.indexOf('@')
  return email.length >= 5 && email.length <= 254 && at > 0 && !/\s/.test(email)
}

// Shared "Stay Elevated" signup. Inserts into newsletter_subscribers using the
// same client path as the footer form. `idPrefix` keeps labels unique when the
// form appears more than once on a page.
export default function NewsletterSignup({
  source = 'footer',
  idPrefix = 'footer',
  heading = 'Stay Elevated',
  description = 'Get new blueprints, drops and events in your inbox.',
  compact = false,
}) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const inputId = `${idPrefix}-email`
  const noticeId = `${idPrefix}-email-notice`

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const trimmed = email.trim()
    if (!isValidEmail(trimmed)) {
      setNotice({ tone: 'error', text: 'Enter a valid email address.' })
      return
    }
    if (!supabase) {
      setNotice({
        tone: 'error',
        text: "Newsletter signup isn't available right now. Please try again later.",
      })
      return
    }

    setSubmitting(true)
    setNotice(null)
    try {
      // Do not chain .select(). Public roles have no SELECT policy, so asking
      // PostgREST to return the new row fails even when the insert succeeds.
      const { error } = await supabase.from('newsletter_subscribers').insert({
        email: trimmed.toLowerCase(),
        source,
      })

      if (error?.code === '23505') {
        setNotice({ tone: 'ok', text: "You're already subscribed!" })
        return
      }
      if (error) {
        setNotice({ tone: 'error', text: "We couldn't save that signup. Please try again." })
        return
      }

      setEmail('')
      setNotice({ tone: 'ok', text: "You're subscribed — watch for our monthly newsletter." })
    } catch {
      setNotice({ tone: 'error', text: "We couldn't save that signup. Please try again." })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      {heading && <h3 className={`font-600 text-fg ${compact ? 'text-sm' : 'text-lg'}`}>{heading}</h3>}
      {description && <p className={`${heading ? 'mt-4' : ''} text-sm text-muted`}>{description}</p>}
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={handleSubmit} noValidate>
        <label htmlFor={inputId} className="sr-only">Email address</label>
        <input
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (notice) setNotice(null)
          }}
          disabled={submitting}
          placeholder="you@example.com"
          aria-invalid={notice?.tone === 'error'}
          aria-describedby={notice ? noticeId : undefined}
          className="min-h-[44px] flex-1 rounded-full border border-white/10 bg-bg px-4 text-sm text-fg placeholder:text-muted/60 focus:border-green/60 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
          disabled={submitting}
        >
          {submitting ? <><Loader2 size={16} className="animate-spin" /> Subscribing…</> : 'Subscribe'}
        </button>
      </form>
      {notice && (
        <p
          id={noticeId}
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-sm ${notice.tone === 'error' ? 'text-red-300' : 'text-green'}`}
        >
          {notice.text}
        </p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted/70">
        <Leaf size={13} /> No spam. Unsubscribe anytime.
      </p>
    </div>
  )
}
