'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import hero from '@/components/ListingHero.module.css'

const businessTypes = [
  'Restaurants, cafés & food trucks',
  'Retail & shopping',
  'Trades & home services',
  'Automotive & repair',
  'Professional services',
  'Health & wellness',
  'Beauty & personal care',
  'Arts, entertainment & makers',
  'Outdoor recreation & fitness',
  'Lodging & hospitality',
  'Education & childcare',
  'Pet care',
  'Farms & agriculture',
  'Nonprofits & community services',
]

type Status = 'idle' | 'sending' | 'success' | 'error' | 'limited'

export default function ClaimForm() {
  const [status, setStatus] = useState<Status>('idle')
  const confirmation = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (status === 'success') confirmation.current?.focus()
  }, [status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return

    const form = event.currentTarget
    setStatus('sending')
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      })
      if (response.status === 429) {
        setStatus('limited')
        return
      }
      const result = await response.json()
      setStatus(response.ok && result.ok === true ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="claimPanel confirmation" role="status">
        <h2 tabIndex={-1} ref={confirmation}>
          Thanks for getting in touch.
        </h2>
        <p>
          Trevor will follow up within three business days. You’ll review your listing before it goes
          live.
        </p>
        <Link href="/directory">Browse the directory →</Link>
      </div>
    )
  }

  return (
    <form
      id="claimForm"
      className="claimPanel"
      action="/api/claim"
      method="post"
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        name="honeypot"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      <label htmlFor="bizname">Business name</label>
      <input
        id="bizname"
        name="bizname"
        required
        autoComplete="organization"
        maxLength={120}
        pattern=".*\S.*"
      />
      <label htmlFor="yourname">Your name</label>
      <input
        id="yourname"
        name="yourname"
        required
        autoComplete="name"
        maxLength={120}
        pattern=".*\S.*"
      />
      <label htmlFor="contact">Phone or email</label>
      <input
        id="contact"
        name="contact"
        required
        maxLength={320}
        pattern=".*\S.*"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="How can we reach you?"
      />
      <label htmlFor="businessType">
        Business type <span>(optional)</span>
      </label>
      <input
        id="businessType"
        name="businessType"
        maxLength={120}
        list="business-types"
        placeholder="Bakery, accountant, electrician…"
      />
      <datalist id="business-types">
        {businessTypes.map((type) => (
          <option key={type} value={type} />
        ))}
      </datalist>
      <label htmlFor="notes">
        Notes <span>(optional)</span>
      </label>
      <textarea
        id="notes"
        name="notes"
        maxLength={3000}
        rows={2}
        placeholder="What do you do, or what should we update?"
      />

      <button type="submit" className={hero.primary} disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Request my free listing'}
        {status !== 'sending' && <span aria-hidden="true">→</span>}
      </button>
      {(status === 'error' || status === 'limited') && (
        <p className="claimError" role="alert">
          {status === 'limited'
            ? 'Please wait a few minutes before trying again.'
            : 'We couldn’t confirm your request. Please try again.'}{' '}
          You can also email <a href="mailto:trevor@missoulalegends.com">trevor@missoulalegends.com</a>.
        </p>
      )}
      <p className="claimPrivacy">
        We’ll only contact you about your listing. This form won’t add you to a sales list.
      </p>
    </form>
  )
}
