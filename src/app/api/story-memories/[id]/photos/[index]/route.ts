import { getPayload } from 'payload'
import config from '@payload-config'
import { isPayloadConfigured } from '@/lib/runtime-config'
import { memoryPhotoMetadata } from '@/lib/memory-photos'
import { isPublishedLostStory } from '@/lib/lost-missoula-stories'

export const runtime = 'nodejs'
export async function GET(request: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  const { id, index } = await params
  const notFound = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } })
  if (!/^\d+$/.test(id) || !/^[0-2]$/.test(index) || !isPayloadConfigured() || process.env.LOST_MISSOULA_PREVIEW === '1') return notFound()
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: request.headers })
    const memory = await payload.findByID({ collection: 'story-memories', id, overrideAccess: true, depth: 0 })
    if (!user && !(memory.status === 'approved' && memory.permission && memory.photoPermission && await isPublishedLostStory(memory.storySlug))) return notFound()
    const photo = memoryPhotoMetadata(memory.photos)[Number(index)]
    const file = Array.isArray(memory.photoFiles) ? memory.photoFiles[Number(index)] : undefined
    if (!photo || typeof file !== 'string') return notFound()
    return new Response(Buffer.from(file, 'base64'), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline; filename="missoula-memory.jpg"' } })
  } catch { return notFound() }
}
