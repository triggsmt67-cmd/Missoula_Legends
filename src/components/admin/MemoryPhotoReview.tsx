import type { UIFieldServerComponent } from 'payload'
import Image from 'next/image'
import { memoryPhotoMetadata } from '@/lib/memory-photos'

export const MemoryPhotoReview: UIFieldServerComponent = ({ data, id }) => {
  const photos = memoryPhotoMetadata(data.photos)
  if (!photos.length || !id) return <p>No photos attached to this memory.</p>
  return <section><h3>Submitted photos · review before approval</h3><p>These files stay private until this memory is approved with photo permission. Review the caption, credit and permission with the text.</p>{photos.map((photo, index) => <figure key={index} style={{ margin: '20px 0' }}><a href={`/api/story-memories/${id}/photos/${index}`} target="_blank" rel="noreferrer"><Image unoptimized src={`/api/story-memories/${id}/photos/${index}`} alt={photo.caption} width={480} height={360} style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto' }} /></a><figcaption>{photo.caption}<br />Credit: {photo.credit}</figcaption></figure>)}</section>
}
