'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import styles from './page.module.css'

type SelectedPhoto = { id: number; file: File; url: string }
export function MemoryPhotoPicker({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [photos, setPhotos] = useState<SelectedPhoto[]>([])
  const [error, setError] = useState('')
  const urls = useRef(new Set<string>())
  const nextId = useRef(0)
  useEffect(() => { const active = urls.current; return () => { for (const url of active) URL.revokeObjectURL(url) } }, [])
  return <fieldset className={styles.photoPicker}>
    <legend>Have an old photo? <span>Optional</span></legend>
    <label className={styles.photoUpload}>+ Add your photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => {
      const files = [...(event.target.files || [])]
      event.target.value = ''
      const all = [...photos.map(p => p.file), ...files]
      if (all.length > 3 || all.reduce((sum, f) => sum + f.size, 0) > 3 * 1024 * 1024) { setError('Choose up to 3 photos, totaling no more than 3 MB.'); return }
      if (files.some(f => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type))) { setError('Please choose JPG, PNG or WebP images.'); return }
      const added = files.map(file => { const url = URL.createObjectURL(file); urls.current.add(url); return { file, url, id: nextId.current++ } })
      setPhotos([...photos, ...added]); onFiles(all); setError('')
    }} /></label>
    <p className={styles.smallPrint}>Up to 3 JPG, PNG or WebP photos · 3 MB total. Photos appear only after editorial review.</p>
    {error ? <p role="alert" className={styles.error}>{error}</p> : null}
    {photos.map((photo, index) => <div key={photo.id} className={styles.photoEntry}>
      <Image unoptimized src={photo.url} alt={`Selected photo ${index + 1}`} width={400} height={240} className={styles.photoPreview} />
      <button type="button" className={styles.removePhoto} onClick={() => { URL.revokeObjectURL(photo.url); urls.current.delete(photo.url); const remaining = photos.filter(p => p.id !== photo.id); setPhotos(remaining); setError(''); onFiles(remaining.map(p => p.file)) }}>Remove photo {index + 1}</button>
      <label>What’s in this photo?<input name={`photoCaption-${index}`} required maxLength={500} placeholder="People, place, approximate year…" /></label>
      <label>Photo credit<input name={`photoCredit-${index}`} required maxLength={160} placeholder="Photographer or family collection" /></label>
    </div>)}
    {photos.length ? <label className={styles.checkbox}><input type="checkbox" name="photoPermission" required /> I own these photos or have permission to share them, and allow Missoula Legends to publish them with this story after review.</label> : null}
  </fieldset>
}
