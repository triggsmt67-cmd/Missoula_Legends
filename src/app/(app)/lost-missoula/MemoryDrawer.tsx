'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { MemoryForm } from './MemoryForm'
import styles from './page.module.css'

const DrawerContext = createContext<(() => void) | null>(null)

export function MemoryDrawerButton({ children }: { children: ReactNode }) {
  const open = useContext(DrawerContext)
  return <button type="button" className={styles.drawerTrigger} onClick={() => open?.()} aria-haspopup="dialog">{children} <span aria-hidden="true">↗</span></button>
}

export function MemoryDrawer({ children, storySlug, storyName, preview }: { children: ReactNode; storySlug: string; storyName: string; preview: boolean }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!open || !dialog.current) return
    const panel = dialog.current
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    panel.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      panel.close()
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [open])

  return <DrawerContext.Provider value={() => setOpen(true)}>
    {children}
    <dialog ref={dialog} className={styles.memoryDrawer} aria-labelledby="memory-drawer-title" onCancel={() => setOpen(false)} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) setOpen(false) }}>
      <div className={styles.drawerInner}>
        <header className={styles.drawerHeader}>
          <div className={styles.drawerMasthead}><span>Lost Missoula · Your memories</span><button type="button" onClick={() => setOpen(false)} aria-label="Close memory drawer">✕</button></div>
          <p className={styles.drawerStory}>{storyName}</p>
          <h2 id="memory-drawer-title">Tell us what you remember.</h2>
          <p>A few sentences or a longer story, in your own words. Start anywhere.</p>
        </header>
        <div className={styles.drawerBody}>
          <MemoryForm storySlug={storySlug} preview={preview} />
          <p className={styles.sidebarHelp}>Have an old menu or a photo too large to upload? <a href={`mailto:history@missoulalegends.com?subject=${encodeURIComponent(`Lost Missoula photos: ${storyName}`)}`}>Email Trevor</a>. We’ll confirm permission before using it. You can also request a correction or removal.</p>
        </div>
      </div>
    </dialog>
  </DrawerContext.Provider>
}
