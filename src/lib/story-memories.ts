import { memoryPhotoMetadata } from '@/lib/memory-photos'
import { isLostStorySlug } from '@/data/lost-missoula'
import { isValidEmail } from '@/lib/request-security'

export type PublicMemory = { id: string; displayName: string; year: string; memory: string; sharedAt?: string; photos?: { url: string; caption: string; credit: string }[] }

export function validateMemory(data: Record<string, unknown>) {
  const text = (key: string) => typeof data[key] === 'string' ? (data[key] as string).replace(/\0/g, '').trim() : ''
  const storySlug = text('storySlug')
  const memory = text('memory')
  const anonymous = data.anonymous === true
  const displayName = text('displayName')
  const email = text('email').toLowerCase()
  const year = text('year')
  if (!isLostStorySlug(storySlug)) return { error: 'Please choose a story from Lost Missoula.' }
  if (memory.length < 20 || memory.length > 5000) return { error: 'Please share between 20 and 5,000 characters.' }
  if (!displayName || displayName.length > 80) return { error: 'Add your first name or nickname, even if you publish anonymously.' }
  if (year.length > 80) return { error: 'Keep the approximate date under 80 characters.' }
  if (!email || email.length > 320 || !isValidEmail(email)) return { error: 'Add a valid email address. It will never be published.' }
  if (data.permission !== true) return { error: 'Please give permission for your memory to be reviewed and published.' }
  return { data: { storySlug, memory, anonymous, displayName, email, year, permission: true as const, status: 'pending' as const } }
}

// This allowlist is the only public representation. Never serialize raw CMS records.
export function publicMemories(records: Record<string, unknown>[], storySlug: string): PublicMemory[] {
  return records.filter(record => record.storySlug === storySlug && record.status === 'approved' && record.permission === true)
    .map(record => ({
      id: String(record.id),
      displayName: record.anonymous === true ? 'Anonymous' : String(record.displayName || 'Anonymous'),
      ...(record.photoPermission === true && memoryPhotoMetadata(record.photos).length ? { photos: memoryPhotoMetadata(record.photos).map((photo, index) => ({ url: `/api/story-memories/${encodeURIComponent(String(record.id))}/photos/${index}`, caption: photo.caption, credit: photo.credit })) } : {}),
      ...(typeof record.createdAt === 'string' && Number.isFinite(Date.parse(record.createdAt)) ? { sharedAt: new Date(record.createdAt).toISOString() } : {}),
      year: typeof record.year === 'string' ? record.year : '',
      memory: typeof record.approvedMemory === 'string' && record.approvedMemory.trim() ? record.approvedMemory : String(record.memory || ''),
    }))
}
