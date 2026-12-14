import { previewMemory } from '@/data/lost-missoula-preview-memory'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isPayloadConfigured } from '@/lib/runtime-config'
import { publicMemories, type PublicMemory } from '@/lib/story-memories'

export type MemoryThreadPage = { memories: PublicMemory[]; totalDocs: number; nextPage: number | null; unavailable: boolean; previewNote?: string }

export async function loadMemoryThread(storySlug: string, page = 1): Promise<MemoryThreadPage> {
  const empty: MemoryThreadPage = { memories: [], totalDocs: 0, nextPage: null, unavailable: false }
  if (process.env.LOST_MISSOULA_PREVIEW === '1') return storySlug === '93-stop-and-go' && page === 1
    ? { ...empty, memories: [previewMemory], totalDocs: 1, previewNote: 'Preview example supplied for this layout. The memory names Big Sky; it has not been verified as a memory of 93 Stop and Go.' }
    : empty
  if (!isPayloadConfigured()) return { ...empty, unavailable: true }
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'story-memories', overrideAccess: true, depth: 0, limit: 20, page,
      sort: ['createdAt', 'id'],
      select: { storySlug: true, status: true, permission: true, displayName: true, anonymous: true, year: true, memory: true, approvedMemory: true, photos: true, photoPermission: true, createdAt: true },
      where: { and: [{ storySlug: { equals: storySlug } }, { status: { equals: 'approved' } }, { permission: { equals: true } }] },
    })
    return { memories: publicMemories(result.docs, storySlug), totalDocs: result.totalDocs, nextPage: result.nextPage || null, unavailable: false }
  } catch { return { ...empty, unavailable: true } }
}
