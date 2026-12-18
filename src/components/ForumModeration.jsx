import { useId, useState } from 'react'
import { Flag, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import {
  FORUM_SUSPENDED_MESSAGE,
  composeReportReason,
  isSuspendedForumError,
  reportContent,
  reportReasonChoices,
} from '../lib/forumApi.js'

export function ForumSuspendedNotice({ className = '' }) {
  return (
    <div
      role="status"
      className={`rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm leading-relaxed text-muted ${className}`}
    >
      <p className="font-600 text-fg">Posting is paused on this account</p>
      <p className="mt-1">{FORUM_SUSPENDED_MESSAGE} You can still read discussions.</p>
    </div>
  )
}

export function ReportButton({ targetType, targetId }) {
  const { user, isConfigured, isBanned, profileLoaded } = useAuth()
  const detailsId = useId()
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState('')
  const [details, setDetails] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [error, setError] = useState('')

  if (blocked) return <ForumSuspendedNotice />
  if (!isConfigured || !user || !profileLoaded || isBanned) return null

  if (done) {
    return (
      <p role="status" className="text-sm text-green">
        Thanks — we received your report.
      </p>
    )
  }

  const reason = composeReportReason(choice, details)
  const needsDetails = choice === 'Other'
  const reasonOk = reason.length >= 3 && reason.length <= 500

  async function handleSubmit(e) {
    e.preventDefault()
    if (!reasonOk || sending) return
    setSending(true)
    setError('')
    try {
      await reportContent({
        targetType,
        targetId,
        reporterId: user.id,
        reason,
      })
      setDone(true)
      setOpen(false)
    } catch (err) {
      if (isSuspendedForumError(err)) {
        setBlocked(true)
        return
      }
      setError(err.message ?? 'Could not submit your report. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setError('')
        }}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs text-muted/80 transition-colors hover:text-fg"
      >
        <Flag size={12} aria-hidden="true" />
        Report
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="mt-3 rounded-xl border border-white/10 bg-bg/50 p-4">
          <fieldset>
            <legend className="text-sm font-600 text-fg">Why are you reporting this?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {reportReasonChoices.map((label) => {
                const selected = choice === label
                return (
                  <label
                    key={label}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-600 transition-colors focus-within:ring-2 focus-within:ring-green ${
                      selected
                        ? 'border-green/50 bg-green/10 text-green'
                        : 'border-white/10 bg-white/5 text-muted hover:text-fg'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${detailsId}-reason`}
                      value={label}
                      checked={selected}
                      onChange={() => setChoice(label)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                )
              })}
            </div>
          </fieldset>

          {choice && (
            <div className="mt-3">
              <label htmlFor={detailsId} className="mb-1.5 block text-xs font-600 text-muted">
                {needsDetails ? 'Describe what happened' : 'Details (optional)'}
              </label>
              <textarea
                id={detailsId}
                rows={3}
                value={details}
                maxLength={500}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={needsDetails ? 'A short description, at least 3 characters' : 'Anything else a moderator should know'}
                className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-sm text-fg placeholder:text-muted/50 focus:border-green/60 focus:outline-none"
              />
              <p className={`mt-1 text-right text-[11px] ${reason.length > 500 ? 'text-red-300' : 'text-muted/70'}`}>
                {reason.length}/500
              </p>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="mt-3 flex items-center gap-3">
            <button type="submit" className="btn-primary" disabled={sending || !reasonOk}>
              {sending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Sending…
                </>
              ) : (
                'Submit report'
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setError('')
              }}
              className="text-xs text-muted hover:text-fg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
