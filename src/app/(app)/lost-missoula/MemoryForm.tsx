'use client'

import { useState, type FormEvent } from 'react'
import styles from './page.module.css'
import { MemoryPhotoPicker } from './MemoryPhotoPicker'

export function MemoryForm({ storySlug, preview }: { storySlug: string; preview: boolean }) {
  const [photos, setPhotos] = useState<File[]>([])
  const [anonymous, setAnonymous] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const fields = new FormData(form)
    setError('')
    if (preview) {
      setError('Submissions are turned off in this preview. Your memory has not been sent.')
      return
    }
    setStatus('sending')
    try {
      for (const photo of photos) fields.append('photos', photo)
      const response = await fetch('/api/story-memories', {
        method: 'POST', ...(photos.length ? {} : { headers: { 'Content-Type': 'application/json' } }),
        body: photos.length ? (() => { fields.set('storySlug', storySlug); return fields })() : JSON.stringify({ storySlug, anonymous, displayName: fields.get('displayName') || '', year: fields.get('year') || '', email: fields.get('email') || '', memory: fields.get('memory'), permission: fields.get('permission') === 'on', honeypot: fields.get('honeypot') || '' }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || result?.ok !== true) throw new Error(typeof result?.error === 'string' ? result.error : 'We couldn’t save your memory. Please try again. Your text is still in the form.')
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t save your memory. Please try again.')
      setStatus('idle')
    }
  }

  if (status === 'success') return <div className={styles.success} role="status"><span className={styles.label}>Sent for review</span><h3>Thanks for sharing your memory.</h3><p>Your memory is saved for Trevor to read. It will appear here only after review. He may use your private email to follow up about a detail.</p></div>

  return (
    <form className={styles.form} onSubmit={submit} aria-label="Add your memory">
      <div className={styles.memoryWriting}>
        <label htmlFor="memory-text">Your memory <span>Required</span><textarea id="memory-text" name="memory" required minLength={20} maxLength={5000} placeholder="Here’s what I remember…" aria-describedby="memory-help" /></label>
        <p className={styles.memoryGuidance} id="memory-help">Share as much or as little as you like, from 20 to 5,000 characters. Please leave out other people’s private contact details.</p>
        <label htmlFor="memory-year">About when was this? <span>Optional · an estimate is fine</span><input id="memory-year" name="year" maxLength={80} placeholder="A year, a decade, or a time in your life" /></label>
      </div>
      <MemoryPhotoPicker onFiles={setPhotos} />
      <fieldset className={styles.memoryIdentity}>
        <legend>Who’s sharing this memory?</legend>
        <p className={styles.identityIntro}>Tell us how to credit you and how to reach you if we have a question.</p>
        <label htmlFor="memory-display-name">First name or nickname <span>Required</span><input id="memory-display-name" name="displayName" autoComplete="given-name" maxLength={80} required /></label>
        <label className={styles.checkbox}><input name="anonymous" type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} aria-describedby="memory-anonymous-help" /> Publish my memory anonymously</label>
        <p id="memory-anonymous-help" className={styles.smallPrint}>We’ll still need your name for review, but readers will see “Anonymous.”</p>
        <label htmlFor="memory-email">Email <span>Required · kept private</span><input id="memory-email" name="email" type="email" required autoComplete="email" maxLength={320} aria-describedby="memory-email-help" /></label>
        <p id="memory-email-help" className={styles.memoryGuidance}>Your email stays private. We may use it to follow up about your contribution. We won’t spam you, sell or give away your address.</p>
      </fieldset>
      <div className={styles.honeypot} aria-hidden="true"><label>Website<input name="honeypot" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={styles.checkbox}><input name="permission" type="checkbox" required /> I wrote this memory and allow Missoula Legends to publish it after review, using my name or anonymous preference.</label>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending your memory…' : 'Share my memory'} <span aria-hidden="true">↗</span></button>
      <p className={styles.smallPrint}>Trevor reviews each contribution before it appears below the story. <a href="/privacy">Privacy policy</a></p>
    </form>
  )
}
