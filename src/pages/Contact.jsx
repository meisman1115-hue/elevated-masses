import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui.jsx'
import { Mail, Instagram, Youtube, Send, Loader2 } from 'lucide-react'
import { TikTokIcon } from '../components/icons.jsx'
import { supabase } from '../lib/supabase.js'

const contactChannels = [
  { icon: Mail, title: 'Email', value: 'info@elevatedmasses.com', note: 'Best way to reach us', href: 'mailto:info@elevatedmasses.com' },
  { icon: Instagram, title: 'Instagram', value: '@mrgrowurown', note: 'Follow along', href: 'https://www.instagram.com/mrgrowurown/' },
  { icon: TikTokIcon, title: 'TikTok', value: '@elevatedmasses', note: 'Follow along', href: 'https://www.tiktok.com/@elevatedmasses' },
  { icon: Youtube, title: 'YouTube', value: '@mrgrowurown', note: 'Follow along', href: 'https://www.youtube.com/@mrgrowurown' },
]

const topics = [
  'General question',
  'Affiliate / seed partnership',
  'Event / collaboration',
  'Feedback',
]

const emptyForm = {
  name: '',
  email: '',
  topic: 'General question',
  message: '',
}

// Mirrors contact_messages.email: 5–254 chars and an @ that is not first.
function isValidEmail(value) {
  const email = value.trim()
  const at = email.indexOf('@')
  return email.length >= 5 && email.length <= 254 && at > 0 && !/\s/.test(email)
}

export default function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  function updateField(field) {
    return (e) => {
      setForm((current) => ({ ...current, [field]: e.target.value }))
      if (notice) setNotice(null)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const name = form.name.trim()
    const email = form.email.trim()
    const topic = form.topic.trim()
    const message = form.message.trim()

    if (!name) {
      setNotice({ tone: 'error', text: 'Please enter your name.' })
      return
    }
    if (name.length > 120) {
      setNotice({ tone: 'error', text: 'Name must be 120 characters or fewer.' })
      return
    }
    if (!isValidEmail(email)) {
      setNotice({ tone: 'error', text: 'Enter a valid email address.' })
      return
    }
    if (message.length < 3) {
      setNotice({ tone: 'error', text: 'Message must be at least 3 characters.' })
      return
    }
    if (message.length > 5000) {
      setNotice({ tone: 'error', text: 'Message must be 5000 characters or fewer.' })
      return
    }
    if (!topic || topic.length > 100) {
      setNotice({ tone: 'error', text: 'Please choose a topic.' })
      return
    }
    if (!supabase) {
      setNotice({
        tone: 'error',
        text: "This form isn't available right now. Email us at info@elevatedmasses.com.",
      })
      return
    }

    setSubmitting(true)
    setNotice(null)
    try {
      // Do not chain .select(). Public roles have no SELECT policy, so asking
      // PostgREST to return the new row fails even when the insert succeeds.
      const { error } = await supabase.from('contact_messages').insert({
        name,
        email,
        topic,
        message,
      })

      if (error) {
        setNotice({ tone: 'error', text: "We couldn't send your message. Please try again." })
        return
      }

      setForm(emptyForm)
      setNotice({ tone: 'ok', text: "Thanks — we got your message and will get back to you." })
    } catch {
      setNotice({ tone: 'error', text: "We couldn't send your message. Please try again." })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Say hello"
        description="Questions, collabs, event ideas or affiliate inquiries — reach out and we'll get back to you."
      />

      <div className="container-em py-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <form className="card p-6 sm:p-8" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-600 text-fg">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  required
                  value={form.name}
                  onChange={updateField('name')}
                  disabled={submitting}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-surface px-4 text-sm text-fg focus:border-green/60 focus:outline-none disabled:opacity-60"
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-600 text-fg">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={form.email}
                  onChange={updateField('email')}
                  disabled={submitting}
                  aria-invalid={notice?.tone === 'error'}
                  aria-describedby={notice ? 'contact-form-notice' : undefined}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-surface px-4 text-sm text-fg focus:border-green/60 focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="topic" className="mb-2 block text-sm font-600 text-fg">Topic</label>
              <select
                id="topic"
                name="topic"
                value={form.topic}
                onChange={updateField('topic')}
                disabled={submitting}
                className="min-h-[44px] w-full rounded-xl border border-white/10 bg-surface px-4 text-sm text-fg focus:border-green/60 focus:outline-none disabled:opacity-60"
              >
                {topics.map((topic) => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>
            </div>
            <div className="mt-5">
              <label htmlFor="message" className="mb-2 block text-sm font-600 text-fg">Message</label>
              <textarea
                id="message"
                name="message"
                rows={5}
                maxLength={5000}
                required
                value={form.message}
                onChange={updateField('message')}
                disabled={submitting}
                className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-fg focus:border-green/60 focus:outline-none disabled:opacity-60"
              />
            </div>
            {notice && (
              <p
                id="contact-form-notice"
                role={notice.tone === 'error' ? 'alert' : 'status'}
                className={`mt-5 text-sm ${notice.tone === 'error' ? 'text-red-300' : 'text-green'}`}
              >
                {notice.text}
              </p>
            )}
            <button
              type="submit"
              className="btn-primary mt-6 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              disabled={submitting}
            >
              {submitting ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : <>Send message <Send size={16} /></>}
            </button>
          </form>

          <div className="space-y-4">
            {contactChannels.map(({ icon: Icon, title, value, note, href }) => {
              const inner = (
                <>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green/10 text-green"><Icon size={20} /></span>
                  <div>
                    <p className="font-600 text-fg">{title}</p>
                    <p className="text-sm text-green">{value}</p>
                    <p className="text-xs text-muted/70">{note}</p>
                  </div>
                </>
              )
              if (!href) {
                return <div key={title} className="card flex items-center gap-4 p-5">{inner}</div>
              }
              if (href.startsWith('http') || href.startsWith('mailto:')) {
                const external = href.startsWith('http')
                return (
                  <a
                    key={title}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="card-hover flex items-center gap-4 p-5"
                  >
                    {inner}
                  </a>
                )
              }
              return (
                <Link key={title} to={href} className="card-hover flex items-center gap-4 p-5">
                  {inner}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
