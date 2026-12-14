'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { MemoryThreadPage } from '@/lib/memory-thread'
import { MemoryDrawerButton } from './MemoryDrawer'
import styles from './page.module.css'

export function MemoryThread({ storySlug, initial }: { storySlug: string; initial: MemoryThreadPage }) {
  const [memories, setMemories] = useState(initial.memories)
  const [nextPage, setNextPage] = useState(initial.nextPage)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadMore() {
    if (!nextPage || loading) return
    setLoading(true); setError('')
    try {
      const response = await fetch(`/api/story-memories?storySlug=${encodeURIComponent(storySlug)}&page=${nextPage}`, { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || !Array.isArray(result.memories)) throw new Error('We couldn’t load more memories. Please try again.')
      setMemories(current => { const ids = new Set(current.map(memory => memory.id)); return [...current, ...result.memories.filter((memory: { id: string }) => !ids.has(memory.id))] })
      setNextPage(result.nextPage)
    } catch { setError('We couldn’t load more memories. Please try again.') }
    finally { setLoading(false) }
  }

  return <section id="reader-memories" className={styles.memories} aria-labelledby="memories-title">
    <div className={styles.threadHeading}>
      <div><span className={styles.label}>The story keeps going</span><h2 id="memories-title">What do you remember?</h2></div>
      <MemoryDrawerButton>Add your memory</MemoryDrawerButton>
    </div>
    <p>Reader memories, in the order they were shared. New contributions appear after Trevor’s review. These are personal recollections, separate from the researched article above.</p>
    {initial.previewNote ? <p className={styles.threadPreviewNote}>{initial.previewNote}</p> : null}
    {memories.length ? <ol className={styles.threadList} aria-label="Reader memories">{memories.map((memory, index) => <li key={memory.id} id={`memory-${memory.id}`}>
      <article className={styles.threadPost} aria-label={`Memory from ${memory.displayName}`}>
        <header className={styles.threadPostHeader}>
          <span className={styles.threadAvatar} aria-hidden="true">{memory.displayName.charAt(0).toUpperCase()}</span>
          <div><h3>{memory.displayName}</h3>{memory.year ? <span>Remembering {memory.year}</span> : null}{memory.sharedAt ? <time dateTime={memory.sharedAt}>Shared {new Date(memory.sharedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Denver' })}</time> : null}</div>
          <a href={`#memory-${memory.id}`} className={styles.threadPostNumber} aria-label={`Link to memory ${index + 1}`}>#{index + 1}</a>
        </header>
        <p className={styles.threadText}>{memory.memory}</p>
        <div className={styles.readerPhotos}>{memory.photos?.map(photo => <figure key={photo.url}><Image unoptimized src={photo.url} alt={photo.caption} width={700} height={500} style={{ width: '100%', height: 'auto', objectFit: 'contain' }} /><figcaption>{photo.caption}<br />Photo: {photo.credit}</figcaption></figure>)}</div>
      </article>
    </li>)}</ol> : <div className={styles.threadEmpty}><p>{initial.unavailable ? 'Reader memories are temporarily unavailable. Please check back soon.' : 'The first memory could be yours.'}</p><span>Tell us about an ordinary visit, someone who worked here, or a detail we should add. Old photos and menus are welcome too.</span></div>}
    {nextPage ? <button type="button" className={styles.threadMore} onClick={loadMore} disabled={loading}>{loading ? 'Loading memories…' : 'Load more memories ↓'}</button> : null}
    <div role="status" aria-live="polite" className={styles.threadStatus}>{loading ? 'Loading more reader memories.' : memories.length ? `${memories.length} ${memories.length === 1 ? 'memory' : 'memories'} shown${initial.totalDocs ? ` of ${initial.totalDocs}` : ''}.` : ''}</div>
    {error ? <p role="alert" className={styles.error}>{error}</p> : null}
  </section>
}
